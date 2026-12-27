/**
 * Animates a blog post between its compact and wide views, with the browser's View
 * Transitions: every block near the window glides from its old place to its new one.
 * Browsers without them, and visitors with reduced motion, just get the new layout.
 * The timing and fades are under "article morph" in index.css.
 *
 * Each block's class says how its two pictures are handled:
 *   box     stretches from one size to the other (lines, videos, outlines)
 *   move    keeps its size, so nothing in it is squashed
 *   rewrap  the same, but fades out before the new one fades in, since its lines
 *           break in different places
 */
let running = false

/** One line of text can't have rewrapped. */
const isOneLine = (node) => node.offsetHeight < 1.9 * parseFloat(getComputedStyle(node).lineHeight)

function pickBlocks(article, sidebar) {
  const blocks = [
    [document.querySelector('header'), 'move'], // the navbar, so blocks pass under it
    [document.querySelector('footer'), 'move'],
    [sidebar, 'move'],
  ]
  const add = (selector, kind) =>
    article.querySelectorAll(selector).forEach((node) => blocks.push([node, kind]))

  add(':scope > a, :scope > header > div, [data-margin-item], [data-article-section] > :first-child, [data-details-button]', 'move')
  add(':scope > header, .prose-site hr, .prose-site figure > .aspect-video, [data-details-outline]', 'box')
  add(
    ':scope > header > :not(div), .prose-site figcaption, .prose-site > :not([data-article-section], [data-article-details], hr), .article-section-body > :not([data-article-section], [data-article-details], hr)',
    'rewrap',
  )

  // A window's height above and below, for what the change brings into view.
  const reach = window.innerHeight
  return blocks.filter(([node]) => {
    if (!node || node.closest('[inert]') || node.matches('.is-folded')) return false
    const { top, bottom, height } = node.getBoundingClientRect()
    return height > 0 && bottom > -reach && top < window.innerHeight + reach
  })
}

/** `update` has to change the page before it returns. */
export function morphArticle(article, sidebar, update) {
  if (running) return
  if (
    !document.startViewTransition ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    update()
    return
  }

  running = true
  const blocks = pickBlocks(article, sidebar)
  blocks.forEach(([node, kind], index) => {
    const still = kind === 'rewrap' && isOneLine(node)
    node.style.setProperty('view-transition-name', `article-${index}`)
    node.style.setProperty('view-transition-class', still ? 'move' : kind)
  })

  const transition = document.startViewTransition(update)
  transition.ready.catch(() => {}) // skipped, such as in a hidden tab: still updated
  transition.finished.finally(() => {
    blocks.forEach(([node]) => {
      node.style.removeProperty('view-transition-name')
      node.style.removeProperty('view-transition-class')
    })
    running = false
  })
}
