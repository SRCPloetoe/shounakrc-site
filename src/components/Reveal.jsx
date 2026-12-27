import { useEffect, useRef } from 'react'
import { revealOnScroll } from '../lib/reveal'

/**
 * Fades + lifts its children into view once, the first time they intersect.
 * Pairs with the .reveal / .is-visible rules in index.css, which no-op under
 * prefers-reduced-motion. Pass `stagger` (from useStagger) to have a group appear
 * one at a time.
 */
export default function Reveal({
  as: Tag = 'div',
  delay = 0,
  stagger,
  className = '',
  children,
  ...rest
}) {
  const ref = useRef(null)

  useEffect(() => {
    if (ref.current) return revealOnScroll(ref.current, { stagger })
  }, [stagger])

  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  )
}
