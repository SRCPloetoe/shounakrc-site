import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import Carousel from './Carousel'
import FootnotePopup from './FootnotePopup'
import ZoomImage from './ZoomImage'
import useMarginRail from '../hooks/useMarginRail'
import useMediaQuery from '../hooks/useMediaQuery'
import useStagger from '../hooks/useStagger'
import { MarginContext } from '../lib/marginContext'
import { revealOnScroll } from '../lib/reveal'

const STEP_MS = 80 // between one paragraph or margin item appearing and the next

/**
 * Two-column article shell: prose on the left, figures and footnotes in a
 * narrow right rail.
 *
 * Margin items are written inline in the MDX, right where they're referenced.
 * On desktop each one drops a zero-height anchor in the prose and portals its
 * content into the rail, where useMarginRail positions it at its anchor's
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
 *
 * `view` is a blog post's view, 'compact' or 'wide'. In the compact one, a first
 * paragraph reaches across the rail (index.css).
 */
export function ArticleLayout({ lead, portrait, view, children, className = '' }) {
  const proseRef = useRef(null)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const { wrapRef, bodyRef, railRef, rail } = useMarginRail({ isDesktop, view, children })
  const stagger = useStagger(STEP_MS)

  const context = useMemo(
    () => ({ rail: isDesktop ? rail : null, isDesktop, stagger }),
    [rail, isDesktop, stagger],
  )

  // The MDX's own top-level elements, whatever they are, get the reveal here. A
  // layout effect, so they're never painted before being hidden. Margin items
  // handle their own.
  useLayoutEffect(() => {
    // In a blog post most of them are inside parts that fold (ArticleSection.jsx and
    // ArticleDetails.jsx), which aren't hidden themselves, only what's in them.
    const blocks = [
      ...proseRef.current.querySelectorAll(
        ':scope > *, [data-article-section] > :first-child, [data-details-button], .article-section-body > *',
      ),
    ].filter(
      (node) => !node.matches(
          'aside, [data-margin-anchor], [data-article-section], [data-article-details], .is-visible',
        ),
    )
    const stops = blocks.map((node) => {
      node.classList.add('reveal')
      return revealOnScroll(node, { stagger })
    })
    return () => stops.forEach((stop) => stop())
  }, [stagger, children])

  return (
    <MarginContext.Provider value={context}>
      <div
        ref={wrapRef}
        data-view={view}
        // --rail is the rail and the gap before it, for things that reach across both.
        className={`relative grid gap-x-10 lg:[--rail:19.5rem] xl:[--rail:22.5rem] lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_20rem] ${className}`}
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
          className="pointer-events-none relative hidden *:pointer-events-auto lg:block"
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
        <ZoomImage
          caption={
            heading || caption || children ? (
              <>
                {heading ? (
                  <p className="font-display font-semibold text-ink">{heading}</p>
                ) : null}
                {caption ?? children}
              </>
            ) : null
          }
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
