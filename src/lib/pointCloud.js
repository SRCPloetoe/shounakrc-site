// The point cloud behind the home page: a street as the lidar on a car's roof
// would see it, drawn with WebGL. The street (streetScenes.js) is a fixed set of
// points that repeats every LENGTH meters, so driving forward forever only means
// wrapping distances, which the graphics card does.

import { between, createCloud, pick } from './streetModels'
import { EYE, LENGTH, SCENES } from './streetScenes'

const BEHIND = 20 // meters kept behind the car, so objects leave whole
const NAVBAR = 100 // px, with the announcement bar
const FRAME_MS = 1000 / 40

// How far a point can be off in each direction, in meters: a fixed part, and a part
// for every meter of distance.
const NOISE = { near: 0.014, far: 0.001 }

// Seconds for the dots to fade in when the page opens: each waits a random time up
// to `wait`, then takes `fade`.
const ENTER = { wait: 1.2, fade: 1 }

// How the sensor scans: 'pulse' sends waves outward, 'rotate' sweeps around.
const BEAMS = ['pulse', 'rotate']

const POINT = 7 // numbers per point: x, y, dz, anchor, speed, brightness, rank
const SOLID = 5 // the same without the last two

// Places a corner or point on the screen. `anchor` wraps instead of each point,
// so an object never gets split between the two ends of the street.
const PLACE = `
  precision highp float;
  attribute vec3 position;
  attribute vec2 motion;
  uniform float time;
  uniform float drive;
  uniform vec2 size;
  uniform vec2 horizon;
  uniform float focal;

  vec3 placed() {
    float anchor = mod(motion.x + (motion.y - drive) * time + ${BEHIND}.0, ${LENGTH}.0) - ${BEHIND}.0;
    return vec3(position.xy, position.z + anchor);
  }
  vec4 project(vec3 p, float depth) {
    return vec4(
      (2.0 * horizon.x / size.x - 1.0) * p.z + 2.0 * focal * p.x / size.x,
      (1.0 - 2.0 * horizon.y / size.y) * p.z - 2.0 * focal * (${EYE} - p.y) / size.y,
      (1.005 - 1.0025 / max(depth, 0.1)) * p.z,
      p.z
    );
  }
`

const SOLID_VERTEX = `${PLACE}
  void main() {
    vec3 p = placed();
    gl_Position = project(p, p.z);
  }
`
const SOLID_FRAGMENT = 'void main() { gl_FragColor = vec4(0.0); }'

const POINT_VERTEX = `${PLACE}
  attribute vec2 look;
  uniform float scale;
  uniform float age;
  uniform float rotating;
  uniform vec3 base;
  uniform vec3 beam;
  varying vec4 color;

  // Measurement error: a small push in a random direction, larger far away as on a
  // real sensor. "rank" is random, so it gives each point its own direction.
  vec3 noise(float rank, float distance) {
    vec3 direction = fract(sin(rank * vec3(1291.7, 3113.3, 7419.1)) * 4375.85) * 2.0 - 1.0;
    return direction * (${NOISE.near} + ${NOISE.far} * distance);
  }

  void main() {
    vec3 p = placed();
    p += noise(look.y, max(p.z, 0.0));
    // Drawn slightly closer than it is, so an object doesn't hide its own points.
    gl_Position = project(p, p.z * 0.985 - 0.12);

    // Fewer points farther away, where they'd run together.
    float share = min(1.0, pow(30.0 / max(p.z, 1.0), 1.25));
    float shown = clamp((share - look.y) * 8.0 + 0.5, 0.0, 1.0);
    float fade = clamp((p.z - 2.5) / 4.0, 0.0, 1.0) * (1.0 - smoothstep(35.0, 112.0, p.z));

    float delay = fract(look.y * 57.31) * ${ENTER.wait.toFixed(2)};
    fade *= smoothstep(0.0, ${ENTER.fade.toFixed(2)}, age - delay);

    // How long ago the beam passed: meters behind a wave, or radians behind the
    // nearer of two opposite beams. Each leaves a glow that dies away.
    float wave = mod(time * 15.0 - length(p.xz), 45.0);
    float turn = mod(time * 0.8 - atan(p.x, p.z), 3.14159265);
    float lit = rotating > 0.5
      ? 0.75 * exp(-turn * 14.0) + 0.45 * exp(-turn * 2.2)
      : 0.75 * exp(-wave * 0.4) + 0.5 * exp(-wave * 0.11);
    lit = min(1.0, lit);

    float alpha = look.x * fade * shown * mix(0.62, 1.0, lit);
    color = vec4(mix(base, beam, lit) * alpha, alpha);
    gl_PointSize = clamp(17.0 / p.z, 1.0, 2.3) * (1.0 + 0.25 * lit) * scale;
  }
`
const POINT_FRAGMENT = `
  precision mediump float;
  varying vec4 color;
  void main() { gl_FragColor = color; }
`

function createProgram(gl, vertex, fragment) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null

  const uniforms = {}
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < count; i += 1) {
    const { name } = gl.getActiveUniform(program, i)
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  return { program, uniforms, attribute: (name) => gl.getAttribLocation(program, name) }
}

/** Reads a color token as red, green and blue from 0 to 1. It must be six-digit hex. */
function token(name) {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
}

