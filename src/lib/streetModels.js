// The objects on the home page's lidar streets, as points on their surfaces. The
// scenes (streetScenes.js) place them and pointCloud.js draws them. Everything is
// in meters: x to the right, y up, z forward.
//
// Each object also has "solids", invisible surfaces just inside its points. They
// hide whatever is behind the object, as a real sensor couldn't see through it.

export const between = (min, max) => min + Math.random() * (max - min)
export const pick = (list) => list[Math.floor(Math.random() * list.length)]
const lerp = (a, b, t) => a + (b - a) * t
const steps = (length, step) => Math.max(1, Math.round(length / step))

/** Points as x, y, dz, anchor, speed, brightness, rank; solids as x, y, dz, anchor, speed. */
export function createCloud() {
  const points = []
  const solids = []

  /**
   * Returns a pen that draws around one spot. `turn` is in radians, `speed` in
   * meters per second along the street. Keep what one pen draws within 18 m of
   * its z, since the whole object moves to the far end of the street at once.
   */
  const at = (originX, anchor, { turn = 0, speed = 0, y: base = 0 } = {}) => {
    const cos = Math.cos(turn)
    const sin = Math.sin(turn)
    const dot = (x, y, z, a = 0.7) =>
      points.push(originX + x * cos + z * sin, base + y, z * cos - x * sin, anchor, speed, a, Math.random())
    const corner = ([x, y, z]) =>
      solids.push(originX + x * cos + z * sin, base + y, z * cos - x * sin, anchor, speed)

    const pen = {
      dot,
      solid(a, b, c, d) {
        for (const point of [a, b, c, a, c, d]) corner(point)
      },
      line(a, b, alpha = 0.9, step = 0.14) {
        const n = steps(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), step)
        for (let i = 0; i <= n; i += 1) {
          dot(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), lerp(a[2], b[2], i / n), alpha)
        }
      },
      /** A flat panel from `o` along `u` and `v`. `alpha` can be a function of the distance along each. */
      panel(o, u, v, alpha = 0.6, stepU = 0.2, stepV = 0.25) {
        const lengthU = Math.hypot(...u)
        const lengthV = Math.hypot(...v)
        const nu = steps(lengthU, stepU)
        const nv = steps(lengthV, stepV)
        for (let j = 0; j <= nv; j += 1) {
          for (let i = 0; i <= nu; i += 1) {
            const s = Math.min(1, Math.max(0, (i + between(-0.2, 0.2)) / nu))
            const t = j / nv
            const a = typeof alpha === 'function' ? alpha(s * lengthU, t * lengthV) : alpha
            if (a) dot(o[0] + u[0] * s + v[0] * t, o[1] + u[1] * s + v[1] * t, o[2] + u[2] * s + v[2] * t, a)
          }
        }
      },
      box(x0, x1, y0, y1, z0, z1, alpha = 0.7, step = 0.18, solid = true) {
        const w = x1 - x0
        const h = y1 - y0
        const l = z1 - z0
        pen.panel([x0, y0, z0], [w, 0, 0], [0, h, 0], alpha, step, step)
        pen.panel([x0, y0, z1], [w, 0, 0], [0, h, 0], alpha, step, step)
        pen.panel([x0, y0, z0], [0, 0, l], [0, h, 0], alpha, step, step)
        pen.panel([x1, y0, z0], [0, 0, l], [0, h, 0], alpha, step, step)
        pen.panel([x0, y1, z0], [w, 0, 0], [0, 0, l], alpha, step, step)
        if (solid) pen.block(x0, x1, y0, y1, z0, z1)
      },
      /** The solid part of a box, a little smaller than the box itself. */
      block(x0, x1, y0, y1, z0, z1, inset = 0.04) {
        const [a, b, c, d, e, f] = [x0 + inset, x1 - inset, y0, y1 - inset, z0 + inset, z1 - inset]
        pen.solid([a, c, e], [b, c, e], [b, d, e], [a, d, e])
        pen.solid([a, c, f], [b, c, f], [b, d, f], [a, d, f])
        pen.solid([a, c, e], [a, c, f], [a, d, f], [a, d, e])
        pen.solid([b, c, e], [b, c, f], [b, d, f], [b, d, e])
        pen.solid([a, d, e], [b, d, e], [b, d, f], [a, d, f])
      },
      /** An egg shape, or a loose ball of leaves with `rough` above 0. */
      blob(x, y, z, rx, ry, rz, count, alpha = 0.6, rough = 0) {
        for (let i = 0; i < count; i += 1) {
          const turned = between(0, Math.PI * 2)
          const up = between(-1, 1)
          const across = Math.sqrt(1 - up * up)
          const r = 1 - between(0, rough)
          dot(
            x + rx * r * across * Math.cos(turned),
            y + ry * r * up,
            z + rz * r * across * Math.sin(turned),
            alpha,
          )
        }
      },
      /** An upright pole or trunk. */
      pole(x, z, y0, y1, r = 0.06, alpha = 0.8, step = 0.16) {
        const around = r > 0.12 ? 8 : 3
        for (let y = y0; y <= y1; y += step) {
          for (let i = 0; i < around; i += 1) {
            const turned = ((i + between(0, 0.4)) / around) * Math.PI * 2
            dot(x + r * Math.cos(turned), y, z + r * Math.sin(turned), alpha)
          }
        }
      },
      /** A wheel standing in the direction of travel. */
      wheel(x, y, z, r, alpha = 0.85) {
        for (const size of [1, 0.6]) {
          const n = Math.round(r * size * 60)
          for (let i = 0; i < n; i += 1) {
            const turned = (i / n) * Math.PI * 2
            dot(x, y + r * size * Math.sin(turned), z + r * size * Math.cos(turned), alpha)
          }
        }
      },
    }
    return pen
  }

  return { points, solids, at }
}

