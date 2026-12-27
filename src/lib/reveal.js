/**
 * Shows a `.reveal` element the first time it scrolls into view, and returns a
 * function that stops watching it. With `stagger` (from useStagger) it waits its
 * turn in a group, which goes in page order; `place` is the element to order it by
 * when it isn't where it belongs in the page's code, like an article's footnotes.
 */
export function revealOnScroll(node, { stagger, place = node } = {}) {
  if (!('IntersectionObserver' in window)) {
    node.classList.add('is-visible')
    return () => {}
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()

      if (stagger) {
        stagger(place, (wait) => {
          node.style.transitionDelay = `${wait}ms`
          node.classList.add('is-visible')
        })
      } else {
        node.classList.add('is-visible')
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
  )

  observer.observe(node)
  return () => observer.disconnect()
}
