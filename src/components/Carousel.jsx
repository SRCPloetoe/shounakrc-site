import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import Collapse from './Collapse'
import Icon from './Icon'
import ImageSlot from './ImageSlot'

const AUTOPLAY_MS = 5000
const SLIDE_MS = 500

/**
 * Where each slide sits in the row, so the images loop: past the last one comes
 * the first, and before the first comes the last. Slides that would be out of
 * sight move to the other end to fill the stretch being shown, from `from` to
 * `index`, plus a neighbor on each side when there are enough images.
 */
function placeSlides(count, index, from) {
  let low = Math.min(Math.floor(from), index)
  let high = Math.max(Math.ceil(from), index)
  if (low === index && high - low + 1 < count) low -= 1
  if (high === index && high - low + 1 < count) high += 1

  return Array.from({ length: count }, (_, slide) => {
    if (slide > high && slide - count >= low) return slide - count
    if (slide < low && slide + count <= high) return slide + count
    return slide
  })
}

/**
 * Horizontal image carousel used by the hero, the project cards, and the
 * project modal. Slides are 4:3 landscape, and loop in both directions.
 *
 * Autoplay (opt-in) pauses on hover, on focus, while the tab is hidden, and is
 * disabled outright under prefers-reduced-motion. `captionsOpen` folds the caption
 * away without removing it.
 */
export default function Carousel({
  images = [],
  autoplay = false,
  showCaptions = false,
  compact = false, // for articles and Home: dots over the image, tighter captions
  captionGap = 'mt-2', // above a compact caption
  captionLines = 2, // room kept under a compact image, so changing captions don't move the page
  fitCaptions = false, // keep room for the longest caption instead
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
  // `from` is where the row slides from to reach `index`. It's a fraction when
  // the last move was interrupted, and outside the row when looping around.
  const [{ index, from }, setMove] = useState(() => {
    const start =
      !randomStartMax || count === 0 ? 0 : Math.floor(Math.random() * Math.min(randomStartMax, count))
    return { index: start, from: start }
  })
  const trackRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const [playing, setPlaying] = useState(autoplay)
  const dragStart = useRef(null)
  const labelId = useId()

  // `target` may be one past either end, which loops around.
  const go = useCallback(
    (target) => {
      const track = trackRef.current
      if (!track || count === 0) return
      const next = ((target % count) + count) % count
      const shown = -new DOMMatrix(getComputedStyle(track).transform).m41 / (track.offsetWidth || 1)
      const start = shown + next - target
      setMove({ index: next, from: Math.max(next - count + 1, Math.min(next + count - 1, start)) })
    },
    [count],
  )
  const prev = useCallback(() => go(index - 1), [go, index])
  const next = useCallback(() => go(index + 1), [go, index])

  useLayoutEffect(() => {
    if (from === index || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const slide = trackRef.current?.animate(
      [{ transform: `translateX(${-from * 100}%)` }, { transform: `translateX(${-index * 100}%)` }],
      { duration: SLIDE_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
    return () => slide?.cancel()
  }, [index, from])

  // Advance on a timer while playing and not paused.
  useEffect(() => {
    if (!playing || paused || count < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setTimeout(next, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [playing, paused, count, next])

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
  const places = placeSlides(count, index, from)

  const dots =
    showDots && count > 1 ? (
      <div
        className={`flex items-center justify-center gap-1.5 ${
          compact
            ? 'absolute bottom-2 left-1/2 -translate-x-1/2 rounded-sm border border-edge bg-ground/80 px-2 py-1.5'
            : 'mt-3 flex-wrap'
        }`}
      >
        {images.map((image, dotIndex) => (
          <button
            key={image.src ?? dotIndex}
            type="button"
            onClick={() => go(dotIndex)}
            aria-label={`Go to image ${dotIndex + 1}`}
            aria-current={dotIndex === index}
            className={`h-1.5 rounded-xs transition-all duration-200 ${
              dotIndex === index ? 'w-5 bg-accent' : `w-1.5 hover:bg-muted ${compact ? 'bg-faint' : 'bg-edge-strong'}`
            }`}
          />
        ))}
      </div>
    ) : null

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
          ref={trackRef}
          className="relative h-full w-full"
          style={{ transform: `translateX(${-index * 100}%)` }}
        >
          {images.map((image, imageIndex) => (
            <div
              key={image.src ?? imageIndex}
              className="absolute inset-y-0 w-full"
              style={{ left: `${places[imageIndex] * 100}%` }}
            >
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

        {compact ? dots : null}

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
          <p
            className={`text-sm text-muted ${fitCaptions ? 'grid' : ''} ${
              compact ? `${captionGap} leading-snug` : 'mt-3 min-h-[2.5rem] leading-relaxed'
            }`}
            style={compact ? { minHeight: `${captionLines}lh` } : undefined}
          >
            {fitCaptions
              ? images.map((image, imageIndex) => (
                  <span
                    key={image.src ?? imageIndex}
                    aria-hidden={imageIndex !== index}
                    className={`col-start-1 row-start-1 ${imageIndex === index ? '' : 'invisible'}`}
                  >
                    {image.caption}
                  </span>
                ))
              : current.caption}
          </p>
        </Collapse>
      ) : null}

      {compact ? null : dots}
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
