import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import ImageSlot from './ImageSlot'

/** Gap between the pointer and the hint, and between the hint and the window edge. */
const OFFSET = 9
const EDGE = 8

/**
 * Small box that follows the mouse, below and to the right of it, while it is
 * over anything with a `data-hint` (text) or `data-hint-image` (an image
 * path, see ImageHint) attribute. Mounted once in Layout. Mouse
 * only: touch has no hover, and screen readers get the same text through
 * aria-description on the element itself.
 */
export default function CursorHint() {
  const [target, setTarget] = useState(null)
  const boxRef = useRef(null)
  const pointer = useRef({ x: 0, y: 0 })

  // Written straight to the DOM so following the mouse doesn't re-render.
  const place = () => {
    const box = boxRef.current
    if (!box) return
    const { x, y } = pointer.current
    const { offsetWidth: width, offsetHeight: height } = box
    const { clientWidth, clientHeight } = document.documentElement

    const left = Math.max(EDGE, Math.min(x + OFFSET, clientWidth - width - EDGE))
    // No room below: sit above the pointer rather than underneath it.
    const fitsBelow = y + OFFSET + height + EDGE <= clientHeight
    const top = fitsBelow ? y + OFFSET : y - OFFSET - height
    box.style.transform = `translate(${left}px, ${top}px)`
  }

  // Runs before paint, so a new hint never flashes in the wrong spot.
  useLayoutEffect(place, [target])

  useEffect(() => {
    const follow = (event) => {
      if (event.pointerType !== 'mouse') return
      pointer.current = { x: event.clientX, y: event.clientY }
      setTarget(event.target.closest?.('[data-hint], [data-hint-image]') ?? null)
      place()
    }
    const hide = () => setTarget(null)

    document.addEventListener('pointermove', follow)
    // Also fires when scrolling moves something new under a still pointer.
    document.addEventListener('pointerover', follow)
    document.addEventListener('click', hide)
    document.documentElement.addEventListener('pointerleave', hide)
    return () => {
      document.removeEventListener('pointermove', follow)
      document.removeEventListener('pointerover', follow)
      document.removeEventListener('click', hide)
      document.documentElement.removeEventListener('pointerleave', hide)
    }
  }, [])

  if (!target) return null
  const { hint: text, hintImage: image, hintAlt: alt } = target.dataset

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[100] w-max max-w-64"
    >
      <div
        key={image ?? text}
        className={`animate-fade-up rounded-sm border border-edge-strong bg-raised text-sm leading-snug text-ink [animation-duration:150ms] ${
          image ? 'overflow-hidden' : 'px-2.5 py-1.5'
        }`}
      >
        {image ? <ImageSlot src={image} alt={alt} className="block aspect-[4/3] w-64" /> : text}
      </div>
    </div>
  )
}
