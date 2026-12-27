import { useEffect } from 'react'

/**
 * Freezes background scrolling while a modal is open. The lock goes on <html>,
 * not <body>: index.css sets overflow-x on both, and then the browser scrolls the
 * page by <html>'s overflow alone.
 */
export default function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return

    const root = document.documentElement
    const previous = root.style.overflow
    const scrollbar = window.innerWidth - root.clientWidth

    root.style.overflow = 'hidden'
    // Compensate for the vanished scrollbar so the page doesn't shift.
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`

    return () => {
      root.style.overflow = previous
      // Only if this added it: an image can open over a project's popup.
      if (scrollbar > 0) document.body.style.paddingRight = ''
    }
  }, [locked])
}
