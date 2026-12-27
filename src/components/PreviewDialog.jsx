import { useLayoutEffect, useRef, useState } from 'react'
import useLockBodyScroll from '../hooks/useLockBodyScroll'

/**
 * Popup shown before a preview post. The button only works once the box is ticked.
 * Escape or a click outside closes it. A <dialog>, so the browser keeps the keyboard
 * inside it and gives focus back afterwards.
 */
export default function PreviewDialog({ onConfirm, onClose }) {
  const [checked, setChecked] = useState(false)
  const dialogRef = useRef(null)

  useLockBodyScroll(true)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-label="Preview article"
      aria-describedby="preview-notice"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="animate-fade-up m-auto w-[calc(100%-2rem)] max-w-md rounded-sm border border-edge-strong bg-panel text-ink shadow-2xl backdrop:bg-ground/80 backdrop:backdrop-blur-sm"
    >
      {/* The padding is in here, so a click on it doesn't count as outside. */}
      <div className="p-5 sm:p-6">
        <p id="preview-notice" className="leading-relaxed">
          The article you&apos;re about to access is a preview. This means that it may include
          unfinished or unverified content.
        </p>

        <label className="mt-4 inline-flex cursor-(--cursor-action) items-center gap-2.5 text-muted">
          <input
            type="checkbox"
            checked={checked}
            onChange={(event) => setChecked(event.target.checked)}
            className="h-4 w-4 shrink-0 cursor-(--cursor-action) accent-accent"
          />
          I acknowledge this.
        </label>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            disabled={!checked}
            onClick={onConfirm}
            className="rounded-sm border border-accent bg-cta px-4 py-2 font-display text-sm font-semibold text-cta-ink transition-colors duration-200 hover:bg-cta-hover disabled:cursor-not-allowed disabled:border-edge-strong disabled:bg-edge disabled:text-faint"
          >
            Preview
          </button>
        </div>
      </div>
    </dialog>
  )
}
