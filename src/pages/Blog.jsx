import { Link } from 'react-router-dom'
import Container from '../components/Container'
import Icon from '../components/Icon'
import Reveal from '../components/Reveal'
import { formatDateParts, postsByDate } from '../data/posts'

export default function Blog() {
  return (
    <Container className="pt-8 pb-14 sm:pt-12 sm:pb-20">
      <header className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Blog
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          Notes on perception, sensor fusion, and things I&apos;ve built. Newest first.
        </p>
      </header>

      <ul className="mt-12 divide-y divide-edge border-y border-edge">
        {postsByDate.map((post, index) => {
          const { monthDay, year } = formatDateParts(post.date)

          return (
            <Reveal as="li" key={post.slug} delay={index * 60}>
              <article className="group py-6">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                  <time dateTime={post.date} className="shrink-0 font-mono text-faint sm:w-32">
                    <span className="block text-sm">{monthDay}</span>
                    <span className="block text-xs">{year}</span>
                  </time>

                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold text-ink transition-colors duration-200 group-hover:text-accent">
                      <Link to={`/blog/${post.slug}`}>{post.title}</Link>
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
                </div>
              </article>
            </Reveal>
          )
        })}
      </ul>
    </Container>
  )
}
