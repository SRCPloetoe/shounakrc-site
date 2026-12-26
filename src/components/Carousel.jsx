import { useCallback, useEffect, useId, useRef, useState } from 'react'
import Collapse from './Collapse'
import Icon from './Icon'
import ImageSlot from './ImageSlot'

const AUTOPLAY_MS = 5000

/**
 * Horizontal image carousel used by the hero, the project cards, and the
 * project modal. Slides are 4:3 landscape.
 *
 * Autoplay (opt-in) pauses on hover, on focus, while the tab is hidden, and is
 * disabled outright under prefers-reduced-motion. `captionsOpen` folds the caption
 * away without removing it.
 */
export default function Carousel({
  images = [],
  autoplay = false,
  showCaptions = false,
  captionsOpen = true,
  showArrows = true,
  showDots = true,
  showCounter = false,
  className = '',
  rounded = 'rounded-sm',
  aspect = '4/3',
  frameRef,
  randomStartMax,
}) {
  const count = images.length

  // Only when a caller opts in (e.g. the home hero) — picks once per mount,
  // among the first `randomStartMax` slides, and advances normally from there.
  const [index, setIndex] = useState(() => {
    if (!randomStartMax || count === 0) return 0
    return Math.floor(Math.random() * Math.min(randomStartMax, count))
  })
  const [paused, setPaused] = useState(false)
  const [playing, setPlaying] = useState(autoplay)
  const dragStart = useRef(null)
  const labelId = useId()
  const go = useCallback((next) => setIndex(((next % count) + count) % count), [count])
  const prev = useCallback(() => go(index - 1), [go, index])
  const next = useCallback(() => go(index + 1), [go, index])

  // Advance on a timer while playing and not paused.
  useEffect(() => {
    if (!playing || paused || count < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(() => setIndex((value) => (value + 1) % count), AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [playing, paused, count])

  // Don't animate against a tab nobody is looking at.
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      prev()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
    }
  }

  const onPointerDown = (event) => {
    dragStart.current = event.clientX
  }

  const onPointerUp = (event) => {
    if (dragStart.current === null) return
    const delta = event.clientX - dragStart.current
    dragStart.current = null
    if (Math.abs(delta) < 40) return
    if (delta < 0) next()
    else prev()
  }

  const onPointerCancel = () => {
    dragStart.current = null
  }

  if (count === 0) {
    return (
      <div ref={frameRef} className={`w-full ${className}`} style={{ aspectRatio: aspect }}>
        <ImageSlot className="h-full w-full" />
      </div>
    )
  }

  const current = images[index]

  return (
    <div
      className={`group/carousel relative ${className}`}
      role="group"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      tabIndex={0}
    >
      <span id={labelId} className="sr-only">
        Image carousel, {count} images
      </span>

      <div
        ref={frameRef}
        className={`relative w-full touch-pan-y overflow-hidden border border-edge bg-panel select-none ${rounded}`}
        style={{ aspectRatio: aspect }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div
          className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {images.map((image, imageIndex) => (
            <div key={image.src ?? imageIndex} className="h-full w-full shrink-0">
              <ImageSlot src={image.src} alt={image.alt ?? image.caption ?? ''} className="h-full w-full" />
            </div>
          ))}
        </div>

        {showArrows && count > 1 ? (
          <>
            <CarouselButton side="left" onClick={prev} label="Previous image" />
            <CarouselButton side="right" onClick={next} label="Next image" />
          </>
        ) : null}

        {showCounter && count > 1 ? (
          <span className="absolute right-2 bottom-2 rounded-sm border border-edge bg-ground/80 px-1.5 py-0.5 font-mono text-[11px] text-muted">
            {index + 1}/{count}
          </span>
        ) : null}

        {autoplay && count > 1 ? (
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            className="absolute bottom-2 left-2 rounded-sm border border-edge bg-ground/80 p-1.5 text-muted opacity-0 transition-opacity duration-200 group-hover/carousel:opacity-100 focus-visible:opacity-100"
          >
            <Icon
              name={playing ? 'pause' : 'play'}
              className="h-3.5 w-3.5"
              title={playing ? 'Pause slideshow' : 'Play slideshow'}
            />
          </button>
        ) : null}
      </div>

      {showCaptions ? (
        <Collapse open={captionsOpen}>
          <p className="mt-3 min-h-[2.5rem] text-sm leading-relaxed text-muted">{current.caption}</p>
        </Collapse>
      ) : null}

      {showDots && count > 1 ? (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          {images.map((image, dotIndex) => (
            <button
              key={image.src ?? dotIndex}
              type="button"
              onClick={() => go(dotIndex)}
              aria-label={`Go to image ${dotIndex + 1}`}
              aria-current={dotIndex === index}
              className={`h-1.5 rounded-xs transition-all duration-200 ${
                dotIndex === index ? 'w-5 bg-accent' : 'w-1.5 bg-edge-strong hover:bg-muted'
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function CarouselButton({ side, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`absolute top-1/2 -translate-y-1/2 ${
        side === 'left' ? 'left-2' : 'right-2'
      } rounded-sm border border-edge bg-ground/75 p-1.5 text-muted opacity-0 transition-all duration-200 hover:text-ink group-hover/carousel:opacity-100 focus-visible:opacity-100`}
    >
      <Icon name={side === 'left' ? 'chevronLeft' : 'chevronRight'} className="h-4 w-4" title={label} />
    </button>
  )
}
