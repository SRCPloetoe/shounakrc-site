import Container from './Container'
import Icon from './Icon'
import { brandColor } from './iconPaths'
import { footerSocials, site } from '../data/site'

export default function Footer() {
  return (
    <footer className="relative border-t border-edge bg-ground py-4 sm:py-5 text-sm text-faint before:absolute before:inset-x-0 before:-top-px before:h-px before:bg-faint">
      <Container>
        {/* One row, tightened on phones to fit. The narrowest screens get two. */}
        <div className="flex flex-col items-center justify-between gap-3 min-[360px]:flex-row sm:gap-4">
          <p className="flex items-center gap-2 whitespace-nowrap max-sm:min-[360px]:gap-1.5 max-sm:min-[360px]:text-xs">
            <Icon name="location" className="h-4 w-4" />
            {site.location}
          </p>

          <ul className="flex items-center gap-5 max-sm:min-[360px]:gap-3">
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
