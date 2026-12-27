# Media

Drop images here. Everything under `public/` is served from the site root, so a
file at `public/media/about/portrait.webp` is referenced as `/media/about/portrait.webp`.

Any image slot whose file is missing renders as a dashed placeholder printing
the exact path it wants — so you can always see where a file belongs.

## Naming convention

Two-digit, zero-padded, ordered: `NN` starts at `01` and matches carousel order.

| Location | Pattern | Example |
| --- | --- | --- |
| Home carousel | `home/carousel/home-carousel-NN.webp` | `home-carousel-01.webp` |
| Research project | `research/<slug>/<slug>-NN.webp` | `research/research-1/research-1-03.webp` |
| Project | `projects/<slug>/<slug>-NN.webp` | `projects/project-3/project-3-02.webp` |
| Ongoing project | `projects/<slug>/<slug>-01.webp` (shown blurred) | `projects/ongoing-1/ongoing-1-01.webp` |
| Blog figure | `blog/<slug>/<slug>-NN.webp` | `blog/my-post/my-post-01.webp` |
| About carousel | `about/<name>/<name>-NN.webp` | `about/india-roads/india-roads-01.webp` |
| About hover maps | `about/map-<place>.svg` | `about/map-kolkata.svg` |
| About portrait | `about/portrait.webp` | — |

The `<slug>` always matches the project's `slug` in `src/data/` or the MDX
filename in `src/content/blog/`.

## Format

- **Aspect ratio:** 4:3 landscape for every carousel and figure slot. The
  portrait is square. Other ratios get cropped to fill, centered.
- **Size:** at most 1800px on the longest side. ~1600×1200 is plenty; the largest slot on the site is ~800px wide.
- **Type:** `.webp` (quality 85 suits most images) — every path on the site expects it. If you use a
  different extension, update it in the matching data file too.

## Adding images

1. Drop the file in the right folder with the right name.
2. Captions live in the data files, not the filenames:
   - Home → `src/data/home.js`
   - Research → `src/data/research.js`
   - Projects → `src/data/projects.js`
   - About → `src/data/about.js`
   - Blog → the `<Figure>` tags inside the `.mdx` file
3. To add more images to a carousel, add another entry to the `images` array.
   Cards use the first three; modals show up to 15.