/* Vehicles ----------------------------------------------------------------- */

// Side profiles from back to front: [z, height, half width, half width of the top].
// Anything above `belt` is window; `glass` is off for a van's closed sides.
const BODIES = {
  sedan: {
    belt: 0.92,
    wheels: [-1.4, 1.42],
    radius: 0.33,
    profile: [
      [-2.35, 0.88, 0.78, 0.7],
      [-2.2, 1.0, 0.87, 0.76],
      [-1.62, 1.04, 0.9, 0.78],
      [-0.75, 1.42, 0.91, 0.6],
      [0.15, 1.46, 0.91, 0.61],
      [1.0, 0.99, 0.91, 0.76],
      [1.95, 0.83, 0.88, 0.76],
      [2.35, 0.64, 0.74, 0.66],
    ],
  },
  hatch: {
    belt: 0.95,
    wheels: [-1.25, 1.3],
    radius: 0.32,
    profile: [
      [-2.0, 0.95, 0.8, 0.72],
      [-1.85, 1.2, 0.87, 0.66],
      [-1.4, 1.48, 0.88, 0.62],
      [0.15, 1.52, 0.88, 0.62],
      [1.05, 1.02, 0.88, 0.74],
      [1.75, 0.86, 0.85, 0.72],
      [2.05, 0.66, 0.74, 0.64],
    ],
  },
  suv: {
    belt: 1.12,
    wheels: [-1.42, 1.45],
    radius: 0.38,
    profile: [
      [-2.35, 1.05, 0.86, 0.8],
      [-2.25, 1.3, 0.94, 0.74],
      [-1.95, 1.72, 0.96, 0.7],
      [0.2, 1.78, 0.96, 0.7],
      [0.95, 1.2, 0.96, 0.82],
      [2.05, 1.05, 0.93, 0.82],
      [2.38, 0.78, 0.82, 0.74],
    ],
  },
  pickup: {
    belt: 1.15,
    wheels: [-1.7, 1.75],
    radius: 0.4,
    profile: [
      [-2.8, 1.12, 0.92, 0.9],
      [-0.72, 1.14, 0.98, 0.95],
      [-0.6, 1.78, 0.98, 0.72],
      [0.55, 1.84, 0.98, 0.72],
      [1.2, 1.24, 0.98, 0.86],
      [2.4, 1.12, 0.95, 0.86],
      [2.75, 0.82, 0.86, 0.8],
    ],
  },
  van: {
    belt: 1.25,
    wheels: [-1.7, 1.85],
    radius: 0.36,
    closed: true,
    profile: [
      [-2.8, 2.3, 0.96, 0.84],
      [-2.7, 2.4, 1.0, 0.86],
      [1.1, 2.4, 1.0, 0.86],
      [1.95, 1.4, 1.0, 0.86],
      [2.65, 1.1, 0.94, 0.82],
      [2.8, 0.75, 0.86, 0.78],
    ],
  },
}
export const CARS = ['sedan', 'sedan', 'hatch', 'suv', 'suv', 'pickup', 'van']

