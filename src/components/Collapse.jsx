const TIMING = 'duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'

/**
 * Slides its children open and closed. Closed content stays in the DOM, but
 * `inert` keeps it away from the keyboard and screen readers. The site-wide
 * reduced-motion rule in index.css makes it switch instantly. `timing` replaces the
 * default speed. Only the height is cut off, since blog posts have boxes inside that
 * are wider than the text.
 */
export default function Collapse({ open, id, timing = TIMING, children }) {
  return (
    <div
      id={id}
      inert={!open}
      className={`grid transition-[grid-template-rows,opacity] ${timing} ${
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="min-h-0 overflow-y-clip">{children}</div>
    </div>
  )
}
