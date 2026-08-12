import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Container from './Container'
import Icon from './Icon'
import ThemeToggle from './ThemeToggle'
import { navLinks, site } from '../data/site'

const linkClass = ({ isActive }) =>
  [
    'relative py-1 text-sm transition-colors duration-200',
    'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left',
    'after:scale-x-0 after:bg-accent after:transition-transform after:duration-200',
    'hover:after:scale-x-100',
    isActive ? 'text-accent after:scale-x-100' : 'text-muted hover:text-ink',
  ].join(' ')

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-edge bg-ground/85 backdrop-blur-sm after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-accent/35">
      <Container>
        <nav className="flex h-16 items-center justify-between gap-4">
          <Link
            to="/"
            onClick={close}
            className="font-display text-[0.95rem] font-semibold tracking-tight text-ink transition-colors duration-200 hover:text-accent sm:text-base"
          >
            {site.name}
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
            >
              <Icon name={open ? 'close' : 'menu'} className="h-5 w-5" title="Menu" />
            </button>
          </div>
        </nav>
      </Container>

      {open ? (
        <div id="mobile-nav" className="border-t border-edge sm:hidden">
          <Container>
            <ul className="flex flex-col py-2">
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
        </div>
      ) : null}
    </header>
  )
}