/** A car, facing forward unless the pen is turned around. */
export function car(pen, kind = pick(CARS)) {
  const { belt: beltY, wheels, radius, closed, profile } = BODIES[kind]
  const bottom = 0.26
  const step = 0.13

  const section = (z) => {
    let i = 0
    while (i < profile.length - 2 && z > profile[i + 1][0]) i += 1
    const [a, b] = [profile[i], profile[i + 1]]
    const t = (z - a[0]) / (b[0] - a[0])
    const top = lerp(a[1], b[1], t)
    const steep = Math.abs((b[1] - a[1]) / (b[0] - a[0])) > 0.38
    return { top, half: lerp(a[2], b[2], t), topHalf: lerp(a[3], b[3], t), belt: Math.min(beltY, top), steep }
  }
  const inArch = (y, z) => wheels.some((wheel) => Math.hypot(z - wheel, y - radius) < radius + 0.07)

  const back = profile[0][0]
  const front = profile.at(-1)[0]
  const n = steps(front - back, step)
  for (let i = 0; i <= n; i += 1) {
    const z = lerp(back, front, i / n)
    const { top, half, topHalf, belt, steep } = section(z)
    const cabin = top > belt + 0.12
    for (const side of [-1, 1]) {
      for (let y = bottom; y < belt; y += step) if (!inArch(y, z)) pen.dot(side * half, y, z, 0.7)
      pen.dot(side * half, belt, z, 1)
      pen.dot(side * topHalf, top, z, 1)
      if (cabin) {
        // A laser mostly passes through glass, so windows are nearly empty.
        for (let t = 0.2; t < 1; t += 0.2) {
          if (closed || Math.random() < 0.25) {
            pen.dot(side * lerp(half, topHalf, t), lerp(belt, top, t), z, closed ? 0.65 : 0.35)
          }
        }
      }
    }
    for (let x = -topHalf; x <= topHalf; x += step) {
      if (!(cabin && steep) || Math.random() < 0.25) pen.dot(x, top, z, cabin && steep ? 0.4 : 0.65)
    }
  }

  // Roof pillars, and the edges across the roof and hood.
  for (const [z, top, half, topHalf] of profile) {
    pen.line([-topHalf, top, z], [topHalf, top, z], 0.95, 0.1)
    if (top > beltY + 0.2) {
      for (const side of [-1, 1]) pen.line([side * half, beltY, z], [side * topHalf, top, z], 1, 0.08)
    }
  }
  if (!closed) {
    for (const side of [-1, 1]) pen.line([side * 0.92, beltY, -0.25], [side * 0.62, beltY + 0.5, -0.3], 1, 0.08)
  }

  // Both ends, with bright lights and a license plate.
  for (const [z, out] of [[back, -0.02], [front, 0.02]]) {
    const { top, half } = section(z)
    for (let y = bottom + 0.05; y <= top; y += 0.11) {
      for (let x = -half; x <= half; x += 0.12) pen.dot(x, y, z, 0.6)
    }
    for (const side of [-1, 1]) {
      const x = side * (half - 0.2)
      pen.panel([x - 0.16, top - 0.24, z + out], [0.32, 0, 0], [0, 0.14, 0], 1, 0.05, 0.05)
    }
    pen.panel([-0.24, 0.45, z + out], [0.48, 0, 0], [0, 0.13, 0], 1, 0.06, 0.06)
  }
  for (const side of [-1, 1]) {
    for (const z of wheels) pen.wheel(side * 0.9, radius, z, radius)
    pen.blob(side * 1.05, beltY + 0.1, 0.8, 0.12, 0.09, 0.07, 14, 1)
  }

  // The solid inside, one piece per part of the profile.
  const ring = ([z, top, half, topHalf]) => {
    const belt = Math.min(beltY, top)
    const [h, t] = [half - 0.06, topHalf - 0.06]
    return [
      [-h, 0.2, z],
      [-h, belt - 0.03, z],
      [-t, top - 0.05, z],
      [t, top - 0.05, z],
      [h, belt - 0.03, z],
      [h, 0.2, z],
    ]
  }
  const rings = profile.map(ring)
  for (let i = 0; i < rings.length - 1; i += 1) {
    for (let k = 0; k < 5; k += 1) pen.solid(rings[i][k], rings[i][k + 1], rings[i + 1][k + 1], rings[i + 1][k])
  }
  for (const end of [rings[0], rings.at(-1)]) {
    pen.solid(end[0], end[1], end[4], end[5])
    pen.solid(end[1], end[2], end[3], end[4])
  }
}

export function bus(pen) {
  const side = (s, t) => {
    const window = t > 1.1 && t < 2.1
    if (!window) return 0.7
    return s % 1.5 < 0.16 ? 0.9 : Math.random() < 0.2 ? 0.35 : 0
  }
  for (const x of [-1.25, 1.25]) {
    pen.panel([x, 0.35, -5.8], [0, 0, 11.6], [0, 2.75, 0], side, 0.17, 0.17)
    for (const z of [-3.4, 3.6]) pen.wheel(x, 0.48, z, 0.48)
    pen.line([x, 3.1, -5.8], [x, 3.1, 5.8], 1)
    pen.line([x, 1.45, -5.8], [x, 1.45, 5.8], 0.9)
  }
  for (const z of [-5.8, 5.8]) {
    pen.panel([-1.25, 0.35, z], [2.5, 0, 0], [0, 2.75, 0], (s, t) => (t > 1 && t < 2.1 ? 0.2 : 0.75), 0.14, 0.16)
    // The route sign over the windshield.
    pen.panel([-0.8, 2.6, z], [1.6, 0, 0], [0, 0.3, 0], 1, 0.07, 0.07)
  }
  pen.panel([-1.25, 3.1, -5.8], [2.5, 0, 0], [0, 0, 11.6], 0.5, 0.3, 0.3)
  pen.block(-1.25, 1.25, 0.3, 3.1, -5.8, 5.8)
}

