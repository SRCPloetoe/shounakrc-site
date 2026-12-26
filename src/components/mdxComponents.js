import ArticleLink from './ArticleLink'
import { Figure, Gallery, Note } from './ArticleLayout'
import ImageHint from './ImageHint'

/** Components every MDX document can use without importing them. */
export const mdxComponents = { a: ArticleLink, Figure, Gallery, ImageHint, Note }
