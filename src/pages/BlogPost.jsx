import { MDXProvider } from '@mdx-js/react'
import { Link, useParams } from 'react-router-dom'
import Container from '../components/Container'
import Icon from '../components/Icon'
import { ArticleLayout } from '../components/ArticleLayout'
import { mdxComponents } from '../components/mdxComponents'
import { formatDate, getPost } from '../data/posts'

export default function BlogPost() {
  const { slug } = useParams()
  const post = getPost(slug)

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

  const { Content } = post

  return (
    <Container className="py-14 sm:py-20">
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 rounded-sm border border-edge-strong bg-edge px-4 py-2 font-display text-sm font-semibold text-ink transition-colors duration-200 hover:bg-edge-strong"
      >
        <Icon name="arrowLeft" className="h-4 w-4" />
        All posts
      </Link>

      <header className="animate-fade-up mt-8 border-b border-edge pb-8">
        <h1 className="font-display text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">
          {post.title}
        </h1>

        {post.subtitle ? (
          <p className="mt-3 text-lg leading-snug text-muted">{post.subtitle}</p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-faint">
          <span>{post.authors.join(', ')}</span>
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

      <MDXProvider components={mdxComponents}>
        <ArticleLayout className="mt-10">
          <Content />
        </ArticleLayout>
      </MDXProvider>
    </Container>
  )
}
