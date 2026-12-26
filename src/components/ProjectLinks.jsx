import Icon from './Icon'

/** A project's outside links, one per line. */
export default function ProjectLinks({ links }) {
  return (
    <ul className="space-y-2">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-accent underline-offset-4 hover:underline"
          >
            <Icon name={link.icon ?? 'external'} className="h-4 w-4" />
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
