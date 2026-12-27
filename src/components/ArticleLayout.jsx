import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import Carousel from './Carousel'
import FootnotePopup from './FootnotePopup'
import ImageSlot from './ImageSlot'
import useMediaQuery from '../hooks/useMediaQuery'
import useStagger from '../hooks/useStagger'
import { revealOnScroll } from '../lib/reveal'

const MarginContext = createContext(null)

const GAP = 24 // minimum vertical space between stacked margin items
const STEP_MS = 80 // between one paragraph or margin item appearing and the next

/** Distance from the top of `ancestor`, ignoring the shift of a reveal animation. */
function offsetWithin(node, ancestor) {
  let top = 0
  for (let at = node; at && at !== ancestor; at = at.offsetParent) top += at.offsetTop
  return top
}

/**
 * Two-column article shell: prose on the left, figures and footnotes in a
 * narrow right rail.
 *
 * Margin items are written inline in the MDX, right where they're referenced.
 * On desktop each one drops a zero-height anchor in the prose and portals its
 * content into the rail, where a layout pass positions it at its anchor's
 * vertical offset — pushing later items down when they'd collide. Below the
 * `lg` breakpoint figures and carousels render inline in the flow instead, and
 * numbered footnotes open in a popup.
 *
 * Paragraphs and margin items fade in one at a time as they scroll into view, each
 * margin item right after the paragraph that mentions it.
 *
 * Optional slots: `lead` sits above the prose in the same column, and `portrait`
 * tops the rail, with margin items starting below it. Between `sm` and `lg` the
 * portrait floats right so the text wraps around it; on phones it comes first.
 */
