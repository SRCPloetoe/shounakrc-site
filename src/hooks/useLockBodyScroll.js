import { useEffect } from 'react'

/** Freezes background scrolling while a modal is open. */
export default function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return

    const previous = document.body.style.overflow
    const scrollbar = window.innerWidth - document.documentElement.clientWidth

    document.body.style.overflow = 'hidden'
    // Compensate for the vanished scrollbar so the page doesn't shift.
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`

    return () => {
      document.body.style.overflow = previous
      document.body.style.paddingRight = ''
    }
  }, [locked])
}
