import { useRef } from 'react'

const CLICKS = 5 // confetti starts on this click, and every one after it
const RESET_MS = 1500 // without a click for this long, the count starts over

/**
 * Something that throws confetti when clicked repeatedly. It's an easter egg, so
 * on purpose it isn't a button: nothing hints that it's clickable.
 */
export default function ConfettiSpot({ pop, className, children }) {
  const count = useRef(0)
  const lastClick = useRef(0)

  const onClick = (event) => {
    const now = performance.now()
    count.current = now - lastClick.current > RESET_MS ? 1 : count.current + 1
    lastClick.current = now
    if (count.current >= CLICKS) pop(event.currentTarget)
  }

  return (
    <span onClick={onClick} className={`touch-manipulation select-none ${className}`}>
      {children}
    </span>
  )
}
