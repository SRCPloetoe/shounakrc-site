import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { openSection } from '../lib/sections'

/** A heading counts as reached once it's this far from the top of the window, in px. */
const REACHED = 130

/** How long a page opened at a heading may keep shifting as it loads. */
const SETTLE_MS = 3000

const findHeadings = (article) => [...article.querySelectorAll('.prose-site :is(h2, h3)[id]')]

/** A heading's words, without footnote numbers or the hidden copy KaTeX adds for screen readers. */
function headingText(heading) {
  const copy = heading.cloneNode(true)
  copy.querySelectorAll('sup, .katex-mathml').forEach((node) => node.remove())
  return copy.textContent.trim()
}

const watchScroll = (update) => {
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  return () => {
    window.removeEventListener('scroll', update)
    window.removeEventListener('resize', update)
  }
}

/**
 * Outline of a blog post, like the one in Google Docs: its headings and
 * subheadings, with the section being read marked. It scrolls by itself when it's
 * taller than the space BlogPost gives it. `article` is
 * the element holding the post, or null until it's on the page.
 */
export default function TableOfContents({ article, className = '' }) {
  const navRef = useRef(null)

  // Read from the page, so it always matches the text. As JSON, so that an
  // unchanged outline compares as equal.
  const outline = useSyncExternalStore(
    useCallback(
      (update) => {
        if (!article) return () => {}
        const observer = new MutationObserver(update)
        observer.observe(article, { childList: true, characterData: true, subtree: true })
        return () => observer.disconnect()
      },
      [article],
    ),
    () =>
      JSON.stringify(
        article
          ? findHeadings(article).map((heading) => ({
              id: heading.id,
              text: headingText(heading),
              sub: heading.tagName === 'H3',
            }))
          : [],
      ),
  )
  const headings = useMemo(() => JSON.parse(outline), [outline])

  const current = useSyncExternalStore(watchScroll, () => {
    if (!article) return null
    const all = findHeadings(article).filter((heading) => !heading.closest('[inert]')) // not folded away
    // The last sections may be too short to ever reach the top. At the end of the
    // page, that makes it the one that was clicked if it's showing, else the last.
    const { scrollHeight, clientHeight } = document.documentElement
    if (window.scrollY > 0 && window.scrollY + clientHeight >= scrollHeight - 2) {
      const clicked = all.find((heading) => `#${heading.id}` === decodeURIComponent(window.location.hash))
      const showing = clicked && clicked.getBoundingClientRect().top >= 0
      return (showing ? clicked : all.at(-1))?.id ?? null
    }
    return all.findLast((heading) => heading.getBoundingClientRect().top <= REACHED)?.id ?? null
  })

  // A link straight to a section arrives before the article exists to scroll to.
  // Fonts and images then keep moving things, so hold the heading in place until the
  // page settles or the reader does something.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    const heading = article && id ? document.getElementById(id) : null
    if (!heading) return

    openSection(heading)
    const observer = new ResizeObserver(() => heading.scrollIntoView({ behavior: 'instant' }))
    observer.observe(article)

    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    const stop = () => {
      observer.disconnect()
      window.clearTimeout(timer)
      inputs.forEach((input) => window.removeEventListener(input, stop))
    }
    const timer = window.setTimeout(stop, SETTLE_MS)
    inputs.forEach((input) => window.addEventListener(input, stop, { passive: true }))
    return stop
  }, [article])

  // The same link pasted while the post is already open: the browser scrolls to the
  // heading itself, unless it's folded away.
  useEffect(() => {
    const onHashChange = () => {
      const heading = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
      if (!heading?.closest('[inert]')) return
      openSection(heading)
      heading.scrollIntoView()
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // Keep the current section in view, unless the reader is scrolling the outline.
  useEffect(() => {
    const nav = navRef.current
    const link = nav?.querySelector('[aria-current]')
    if (!link || nav.matches(':hover')) return
    const box = nav.getBoundingClientRect()
    const { top, bottom } = link.getBoundingClientRect()
    if (top < box.top + 40 || bottom > box.bottom - 40) {
      nav.scrollTo({ top: nav.scrollTop + top - box.top - box.height / 2, behavior: 'smooth' })
    }
  }, [current])

  if (!headings.length) return null

  return (
    <nav
      ref={navRef}
      aria-label="Table of contents"
      className={`overflow-y-auto overscroll-contain ${className}`}
    >
      <p className="font-display text-sm font-semibold text-ink">Contents</p>
      <ul className="mt-3 border-l border-edge-strong">
        {headings.map(({ id, text, sub }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={() => openSection(document.getElementById(id))}
              aria-current={id === current ? 'location' : undefined}
              className={`-ml-px block border-l-2 py-1.5 pr-2 leading-snug transition-colors duration-200 ${
                sub ? 'pl-7 text-[13px]' : 'pl-3 text-sm'
              } ${
                id === current
                  ? 'border-accent text-accent'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
