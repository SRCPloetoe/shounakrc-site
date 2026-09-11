import { Link } from 'react-router-dom'
import Icon from './Icon'

const base =
  'group relative flex items-center justify-between gap-4 overflow-hidden rounded-sm border px-5 py-4 transition-all duration-200'

const variants = {
  default: 'border-edge-strong text-ink hover:border-accent hover:text-accent',
  accent: 'border-accent bg-accent/10 text-ink hover:bg-accent/20',
}

function Content({ icon, subtitle, children }) {
  return (
    <>
      <span className="relative z-10 flex min-w-0 flex-col gap-0.5">
        <span className="text-lg font-semibold leading-tight">{children}</span>
        {subtitle ? <span className="truncate text-xs font-normal opacity-70">{subtitle}</span> : null}
      </span>
      <Icon
        name={icon}
        className="pointer-events-none absolute -right-3 -bottom-3 h-16 w-16 opacity-10 transition-opacity duration-200 group-hover:opacity-20"
      />
    </>
  )
}

/** Bigger, card-shaped version of ButtonLink for the home page's desktop rail. */
export function ActionCardLink({ to, icon, subtitle, variant = 'default', className = '', children }) {
  return (
    <Link to={to} className={`${base} ${variants[variant]} ${className}`}>
      <Content icon={icon} subtitle={subtitle}>
        {children}
      </Content>
    </Link>
  )
}

/** Bigger, card-shaped version of ButtonAnchor for the home page's desktop rail. */
export function ActionCardAnchor({
  href,
  icon,
  subtitle,
  variant = 'default',
  newTab = true,
  className = '',
  children,
}) {
  return (
    <a
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noreferrer' : undefined}
      className={`${base} ${variants[variant]} ${className}`}
    >
      <Content icon={icon} subtitle={subtitle}>
        {children}
      </Content>
    </a>
  )
}