/** The street and beam for this visit: random, or as named in the address (?street=freeway&beam=rotate). */
function choose() {
  const asked = new URLSearchParams(window.location.search)
  const [street, beam] = [asked.get('street'), asked.get('beam')]
  return {
    street: Object.hasOwn(SCENES, street ?? '') ? street : pick(Object.keys(SCENES)),
    beam: BEAMS.includes(beam) ? beam : pick(BEAMS),
  }
}

/**
 * Runs the point cloud on a canvas and returns a function that stops it. With
 * reduced motion on it draws one still frame. Without WebGL it draws nothing.
 */
export function runPointCloud(canvas, { subscribe }) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
  if (!gl) return () => {}

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { street, beam } = choose()
  const cloud = createCloud()
  const drive = SCENES[street](cloud)
  const points = new Float32Array(cloud.points)
  const solids = new Float32Array(cloud.solids)

  let graphics = null
  let width = 0
  let height = 0
  let scale = 1
  let horizon = [0, 0]
  let colors = {}
  let frame = 0
  let last = 0
  // Starts mid-scan, so a still frame shows the beam.
  let time = beam === 'rotate' ? 0.6 : between(1.2, 1.6)

  let age = still ? ENTER.wait + ENTER.fade : 0 // seconds since the page opened

  const setUp = () => {
    const dots = createProgram(gl, POINT_VERTEX, POINT_FRAGMENT)
    const shapes = createProgram(gl, SOLID_VERTEX, SOLID_FRAGMENT)
    graphics = null
    if (!dots || !shapes) return
    const load = (data) => {
      const buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      return buffer
    }
    graphics = { dots, shapes, points: load(points), solids: load(solids) }
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }

  const readColors = () => {
    colors = { base: token('--color-muted'), beam: token('--color-accent') }
  }

  const bind = ({ program, uniforms, attribute }, buffer, stride, layout) => {
    gl.useProgram(program)
    gl.uniform1f(uniforms.time, time)
    gl.uniform1f(uniforms.drive, drive)
    gl.uniform2f(uniforms.size, width, height)
    gl.uniform2f(uniforms.horizon, ...horizon)
    gl.uniform1f(uniforms.focal, Math.min(760, Math.max(420, width * 0.55)))
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    for (const [name, size, offset] of layout) {
      const location = attribute(name)
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, offset * 4)
    }
  }

  const draw = () => {
    if (!graphics || !width || !height) return
    const { dots, shapes } = graphics
    const layout = [['position', 3, 0], ['motion', 2, 3]]

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.depthMask(true)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    // The solids only leave their distance, then the points are checked against it.
    gl.colorMask(false, false, false, false)
    bind(shapes, graphics.solids, SOLID, layout)
    gl.drawArrays(gl.TRIANGLES, 0, solids.length / SOLID)

    gl.colorMask(true, true, true, true)
    gl.depthMask(false)
    bind(dots, graphics.points, POINT, [...layout, ['look', 2, 5]])
    gl.uniform1f(dots.uniforms.scale, scale)
    gl.uniform1f(dots.uniforms.age, age)
    gl.uniform1f(dots.uniforms.rotating, beam === 'rotate' ? 1 : 0)
    gl.uniform3f(dots.uniforms.base, ...colors.base)
    gl.uniform3f(dots.uniforms.beam, ...colors.beam)
    gl.drawArrays(gl.POINTS, 0, points.length / POINT)
    gl.disableVertexAttribArray(dots.attribute('look'))
  }

  const tick = (now) => {
    frame = requestAnimationFrame(tick)
    if (now - last < FRAME_MS - 2) return
    // Capped, so returning to the tab doesn't jump the street forward.
    const passed = Math.min(0.1, (now - last) / 1000)
    time += passed
    age += passed
    last = now
    draw()
  }

  const resizer = new ResizeObserver(() => {
    scale = Math.min(2, window.devicePixelRatio || 1)
    width = canvas.clientWidth
    height = canvas.clientHeight
    // Centered on the home page's buttons, or on the page where they're hidden.
    const target = document.querySelector('[data-road-center]')?.getBoundingClientRect()
    horizon = [
      target?.width ? target.left + target.width / 2 : width / 2,
      // The middle of the screen as the page first loads, below the navbar.
      (document.documentElement.clientHeight + NAVBAR) / 2,
    ]
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    draw()
  })

  // No work while it's scrolled out of view.
  const viewer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting && !still) frame = requestAnimationFrame(tick)
  })

  // The browser can take the graphics card away, for example after sleep.
  const onLost = (event) => {
    event.preventDefault()
    graphics = null
  }
  const onRestored = () => {
    setUp()
    draw()
  }

  setUp()
  readColors()
  const unsubscribe = subscribe(() => {
    readColors()
    draw()
  })
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  resizer.observe(canvas)
  viewer.observe(canvas)

  return () => {
    cancelAnimationFrame(frame)
    resizer.disconnect()
    viewer.disconnect()
    unsubscribe()
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onRestored)
    if (graphics) {
      gl.deleteBuffer(graphics.points)
      gl.deleteBuffer(graphics.solids)
      gl.deleteProgram(graphics.dots.program)
      gl.deleteProgram(graphics.shapes.program)
    }
  }
}
