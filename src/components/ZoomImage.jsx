import { useRef, useState } from 'react'
import ImageSlot from './ImageSlot'
import Lightbox from './Lightbox'
import useMediaQuery from '../hooks/useMediaQuery'

/**
 * An ImageSlot that opens full screen when clicked, on desktop. `caption` is shown
 * under it there. A missing image has nothing to open.
 */
export default function ZoomImage({ caption, ...image }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)

  if (!isDesktop) return <ImageSlot {...image} />

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (buttonRef.current.querySelector('img')) setOpen(true)
        }}
        aria-haspopup="dialog"
        aria-description="Opens full screen"
        className="block max-w-full"
      >
        <ImageSlot {...image} />
      </button>

      {open ? (
        <Lightbox label={image.alt || 'Image'} caption={caption} onClose={() => setOpen(false)}>
          <ImageSlot src={image.src} alt={image.alt} className="h-full w-full bg-transparent!" />
        </Lightbox>
      ) : null}
    </>
  )
}
