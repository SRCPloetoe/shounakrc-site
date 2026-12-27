// A drop of water that follows the mouse and bends the background glows behind
// it. The glows are plain CSS, which can't be bent, so this works out their color
// itself: for each pixel in the drop, it finds the spot the light would have come
// from and adds up the glows there. Mounted in Backdrop.jsx, above the glows and
// below everything else.

const RADIUS = 56 // px from the middle to each side, including the faded edge
/** How strongly it bends. 0 is flat glass; past 1 the middle is seen upside down, as in a real drop. */
const BEND = 10
/** Extra color where the light gathers, along the lower right. */
const GATHER = 0.9
/** Where the edge starts to fade, from 0 (the middle) to 1 (only at the very edge). */
const FADE_FROM = 0.05
/** 2 is a circle, and higher is squarer. 4 is a square with very round corners, to suit the cursor. */
const SQUARENESS = 4
const PIXELS = 64 // across the canvas; the glows are smooth, so it can be coarse
const FOLLOW_MS = 55 // how far it lags behind the mouse
const IDLE_MS = 100 // between redraws while the mouse is still, since the glows drift

const smooth = (from, to, value) => {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** For each pixel inside the drop: where its light comes from, how much, and how opaque it is. */
const LENS = []
for (let row = 0; row < PIXELS; row += 1) {
  for (let column = 0; column < PIXELS; column += 1) {
    const x = ((column + 0.5) / PIXELS) * 2 - 1
    const y = ((row + 0.5) / PIXELS) * 2 - 1
    const r = (Math.abs(x) ** SQUARENESS + Math.abs(y) ** SQUARENESS) ** (1 / SQUARENESS)
    if (r >= 1) continue
    // The bending eases to nothing at the edge, so it meets the page without a seam.
    const from = (1 - BEND * smooth(1, 0, r)) * RADIUS
    LENS.push({
      at: (row * PIXELS + column) * 4,
      x: x * from,
      y: y * from,
      light: 1 + GATHER * smooth(0.1, 0.5, r) * smooth(1, 0.4, r) * ((x + y) / (Math.hypot(x, y) * Math.SQRT2)),
      alpha: 255 * smooth(1, FADE_FROM, r),
    })
  }
}

/** Any CSS color as [r, g, b], including ones that computed styles leave in oklch. */
function makeReader() {
  const context = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })
  return (color) => {
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
    return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }
}

/**
 * Runs the drop on `canvas`, bending every `.glow` in `container`. Returns a
 * function that stops it. Mouse only, and off under reduced motion.
 */
export function runDropLens(canvas, container, { subscribe }) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  const context = canvas.getContext('2d')
  const image = context.createImageData(PIXELS, PIXELS)
  const glows = container.getElementsByClassName('glow')
  const read = makeReader()
  canvas.width = PIXELS
  canvas.height = PIXELS
  canvas.style.width = `${RADIUS * 2}px`
  canvas.style.height = `${RADIUS * 2}px`

  let colors = new Map()
  let ground = [0, 0, 0]
  let strength = 0
  const readTheme = () => {
    colors = new Map()
    const root = getComputedStyle(document.documentElement)
    ground = read(root.getPropertyValue('--color-ground'))
    strength = parseFloat(root.getPropertyValue('--glow-strength')) / 100
  }
  const colorOf = (glow) => {
    const name = glow.style.getPropertyValue('--glow-color')
    if (!colors.has(name)) {
      const probe = document.createElement('i')
      probe.style.cssText = `display:none;transition:none;color:${name}`
      container.append(probe)
      colors.set(name, read(getComputedStyle(probe).color))
      probe.remove()
    }
    return colors.get(name)
  }

  let target = null // null while the mouse is away
  let x = 0
  let y = 0
  let last = 0
  let frame = 0
  let timer = 0
  let themeTimer = 0

  const draw = () => {
    // Every glow the drop could see, in page order.
    const reach = RADIUS * Math.max(1, BEND)
    const seen = []
    for (const glow of glows) {
      const box = glow.getBoundingClientRect()
      const size = box.width / 2
      const dx = x - (box.left + size)
      const dy = y - (box.top + size)
      if (Math.hypot(dx, dy) < size + reach) seen.push({ dx, dy, size, color: colorOf(glow) })
    }

    const { data } = image
    for (const pixel of LENS) {
      let [r, g, b] = ground
      for (const { dx, dy, size, color } of seen) {
        const distance = Math.hypot(dx + pixel.x, dy + pixel.y) / size
        if (distance >= 1) continue
        // The same falloff as .glow in index.css.
        const falloff =
          distance < 0.45 ? 1 - (distance / 0.45) * 0.55 : 0.45 * (1 - (distance - 0.45) / 0.55)
        const amount = Math.min(1, falloff * strength * pixel.light)
        r += (color[0] - r) * amount
        g += (color[1] - g) * amount
        b += (color[2] - b) * amount
      }
      data[pixel.at] = r
      data[pixel.at + 1] = g
      data[pixel.at + 2] = b
      data[pixel.at + 3] = pixel.alpha
    }
    context.putImageData(image, 0, 0)
    canvas.style.transform = `translate(${x - RADIUS}px, ${y - RADIUS}px)`
  }

  const tick = (now) => {
    frame = 0
    if (!target) return
    const step = 1 - Math.exp(-Math.min(now - last, 50) / FOLLOW_MS)
    last = now
    x += (target.x - x) * step
    y += (target.y - y) * step
    draw()
    if (Math.hypot(target.x - x, target.y - y) > 0.2) wake()
    else timer = window.setTimeout(wake, IDLE_MS)
  }
  const wake = () => {
    window.clearTimeout(timer)
    if (!frame) frame = requestAnimationFrame(tick)
  }

  const onMove = (event) => {
    if (event.pointerType !== 'mouse') return
    if (!target) {
      x = event.clientX
      y = event.clientY
      canvas.style.opacity = 1
    }
    target = { x: event.clientX, y: event.clientY }
    wake()
  }
  const onLeave = () => {
    target = null
    canvas.style.opacity = 0
  }
  const onScroll = () => {
    if (target) wake()
  }
  // The page fades between themes, so stay out of sight until it's done.
  const onTheme = () => {
    window.clearTimeout(themeTimer)
    canvas.style.visibility = 'hidden'
    themeTimer = window.setTimeout(() => {
      readTheme()
      canvas.style.visibility = ''
      onScroll()
    }, 250)
  }

  readTheme()
  const unsubscribe = subscribe(onTheme)
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)

  return () => {
    unsubscribe()
    cancelAnimationFrame(frame)
    window.clearTimeout(timer)
    window.clearTimeout(themeTimer)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('scroll', onScroll)
    document.documentElement.removeEventListener('pointerleave', onLeave)
  }
}
