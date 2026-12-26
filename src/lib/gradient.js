// Tile sizes in em. Must match background-size on .text-gradient-accent in
// index.css, so a random offset can land anywhere within a layer's pattern.
const TILES = [
  [5, 1.6],
  [6, 2.2],
  [7, 1.5],
]

const between = (min, max) => min + Math.random() * (max - min)

/**
 * Gives .text-gradient-accent a different look on each page load: every color
 * layer starts somewhere random, and the loop runs slightly faster or slower.
 */
export function randomizeGradient() {
  const { style } = document.documentElement
  TILES.forEach(([width, height], index) => {
    style.setProperty(`--gradient-x${index + 1}`, `${between(0, width).toFixed(2)}em`)
    style.setProperty(`--gradient-y${index + 1}`, `${between(0, height).toFixed(2)}em`)
  })
  style.setProperty('--gradient-duration', `${between(6, 8.5).toFixed(2)}s`)
}
