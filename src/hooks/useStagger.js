import { useCallback, useRef } from 'react'

/**
 * Lines up <Reveal>s so they start one at a time, `step` ms apart, in page
 * order. Pass the returned function as each one's `stagger`. Items reached later
 * by scrolling only wait for whatever is still in line.
 */
export default function useStagger(step) {
  const waiting = useRef([])
  const nextStart = useRef(0)

  return useCallback(
    (node, show) => {
      waiting.current.push({ node, show })
      if (waiting.current.length > 1) return

      // Observers report in no set order, so gather everything that came into
      // view together, then sort it.
      requestAnimationFrame(() => {
        const batch = waiting.current
        waiting.current = []
        batch.sort((a, b) =>
          a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        )

        const now = performance.now()
        for (const item of batch) {
          const start = Math.max(now, nextStart.current)
          nextStart.current = start + step
          item.show(start - now)
        }
      })
    },
    [step],
  )
}
