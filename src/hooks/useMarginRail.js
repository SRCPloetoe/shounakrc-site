import { useCallback, useEffect, useRef, useState } from 'react'

const GAP = 24 // minimum vertical space between stacked margin items

/** Things in the text that reach across the rail too, so margin items must miss them. */
const ACROSS = '[data-article-details], [data-view="compact"] .prose-site > p:first-child'

/** Distance from the top of `ancestor`, ignoring the shift of a reveal animation. */
function offsetWithin(node, ancestor) {
  let top = 0
  for (let at = node; at && at !== ancestor; at = at.offsetParent) top += at.offsetTop
  return top
}

/**
 * Lines margin items up beside the text that mentions them. `wrapRef` goes on a
 * positioned element holding the text (`bodyRef`) and the rail (`railRef`, which
 * also needs `data-margin-rail`), and `rail` is where the items get portaled to.
 *
 * An item is level with its anchor in the text, or lower if it would overlap the one
 * before. Fold-out boxes reach across the rail, and have a rail of their own: one is
 * moved down, with padding, when it would run into an item from the text above it.
 *
 * Realigns by itself when anything changes size. Changing `view` does it at once, so
 * the animation between a blog post's two views sees where things end up.
 */
export default function useMarginRail({ isDesktop, view, children }) {
  const wrapRef = useRef(null)
  const bodyRef = useRef(null)
  // A callback ref, so the portal target becomes available as soon as the rail
  // mounts without a state-sync effect.
  const [rail, setRail] = useState(null)
  const railRef = useCallback((node) => setRail(node), [])

  useEffect(() => {
    if (!isDesktop || !rail || !wrapRef.current || !bodyRef.current) return

    const wrap = wrapRef.current
    const body = bodyRef.current
    // Reached through the wrapper rather than the `rail` state value: this
    // effect writes to the element, and state values must not be mutated.
    const column = wrap.querySelector(':scope > [data-margin-rail]')
    if (!column) return

    // Folded away inside this text. A box being closed doesn't count for its own rail,
    // which is hidden along with it.
    const isFolded = (node) => {
      const fold = node.closest('[inert]')
      return Boolean(fold && fold !== wrap && wrap.contains(fold))
    }

    const align = () => {
      const across = [...body.querySelectorAll(ACROSS)].filter((node) => !isFolded(node))
      const boxes = across.filter((node) => node.matches('[data-article-details]'))
      const paddingOf = (box) => parseFloat(box.style.paddingTop) || 0

      // Where everything would be without the padding given to boxes last time.
      const blocks = across.map((node) => ({
        node,
        isBox: boxes.includes(node),
        top: offsetWithin(node, wrap),
        height: node.offsetHeight,
      }))
      const items = [...column.querySelectorAll('[data-margin-item]')].map((item) => {
        const id = item.getAttribute('data-margin-item')
        const anchor = body.querySelector(`[data-margin-anchor="${CSS.escape(id)}"]`)
        if (!anchor) return null
        const folded = isFolded(anchor)
        item.classList.toggle('is-folded', folded)
        return folded ? null : { node: item, anchor, top: offsetWithin(anchor, wrap) }
      })
      const old = boxes.map((box) => ({ top: offsetWithin(box, wrap), padding: paddingOf(box) }))
      const natural = (top) =>
        top - old.reduce((sum, box) => (box.top < top ? sum + box.padding : sum), 0)

      const entries = [...blocks, ...items.filter(Boolean)]
        .map((entry) => ({ ...entry, top: natural(entry.top) }))
        .sort((a, b) => a.top - b.top)

      const top = column.querySelector('[data-rail-top]')
      let bottom = top ? top.offsetHeight : 0
      let cursor = top ? bottom + GAP : 0
      let shift = 0
      for (const { node, anchor, isBox, top, height } of entries) {
        if (anchor) {
          const resolved = Math.max(top + shift, cursor)
          node.style.top = `${resolved}px`
          bottom = resolved + node.offsetHeight
          cursor = bottom + GAP
        } else if (isBox) {
          const padding = Math.max(0, Math.ceil(cursor - (top + shift)))
          const next = padding ? `${padding}px` : ''
          const box = height - paddingOf(node)
          if (node.style.paddingTop !== next) node.style.paddingTop = next
          shift += padding
          cursor = Math.max(cursor, top + shift + box)
        } else {
          cursor = Math.max(cursor, top + shift + height + GAP / 2)
        }
      }

      // The items are absolutely positioned, so the rail has no height of its
      // own. Without this the grid row is only as tall as the prose and a
      // margin item anchored near the end overlaps whatever follows the
      // article. Setting it here (rather than reserving space in CSS) keeps
      // the reserved height exact.
      const reserved = `${Math.ceil(bottom)}px`
      if (column.style.minHeight !== reserved) column.style.minHeight = reserved
    }

    align()

    // Re-align whenever the prose reflows: resize, font swap, image loads.
    const observer = new ResizeObserver(align)
    observer.observe(body)
    observer.observe(column)
    // Items can change height on their own, like a carousel's caption.
    column.querySelectorAll('[data-margin-item]').forEach((item) => observer.observe(item))

    window.addEventListener('resize', align)
    document.fonts?.ready.then(align).catch(() => {})

    const images = [...body.querySelectorAll('img')]
    images.forEach((image) => image.addEventListener('load', align))

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', align)
      images.forEach((image) => image.removeEventListener('load', align))
      body.querySelectorAll('[data-article-details]').forEach((box) => {
        box.style.paddingTop = ''
      })
    }
  }, [isDesktop, rail, view, children])

  return { wrapRef, bodyRef, railRef, rail }
}
