import ArticleLink from './ArticleLink'
import ArticleDetails from './ArticleDetails'
import { ArticleH2, ArticleH3, ArticleH4 } from './ArticleHeading'
import ArticleSection from './ArticleSection'
import { Figure, Gallery, Note } from './ArticleLayout'
import ImageHint from './ImageHint'
import YouTube from './YouTube'

/** Components every MDX document can use without importing them. */
export const mdxComponents = { a: ArticleLink, Figure, Gallery, ImageHint, Note }

/** The same, plus what only blog posts have. */
export const blogComponents = {
  ...mdxComponents,
  h2: ArticleH2,
  h3: ArticleH3,
  h4: ArticleH4,
  details: ArticleDetails,
  section: ArticleSection,
  YouTube,
}
