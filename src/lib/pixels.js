// Shared drawing for the site's pixel animals (dog.js, cat.js). A frame is a
// list of equal-length strings, one character per pixel:
//   # coat    d darker coat    y yellow    t tint    o dark    . empty

export const between = (min, max) => min + Math.random() * (max - min)

const mix = (from, to, amount) => from.map((value, i) => value + (to[i] - value) * amount)

/** Reads a color token as [r, g, b]. Tokens used here must be six-digit hex. */
function token(name) {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
}

/**
 * Draws frames side by side on a canvas, one canvas pixel per animal pixel, in a
 * new random coat on every call: the site red, a little darker or warmer, with two
 * to four soft spots of the wordmark's other colors fading into it.
 */
export function drawSheet(frames) {
  const width = frames[0][0].length
  const height = frames[0].length

  const black = [0, 0, 0]
  const yellow = token('--color-mark-yellow')
  const tint = token('--color-mark-tint')
  // Whichever of these is the dark one in the current theme.
  const dark = [token('--color-ground'), token('--color-ink')].sort((a, b) => a[0] - b[0])[0]

  const shade = between(-1, 1)
  const coat = mix(token('--color-accent'), shade < 0 ? black : yellow, Math.abs(shade) * 0.25)
  const colors = [yellow, token('--color-mark-blue'), tint]
  const spots = Array.from({ length: Math.round(between(1.5, 4.5)) }, () => ({
    color: colors[Math.floor(Math.random() * colors.length)],
    x: between(0, width),
    y: between(1, height - 3),
    radius: between(2.5, 4.5),
  }))
  const coatAt = (x, y) =>
    spots.reduce((color, spot) => {
      const distance = Math.hypot(x - spot.x, y - spot.y) / spot.radius
      return mix(color, spot.color, Math.max(0, 1 - distance) * 0.9)
    }, coat)

  const paint = {
    '#': coatAt,
    d: (x, y) => mix(coatAt(x, y), black, 0.4),
    y: () => yellow,
    t: () => tint,
    o: () => dark,
  }

  const canvas = document.createElement('canvas')
  canvas.width = width * frames.length
  canvas.height = height
  const context = canvas.getContext('2d')

  frames.forEach((rows, frame) => {
    rows.forEach((row, y) => {
      ;[...row].forEach((pixel, x) => {
        if (!paint[pixel]) return
        context.fillStyle = `rgb(${paint[pixel](x, y).map(Math.round).join(' ')})`
        context.fillRect(frame * width + x, y, 1, 1)
      })
    })
  })
  return canvas
}
