import { useState } from 'react'
import { shuffle } from '../lib/glows'

// Spacing in px. The content is 1088px wide and every pattern is drawn from the
// page's center, so an eighth of that puts major lines on the content's edges.
const MAJOR = 136
const MINOR = MAJOR / 4
/** Height of the announcement bar and navbar, where the patterns start. */
const TOP = 100

const ISO_WIDTH = MAJOR / 2
const ISO_HEIGHT = ISO_WIDTH / Math.sqrt(3)

const steps = (count) => Array.from({ length: count }, (_, index) => index)

/** Fills the page with a repeating tile. */
function Tiled({ width, height, children }) {
  return (
    <>
      <pattern id="backdrop-tile" y={TOP} width={width} height={height} patternUnits="userSpaceOnUse">
        {children}
      </pattern>
      <rect x="-4000" width="8000" height="100%" fill="url(#backdrop-tile)" />
    </>
  )
}

/** Graph paper, with crosses where the major lines meet. */
function Graph() {
  const lines = [1, 2, 3].map((n) => `M${n * MINOR} 0V${MAJOR}M0 ${n * MINOR}H${MAJOR}`).join('')
  const m = MAJOR
  return (
    <Tiled width={m} height={m}>
      <path className="grid-minor" d={lines} />
      <path className="grid-major" d={`M0 0V${m}M${m} 0V${m}M0 0H${m}M0 ${m}H${m}`} />
      <path
        className="grid-mark"
        d={`M0 0h5M0 0v5M${m} 0h-5M${m} 0v5M0 ${m}h5M0 ${m}v-5M${m} ${m}h-5M${m} ${m}v-5`}
      />
    </Tiled>
  )
}

/** Isometric drafting paper: uprights crossed by lines at 30 degrees. */
function Isometric() {
  const [w, h] = [ISO_WIDTH, ISO_HEIGHT]
  return (
    <Tiled width={w} height={h}>
      <path className="grid-minor" d={`M0 0V${h}M${w} 0V${h}M${w / 2} 0V${h}`} />
      <path className="grid-major" d={`M0 0L${w} ${h}M${w} 0L0 ${h}`} />
    </Tiled>
  )
}

/** Dot paper, with a cross at every fourth dot. */
function Dots() {
  const m = MAJOR
  const half = MINOR / 2
  return (
    <Tiled width={m} height={m}>
      {steps(16).map((n) => (
        <circle
          key={n}
          className="grid-dot"
          cx={half + (n % 4) * MINOR}
          cy={half + Math.floor(n / 4) * MINOR}
          r="1"
        />
      ))}
      <path
        className="grid-mark"
        d={`M0 0h6M0 0v6M${m} 0h-6M${m} 0v6M0 ${m}h6M0 ${m}v-6M${m} ${m}h-6M${m} ${m}v-6`}
      />
    </Tiled>
  )
}

/** Range rings and bearings, like a radar or lidar display. */
function Polar() {
  return (
    <g transform={`translate(0 ${TOP})`}>
      {steps(30).map((n) => (
        <circle key={n} className={n % 2 ? 'grid-major' : 'grid-minor'} r={(n + 1) * (MAJOR / 2)} />
      ))}
      {steps(23).map((n) => {
        const angle = ((n + 1) * Math.PI) / 24
        const from = n % 2 ? MAJOR : MAJOR * 2
        return (
          <line
            key={n}
            className={n % 2 ? 'grid-major' : 'grid-minor'}
            x1={Math.cos(angle) * from}
            y1={Math.sin(angle) * from}
            x2={Math.cos(angle) * 2040}
            y2={Math.sin(angle) * 2040}
          />
        )
      })}
    </g>
  )
}

const PATTERNS = [Graph, Isometric, Dots, Polar]
let queue = []
let previous = null

/** A random pattern, but every one gets a turn before any repeats. */
function nextPattern() {
  if (!queue.length) {
    queue = shuffle(PATTERNS)
    if (queue[0] === previous) queue.reverse()
  }
  previous = queue.shift()
  return previous
}

/** Give it a new `key` to pick another pattern. */
export default function GridPattern() {
  const [Pattern] = useState(() => nextPattern())
  return (
    <svg className="backdrop-grid absolute inset-0 h-full w-full" fill="none">
      {/* A nested svg, because it can start at 50%. */}
      <svg x="50%" className="overflow-visible">
        <Pattern />
      </svg>
    </svg>
  )
}
