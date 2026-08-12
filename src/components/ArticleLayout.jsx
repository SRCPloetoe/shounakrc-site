import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import ImageSlot from './ImageSlot'
import useMediaQuery from '../hooks/useMediaQuery'

const MarginContext = createContext(null)

const GAP = 24 // minimum vertical space between stacked margin items

/**
 * Two-column article shell: prose on the left, figures and footnotes in a
 * narrow right rail.
 *
 * Margin items are written inline in the MDX, right where they're referenced.
 * On desktop each one drops a zero-height anchor in the prose and portals its
 * content into the rail, where a layout pass positions it at its anchor's
 * vertical offset — pushing later items down when they'd collide. Below the
 * `lg` breakpoint the same items render inline in the flow instead.
 */
export function ArticleLayout({ children, className = '' }) {
  const wrapRef = useRef(null)
  const bodyRef = useRef(null)
  // A callback ref, so the portal target becomes available as soon as the rail
  // mounts without a state-sync effect.
  const [rail, setRail] = useState(null)
  const railRef = useCallback((node) => setRail(node), [])
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const context = useMemo(
    () => ({ rail: isDesktop ? rail : null, isDesktop }),
    [rail, isDesktop],
  )

  useEffect(() => {
    if (!isDesktop || !rail || !wrapRef.current || !bodyRef.current) return

    const wrap = wrapRef.current
    const body = bodyRef.current

    const align = () => {
      const wrapTop = wrap.getBoundingClientRect().top
      const items = [...rail.querySelectorAll('[data-margin-item]')]

      const placed = items
        .map((item) => {
          const id = item.getAttribute('data-margin-item')
          const anchor = body.querySelector(`[data-margin-anchor="${CSS.escape(id)}"]`)
          if (!anchor) return null
          return { item, top: anchor.getBoundingClientRect().top - wrapTop }
        })
        .filter(Boolean)
        .sort((a, b) => a.top - b.top)

      let cursor = 0
      for (const { item, top } of placed) {
        const resolved = Math.max(top, cursor)
        item.style.top = `${resolved}px`
        cursor = resolved + item.offsetHeight + GAP
      }
    }

    align()

    // Re-align whenever the prose reflows: resize, font swap, image loads.
    const observer = new ResizeObserver(align)
    observer.observe(body)
    observer.observe(rail)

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
        <div ref={bodyRef} className="prose-site min-w-0">
          {children}
        </div>
        <div ref={railRef} className="relative hidden lg:block" aria-hidden="false" />
      </div>
    </MarginContext.Provider>
  )
}

/** Places one item in the rail (desktop) or inline in the prose (mobile). */
function MarginItem({ children }) {
  const id = useId()
  const context = useContext(MarginContext)

  if (!context?.isDesktop || !context.rail) {
    return <aside className="my-7 border-l-2 border-edge pl-4">{children}</aside>
  }

  return (
    <>
      {/* Zero-size and inline, so it marks a position without breaking the line. */}
      <span data-margin-anchor={id} aria-hidden="true" className="inline-block h-0 w-0 align-baseline" />
      {createPortal(
        <aside data-margin-item={id} className="animate-fade-up absolute left-0 w-full">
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
    <MarginItem>
      <figure>
        <ImageSlot
          src={src}
          alt={alt || caption || heading || ''}
          className="aspect-[4/3] w-full rounded-sm border border-edge object-cover"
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

/**
 * Margin note. Pass `n` to show a numbered marker inline in the prose and
 * beside the note; omit it for an unnumbered aside.
 */
export function Note({ n, children }) {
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
