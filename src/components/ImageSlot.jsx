import { useCallback, useState } from 'react'
import { asset } from '../lib/asset'

/**
 * An image that degrades into a labelled placeholder when the file isn't there
 * yet. The placeholder prints the path it's looking for, so dropping a file in
 * media/ with that name is all it takes to fill the slot.
 *
 * Every image on the site goes through here, which is why this is the one place
 * that needs to resolve paths against the deploy base.
 *
 * Stays invisible until fully decoded, then fades in — avoids the jank of
 * images popping in one by one as they finish downloading.
 */
export default function ImageSlot({ src, alt = '', className = '', imgClassName = '' }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  // Covers the cached-image case: the load event can fire before this
  // component's onLoad handler is attached, so check .complete on mount too.
  const checkAlreadyLoaded = useCallback((node) => {
    if (node?.complete && node.naturalWidth > 0) setLoaded(true)
  }, [])

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center border border-dashed border-edge-strong bg-raised ${className}`}
      >
        <span className="px-3 text-center font-mono text-[11px] leading-relaxed break-all text-faint">
          {src || 'image slot'}
        </span>
      </div>
    )
  }

  return (
    <img
      ref={checkAlreadyLoaded}
      src={asset(src)}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`bg-panel object-contain transition-opacity duration-200 motion-reduce:transition-none ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${className} ${imgClassName}`}
    />
  )
}