export function ArticleLayout({ lead, portrait, children, className = '' }) {
  const wrapRef = useRef(null)
  const bodyRef = useRef(null)
  const proseRef = useRef(null)
  // A callback ref, so the portal target becomes available as soon as the rail
  // mounts without a state-sync effect.
  const [rail, setRail] = useState(null)
  const railRef = useCallback((node) => setRail(node), [])
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const stagger = useStagger(STEP_MS)

  const context = useMemo(
    () => ({ rail: isDesktop ? rail : null, isDesktop, stagger }),
    [rail, isDesktop, stagger],
  )

  // The MDX's own top-level elements, whatever they are, get the reveal here. A
  // layout effect, so they're never painted before being hidden. Margin items
  // handle their own.
  useLayoutEffect(() => {
    const blocks = [...proseRef.current.children].filter(
      (node) => !node.matches('aside, [data-margin-anchor], .is-visible'),
    )
    const stops = blocks.map((node) => {
      node.classList.add('reveal')
      return revealOnScroll(node, { stagger })
    })
    return () => stops.forEach((stop) => stop())
  }, [stagger, children])

  useEffect(() => {
    if (!isDesktop || !rail || !wrapRef.current || !bodyRef.current) return

    const wrap = wrapRef.current
    const body = bodyRef.current
    // Reached through the wrapper rather than the `rail` state value: this
    // effect writes to the element, and state values must not be mutated.
    const column = wrap.querySelector('[data-margin-rail]')
    if (!column) return

    const align = () => {
      const items = [...column.querySelectorAll('[data-margin-item]')]

      const placed = items
        .map((item) => {
          const id = item.getAttribute('data-margin-item')
          const anchor = body.querySelector(`[data-margin-anchor="${CSS.escape(id)}"]`)
          if (!anchor) return null
          return { item, top: offsetWithin(anchor, wrap) }
        })
        .filter(Boolean)
        .sort((a, b) => a.top - b.top)

      const top = column.querySelector('[data-rail-top]')
      let bottom = top ? top.offsetHeight : 0
      let cursor = top ? bottom + GAP : 0
      for (const { item, top } of placed) {
        const resolved = Math.max(top, cursor)
        item.style.top = `${resolved}px`
        bottom = resolved + item.offsetHeight
        cursor = bottom + GAP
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
    }
  }, [isDesktop, rail, children])

  return (
    <MarginContext.Provider value={context}>
      <div
        ref={wrapRef}
        className={`relative grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_20rem] ${className}`}
      >
        <div ref={bodyRef} className="min-w-0">
          {portrait && !isDesktop ? (
            <div className="mb-8 sm:float-right sm:mb-4 sm:ml-8">{portrait}</div>
          ) : null}
          {lead}
          <div ref={proseRef} className="prose-site">
            {children}
          </div>
        </div>
        <div
          ref={railRef}
          data-margin-rail=""
          className="relative hidden lg:block"
          aria-hidden="false"
        >
          {portrait && isDesktop ? (
            <div data-rail-top="" className="flex justify-end">
              {portrait}
            </div>
          ) : null}
        </div>
      </div>
    </MarginContext.Provider>
  )
}

/**
 * Places one item in the rail (desktop) or inline in the prose (mobile), where
 * `ruled` marks it off from the text with a line down its left side, and `capped`
 * centers it at a maximum width, so images don't fill a tablet or folding phone.
 */
function MarginItem({ ruled = true, capped = false, children }) {
  const id = useId()
  const context = useContext(MarginContext)
  const itemRef = useRef(null)
  const anchorRef = useRef(null)
  const stagger = context?.stagger
  const inRail = Boolean(context?.isDesktop && context.rail)

  // Runs again when it moves between the rail and the text, as a new element.
  useEffect(
    () => revealOnScroll(itemRef.current, { stagger, place: anchorRef.current ?? undefined }),
    [stagger, inRail],
  )

  if (!inRail) {
    // flow-root keeps it beside or below a floated portrait, never underneath.
    // Inside a paragraph it's a full-width float instead: the line it's on
    // finishes first, so an item never cuts a sentence off at its anchor.
    return (
      <aside
        ref={itemRef}
        className="reveal my-7 flow-root in-[p]:float-left in-[p]:clear-both in-[p]:my-5 in-[p]:w-full"
      >
        <div
          className={`${ruled ? 'border-l-2 border-edge pl-4' : ''} ${
            capped ? 'mx-auto max-w-md' : ''
          }`}
        >
          {children}
        </div>
      </aside>
    )
  }

  return (
    <>
      {/* Zero-size and inline, so it marks a position without breaking the line. */}
      <span
        ref={anchorRef}
        data-margin-anchor={id}
        aria-hidden="true"
        className="inline-block h-0 w-0 align-baseline"
      />
      {createPortal(
        <aside ref={itemRef} data-margin-item={id} className="reveal absolute left-0 w-full">
          {children}
        </aside>,
        context.rail,
      )}
    </>
  )
}

/** Margin figure: image with optional heading and caption. */
export function Figure({ src, alt = '', heading, caption, children }) {
  return (
    <MarginItem capped>
      <figure>
        <ImageSlot
          src={src}
          alt={alt || caption || heading || ''}
          className="aspect-[4/3] w-full rounded-sm border border-edge object-contain"
        />
        {heading ? (
          <figcaption className="mt-2 font-display text-sm font-semibold text-ink">
            {heading}
          </figcaption>
        ) : null}
        {caption || children ? (
          <figcaption className="mt-1 text-[13px] leading-relaxed text-faint">
            {caption ?? children}
          </figcaption>
        ) : null}
      </figure>
    </MarginItem>
  )
}

/** Margin carousel. `images` is a list of `{ src, caption }` from a data file. */
export function Gallery({ images, autoplay = false }) {
  return (
    <MarginItem ruled={false} capped>
      <Carousel
        images={images}
        autoplay={autoplay}
        randomStartMax={autoplay ? images.length : undefined}
        showCaptions={images.some((image) => image.caption)}
        compact
        fitCaptions
      />
    </MarginItem>
  )
}

/**
 * Margin note. Pass `n` to show a numbered marker inline in the prose and
 * beside the note; omit it for an unnumbered aside. Below `lg` a numbered note
 * is hidden until its marker is tapped; an unnumbered one has nothing to tap, so
 * it stays in the flow.
 */
export function Note({ n, children }) {
  const context = useContext(MarginContext)
  if (n && !context?.isDesktop) return <FootnotePopup n={n}>{children}</FootnotePopup>

  return (
    <>
      {n ? (
        <sup className="ml-0.5 font-mono text-[11px] text-accent">{n}</sup>
      ) : null}
      <MarginItem>
        <div className="flex gap-2 text-[13px] leading-relaxed text-faint">
          {n ? <span className="font-mono text-accent">{n}</span> : null}
          <div>{children}</div>
        </div>
      </MarginItem>
    </>
  )
}
