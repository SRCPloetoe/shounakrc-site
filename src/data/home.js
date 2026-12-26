// Home hero carousel. PLACEHOLDER — drop 4:3 landscape images into
// public/media/home/carousel/ named home-carousel-NN.png and edit the captions.

const slide = (n, caption) => ({
  src: `/media/home/carousel/home-carousel-${String(n).padStart(2, '0')}.png`,
  caption,
})

export const heroSlides = [
  slide(1, ''),
  slide(2, '2026 International Science and Engineering Fair (ISEF) in Phoenix, AZ'),
  slide(3, '2026 IEEE Vehicular Technology Conference (Fall) in Boston, MA'),
  slide(4, '2026 Greater San Diego Science and Engineering Fair (GSDSEF)'),
  slide(5, 'Portrait at Graduation from Francis Parker School'),
  slide(6, 'Won the 2nd Grand Award at ISEF 2026'),
  slide(7, 'Testing traffic safety project in Chula Vista, CA'),
  slide(8, 'Qualifying for the 2025 CHSSA speech and debate state tournament'),
  slide(9, 'Teaching a Project NexTech class in San Diego, CA'),
  slide(10, 'Giving a speech to a large group'),
]

// Text shown beside the cursor when a home page button is hovered. The latest
// post button uses that post's title, or `upcomingPost` when the newest one isn't
// written yet. Download CV has no hint.
export const homeHints = {
  about: 'Learn a bit about my background and what motivates me',
  research: 'My published work',
  projects: 'My passion projects',
  blog: "My perspectives on topics I'm interested in",
  stats: 'Some data I track about myself',
  upcomingPost: 'Upcoming article',
}
