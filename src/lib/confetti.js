import { between } from './pixels'

// Confetti from the "coming soon" items (ComingSoon.jsx) and the [at] and [dot] in
// the email addresses (ObfuscatedEmail.jsx).
const PIXELS = 28 // pieces in each burst
const WORDS = 3
const SYMBOLS = 18
const COLORS = [
  '--color-accent',
  '--color-mark-yellow',
  '--color-mark-blue',
  '--color-mark-tint',
  '--glow-orange',
  '--glow-purple',
]

/**
 * Throws a burst of pieces out of `source`, then cleans up. They're drawn over
 * the whole window, so cards don't clip them. The movement is CSS (.confetti in
 * index.css), so under reduced motion it ends at once and nothing appears.
 */
function burst(source, amount, spread, dress) {
  const box = source.getBoundingClientRect()
  const layer = document.createElement('div')
  layer.className = 'confetti'
  layer.setAttribute('aria-hidden', 'true')

  for (let i = 0; i < amount; i += 1) {
    const piece = document.createElement('i')
    piece.style.left = `${box.left + box.width / 2}px`
    piece.style.top = `${box.top + box.height / 2}px`
    piece.style.color = `var(${COLORS[Math.floor(Math.random() * COLORS.length)]})`
    piece.style.setProperty('--x', `${between(-spread, spread).toFixed(0)}px`)
    piece.style.setProperty('--rise', `${between(-190, -40).toFixed(0)}px`)
    piece.style.setProperty('--fall', `${between(80, 240).toFixed(0)}px`)
    piece.style.setProperty('--time', `${between(0.9, 1.6).toFixed(2)}s`)
    dress(piece)
    layer.append(piece)
  }

  document.body.append(layer)
  Promise.allSettled(layer.getAnimations({ subtree: true }).map((a) => a.finished)).then(() =>
    layer.remove(),
  )
}

/** Small squares, some of them two pixels wide. */
export function popPixels(source) {
  burst(source, PIXELS, 150, (piece) => {
    const pixel = Math.round(between(1, 2.4)) * 3
    piece.style.height = `${pixel}px`
    piece.style.width = `${Math.random() < 0.3 ? pixel * 2 : pixel}px`
    piece.style.background = 'currentColor'
  })
}

/** "Coming Soon™", in different sizes and tilts. */
export function popWords(source) {
  burst(source, WORDS, 190, (piece) => {
    // The invisible character keeps phones from drawing ™ as an emoji.
    piece.textContent = 'Coming Soon\u2122\uFE0E'
    piece.className = 'font-display font-bold whitespace-nowrap not-italic'
    piece.style.fontSize = `${between(12, 21).toFixed(0)}px`
    piece.style.rotate = `${between(-25, 25).toFixed(0)}deg`
  })
}

/** Copies of one character, from `min` to `max` pixels tall. */
const popSymbol = (symbol, min, max) => (source) =>
  burst(source, SYMBOLS, 150, (piece) => {
    piece.textContent = symbol
    piece.className = 'font-mono font-bold not-italic'
    piece.style.fontSize = `${between(min, max).toFixed(0)}px`
    piece.style.rotate = `${between(-40, 40).toFixed(0)}deg`
  })

export const popAts = popSymbol('@', 14, 28)
export const popDots = popSymbol('.', 20, 38) // larger, since a period is mostly empty space
