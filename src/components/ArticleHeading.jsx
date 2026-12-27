import { useEffect, useState } from 'react'
import Icon from './Icon'

/**
 * Copies a link straight to a heading. It follows the heading's last word, on
 * desktop, and only shows while the mouse is on the heading's line. It must not
 * contain text, or the table of contents would list it.
 */
function CopyLink({ id, className }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    const { origin, pathname } = window.location
    try {
      await navigator.clipboard.writeText(`${origin}${pathname}#${encodeURIComponent(id)}`)
      setCopied(true)
    } catch {
      // The browser refused, so the checkmark never shows.
    }
  }

  return (
    // No width, so it never wraps onto a line of its own.
    <span className="relative hidden h-[1em] w-0 align-middle lg:inline-block [@media(hover:none)]:hidden">
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Link copied' : 'Copy link to this section'}
        data-hint="Copy link"
        className={`absolute top-1/2 flex h-8 w-7 -translate-y-1/2 items-center justify-center transition-[opacity,color] duration-200 group-hover/heading:opacity-100 focus-visible:opacity-100 ${className} ${
          copied ? 'text-accent opacity-100' : 'text-faint opacity-0 hover:text-ink'
        }`}
      >
        <Icon name={copied ? 'check' : 'copy'} className="h-4 w-4" />
      </button>
    </span>
  )
}

/**
 * Headings in a blog post. ArticleLayout adds classes to them, so their own must
 * never change. `data-folds` marks an h3 that ArticleSection puts an arrow after:
 * the copy button goes past the arrow, and ArticleSection keeps room for both.
 */
function Heading({ as: Tag, 'data-folds': folds, id, children }) {
  return (
    <Tag id={id} className={`group/heading ${folds ? '' : 'lg:pr-9'}`}>
      {children}
      {id ? <CopyLink id={id} className={folds ? 'left-9' : 'left-1.5'} /> : null}
    </Tag>
  )
}

export const ArticleH2 = (props) => <Heading as="h2" {...props} />
export const ArticleH3 = (props) => <Heading as="h3" {...props} />
export const ArticleH4 = (props) => <Heading as="h4" {...props} />
