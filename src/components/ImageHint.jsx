/**
 * Inline text that shows an image beside the cursor on hover, drawn by
 * CursorHint. `src` is a path under public/, 4:3 like every other image.
 */
export default function ImageHint({ src, alt = '', children }) {
  return (
    <span
      data-hint-image={src}
      data-hint-alt={alt}
      className="border-b border-dotted border-faint"
    >
      {children}
    </span>
  )
}
