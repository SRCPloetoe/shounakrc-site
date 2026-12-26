import Container from './Container'
import Icon from './Icon'
import { brandColor } from './iconPaths'
import { footerSocials, site } from '../data/site'

export default function Footer() {
  return (
    <footer className="relative mt-6 border-t border-edge py-8 text-sm text-faint before:absolute before:inset-x-0 before:-top-px before:h-px before:bg-accent/35">
      <Container>
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="flex items-center gap-2">
            <Icon name="location" className="h-4 w-4" />
            {site.location}
          </p>

          <ul className="flex items-center gap-5">
            {footerSocials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="block text-faint transition-colors duration-200 hover:text-(--brand)"
                  style={{ '--brand': brandColor(social.icon) }}
                >
                  <Icon name={social.icon} className="h-[18px] w-[18px]" title={social.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  )
}
