import { Link } from 'react-router-dom'
import Icon from './Icon'

const base =
  'group relative flex items-center justify-between gap-4 overflow-hidden rounded-sm border px-4 py-4 lg:px-5 transition-all duration-200'

// On desktop, hovering also fills the card in, hiding most of the street behind it.
const variants = {
  default: 'border-edge-strong text-ink hover:border-accent hover:text-accent lg:hover:bg-panel/85',
  accent:
    'border-accent bg-accent/10 text-ink hover:bg-accent/20 lg:hover:bg-[color-mix(in_srgb,var(--color-accent)_30%,var(--color-panel))]/85',
}

function Content({ icon, children }) {
  return (
    <>
      <span className="relative z-10 min-w-0 text-base leading-tight lg:text-lg font-semibold">{children}</span>
      <Icon
        name={icon}
        className="pointer-events-none absolute -right-3 -bottom-3 h-16 w-16 opacity-10 transition-opacity duration-200 group-hover:opacity-20"
      />
    </>
  )
}

/** Card-shaped link for the home page's buttons, with a large faint icon. */
export function ActionCardLink({
  to,
  icon,
  variant = 'default',
  hint,
  className = '',
  children,
}) {
  return (
    <Link
      to={to}
      data-hint={hint}
      aria-description={hint}
      className={`${base} ${variants[variant]} ${className}`}
    >
      <Content icon={icon}>
        {children}
      </Content>
    </Link>
  )
}

/** The same card for something that happens in place rather than a link. */
export function ActionCardButton({
  onClick,
  icon,
  variant = 'default',
  hint,
  className = '',
  children,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-hint={hint}
      aria-description={hint}
      className={`w-full text-left ${base} ${variants[variant]} ${className}`}
    >
      <Content icon={icon}>{children}</Content>
    </button>
  )
}

/** The same card for a file or another site. */
export function ActionCardAnchor({
  href,
  icon,
  variant = 'default',
  newTab = true,
  hint,
  className = '',
  children,
}) {
  return (
    <a
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noreferrer' : undefined}
      data-hint={hint}
      aria-description={hint}
      className={`${base} ${variants[variant]} ${className}`}
    >
      <Content icon={icon}>
        {children}
      </Content>
    </a>
  )
}