/** A semi with its trailer. */
export function truck(pen) {
  const ribs = (s) => (s % 1.2 < 0.15 ? 0.85 : 0.5)
  for (const x of [-1.28, 1.28]) {
    pen.panel([x, 1.15, -8.5], [0, 0, 12.5], [0, 2.85, 0], ribs, 0.19, 0.24)
    pen.line([x, 4, -8.5], [x, 4, 4], 1)
    pen.line([x, 1.15, -8.5], [x, 1.15, 4], 1)
    for (const z of [-7.4, -6.2, 3.1, 4.3, 7.6]) pen.wheel(x, 0.5, z, 0.5)
  }
  // Trailer doors, with their seam and lock rods.
  pen.panel([-1.28, 1.15, -8.5], [2.56, 0, 0], [0, 2.85, 0], 0.6, 0.15, 0.17)
  for (const x of [-1.28, -0.65, 0, 0.65, 1.28]) pen.line([x, 1.15, -8.52], [x, 4, -8.52], 1, 0.1)
  pen.panel([-1.2, 0.55, -8.5], [2.4, 0, 0], [0, 0.12, 0], 1, 0.08, 0.06)
  pen.panel([-1.28, 1.15, 4], [2.56, 0, 0], [0, 2.85, 0], 0.5, 0.2, 0.24)
  pen.block(-1.28, 1.28, 1.15, 4, -8.5, 4)
  // Cab, then the lower hood in front of it.
  pen.box(-1.15, 1.15, 0.6, 3.1, 4.7, 6.7, 0.65, 0.17)
  pen.box(-0.95, 0.95, 0.6, 1.8, 6.7, 8.4, 0.65, 0.17)
  for (const x of [-1.2, 1.2]) pen.pole(x, 4.6, 1, 3.9, 0.08, 0.95)
}

/* People ------------------------------------------------------------------- */

export function person(pen, x = 0, z = 0) {
  const tall = between(0.92, 1.06)
  const stride = between(0.1, 0.3)
  for (const side of [-1, 1]) {
    pen.line([x + side * 0.09, 0.85 * tall, z], [x + side * 0.1, 0.02, z + side * stride], 0.9, 0.07)
    pen.line([x + side * 0.13, 0.85 * tall, z], [x + side * 0.14, 0.02, z + side * stride], 0.9, 0.07)
    pen.line([x + side * 0.22, 1.38 * tall, z], [x + side * 0.28, 0.85 * tall, z - side * stride * 0.8], 0.8, 0.08)
  }
  pen.blob(x, 1.14 * tall, z, 0.21, 0.32, 0.13, 90, 0.85)
  pen.blob(x, 1.62 * tall, z, 0.1, 0.13, 0.11, 34, 1)
}

export function cyclist(pen) {
  pen.wheel(0, 0.35, -0.52, 0.35, 1)
  pen.wheel(0, 0.35, 0.52, 0.35, 1)
  pen.line([0, 0.35, -0.52], [0, 0.9, -0.15], 0.9, 0.07)
  pen.line([0, 0.35, 0], [0, 0.85, 0.4], 0.9, 0.07)
  pen.line([0, 0.85, -0.2], [0, 0.85, 0.4], 0.9, 0.07)
  pen.line([-0.24, 1.02, 0.42], [0.24, 1.02, 0.42], 1, 0.06)
  for (const side of [-1, 1]) {
    pen.line([side * 0.1, 0.98, -0.18], [side * 0.12, 0.62, 0.14], 0.9, 0.06)
    pen.line([side * 0.12, 0.62, 0.14], [side * 0.1, 0.2 + side * 0.08, 0], 0.9, 0.06)
    pen.line([side * 0.2, 1.42, 0.08], [side * 0.22, 1.04, 0.42], 0.9, 0.06)
  }
  pen.blob(0, 1.24, -0.03, 0.2, 0.3, 0.17, 90, 0.85)
  pen.blob(0, 1.66, 0.15, 0.11, 0.13, 0.14, 40, 1)
}

/* Plants ------------------------------------------------------------------- */

export function tree(pen, size = between(0.85, 1.25)) {
  const fork = 2.3 * size
  pen.pole(0, 0, 0, fork, 0.15 * size, 0.8, 0.14)
  for (let i = 0; i < 5; i += 1) {
    const turned = (i / 5) * Math.PI * 2 + between(-0.4, 0.4)
    const out = between(0.7, 1.3) * size
    const x = out * Math.cos(turned)
    const z = out * Math.sin(turned)
    const y = fork + between(0.8, 1.9) * size
    pen.line([0, fork - 0.2, 0], [x, y, z], 0.7, 0.13)
    const r = between(0.8, 1.15) * size
    pen.blob(x, y + 0.3, z, r, r * 0.8, r, 190, 0.6, 0.45)
  }
  pen.blob(0, fork + 2.4 * size, 0, size, 0.85 * size, size, 170, 0.65, 0.45)
}

