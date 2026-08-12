import { FALLBACK_ICON, ICONS } from './iconPaths'

/**
 * Renders an icon by name. Decorative by default; pass `title` when the icon is
 * the only label for a control so it gets an accessible name.
 */
export default function Icon({ name, className = 'h-4 w-4', title }) {
  const icon = ICONS[name] ?? FALLBACK_ICON
  const viewBox = icon.viewBox ?? '0 0 24 24'

  return (
    <svg
      viewBox={viewBox}
      className={className}
      fill={icon.filled ? 'currentColor' : 'none'}
      stroke={icon.filled ? undefined : 'currentColor'}
      strokeWidth={icon.filled ? undefined : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : 'true'}
    >
      {title ? <title>{title}</title> : null}
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
