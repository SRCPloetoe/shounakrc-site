// The point cloud behind the home page: a street as a lidar on a car would see
// it, drawn on a canvas. The street is a fixed set of points that repeats every
// LENGTH meters, so driving forward forever only means wrapping their distance.
// Everything here is in meters until project() turns it into pixels.

const LENGTH = 90
const NEAR = 2.5
const EYE = 1.9 // sensor height
const SPEED = 2.2 // meters per second
const SWEEP_SECONDS = 5
const SWEEP_WIDTH = 5
const NAVBAR = 100 // px, with the announcement bar
const FRAME_MS = 1000 / 40

const between = (min, max) => min + Math.random() * (max - min)

/** Points as { x, y, z, a }: sideways, up, forward, and brightness 0 to 1. */
function buildStreet() {
  const points = []
  const add = (x, y, z, a) => points.push({ x, y, z: (z + LENGTH) % LENGTH, a })

  // Road surface, in rows across the street like a real scan.
  for (let z = 0; z < LENGTH; z += 1.5) {
    for (let x = -6; x <= 6; x += 0.75) add(x + between(-0.1, 0.1), 0, z + between(-0.1, 0.1), 0.4)
  }
  // Dashed center line, then the curbs.
  for (let z = 0; z < LENGTH; z += 6) {
    for (let d = 0; d < 3; d += 0.25) {
      add(-0.08, 0, z + d, 1)
      add(0.08, 0, z + d, 1)
    }
  }
  for (let z = 0; z < LENGTH; z += 0.45) {
    add(-6.2, 0.15, z, 0.8)
    add(6.2, 0.15, z, 0.8)
  }

  for (const side of [-1, 1]) {
    // Building fronts with gaps between them, scanned in horizontal lines.
    for (let z = 0; z < LENGTH - 8; ) {
      const width = between(8, 15)
      const height = between(5, 13)
      const x = side * between(9.5, 11.5)
      const end = Math.min(z + width, LENGTH - 1)
      for (let y = 0.4; y < height; y += 0.45) {
        for (let d = z; d < end; d += 0.38) if (Math.random() < 0.85) add(x, y, d, 0.65)
      }
      for (let d = z; d < end; d += 0.35) add(x, height, d, 0.9)
      z = end + between(2, 5)
    }
    // Trees: a trunk and a loose ball of leaves.
    for (let z = between(3, 10); z < LENGTH; z += between(13, 20)) {
      const x = side * 7.8
      for (let y = 0; y < 2.4; y += 0.3) add(x, y, z, 0.8)
      for (let i = 0; i < 70; i += 1) {
        const turn = between(0, Math.PI * 2)
        const tilt = Math.acos(between(-1, 1))
        const r = between(0.9, 1.4)
        add(
          x + r * Math.sin(tilt) * Math.cos(turn),
          3.4 + r * Math.cos(tilt),
          z + r * Math.sin(tilt) * Math.sin(turn),
          0.6,
        )
      }
    }
  }

  // Parked cars: a body with a smaller cabin on top.
  const box = (cx, cz, w, l, y0, y1) => {
    for (let y = y0; y <= y1; y += 0.28) {
      for (let d = -l / 2; d <= l / 2; d += 0.28) {
        add(cx - w / 2, y, cz + d, 1)
        add(cx + w / 2, y, cz + d, 1)
      }
      for (let d = -w / 2; d <= w / 2; d += 0.28) {
        add(cx + d, y, cz - l / 2, 1)
        add(cx + d, y, cz + l / 2, 1)
      }
    }
  }
  for (const [x, z] of [[-4.9, 14], [4.9, 26], [-4.9, 41], [4.9, 58], [-4.9, 74]]) {
    box(x, z, 1.8, 4.3, 0.3, 0.9)
    box(x, z, 1.5, 2.2, 1.0, 1.5)
  }

  return points
}

/**
 * Runs the point cloud on a canvas and returns a function that stops it. With
 * reduced motion on it draws one still frame.
 */
export function runPointCloud(canvas, { subscribe }) {
  const context = canvas.getContext('2d')
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const street = buildStreet()
  let width = 0
  let height = 0
  let horizonX = 0
  let horizonY = 0
  let colors = {}
  let frame = 0
  let last = 0
  let time = SWEEP_SECONDS * 0.35 // starts mid-sweep, so a still frame has one

  const readColors = () => {
    const style = getComputedStyle(document.documentElement)
    colors = {
      point: style.getPropertyValue('--color-muted').trim(),
      sweep: style.getPropertyValue('--color-accent').trim(),
    }
  }

  const draw = () => {
    context.clearRect(0, 0, width, height)
    const focal = Math.min(760, Math.max(420, width * 0.55))
    const travelled = time * SPEED
    const sweep = ((time % SWEEP_SECONDS) / SWEEP_SECONDS) * (LENGTH + SWEEP_WIDTH)

    // Two passes, so the fill color is only set twice per frame.
    for (const pass of ['point', 'sweep']) {
      context.fillStyle = colors[pass]
      for (const point of street) {
        const z = (((point.z - travelled) % LENGTH) + LENGTH) % LENGTH
        if (z < NEAR) continue
        const behind = sweep - z
        const lit = behind > 0 && behind < SWEEP_WIDTH ? 1 - behind / SWEEP_WIDTH : 0
        if (pass === 'sweep' && !lit) continue

        const px = horizonX + (focal * point.x) / z
        const py = horizonY + (focal * (EYE - point.y)) / z
        if (px < 0 || px > width || py < 0 || py > height) continue

        const fade = Math.min(1, (z - NEAR) / 4) * (1 - z / LENGTH)
        context.globalAlpha = point.a * fade * (pass === 'sweep' ? lit : 0.8)
        const size = Math.min(2.4, Math.max(1, 16 / z))
        context.fillRect(px, py, size, size)
      }
    }
    context.globalAlpha = 1
  }

  const tick = (now) => {
    frame = requestAnimationFrame(tick)
    if (now - last < FRAME_MS - 2) return
    // Capped, so returning to the tab doesn't jump the street forward.
    time += Math.min(0.1, (now - last) / 1000)
    last = now
    draw()
  }

  const resizer = new ResizeObserver(() => {
    const scale = Math.min(2, window.devicePixelRatio || 1)
    width = canvas.clientWidth
    height = canvas.clientHeight
    // Centered on the home page's buttons, or on the page where they're hidden.
    const target = document.querySelector('[data-road-center]')?.getBoundingClientRect()
    horizonX = target?.width ? target.left + target.width / 2 : width / 2
    // The middle of the screen as the page first loads, below the navbar.
    horizonY = (document.documentElement.clientHeight + NAVBAR) / 2
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    context.setTransform(scale, 0, 0, scale, 0, 0)
    draw()
  })

  // No work while it's scrolled out of view.
  const viewer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting && !still) frame = requestAnimationFrame(tick)
  })

  readColors()
  const unsubscribe = subscribe(() => {
    readColors()
    draw()
  })
  resizer.observe(canvas)
  viewer.observe(canvas)

  return () => {
    cancelAnimationFrame(frame)
    resizer.disconnect()
    viewer.disconnect()
    unsubscribe()
  }
}