export function palm(pen, height = between(7.5, 11)) {
  const lean = between(-0.7, 0.7)
  const at = (t) => [lean * t * t, height * t, 0]
  for (let t = 0; t <= 1; t += 0.13 / height) {
    const [x, y] = at(t)
    const r = 0.2 - 0.07 * t
    for (let i = 0; i < 4; i += 1) {
      const turned = between(0, Math.PI * 2)
      pen.dot(x + r * Math.cos(turned), y, r * Math.sin(turned), y % 0.5 < 0.14 ? 0.95 : 0.6)
    }
  }
  const [x, y] = at(1)
  for (let i = 0; i < 13; i += 1) {
    const turned = (i / 13) * Math.PI * 2 + between(-0.15, 0.15)
    const reach = between(2, 2.7)
    const droop = between(0.9, 2)
    for (let t = 0.05; t <= 1; t += 0.05) {
      const out = reach * t
      const up = 1.1 * t - (droop + 1) * t * t
      for (const side of [-1, 0, 1]) {
        const spread = side * 0.34 * Math.sin(Math.PI * Math.min(1, t + 0.1))
        pen.dot(
          x + out * Math.cos(turned) - spread * Math.sin(turned),
          y + up - Math.abs(spread) * 0.6,
          out * Math.sin(turned) + spread * Math.cos(turned),
          side ? 0.6 : 0.9,
        )
      }
    }
  }
}

export function pine(pen, height = between(6, 12)) {
  pen.pole(0, 0, 0, height * 0.2, 0.17, 0.8)
  const layers = Math.round(height * 1.1)
  for (let i = 0; i < layers; i += 1) {
    const t = i / layers
    const y = height * (0.16 + 0.84 * t)
    const r = (1 - t) * height * 0.2 + 0.15
    const count = Math.round(r * 60)
    for (let k = 0; k < count; k += 1) {
      const turned = between(0, Math.PI * 2)
      const out = r * Math.sqrt(between(0.15, 1))
      pen.dot(out * Math.cos(turned), y - out * 0.42, out * Math.sin(turned), 0.4 + 0.45 * (out / r))
    }
  }
}

export function bush(pen, size = between(0.4, 0.8)) {
  pen.blob(0, size * 0.6, 0, size, size * 0.7, size * 1.1, Math.round(170 * size), 0.6, 0.35)
}

/* Street furniture --------------------------------------------------------- */

/** `side` is -1 or 1 throughout: which side of the road it stands on. */
export function streetLight(pen, side, height = 7.5) {
  pen.pole(0, 0, 0, height, 0.07, 0.85)
  pen.box(-0.17, 0.17, 0, 0.5, -0.17, 0.17, 0.8, 0.12, false)
  pen.line([0, height, 0], [-side * 2.1, height + 0.35, 0], 0.9, 0.1)
  pen.box(-side * 2.4 - 0.35, -side * 2.4 + 0.35, height + 0.27, height + 0.42, -0.14, 0.14, 1, 0.09, false)
}

/** Signals hanging over the road from an arm `reach` meters long. */
export function trafficLight(pen, side, reach) {
  pen.pole(0, 0, 0, 6.1, 0.12, 0.9, 0.12)
  pen.line([0, 5.75, 0], [-side * reach, 6.05, 0], 1, 0.08)
  pen.line([0, 5.62, 0], [-side * reach, 5.95, 0], 0.8, 0.1)
  for (const out of [reach - 0.3, reach - 3.8, reach - 7.3].filter((value) => value > 1)) {
    const x = -side * out
    pen.box(x - 0.2, x + 0.2, 4.95, 6.05, -0.12, 0.12, 0.75, 0.1)
    for (const y of [5.15, 5.5, 5.85]) {
      for (let i = 0; i < 14; i += 1) {
        const turned = (i / 14) * Math.PI * 2
        pen.dot(x + 0.13 * Math.cos(turned), y + 0.13 * Math.sin(turned), -0.16, 1)
      }
    }
  }
  pen.box(-0.17, 0.17, 2.3, 2.75, -0.2, 0.1, 0.9, 0.1)
}

export function sign(pen, shape = 'square') {
  pen.pole(0, 0, 0, 2.7, 0.035, 0.9, 0.12)
  for (let y = -0.38; y <= 0.38; y += 0.07) {
    for (let x = -0.38; x <= 0.38; x += 0.07) {
      const inside =
        shape === 'round'
          ? Math.hypot(x, y) < 0.38
          : shape === 'diamond'
            ? Math.abs(x) + Math.abs(y) < 0.4
            : shape === 'stop'
              ? Math.abs(x) + Math.abs(y) < 0.54
              : Math.abs(x) < 0.29
      if (inside) pen.dot(x, 2.4 + y, -0.04, 1)
    }
  }
}

export function hydrant(pen) {
  pen.pole(0, 0, 0, 0.6, 0.13, 0.95, 0.07)
  pen.blob(0, 0.64, 0, 0.15, 0.13, 0.15, 30, 1)
  for (const side of [-1, 1]) pen.blob(side * 0.18, 0.42, 0, 0.07, 0.07, 0.07, 12, 1)
}

