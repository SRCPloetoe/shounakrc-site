import { useState } from 'react'
import { asset } from '../lib/asset'

/**
 * An image that degrades into a labelled placeholder when the file isn't there
 * yet. The placeholder prints the path it's looking for, so dropping a file in
 * media/ with that name is all it takes to fill the slot.
 *
 * Every image on the site goes through here, which is why this is the one place
 * that needs to resolve paths against the deploy base.
 */
export default function ImageSlot({ src, alt = '', className = '', imgClassName = '' }) {
  const [failed, setFailed] = useState(false)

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
      src={asset(src)}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`bg-panel object-contain ${className} ${imgClassName}`}
    />
  )
}
