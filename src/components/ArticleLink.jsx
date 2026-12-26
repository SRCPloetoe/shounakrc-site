import { Link } from 'react-router-dom'

/**
 * Every Markdown link in an MDX document. A link's title, as in
 * [text](https://example.com "Title"), becomes its cursor hint. Site paths
 * navigate in place; other sites open in a new tab.
 */
export default function ArticleLink({ href = '', title, children, ...rest }) {
  const shared = { className: 'link', 'data-hint': title, 'aria-description': title }

  if (href.startsWith('/')) {
    return (
      <Link to={href} {...shared} {...rest}>
        {children}
      </Link>
    )
  }

  const external = /^https?:/.test(href)
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      {...shared}
      {...rest}
    >
      {children}
    </a>
  )
}