export function trashCan(pen) {
  pen.pole(0, 0, 0, 0.95, 0.29, 0.75, 0.09)
  pen.blob(0, 0.98, 0, 0.31, 0.1, 0.31, 40, 0.9)
}

export function mailbox(pen) {
  pen.pole(0, 0, 0, 1.05, 0.05, 0.9)
  pen.box(-0.12, 0.12, 1.05, 1.3, -0.24, 0.24, 0.95, 0.09)
}

export function bench(pen) {
  pen.panel([-0.22, 0.45, -0.8], [0.44, 0, 0], [0, 0, 1.6], 0.85, 0.1, 0.12)
  pen.panel([0.22, 0.55, -0.8], [0, 0, 1.6], [0.08, 0.4, 0], 0.85, 0.12, 0.12)
  for (const z of [-0.7, 0.7]) for (const x of [-0.2, 0.2]) pen.line([x, 0, z], [x, 0.45, z], 0.9, 0.09)
}

export function busStop(pen, side) {
  const [near, far] = [-side * 0.7, side * 0.7]
  for (const z of [-2, 2]) for (const x of [near, far]) pen.pole(x, z, 0, 2.45, 0.05, 0.9)
  pen.panel([-0.95, 2.5, -2.2], [1.9, 0, 0], [0, 0, 4.4], 0.75, 0.15, 0.17)
  pen.panel([far, 0.3, -2], [0, 0, 4], [0, 2.1, 0], (s) => (s % 1 < 0.12 ? 0.9 : Math.random() < 0.3 ? 0.35 : 0), 0.12, 0.14)
  pen.panel([near, 0.4, 2], [side * 1.4, 0, 0], [0, 1.8, 0], 0.75, 0.12, 0.13)
  pen.panel([side * 0.25, 0.48, -1.5], [side * 0.4, 0, 0], [0, 0, 2.6], 0.9, 0.1, 0.12)
}

export function cone(pen) {
  for (let y = 0.05; y < 0.75; y += 0.075) {
    const r = 0.19 * (1 - y / 0.8) + 0.02
    for (let i = 0; i < 9; i += 1) {
      const turned = (i / 9) * Math.PI * 2
      pen.dot(r * Math.cos(turned), y, r * Math.sin(turned), y > 0.35 && y < 0.6 ? 1 : 0.7)
    }
  }
  pen.panel([-0.21, 0.03, -0.21], [0.42, 0, 0], [0, 0, 0.42], 0.8, 0.1, 0.1)
}

/** A striped work-zone barricade across the lane. */
export function barricade(pen, width = 2) {
  for (const y of [0.45, 0.8, 1.15]) {
    pen.panel([-width / 2, y, 0], [width, 0, 0], [0, 0.2, 0], (s, t) => ((s + t) % 0.4 < 0.2 ? 1 : 0.35), 0.06, 0.06)
  }
  for (const x of [-width / 2 + 0.1, width / 2 - 0.1]) {
    pen.line([x, 0, -0.3], [x, 1.35, 0], 0.9, 0.09)
    pen.line([x, 0, 0.3], [x, 1.35, 0], 0.9, 0.09)
  }
}

/** A power pole with wires reaching 15 m either way. Space them 30 m apart. */
export function utilityPole(pen) {
  pen.pole(0, 0, 0, 9.6, 0.14, 0.75)
  pen.line([-1.1, 9, 0], [1.1, 9, 0], 1, 0.09)
  pen.line([-0.8, 8.2, 0], [0.8, 8.2, 0], 0.9, 0.09)
  pen.pole(0.35, 0, 7, 7.8, 0.2, 0.9, 0.1)
  for (const [x, y] of [[-1, 9.1], [0, 9.1], [1, 9.1], [-0.7, 8.3], [0.7, 8.3]]) {
    for (let z = -15; z <= 15; z += 0.32) {
      const sag = 0.8 * (1 - ((Math.abs(z) - 15) / 15) ** 2)
      pen.dot(x, y - sag, z, 0.6)
    }
  }
}

/* Buildings ---------------------------------------------------------------- */

