# Media

Drop images here. Everything under `public/` is served from the site root, so a
file at `public/media/about/portrait.png` is referenced as `/media/about/portrait.png`.

Any image slot whose file is missing renders as a dashed placeholder printing
the exact path it wants — so you can always see where a file belongs.

## Naming convention

Two-digit, zero-padded, ordered: `NN` starts at `01` and matches carousel order.

| Location | Pattern | Example |
| --- | --- | --- |
| Home carousel | `home/carousel/home-carousel-NN.png` | `home-carousel-01.png` |
| Research project | `research/<slug>/<slug>-NN.png` | `research/research-3/research-3-03.png` |
| Project | `projects/<slug>/<slug>-NN.png` | `projects/project-3/project-3-02.png` |
| Ongoing project | `projects/<slug>/<slug>-01.png` (shown blurred) | `projects/ongoing-1/ongoing-1-01.png` |
| Blog figure | `blog/<slug>/<slug>-NN.png` | `blog/my-post/my-post-01.png` |
| About carousel | `about/<name>/<name>-NN.png` | `about/india-roads/india-roads-01.png` |
| About hover maps | `about/map-<place>.svg` | `about/map-kolkata.svg` |
| About portrait | `about/portrait.png` | — |

The `<slug>` always matches the project's `slug` in `src/data/` or the MDX
filename in `src/content/blog/`.

## Format

- **Aspect ratio:** 4:3 landscape for every carousel and figure slot. The
  portrait is square. Other ratios get cropped to fill, centered.
- **Size:** ~1600×1200 is plenty; the largest slot on the site is ~800px wide.
- **Type:** `.png` everywhere — every path on the site expects it. If you use a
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
