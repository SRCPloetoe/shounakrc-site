import { Link } from 'react-router-dom'
import Icon from './Icon'

const base =
  'group inline-flex items-center gap-2 rounded-sm border px-4 py-2 text-sm transition-all duration-200'

const variants = {
  default: 'border-edge-strong text-ink hover:border-accent hover:text-accent',
  accent: 'border-accent bg-accent/10 text-accent hover:bg-accent/20',
}

function Inner({ icon, children }) {
  return (
    <>
      {icon ? <Icon name={icon} className="h-4 w-4" /> : null}
      {children}
      <Icon
        name="arrowRight"
        className="h-4 w-4 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
      />
    </>
  )
}

/** Internal route button. */
export function ButtonLink({ to, icon, variant = 'default', hint, children }) {
  return (
    <Link
      to={to}
      data-hint={hint}
      aria-description={hint}
      className={`${base} ${variants[variant]}`}
    >
      <Inner icon={icon}>{children}</Inner>
    </Link>
  )
}

/** External / same-tab file button (CV, papers). */
export function ButtonAnchor({ href, icon, variant = 'default', newTab = true, hint, children }) {
  return (
    <a
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noreferrer' : undefined}
      data-hint={hint}
      aria-description={hint}
      className={`${base} ${variants[variant]}`}
    >
      <Inner icon={icon}>{children}</Inner>
    </a>
  )
}
