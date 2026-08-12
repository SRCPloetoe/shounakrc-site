import { useState } from 'react'

/**
 * An image that degrades into a labelled placeholder when the file isn't there
 * yet. The placeholder prints the path it's looking for, so dropping a file in
 * media/ with that name is all it takes to fill the slot.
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
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className} ${imgClassName}`}
    />
  )
}
