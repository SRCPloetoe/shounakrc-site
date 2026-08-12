import { useEffect, useMemo, useState } from 'react'

const CYCLE_MS = 2600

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
 * Renders `prefix` followed by a term that cycles through `terms` in a random
 * order. The width is reserved by an invisible copy of the longest term so the
 * line never reflows mid-cycle.
 */
export default function RotatingText({ prefix, terms, className = '' }) {
  const order = useMemo(() => shuffle(terms), [terms])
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

  const longest = useMemo(
    () => terms.reduce((best, term) => (term.length > best.length ? term : best), ''),
    [terms],
  )

  return (
    <p className={`font-display text-xl leading-snug sm:text-2xl ${className}`}>
      <span className="text-muted">{prefix} </span>
      <span className="relative inline-block align-bottom">
        {/* Sets the box width to the widest term; never shown. */}
        <span aria-hidden="true" className="invisible whitespace-nowrap">
          {longest}
        </span>
        <span
          aria-live="polite"
          className={`absolute inset-0 whitespace-nowrap text-accent transition-all duration-200 ${
            visible ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
          }`}
        >
          {order[index]}
        </span>
      </span>
    </p>
  )
}
