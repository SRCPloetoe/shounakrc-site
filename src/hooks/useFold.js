import { useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { OPEN_SECTION } from '../lib/sections'

/**
 * State for a part of a blog post that folds. Put `ref` on the element around it
 * and `id` on its <Collapse>.
 */
export default function useFold(startOpen) {
  const [open, setOpen] = useState(startOpen)
  const ref = useRef(null)
  const id = useId()

  // The table of contents opens whatever a heading is folded into before jumping to
  // it. That can't be animated, or the place it's jumping to would still be moving.
  useEffect(() => {
    const node = ref.current
    const show = () => {
      flushSync(() => setOpen(true))
      // Only its own parts, not whatever is moving in the text.
      const parts = node.querySelectorAll(
        ':scope > *, :scope > div > *, :scope > div > [data-details-outline] > *',
      )
      parts.forEach((part) => part.getAnimations().forEach((animation) => animation.finish()))
    }
    node.addEventListener(OPEN_SECTION, show)
    return () => node.removeEventListener(OPEN_SECTION, show)
  }, [])

  return { ref, id, open, toggle: () => setOpen((value) => !value) }
}