/** A city building whose front is at x = 0 and faces the road. */
export function building(pen, side, length, height) {
  const floor = between(3.2, 3.9)
  const bay = between(1.9, 2.9)
  const shop = Math.random() < 0.6
  const ledges = Math.random() < 0.5
  const depth = 11
  const face = (s, t) => {
    if (t < floor) {
      if (!shop) return 0.6
      const glass = s % (bay * 1.6) > 0.4 && t > 0.5 && t < floor - 0.7
      return glass ? (Math.random() < 0.15 ? 0.3 : 0) : 0.75
    }
    const window = s % bay > bay * 0.3 && s % bay < bay * 0.85 && (t % floor) / floor > 0.28 && (t % floor) / floor < 0.8
    return window ? (Math.random() < 0.15 ? 0.3 : 0) : 0.55
  }
  const z0 = -length / 2
  pen.panel([0, 0, z0], [0, 0, length], [0, height, 0], face, 0.24, 0.3)
  for (const z of [z0, -z0]) {
    pen.panel([0, 0, z], [side * depth, 0, 0], [0, height, 0], (s, t) => (t % floor < 0.3 ? 0.7 : 0.35), 0.45, 0.4)
    pen.line([0, 0, z], [0, height, z], 1, 0.15)
  }
  if (ledges) for (let y = floor; y < height - 1; y += floor) pen.line([-side * 0.15, y, z0], [-side * 0.15, y, -z0], 0.9, 0.18)
  // Cornice, and equipment on the roof.
  for (const y of [height, height - 0.35]) pen.line([-side * 0.3, y, z0], [-side * 0.3, y, -z0], 1, 0.16)
  if (Math.random() < 0.6) pen.box(side * 2 - 1, side * 2 + 1, height, height + 1.4, -1.6, 1.2, 0.6, 0.25)
  if (shop && Math.random() < 0.8) {
    const start = between(z0 + 0.5, z0 + 2)
    const width = Math.min(length - 3, between(4, 7))
    pen.panel([0, 3, start], [0, 0, width], [-side * 1.4, -0.6, 0], (s) => (s % 0.8 < 0.4 ? 0.95 : 0.5), 0.13, 0.13)
    // A sign hung out over the sidewalk.
    pen.panel([0, 3.5, -z0 - 1.2], [-side * 1, 0, 0], [0, 1.1, 0], 0.95, 0.09, 0.09)
  }
  const [a, b] = side > 0 ? [0.1, depth] : [-depth, -0.1]
  pen.block(a, b, 0, height, z0, -z0, 0.1)
}

/** A house with a gabled roof, a porch and a garage. Its front is at x = 0. */
export function house(pen, side, length = between(10, 13)) {
  const depth = 9
  const wall = Math.random() < 0.45 ? 5.6 : 3.1
  const z0 = -length / 2
  const garage = pick([-1, 1])
  const garageZ = garage * (length / 2 - 2.1)
  const face = (s, t) => {
    const z = s + z0
    if (t < 2.3 && Math.abs(z - garageZ) < 1.5) return t % 0.55 < 0.16 ? 0.95 : 0.5
    if (t < 2.1 && Math.abs(z + garage * 0.4) < 0.5) return 0.95
    const floorY = t % 2.8
    if (floorY > 1 && floorY < 2.1 && Math.abs(((z + 40) % 2.9) - 1.4) < 0.6) return Math.random() < 0.15 ? 0.3 : 0
    return 0.6
  }
  pen.panel([0, 0, z0], [0, 0, length], [0, wall, 0], face, 0.17, 0.2)
  const ridge = wall + 2.5
  for (const z of [z0, -z0]) {
    pen.panel([0, 0, z], [side * depth, 0, 0], [0, wall, 0], 0.45, 0.35, 0.3)
    // The triangle under the roof.
    for (let y = wall; y < ridge; y += 0.3) {
      const half = (depth / 2) * (1 - (y - wall) / 2.5)
      for (let d = -half; d <= half; d += 0.35) pen.dot(side * (depth / 2 + d), y, z, 0.5)
    }
    pen.line([-side * 0.5, wall - 0.25, z], [side * (depth / 2), ridge, z], 1, 0.13)
    pen.solid([side * 0.1, wall, z], [side * depth, wall, z], [side * (depth / 2), ridge - 0.15, z], [side * (depth / 2), ridge - 0.15, z])
  }
  pen.panel([-side * 0.5, wall - 0.25, z0 - 0.3], [0, 0, length + 0.6], [side * (depth / 2 + 0.5), 2.75, 0], 0.6, 0.22, 0.24)
  pen.line([-side * 0.5, wall - 0.25, z0 - 0.3], [-side * 0.5, wall - 0.25, -z0 + 0.3], 1, 0.12)
  pen.line([side * (depth / 2), ridge, z0 - 0.3], [side * (depth / 2), ridge, -z0 + 0.3], 1, 0.12)
  if (Math.random() < 0.6) pen.box(side * 5.2 - 0.4, side * 5.2 + 0.4, ridge - 0.8, ridge + 0.9, 1.4, 2.2, 0.85, 0.16)
  // Porch roof and posts beside the door.
  const porch = -garage * 0.4
  pen.panel([0, 2.6, porch - 1.3], [0, 0, 2.6], [-side * 1.6, -0.15, 0], 0.8, 0.16, 0.18)
  for (const z of [porch - 1.2, porch + 1.2]) pen.pole(-side * 1.5, z, 0, 2.45, 0.07, 0.95)
  const [a, b] = side > 0 ? [0.1, depth] : [-depth, -0.1]
  pen.block(a, b, 0, wall, z0, -z0, 0.1)
  pen.solid([side * 0.1, wall - 0.1, z0], [side * 0.1, wall - 0.1, -z0], [side * (depth / 2), ridge - 0.15, -z0], [side * (depth / 2), ridge - 0.15, z0])
}

