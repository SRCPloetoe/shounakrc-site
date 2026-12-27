import { useCallback, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ComingSoonIcon, ComingSoonText } from '../components/ComingSoon'
import Container from '../components/Container'
import Icon from '../components/Icon'
import PreviewDialog from '../components/PreviewDialog'
import Reveal from '../components/Reveal'
import { formatDateParts, postsByDate, upcomingPosts } from '../data/posts'
import { runDog } from '../lib/dog'
import { allowPreview } from '../lib/preview'

function PostDate({ date }) {
  const { monthDay, year } = formatDateParts(date)
  return (
    <time dateTime={date} className="shrink-0 font-mono text-faint sm:w-32">
      <span className="block text-sm">{monthDay}</span>
      <span className="block text-xs">{year}</span>
    </time>
  )
}

const buttonClass =
  'mt-3 shrink-0 self-end whitespace-nowrap rounded-sm border px-4 py-2 font-display text-sm font-semibold transition-colors duration-200 sm:mt-0 sm:ml-auto'
// Matches "Learn more" on ProjectCard.
const readClass = `${buttonClass} border-accent bg-cta text-cta-ink hover:bg-cta-hover`
// Matches "All posts" on BlogPost.
const soonClass = `${buttonClass} border-edge-strong bg-edge text-ink hover:bg-edge-strong`

/**
 * One entry in the list. An upcoming post has nothing to open, so its title and
 * button send a dog past instead, unless it can be previewed.
 */
function PostItem({ post, onPreview }) {
  const trackRef = useRef(null)
  const onOpen = () => (post.preview ? onPreview(post) : runDog(trackRef.current))

  return (
    <article className="group relative py-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
        {post.upcoming ? (
          // One line on phones, with the planned date at the far end.
          <p className="flex shrink-0 items-baseline justify-between gap-4 font-mono text-sm text-faint sm:block sm:w-32">
            <span>
              Upcoming <br className="max-sm:hidden" />
              post
            </span>
            {post.expected ? <span className="text-xs sm:mt-1 sm:block">{post.expected}</span> : null}
          </p>
        ) : (
          <PostDate date={post.date} />
        )}

        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold text-ink transition-colors duration-200 group-hover:text-accent">
            {post.upcoming ? (
              <button
                type="button"
                onClick={onOpen}
                aria-description={post.preview ? 'Opens a preview' : 'Not published yet'}
                className="block text-left"
              >
                {post.title}
              </button>
            ) : (
              <Link to={`/blog/${post.slug}`}>{post.title}</Link>
            )}
          </h2>

          {post.subtitle ? (
            <p className="mt-1 text-sm text-muted">{post.subtitle}</p>
          ) : null}

          <p className="mt-2 text-sm leading-relaxed text-faint">{post.summary}</p>

          {post.links?.length ? (
            <ul className="mt-3 flex flex-wrap gap-4">
              {post.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-accent underline-offset-4 hover:underline"
                  >
                    <Icon name={link.icon ?? 'external'} className="h-3.5 w-3.5" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {post.upcoming ? (
          <button
            type="button"
            onClick={onOpen}
            aria-label={`${post.preview ? 'Preview' : 'Coming soon'}: ${post.title}`}
            className={soonClass}
          >
            {post.preview ? (
              <span className="inline-flex items-center gap-2">
                Preview
                <Icon name="arrowRight" className="h-4 w-4" />
              </span>
            ) : (
              'Coming soon'
            )}
          </button>
        ) : (
          <Link to={`/blog/${post.slug}`} aria-label={`Read ${post.title}`} className={readClass}>
            Read
          </Link>
        )}
      </div>

      {/* Full window width, so dogs enter and leave at the screen edges. */}
      {post.upcoming ? (
        <div
          ref={trackRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/2 z-10 w-screen -translate-x-1/2"
        />
      ) : null}
    </article>
  )
}

export default function Blog() {
  const listed = [...upcomingPosts, ...postsByDate]
  const navigate = useNavigate()

  // Set when someone went straight to a preview: BlogPost sends them here to accept
  // the warning first, with the heading their link was for.
  const { state: sentBack } = useLocation()
  const [preview, setPreview] = useState(
    () => upcomingPosts.find((post) => post.preview && post.slug === sentBack?.preview) ?? null,
  )

  const openPreview = () => {
    allowPreview(preview.slug)
    navigate(`/blog/${preview.slug}${sentBack?.hash ?? ''}`, { replace: Boolean(sentBack) })
  }
  const closePreview = useCallback(() => {
    setPreview(null)
    // Forgotten, so reloading doesn't bring the popup back.
    if (sentBack) navigate('/blog', { replace: true, state: null })
  }, [navigate, sentBack])

  return (
    <Container className="pt-8 pb-14 sm:pt-12 sm:pb-20">
      <header className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Blog
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          Here are some of my thoughts on topics I&apos;m interested in.
        </p>
      </header>

      <ul className="mt-12 divide-y-2 divide-edge-strong border-y-2 border-edge-strong">
        {listed.map((post, index) => (
          <Reveal as="li" key={post.slug} delay={index * 60}>
            <PostItem post={post} onPreview={setPreview} />
          </Reveal>
        ))}

        {/* Laid out like a post, with an icon where the date goes. */}
        <Reveal
          as="li"
          delay={listed.length * 60}
          className="flex items-center gap-3 py-6 text-faint sm:gap-6"
        >
          <span className="flex shrink-0 sm:w-32">
            <ComingSoonIcon className="h-6 w-6" />
          </span>
          <p className="font-display text-lg font-semibold">
            <ComingSoonText what="posts" />
          </p>
        </Reveal>
      </ul>

      {preview ? <PreviewDialog onConfirm={openPreview} onClose={closePreview} /> : null}
    </Container>
  )
}
