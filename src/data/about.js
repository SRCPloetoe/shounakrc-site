// Carousels in the About text, placed by <Gallery images={...} /> in
// src/content/about.mdx. PLACEHOLDER — drop 4:3 landscape images into
// public/media/about/<name>/ named <name>-NN.png and fill in the captions.

const slide = (name, n, caption = '') => ({
  src: `/media/about/${name}/${name}-${String(n).padStart(2, '0')}.png`,
  caption,
})

/** Beside the paragraph on driving in India. */
export const indiaRoads = [
  slide('india-roads', 1),
  slide('india-roads', 2),
  slide('india-roads', 3),
]

/** Beside the paragraph on hardware, software, and leadership experience. */
export const experience = [
  slide('experience', 1),
  slide('experience', 2),
  slide('experience', 3),
]