export function fence(pen, length) {
  for (let z = -length / 2; z <= length / 2; z += 0.22) pen.line([0, 0.05, z], [0, 1, z], 0.65, 0.17)
  for (const y of [0.3, 0.85]) pen.line([0, y, -length / 2], [0, y, length / 2], 0.8, 0.14)
}

/* Freeway ------------------------------------------------------------------ */

/** Signs over the lanes, from x0 to x1. */
export function gantry(pen, x0, x1) {
  for (const x of [x0, x1]) pen.pole(x, 0, 0, 7.6, 0.2, 0.9, 0.14)
  for (const y of [6.7, 7.6]) for (const z of [-0.4, 0.4]) pen.line([x0, y, z], [x1, y, z], 0.9, 0.12)
  const span = x1 - x0
  for (let x = 0; x < span - 1; x += 1.2) pen.line([x0 + x, 6.7, -0.4], [x0 + x + 1.2, 7.6, -0.4], 0.75, 0.13)
  for (const [center, width] of [[x0 + span * 0.3, 4.4], [x0 + span * 0.74, 3.6]]) {
    // Bright border and rows of lettering on a dimmer face.
    const face = (s, t) => {
      if (s < 0.15 || s > width - 0.15 || t < 0.12 || t > 2.28) return 1
      const text = (t > 0.6 && t < 0.95) || (t > 1.35 && t < 1.75)
      return text && s > 0.5 && s < width - 0.6 && s % 0.42 < 0.3 ? 1 : 0.3
    }
    pen.panel([center - width / 2, 5.9, -0.6], [width, 0, 0], [0, 2.4, 0], face, 0.09, 0.09)
    pen.block(center - width / 2, center + width / 2, 5.9, 8.3, -0.55, -0.4)
  }
}

/** A bridge over the whole road. */
export function overpass(pen, x0, x1, piers) {
  for (const z of [-5, 5]) {
    pen.panel([x0, 5.9, z], [x1 - x0, 0, 0], [0, 1.5, 0], 0.55, 0.26, 0.24)
    pen.line([x0, 5.9, z], [x1, 5.9, z], 1, 0.16)
    pen.line([x0, 7.4, z], [x1, 7.4, z], 1, 0.16)
    pen.line([x0, 8.4, z], [x1, 8.4, z], 0.8, 0.2)
    for (let x = x0; x <= x1; x += 2) pen.line([x, 7.4, z], [x, 8.4, z], 0.8, 0.2)
  }
  pen.panel([x0, 5.9, -5], [x1 - x0, 0, 0], [0, 0, 10], (s, t) => (t % 2.5 < 0.4 ? 0.7 : 0.25), 0.5, 0.5)
  pen.block(x0, x1, 5.95, 7.4, -5, 5)
  for (const x of piers) {
    for (const z of [-3, 3]) {
      pen.pole(x, z, 0, 5.9, 0.5, 0.75, 0.17)
      pen.block(x - 0.35, x + 0.35, 0, 5.9, z - 0.35, z + 0.35)
    }
  }
}

/** A stretch of concrete divider. */
export function divider(pen, length) {
  const outline = [[0.3, 0], [0.28, 0.12], [0.12, 0.38], [0.08, 0.85]]
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      const [[xa, ya], [xb, yb]] = [outline[i], outline[i + 1]]
      pen.panel([side * xa, ya, -length / 2], [0, 0, length], [side * (xb - xa), yb - ya, 0], 0.6, 0.18, 0.12)
    }
    pen.line([side * 0.08, 0.86, -length / 2], [side * 0.08, 0.86, length / 2], 1, 0.13)
  }
  pen.block(-0.1, 0.1, 0, 0.85, -length / 2, length / 2, 0)
}

/** A stretch of metal guard rail. `side` is the side of the road it's on. */
export function guardRail(pen, side, length) {
  for (const [y, out] of [[0.45, 0], [0.53, 0.06], [0.61, 0], [0.69, 0.06], [0.77, 0]]) {
    pen.line([-side * out, y, -length / 2], [-side * out, y, length / 2], 0.85, 0.15)
  }
  for (let z = -length / 2 + 1; z < length / 2; z += 2) pen.line([side * 0.1, 0, z], [side * 0.1, 0.75, z], 0.9, 0.09)
}

export function soundWall(pen, length, height = 4) {
  const face = (s, t) => (s % 4 < 0.25 ? 0.9 : t % 0.8 < 0.12 ? 0.65 : 0.42)
  pen.panel([0, 0, -length / 2], [0, 0, length], [0, height, 0], face, 0.24, 0.24)
  pen.line([0, height, -length / 2], [0, height, length / 2], 1, 0.15)
  pen.solid([0, 0, -length / 2], [0, 0, length / 2], [0, height - 0.05, length / 2], [0, height - 0.05, -length / 2])
}
