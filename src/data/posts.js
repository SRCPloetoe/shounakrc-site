// Blog index. Each entry pairs metadata with an MDX file of the same slug in
// src/content/blog/. Images for a post go in public/media/blog/<slug>/.
//
// To add a post: create src/content/blog/<slug>.mdx, then add an entry here:
//
//   {
//     slug: 'my-post',
//     title: 'Title',
//     subtitle: 'Optional line under the title',
//     date: '2026-05-18',
//     authors: ['Shounak Ray Chaudhuri'],
//     summary: 'A sentence or two shown in the list.',
//     links: [{ label: 'Related code', href: 'https://...', icon: 'github' }],
//   }
//
// src/content/blog/examples/ has sample articles showing figures, footnotes,
// math, and code. Files in there are never published.
//
// To announce one that isn't written yet, add an entry with `upcoming: true` and
// no date. It needs no .mdx file, has no page of its own, and is listed first.
// `expected` is optional: roughly when it's planned for, shown as written.
//
// To let people read one that's still being written, add `preview: true` to that and
// give it a `date` and an .mdx file. It's still listed as upcoming, but opens after a
// warning they have to accept. To publish it, remove `upcoming`, `expected` and
// `preview`.

const modules = import.meta.glob('../content/blog/*.mdx', { eager: true })

export const posts = [
  {
    slug: 'everything-i-wish-i-knew-in-high-school',
    title: 'Everything I Wish I Knew In High School (Caltech Freshman)',
    subtitle: 'My advice for high school students on academics, extracurriculars, college apps, and life',
    upcoming: true,
    expected: 'Jan 2027',
    preview: true,
    date: '2027-01-01',
    authors: ['Shounak Ray Chaudhuri'],
    summary: 'This upcoming blog post and YouTube video will cover all of my advice for high school students, including academics, extracurriculars, college applications, and general advice. It will also include most of my full college applications (essays, activities, awards, etc.) and other resources for high school students.',
    links: [],
  },
]

export const upcomingPosts = posts.filter((post) => post.upcoming)

/** Published posts, newest first. May be empty. */
export const postsByDate = posts
  .filter((post) => !post.upcoming)
  .sort((a, b) => b.date.localeCompare(a.date))

export function getPost(slug) {
  const meta = posts.find((post) => post.slug === slug && (!post.upcoming || post.preview))
  if (!meta) return null

  const module = modules[`../content/blog/${slug}.mdx`]
  return module ? { ...meta, Content: module.default } : null
}

export function formatDate(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/** { monthDay: 'May 18', year: '2026' }, for the two-line date in the blog list. */
export function formatDateParts(iso) {
  const date = new Date(`${iso}T12:00:00`)
  return {
    monthDay: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    year: date.toLocaleDateString('en-US', { year: 'numeric' }),
  }
}
