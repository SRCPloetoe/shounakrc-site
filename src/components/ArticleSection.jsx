import { Children } from 'react'
import { ArticleH3 } from './ArticleHeading'
import Collapse from './Collapse'
import Icon from './Icon'
import useFold from '../hooks/useFold'

/**
 * One section of a blog post: its heading, with an arrow that folds away everything
 * under it. rehype-sections.mjs does the grouping, so this wraps every h2 in the MDX
 * by itself, and any h3 ending in [-] or [+]. It starts open unless marked [-]. With
 * a mouse the arrow is hidden until the heading is hovered, unless the section is
 * folded; touchscreens always show it.
 */
export default function ArticleSection({ 'data-start': start, children }) {
  const [heading, ...body] = Children.toArray(children)
  const { ref, id, open, toggle } = useFold(start !== 'closed')
  // An h3's arrow comes right after its words. In the margin, like an h2's, it would
  // be cut off by whatever the h3 is folded into.
  const isSub = heading.type === ArticleH3

  return (
    <section ref={ref} data-article-section="">
      {/* ArticleLayout adds classes to this, so its own must never change. */}
      <div className="group/heading">
        <div
          className={`relative ${
            isSub ? 'w-fit max-w-[calc(100%-2.25rem)] lg:max-w-[calc(100%-4.25rem)]' : 'max-lg:pr-10'
          }`}
        >
          {heading}
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={id}
            aria-label={open ? 'Collapse this section' : 'Expand this section'}
            className={`absolute top-0 flex items-center justify-center text-faint transition-[opacity,color] duration-200 group-hover/heading:opacity-100 hover:text-ink focus-visible:opacity-100 [@media(hover:none)]:opacity-100 ${
              isSub ? 'left-full h-[1.375rem] w-9' : 'right-0 h-7 w-8 lg:right-full lg:w-7'
            } ${open ? 'opacity-0' : 'opacity-100'}`}
          >
            <Icon
              name="chevronDown"
              className={`h-4.5 w-4.5 transition-transform duration-300 ${open ? '' : '-rotate-90'}`}
            />
          </button>
        </div>
      </div>

      <Collapse open={open} id={id}>
        <div className="article-section-body">{body}</div>
      </Collapse>
    </section>
  )
}
