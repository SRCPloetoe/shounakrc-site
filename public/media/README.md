# Media

Drop images here. Everything under `public/` is served from the site root, so a
file at `public/media/about/portrait.jpg` is referenced as `/media/about/portrait.jpg`.

Any image slot whose file is missing renders as a dashed placeholder printing
the exact path it wants — so you can always see where a file belongs.

## Naming convention

Two-digit, zero-padded, ordered: `NN` starts at `01` and matches carousel order.

| Location | Pattern | Example |
| --- | --- | --- |
| Home carousel | `home/carousel/home-carousel-NN.jpg` | `home-carousel-01.jpg` |
| Research project | `research/<slug>/<slug>-NN.jpg` | `research/slam-loop-closure/slam-loop-closure-03.jpg` |
| Project | `projects/<slug>/<slug>-NN.jpg` | `projects/fpv-drone-frame/fpv-drone-frame-02.jpg` |
| Blog figure | `blog/<slug>/<slug>-NN.jpg` | `blog/reading-a-point-cloud/reading-a-point-cloud-01.jpg` |
| About figure | `about/about-NN.jpg` | `about/about-02.jpg` |
| About portrait | `about/portrait.jpg` | — |

The `<slug>` always matches the project's `slug` in `src/data/` or the MDX
filename in `src/content/blog/`.

## Format

- **Aspect ratio:** 4:3 landscape for every carousel and figure slot. The
  portrait is square. Other ratios get cropped to fill, centered.
- **Size:** ~1600×1200 is plenty; the largest slot on the site is ~800px wide.
- **Type:** `.jpg` for photos, `.png` for figures and screenshots with text. If
  you use `.png`, update the extension in the matching data file.

## Adding images

1. Drop the file in the right folder with the right name.
2. Captions live in the data files, not the filenames:
   - Home → `src/data/home.js`
   - Research → `src/data/research.js`
   - Projects → `src/data/projects.js`
   - Blog / About → the `<Figure>` tags inside the `.mdx` file
3. To add more images to a carousel, add another entry to the `images` array.
   Cards use the first three; modals show up to 15.
