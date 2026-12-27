import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'
import useLockBodyScroll from '../hooks/useLockBodyScroll'

const OPEN_MS = 220
const CLOSE_MS = 160

/** Whether a click landed on the picture itself, not the empty space beside it. */
function isOnPicture(image, { clientX, clientY }) {
  const box = image.getBoundingClientRect()
  const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
  return (
    Math.abs(clientX - (box.left + box.width / 2)) <= (image.naturalWidth * scale) / 2 &&
    Math.abs(clientY - (box.top + box.height / 2)) <= (image.naturalHeight * scale) / 2
  )
}

/**
 * Popup covering the whole window, for one image (ZoomImage) or a carousel
 * (Carousel). `children` is the picture area, `caption` goes under it and
 * `controls` under that. Escape, the X, or a click beside the picture closes it.
 *
 * It's a <dialog>, so the browser keeps the keyboard inside it, puts it over
 * everything else, and gives focus back afterwards.
 */
export default function Lightbox({ label, caption, controls, onClose, children }) {
  const dialogRef = useRef(null)
  const stageRef = useRef(null)
  const closing = useRef(false)

  useLockBodyScroll(true)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    closing.current = false
    dialog.showModal()
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const timing = { duration: OPEN_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      dialog.animate({ opacity: [0, 1] }, timing)
      stageRef.current.animate({ transform: ['scale(0.95)', 'none'] }, timing)
    }
    return () => dialog.close()
  }, [])

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose()
      return
    }
    const timing = { duration: CLOSE_MS, easing: 'ease-in', fill: 'forwards' }
    stageRef.current.animate({ transform: ['none', 'scale(0.97)'] }, timing)
    dialogRef.current.animate({ opacity: [1, 0] }, timing).onfinish = onClose
  }, [onClose])

  // Before anything else hears it, so Escape doesn't also close a project's popup
  // this was opened from.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopImmediatePropagation()
      close()
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [close])

  const onClick = ({ target, clientX, clientY }) => {
    if (target.closest('button, a, [data-lightbox-text]')) return
    if (target.matches('img') && isOnPicture(target, { clientX, clientY })) return
    close()
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-label={label}
      tabIndex={-1}
      onClick={onClick}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      className="m-0 flex h-dvh max-h-none w-screen max-w-none flex-col overflow-hidden bg-ground p-4 text-ink outline-none backdrop:bg-transparent"
    >
      <div ref={stageRef} className="relative min-h-0 flex-1">
        {children}
      </div>

      {caption ? (
        <div
          data-lightbox-text=""
          className="mx-auto mt-3 max-h-[25dvh] max-w-3xl shrink-0 overflow-y-auto text-center text-sm leading-relaxed text-muted"
        >
          {caption}
        </div>
      ) : null}

      {controls ? <div className="mt-3 shrink-0">{controls}</div> : null}

      <button
        type="button"
        onClick={close}
        autoFocus
        className="absolute top-4 right-4 rounded-sm border border-edge bg-ground/80 p-2 text-muted transition-colors duration-200 hover:text-accent"
      >
        <Icon name="close" className="h-5 w-5" title="Close" />
      </button>
    </dialog>,
    document.body,
  )
}
