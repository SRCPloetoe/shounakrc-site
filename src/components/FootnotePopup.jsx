import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/** Gap between the marker and the popup, and between the popup and the screen edge. */
const OFFSET = 8
const EDGE = 16

/**
 * Footnote for phones and tablets: an underlined number that opens the note in
 * a small popup beside it. Tapping the number again, tapping elsewhere, or
 * Escape closes it. The popup is positioned on the page rather than the screen,
 * so it scrolls with the text and a long note can always be read in full.
 */
export default function FootnotePopup({ n, children }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)
  const popupRef = useRef(null)
  const toggle = () => setOpen((value) => !value)

  // Runs before paint, so the popup never flashes in the wrong spot.
  useLayoutEffect(() => {
    if (!open) return

    const place = () => {
      const popup = popupRef.current
      const marker = buttonRef.current.getBoundingClientRect()
      const { offsetWidth: width, offsetHeight: height } = popup
      const { clientWidth, clientHeight } = document.documentElement
      const navbar = document.querySelector('header nav')?.getBoundingClientRect().bottom ?? 0

      const center = marker.left + marker.width / 2 - width / 2
      const left = Math.max(EDGE, Math.min(center, clientWidth - width - EDGE))
      const above = marker.top - OFFSET - height
      const fitsBelow = marker.bottom + OFFSET + height + EDGE <= clientHeight
      const top = !fitsBelow && above >= navbar + OFFSET ? above : marker.bottom + OFFSET

      popup.style.left = `${left + window.scrollX}px`
      popup.style.top = `${top + window.scrollY}px`
    }

    place()
    popupRef.current.focus({ preventScroll: true })

    // Follows the marker when the text reflows, such as on rotation.
    const observer = new ResizeObserver(place)
    observer.observe(document.body)
    return () => observer.disconnect()
  }, [open])

  useEffect(() => {
    if (!open) return

    // pointerup rather than pointerdown: a scroll ends in pointercancel, so only
    // a real tap closes the note.
    const onPointerUp = ({ target }) => {
      if (popupRef.current?.contains(target) || buttonRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerup', onPointerUp)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <>
      {/* A span, not a <button>: buttons are laid out as inline blocks, which lets
          the line break between a word and its number. `after` enlarges the tap
          area. */}
      <sup className="ml-0.5 font-mono text-[11px] text-accent">
        <span
          ref={buttonRef}
          role="button"
          tabIndex={0}
          aria-label={`Footnote ${n}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={toggle}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            toggle()
          }}
          className="relative cursor-(--cursor-action) underline underline-offset-2 after:absolute after:-inset-x-2 after:-inset-y-2"
        >
          {n}
        </span>
      </sup>
      {open
        ? createPortal(
            <div
              ref={popupRef}
              role="dialog"
              aria-label={`Footnote ${n}`}
              tabIndex={-1}
              className="animate-fade-up absolute z-30 flex w-80 max-w-[calc(100vw-2rem)] gap-2 rounded-sm border border-edge-strong bg-raised p-4 text-sm leading-relaxed text-muted shadow-2xl outline-none [animation-duration:150ms]"
            >
              <span className="font-mono text-accent">{n}</span>
              <div className="min-w-0 break-words">{children}</div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
