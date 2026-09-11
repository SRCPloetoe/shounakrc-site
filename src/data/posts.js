// Blog index. Each entry pairs metadata with an MDX file of the same slug in
// src/content/blog/. Images for a post go in public/media/blog/<slug>/.
//
// To add a post: create src/content/blog/<slug>.mdx, then add an entry here.

const modules = import.meta.glob('../content/blog/*.mdx', { eager: true })

export const posts = [
  {
    slug: 'reading-a-point-cloud',
    title: 'Reading a Point Cloud Like a Photograph',
    subtitle: 'Placeholder subtitle — what range data makes obvious that pixels hide',
    date: '2026-05-18',
    authors: ['Shounak Ray Chaudhuri'],
    summary:
      'Placeholder summary. A short paragraph on what the post covers, written for someone deciding whether to read it.',
    links: [{ label: 'Related code', href: '#', icon: 'github' }],
  },
  {
    slug: 'calibration-is-the-whole-game',
    title: 'Calibration Is the Whole Game',
    subtitle: 'Placeholder subtitle — why fusion results live or die on extrinsics',
    date: '2026-03-02',
    authors: ['Shounak Ray Chaudhuri'],
    summary:
      'Placeholder summary. Replace with two or three sentences describing the argument and who it is for.',
    links: [],
  },
  {
    slug: 'notes-on-simulation-fidelity',
    title: 'Notes on Simulation Fidelity',
    subtitle: 'Placeholder subtitle — how much realism a perception test actually needs',
    date: '2025-11-24',
    authors: ['Shounak Ray Chaudhuri'],
    summary:
      'Placeholder summary. Simulators are wrong in specific, knowable ways; this post is about which of those ways matter.',
    links: [{ label: 'Scenario suite', href: '#', icon: 'github' }],
  },
]

/** Newest first. */
export const postsByDate = [...posts].sort((a, b) => b.date.localeCompare(a.date))

export function getPost(slug) {
  const meta = posts.find((post) => post.slug === slug)
  if (!meta) return null

  const module = modules[`../content/blog/${slug}.mdx`]
  return module ? { ...meta, Content: module.default } : null
}

export function formatDate(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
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
