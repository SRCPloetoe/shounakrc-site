import { Children, useContext, useMemo } from 'react'
import Collapse from './Collapse'
import Icon from './Icon'
import useFold from '../hooks/useFold'
import useMarginRail from '../hooks/useMarginRail'
import { MarginContext } from '../lib/marginContext'

// The box opens in two steps, and closes in the reverse order. The delay of each
// step is how long the other one takes.
const ACROSS = {
  open: 'duration-300 ease-in-out',
  closed: 'duration-300 delay-400 ease-in-out',
}
const DOWN = {
  open: 'duration-700 delay-300 ease-[cubic-bezier(0.6,0,0.2,1)]',
  closed: 'duration-400 ease-in-out',
}

/**
 * Text in a blog post that folds into a gray button, written as "-# Label" in the
 * MDX. It holds everything up to the next -# or ##. rehype-sections.mjs does the
 * grouping. It starts closed unless the label ends in [+].
 *
 * Opening it draws a line out to both sides from behind the button, then pulls a
 * second line down from that one to make a box. The button stays centered on top.
 *
 * On desktop the box reaches across the article's margin rail, and has a rail of its
 * own inside it, so its images and footnotes open and close with the text. Without
 * any, the text gets the whole width.
 */
export default function ArticleDetails({ 'data-start': start, children }) {
  const [summary, ...body] = Children.toArray(children)
  const { ref, id, open, toggle } = useFold(start === 'open')
  const outer = useContext(MarginContext)
  const isDesktop = Boolean(outer?.isDesktop)
  const { wrapRef, bodyRef, railRef, rail } = useMarginRail({ isDesktop, children })
  const context = useMemo(() => ({ ...outer, rail: isDesktop ? rail : null }), [outer, isDesktop, rail])
  const step = open ? 'open' : 'closed'

  return (
    // useMarginRail gives this padding, to keep the box clear of images above it.
    <div ref={ref} data-article-details="" className="lg:-mr-(--rail)">
      <div className="relative">
        {/* ArticleLayout adds classes to this, so its own must never change. */}
        <div data-details-button="" className="relative z-10 flex justify-center">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={id}
            className="inline-flex max-w-full items-center gap-2.5 rounded-sm border border-faint bg-edge-strong px-4 py-2.5 text-left font-display text-base font-semibold text-ink transition-colors duration-200 hover:border-accent sm:px-6"
          >
            <Icon
              name="chevronDown"
              className={`h-4 w-4 shrink-0 transition-transform duration-300 ${open ? '' : '-rotate-90'}`}
            />
            <span>{summary.props.children}</span>
          </button>
        </div>

        {/* The box: the outer part sets its width and the inner one its height. While
            closed it's a line shorter than the button, level with its middle, so it's
            out of sight. Both 22px are half the button's height. */}
        <div
          data-details-outline=""
          aria-hidden="true"
          className={`pointer-events-none absolute top-[22px] bottom-0 transition-[left,right,visibility] ${ACROSS[step]} ${
            open ? 'right-0 left-0' : 'invisible right-[calc(50%-1.5rem)] left-[calc(50%-1.5rem)]'
          }`}
        >
          <div
            className={`absolute inset-x-0 top-0 rounded-sm border border-edge-strong transition-[bottom] ${DOWN[step]} ${
              open ? 'bottom-0' : 'bottom-[22px]'
            }`}
          />
        </div>

        <Collapse open={open} id={id} timing={DOWN[step]}>
          <div className="px-4 pb-4 sm:px-6">
            <div
              ref={wrapRef}
              className="relative grid gap-x-10 lg:has-[[data-margin-item]]:grid-cols-[minmax(0,1fr)_17rem] xl:has-[[data-margin-item]]:grid-cols-[minmax(0,1fr)_20rem]"
            >
              <div ref={bodyRef} className="article-section-body min-w-0">
                <MarginContext.Provider value={context}>{body}</MarginContext.Provider>
              </div>
              <div
                ref={railRef}
                data-margin-rail=""
                className="pointer-events-none relative hidden *:pointer-events-auto lg:block"
              />
            </div>
          </div>
        </Collapse>
      </div>
    </div>
  )
}
