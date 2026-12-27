import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { MDXProvider } from '@mdx-js/react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import Author from '../components/Author'
import Container from '../components/Container'
import Icon from '../components/Icon'
import { ArticleLayout } from '../components/ArticleLayout'
import { blogComponents } from '../components/mdxComponents'
import TableOfContents from '../components/TableOfContents'
import ViewToggle from '../components/ViewToggle'
import { formatDate, getPost } from '../data/posts'
import { morphArticle } from '../lib/articleMorph'
import { isWideView, setWideView, subscribeToView } from '../lib/articleView'
import { clearPreview, isPreviewAllowed } from '../lib/preview'

/**
 * Whether this visit may see the post. A preview needs its warning accepted first,
 * which counts for one visit: it's used up here, and lasts until the page goes away.
 */
function useAccess(slug, isPreview) {
  const [allowed, setAllowed] = useState(() => !isPreview || isPreviewAllowed(slug))

  useEffect(() => {
    clearPreview()
    if (!isPreview) return
    // Coming back from another site can bring the old page back as it was.
    const onPageShow = (event) => {
      if (event.persisted) setAllowed(false)
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [isPreview])

  return allowed
}

export default function BlogPost() {
  const { slug } = useParams()
  // Starts over for each post, instead of carrying state from one to the next.
  return <Post key={slug} slug={slug} />
}

function Post({ slug }) {
  const post = getPost(slug)
  const { hash } = useLocation()
  const allowed = useAccess(slug, Boolean(post?.preview))
  const [article, setArticle] = useState(null)
  const wide = useSyncExternalStore(subscribeToView, isWideView)

  const sidebarRef = useRef(null)

  // The text rewraps, so keep whatever is at the top of the window where it is.
  const switchView = () => {
    const reading =
      window.scrollY > 0 &&
      [...article.querySelectorAll('header, .prose-site :is(h2, h3, p, li, figure, pre, table)')].find(
        (node) => !node.closest('[inert]') && node.getBoundingClientRect().bottom > 80,
      )
    const before = reading ? reading.getBoundingClientRect().top : 0
    flushSync(() => setWideView(!wide))
    if (!reading) return
    window.scrollBy({ top: reading.getBoundingClientRect().top - before, behavior: 'instant' })
  }
  const toggleView = () => morphArticle(article, sidebarRef.current, switchView)

  if (!post) {
    return (
      <Container className="py-24">
        <h1 className="font-display text-2xl font-semibold text-ink">Post not found</h1>
        <p className="mt-3 text-muted">
          That article doesn&apos;t exist.{' '}
          <Link to="/blog" className="link">
            Back to the blog
          </Link>
          .
        </p>
      </Container>
    )
  }

  // The blog page shows the warning, then sends them back here.
  if (!allowed) return <Navigate to="/blog" replace state={{ preview: slug, hash }} />

  const { Content } = post

  return (
    // Compact: the outline goes in the window's left margin when there's room for it,
    // so the article keeps the same edges as the rest of the site. On narrower windows
    // the article gives up some width instead. The empty last column keeps it centered.
    // Wide: outline and margin items at the window's edges, text in all the space between.
    <div
      className={`mx-auto w-full px-5 py-6 sm:px-8 sm:py-10 lg:grid lg:grid-cols-[11.5rem_minmax(0,1fr)] ${
        wide
          ? 'xl:grid-cols-[15.5rem_minmax(0,1fr)]'
          : 'max-w-[103rem] xl:grid-cols-[15.5rem_minmax(0,1fr)_clamp(0px,100%_-_83.5rem,15.5rem)]'
      }`}
    >
      <div className="hidden lg:block">
        <div
          ref={sidebarRef}
          className="sticky top-[calc(5rem+var(--bar))] mr-6 flex max-h-[calc(100svh-7rem-var(--bar))] flex-col xl:mr-10"
        >
          <ViewToggle wide={wide} onToggle={toggleView} className="mb-5 shrink-0 self-start" />
          <TableOfContents key={slug} article={article} className="min-h-0" />
        </div>
      </div>

      <article
        ref={setArticle}
        className={`mx-auto w-full min-w-0 ${wide ? '' : 'max-w-[68rem]'}`}
      >
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 rounded-sm border border-edge-strong bg-edge px-4 py-2 font-display text-sm font-semibold text-ink transition-colors duration-200 hover:bg-edge-strong"
        >
          <Icon name="arrowLeft" className="h-4 w-4" />
          All posts
        </Link>

        {/* In the wide view it stops where the text does: ArticleLayout's rail plus its gap. */}
        <header
          className={`animate-fade-up mt-5 border-b-2 border-edge-strong pb-4 ${
            wide ? 'lg:mr-[19.5rem] xl:mr-[22.5rem]' : ''
          }`}
        >
          <h1 className="font-display text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">
            {post.title}
          </h1>

          {post.subtitle ? (
            <p className="mt-2 text-lg leading-snug text-muted">{post.subtitle}</p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-xs text-faint">
            {post.authors.map((name) => (
              <Author key={name} name={name} />
            ))}
            <time dateTime={post.date}>{formatDate(post.date)}</time>

            {post.links?.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-accent underline-offset-4 hover:underline"
              >
                <Icon name={link.icon ?? 'external'} className="h-3.5 w-3.5" />
                {link.label}
              </a>
            ))}
          </div>
        </header>

        <MDXProvider components={blogComponents}>
          <ArticleLayout view={wide ? 'wide' : 'compact'} className="mt-5">
            <Content />
          </ArticleLayout>
        </MDXProvider>
      </article>
    </div>
  )
}
