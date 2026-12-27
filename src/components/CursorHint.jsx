import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import ImageSlot from './ImageSlot'

/** Gap between the pointer and the hint, and between the hint and the window edge. */
const OFFSET = 9
const EDGE = 8

/** How long a tapped hint takes to fade out, matching --animate-fade-down. */
const LEAVE_MS = 150

/**
 * Small box that follows the mouse, below and to the right of it, while it is
 * over anything with a `data-hint` (text) or `data-hint-image` (an image
 * path, see ImageHint) attribute. Mounted once in Layout. Touch
 * has no hover, so there it only appears for elements that also have
 * `data-hint-tap`: tapping one shows its hint just below it, until a tap elsewhere
 * or a scroll. Screen readers get the same text through aria-description on the
 * element itself.
 */
export default function CursorHint() {
  const [target, setTarget] = useState(null)
  const [leaving, setLeaving] = useState(false)
  const boxRef = useRef(null)
  const pointer = useRef({ x: 0, y: 0, top: 0 }) // `top` is what to clear when there's no room below

  // Written straight to the DOM so following the mouse doesn't re-render.
  const place = () => {
    const box = boxRef.current
    if (!box) return
    const { x, y, top: clear } = pointer.current
    const { offsetWidth: width, offsetHeight: height } = box
    const { clientWidth, clientHeight } = document.documentElement

    const left = Math.max(EDGE, Math.min(x + OFFSET, clientWidth - width - EDGE))
    // No room below: sit above the pointer (or tapped element) instead of over it.
    const fitsBelow = y + OFFSET + height + EDGE <= clientHeight
    const top = fitsBelow ? y + OFFSET : clear - OFFSET - height
    box.style.transform = `translate(${left}px, ${top}px)`
  }

  // Runs before paint, so a new hint never flashes in the wrong spot.
  useLayoutEffect(place, [target])

  useEffect(() => {
    const follow = (event) => {
      if (event.pointerType !== 'mouse') return
      pointer.current = { x: event.clientX, y: event.clientY, top: event.clientY }
      show(event.target.closest?.('[data-hint], [data-hint-image]') ?? null)
      place()
    }
    let timer = 0
    const show = (element) => {
      window.clearTimeout(timer)
      setLeaving(false)
      setTarget(element)
    }
    const hide = () => show(null)
    // For taps: with a mouse, a hint that lingers would get in the way.
    const fadeOut = () => {
      window.clearTimeout(timer)
      setLeaving(true)
      timer = window.setTimeout(hide, LEAVE_MS)
    }

    // A scroll ends in pointercancel, so a pointerup from a finger is a real tap.
    let tapped = false
    const tap = (event) => {
      tapped = event.pointerType !== 'mouse'
      if (!tapped) return
      const element = event.target.closest?.('[data-hint-tap]')
      if (!element) return fadeOut()
      const box = element.getBoundingClientRect()
      pointer.current = { x: box.left - OFFSET, y: box.bottom, top: box.top }
      show(element)
      place()
    }
    // The click that follows a tap mustn't close what the tap just opened.
    const onClick = () => {
      if (!tapped) hide()
    }
    // Lifting a finger counts as leaving the page too.
    const onLeave = (event) => {
      if (event.pointerType === 'mouse') hide()
    }
    const onScroll = () => {
      if (!tapped) return
      tapped = false // once is enough, since scrolling fires this constantly
      fadeOut()
    }

    document.addEventListener('pointermove', follow)
    // Also fires when scrolling moves something new under a still pointer.
    document.addEventListener('pointerover', follow)
    document.addEventListener('pointerup', tap)
    document.addEventListener('click', onClick)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('pointermove', follow)
      document.removeEventListener('pointerover', follow)
      document.removeEventListener('pointerup', tap)
      document.removeEventListener('click', onClick)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.removeEventListener('pointerleave', onLeave)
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
        className={`rounded-sm border border-edge-strong bg-raised text-sm leading-snug text-ink [animation-duration:150ms] ${
          leaving ? 'animate-fade-down' : 'animate-fade-up'
        } ${
          image ? 'overflow-hidden' : 'px-2.5 py-1.5'
        }`}
      >
        {image ? <ImageSlot src={image} alt={alt} className="block aspect-[4/3] w-64" /> : text}
      </div>
    </div>
  )
}
