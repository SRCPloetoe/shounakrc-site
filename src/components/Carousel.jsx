import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import Collapse from './Collapse'
import Icon from './Icon'
import ImageSlot from './ImageSlot'
import Lightbox from './Lightbox'
import useMediaQuery from '../hooks/useMediaQuery'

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
 *
 * On desktop, clicking an image opens the carousel full screen (`zoom={false}` turns
 * that off). Both are this one component, so they're always on the same image.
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
  zoom = true,
}) {
  const count = images.length

  // Only when a caller opts in (e.g. the home hero) — picks once per mount,
  // among the first `randomStartMax` slides, and advances normally from there.
  // `from` is where the row slides from to reach `index`. It's a fraction when
  // the last move was interrupted, and outside the row when looping around.
  const [move, setMove] = useState(() => {
    const start =
      !randomStartMax || count === 0 ? 0 : Math.floor(Math.random() * Math.min(randomStartMax, count))
    return { index: start, from: start }
  })
  const { index } = move
  const rootRef = useRef(null)
  const trackRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const [playing, setPlaying] = useState(autoplay)
  const dragStart = useRef(null)
  const dragged = useRef(false)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const canZoom = zoom && isDesktop
  const [zoomOpen, setZoomOpen] = useState(false)
  const zoomed = zoomOpen && canZoom
  // Full screen starts paused, so the image someone opened stays put, without
  // pausing the carousel on the page for good.
  const [held, setHeld] = useState(false)
  const running = playing && !(zoomed && held)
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

  // Advance on a timer while playing and not paused.
  useEffect(() => {
    if (!running || (paused && !zoomed) || count < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setTimeout(next, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [running, paused, zoomed, count, next])

  // Don't animate against a tab nobody is looking at.
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const togglePlaying = () => {
    setPlaying(!running)
    setHeld(false)
  }

  const openZoom = () => {
    setHeld(true)
    setZoomOpen(true)
  }
  const closeZoom = useCallback(() => {
    setZoomOpen(false)
    // Focus comes back here, which would otherwise count as someone using it.
    requestAnimationFrame(() => setPaused(Boolean(rootRef.current?.matches(':hover'))))
  }, [])

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && canZoom && event.target === event.currentTarget) {
      event.preventDefault()
      openZoom()
    }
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
    dragged.current = false
    dragStart.current = event.clientX
  }

  const onPointerUp = (event) => {
    if (dragStart.current === null) return
    const delta = event.clientX - dragStart.current
    dragStart.current = null
    dragged.current = Math.abs(delta) > 8
    if (Math.abs(delta) < 40) return
    if (delta < 0) next()
    else prev()
  }

  const onPointerCancel = () => {
    dragStart.current = null
  }

  // The click that ends a drag isn't meant as one.
  const onClickCapture = (event) => {
    if (dragged.current) event.stopPropagation()
    dragged.current = false
  }
  const dragHandlers = { onPointerDown, onPointerUp, onPointerCancel, onClickCapture }

  if (count === 0) {
    return (
      <div ref={frameRef} className={`w-full ${className}`} style={{ aspectRatio: aspect }}>
        <ImageSlot className="h-full w-full" />
      </div>
    )
  }

  const current = images[index]

  const renderDots = (className, idle) =>
    showDots && count > 1 ? (
      <div className={`flex items-center justify-center gap-1.5 ${className}`}>
        {images.map((image, dotIndex) => (
          <button
            key={image.src ?? dotIndex}
            type="button"
            onClick={() => go(dotIndex)}
            aria-label={`Go to image ${dotIndex + 1}`}
            aria-current={dotIndex === index}
            className={`h-1.5 rounded-xs transition-all duration-200 ${
              dotIndex === index ? 'w-5 bg-accent' : `w-1.5 hover:bg-muted ${idle}`
            }`}
          />
        ))}
      </div>
    ) : null
  const dots = compact
    ? renderDots(
        'absolute bottom-2 left-1/2 -translate-x-1/2 rounded-sm border border-edge bg-ground/80 px-2 py-1.5',
        'bg-faint',
      )
    : renderDots('mt-3 flex-wrap', 'bg-edge-strong')

  // Every caption at once, with only the current one showing, so they all take up
  // as much room as the longest.
  const stackedCaptions = images.map((image, imageIndex) => (
    <span
      key={image.src ?? imageIndex}
      aria-hidden={imageIndex !== index}
      className={`col-start-1 row-start-1 ${imageIndex === index ? '' : 'invisible'}`}
    >
      {image.caption}
    </span>
  ))

  const playButton = (className) =>
    autoplay && count > 1 ? (
      <button
        type="button"
        onClick={togglePlaying}
        className={`rounded-sm border border-edge bg-ground/80 p-1.5 text-muted ${className}`}
      >
        <Icon
          name={running ? 'pause' : 'play'}
          className="h-3.5 w-3.5"
          title={running ? 'Pause slideshow' : 'Play slideshow'}
        />
      </button>
    ) : null

  return (
    <div
      ref={rootRef}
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
        Image carousel, {count} images{canZoom ? '. Press Enter for full screen' : ''}
      </span>

      <div
        ref={frameRef}
        className={`relative w-full touch-pan-y overflow-hidden border border-edge bg-panel select-none ${rounded}`}
        style={{ aspectRatio: aspect }}
        {...dragHandlers}
      >
        <Slides
          images={images}
          move={move}
          trackRef={trackRef}
          onClick={
            canZoom ? ({ target }) => (target.matches('img') ? openZoom() : undefined) : undefined
          }
        />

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

        {playButton(
          'absolute bottom-2 left-2 opacity-0 transition-opacity duration-200 group-hover/carousel:opacity-100 focus-visible:opacity-100',
        )}
      </div>

      {showCaptions ? (
        <Collapse open={captionsOpen}>
          <p
            className={`text-sm text-muted ${fitCaptions ? 'grid' : ''} ${
              compact ? `${captionGap} leading-snug` : 'mt-3 min-h-[2.5rem] leading-relaxed'
            }`}
            style={compact ? { minHeight: `${captionLines}lh` } : undefined}
          >
            {fitCaptions ? stackedCaptions : current.caption}
          </p>
        </Collapse>
      ) : null}

      {compact ? null : dots}

      {zoomed ? (
        <Lightbox
          label={`Image carousel, ${count} images`}
          onClose={closeZoom}
          caption={
            images.some((image) => image.caption) ? (
              <p className="grid" aria-live="polite">
                {stackedCaptions}
              </p>
            ) : null
          }
          controls={
            count > 1 && (showDots || showCounter || autoplay) ? (
              <div className="grid min-h-7 grid-cols-[1fr_auto_1fr] items-center gap-4">
                <div className="flex">{playButton('transition-colors duration-200 hover:text-ink')}</div>
                <div>{renderDots('flex-wrap', 'bg-faint')}</div>
                {showCounter ? (
                  <span className="justify-self-end font-mono text-xs text-muted">
                    {index + 1}/{count}
                  </span>
                ) : null}
              </div>
            ) : null
          }
        >
          <div className="h-full touch-pan-y overflow-hidden select-none" {...dragHandlers}>
            <Slides images={images} move={move} imageClassName="bg-transparent!" />
          </div>
          {showArrows && count > 1 ? (
            <>
              <CarouselButton side="left" onClick={prev} label="Previous image" large />
              <CarouselButton side="right" onClick={next} label="Next image" large />
            </>
          ) : null}
        </Lightbox>
      ) : null}
    </div>
  )
}

/** The row of images, sliding to `move.index`. The page and full screen each have one. */
function Slides({ images, move, trackRef, imageClassName = '', onClick }) {
  const ownRef = useRef(null)
  const ref = trackRef ?? ownRef
  const shownMove = useRef(move)
  const { index, from } = move
  const places = placeSlides(images.length, index, from)

  useLayoutEffect(() => {
    // Full screen opens on the current image, without replaying the last slide.
    if (shownMove.current === move) return
    shownMove.current = move
    if (from === index || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const slide = ref.current?.animate(
      [{ transform: `translateX(${-from * 100}%)` }, { transform: `translateX(${-index * 100}%)` }],
      { duration: SLIDE_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
    return () => slide?.cancel()
  }, [move, index, from, ref])

  return (
    <div
      ref={ref}
      onClick={onClick}
      className={`relative h-full w-full ${onClick ? '[&_img]:cursor-(--cursor-action)' : ''}`}
      style={{ transform: `translateX(${-index * 100}%)` }}
    >
      {images.map((image, imageIndex) => (
        <div
          key={image.src ?? imageIndex}
          className="absolute inset-y-0 w-full"
          style={{ left: `${places[imageIndex] * 100}%` }}
        >
          <ImageSlot
            src={image.src}
            alt={image.alt ?? image.caption ?? ''}
            className={`h-full w-full ${imageClassName}`}
          />
        </div>
      ))}
    </div>
  )
}

/** `large` is for full screen, where it's always showing. */
function CarouselButton({ side, onClick, label, large = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`absolute top-1/2 -translate-y-1/2 rounded-sm border border-edge bg-ground/75 text-muted transition-all duration-200 hover:text-ink ${
        large
          ? `p-2.5 ${side === 'left' ? 'left-0' : 'right-0'}`
          : `p-1.5 opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 ${side === 'left' ? 'left-2' : 'right-2'}`
      }`}
    >
      <Icon
        name={side === 'left' ? 'chevronLeft' : 'chevronRight'}
        className={large ? 'h-6 w-6' : 'h-4 w-4'}
        title={label}
      />
    </button>
  )
}
