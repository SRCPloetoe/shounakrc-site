import { useEffect, useMemo, useState } from 'react'

const CYCLE_MS = 2600

/** Devanagari and Bengali: their letters look smaller than Latin at one size. */
const INDIC = /[\u0900-\u09ff]/

/** Fisher-Yates, so the order differs on every page load. */
function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/**
 * Renders an optional `prefix` followed by a term that cycles through `terms`,
 * in a random order unless `randomize` is false.
 *
 * Every term is rendered into the same CSS grid cell, with the inactive ones
 * hidden via `visibility` so they still contribute to layout. That sizes the
 * box to the widest and tallest term at the current viewport width, so the
 * line never reflows mid-cycle — and terms stay free to wrap, which matters on
 * phones, where a long term can be wider than the screen.
 */
export default function RotatingText({ prefix, terms, randomize = true, className = '' }) {
  const order = useMemo(() => (randomize ? shuffle(terms) : [...terms]), [terms, randomize])
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (order.length < 2) return

    const timer = window.setInterval(() => {
      setVisible(false)
      window.setTimeout(() => {
        setIndex((value) => (value + 1) % order.length)
        setVisible(true)
      }, 220)
    }, CYCLE_MS)

    return () => window.clearInterval(timer)
  }, [order])

  const current = order[index]

  return (
    <p className={`font-display text-xl leading-snug sm:text-2xl ${className}`}>
      {prefix ? <span className="text-muted">{prefix} </span> : null}
      <span className="inline-grid max-w-full items-baseline align-baseline">
        {order.map((term) => {
          const isCurrent = term === current
          return (
            <span
              key={term}
              aria-hidden={isCurrent ? undefined : 'true'}
              className={`col-start-1 row-start-1 text-accent transition-all duration-200 ${
                isCurrent && visible
                  ? 'translate-y-0 opacity-100'
                  : '-translate-y-1 opacity-0'
              } ${isCurrent ? '' : 'invisible'} ${INDIC.test(term) ? 'text-[1.12em]' : ''}`}
            >
              {term}
            </span>
          )
        })}
      </span>
    </p>
  )
}
