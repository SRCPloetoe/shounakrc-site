import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Collapse from './Collapse'
import Container from './Container'
import Icon from './Icon'
import ThemeToggle from './ThemeToggle'
import { navLinks, site } from '../data/site'

const linkClass = ({ isActive }) =>
  [
    'py-1 text-sm transition-colors duration-200',
    isActive ? 'text-accent' : 'text-muted hover:text-ink',
  ].join(' ')

const DESKTOP_QUERY = '(min-width: 1024px)'

/**
 * Hide-on-scroll-down / show-on-scroll-up, desktop only, and only when there's
 * no announcement bar pinning the navbar below it (see `hideOnScroll` prop).
 * Any upward scroll reveals it immediately, even mid-page.
 */
function useHideOnScroll(enabled, topOffset) {
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    if (!enabled) return

    lastY.current = window.scrollY

    const onScroll = () => {
      if (!window.matchMedia(DESKTOP_QUERY).matches) {
        setHidden(false)
        return
      }
      const y = window.scrollY
      const delta = y - lastY.current
      lastY.current = y

      if (y <= topOffset + 4 || delta < -2) {
        setHidden(false)
      } else if (delta > 4) {
        setHidden(true)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [enabled, topOffset])

  return enabled && hidden
}

export default function Navbar({ stickyOffset = 36, hideOnScroll = false }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const isHidden = useHideOnScroll(hideOnScroll, stickyOffset)

  return (
    <header
      className={`sticky z-40 border-b border-edge bg-ground/85 backdrop-blur-sm transition-transform duration-300 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-faint ${
        isHidden ? '-translate-y-full' : 'translate-y-0'
      }`}
      style={{ top: stickyOffset }}
    >
      <Container>
        <nav className="flex h-16 items-center justify-between gap-4">
          <Link
            to="/"
            onClick={close}
            className="font-display text-gradient-accent text-[1.375rem] font-bold tracking-tight transition-[filter] duration-200 hover:brightness-110 sm:text-[1.75rem]"
          >
            {site.domain}
          </Link>

          <div className="flex items-center gap-3 sm:gap-6">
            <ul className="hidden items-center gap-7 sm:flex">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink to={link.to} className={linkClass}>
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="-mr-2 p-2 text-muted transition-colors hover:text-ink sm:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label="Menu"
            >
              {/* Both icons share one spot, and turn as one fades into the other. */}
              <span className="grid *:col-start-1 *:row-start-1 *:h-5 *:w-5 *:transition-[rotate,opacity] *:duration-300">
                <Icon name="menu" className={open ? 'rotate-90 opacity-0' : ''} />
                <Icon name="close" className={open ? '' : '-rotate-90 opacity-0'} />
              </span>
            </button>
          </div>
        </nav>
      </Container>

      <div className="sm:hidden">
        <Collapse id="mobile-nav" open={open}>
          <Container className="border-t border-edge">
            <ul className="flex flex-wrap justify-between gap-x-4 px-3 py-2 min-[360px]:px-6">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    onClick={close}
                    className={({ isActive }) =>
                      `block py-2.5 text-sm ${isActive ? 'text-accent' : 'text-muted'}`
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </Container>
        </Collapse>
      </div>
    </header>
  )
}
