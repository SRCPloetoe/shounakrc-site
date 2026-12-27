// The page background's color: soft glows along the left and right edges, in
// sheets about a screen tall and arranged differently on every load. Backdrop.jsx renders them; the colors and
// how strong they are live in index.css under "Backdrop".

const OTHERS = ['orange', 'blue', 'purple']

const between = (min, max) => min + Math.random() * (max - min)

export function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** The parts every glow has. `drift` is how far it moves sideways, in vw. */
const glow = (color, size, drift) => ({
  '--glow-color': `var(--glow-${color})`,
  '--glow-size': size.toFixed(2),
  '--glow-to': `translate(${drift.toFixed(1)}vw, ${between(-24, 24).toFixed(1)}vh) scale(${between(0.85, 1.25).toFixed(2)})`,
  '--glow-time': `${between(13, 22).toFixed(1)}s`,
  // Negative, so each one starts partway through its drift.
  '--glow-delay': `${between(-40, 0).toFixed(1)}s`,
})

/**
 * One sheet: a glow per band per side (top, middle, and bottom), plus two large
 * ones behind the content, which the shade in index.css keeps faint. Returns
 * inline styles.
 */
export function randomGlows() {
  // Half the glows are red: three of the six on the edges, with at least one on
  // each side, and one of the two in the middle.
  const others = shuffle(OTHERS)
  const sides = shuffle([
    ['red', others[0], others[1]],
    ['red', 'red', others[2]],
  ])
  const colors = sides.flatMap(shuffle)

  const middle = shuffle(['red', shuffle(OTHERS)[0]])
    .map((color, index) => ({
      ...glow(color, between(1.5, 1.9), between(-14, 14)),
      left: `${(index ? between(58, 75) : between(25, 42)).toFixed(1)}%`,
      top: `${between(15, 85).toFixed(1)}%`,
    }))

  const edges = colors.map((color, index) => {
    const isLeft = index < 3
    const band = index % 3
    const inward = between(4, 16) * (isLeft ? 1 : -1)
    return {
      ...glow(color, between(0.65, 0.95), inward),
      left: `${(isLeft ? between(-6, 6) : between(94, 106)).toFixed(1)}%`,
      top: `${(band * 40 + between(0, 20)).toFixed(1)}%`,
    }
  })

  return [...middle, ...edges]
}
