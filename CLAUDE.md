# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal site for Shounak Ray Chaudhuri (shounakrc.com) — research-forward, aimed at a technical/academic audience. Dark and light themes. Still in development: see [Placeholders](#placeholders-still-in-place) and [Planned work](#planned-not-built-yet).

Routes (`src/App.jsx`): `/`, `/research`, `/projects`, `/blog`, `/blog/:slug`, `/about`, `/stats`. Stats is reached from a button on Home, not the navbar.

## Commands

```bash
npm run dev      # Vite dev server with HMR
npm run build    # production build to dist/, then copies index.html -> 404.html
npm run preview  # serve the built dist/ locally
npm run lint     # eslint over the repo
```

No test runner is configured.

## Stack

Vite + React 19, JavaScript (no TypeScript). Tailwind v4, react-router-dom v7, MDX for long-form content, KaTeX for math, simple-icons for brand glyphs. Static site: no backend, no environment variables needed, and Stats charts are hand-written SVG with no chart library.

## Design system

All tokens live in the `@theme` block of `src/index.css`; Tailwind generates utilities from them (`--color-ground` → `bg-ground`). Don't hardcode colors in components.

- **Themes.** Dark is the `@theme` default; light redefines the same tokens under `:root[data-theme='light']`, so there are no `dark:` variants. An inline script in `index.html` sets the theme before first paint (saved choice, else the OS setting); `src/lib/theme.js` toggles it. A new color token usually needs a value in both, and changes should be checked in both.
- Palette: `ground`/`panel`/`raised` backgrounds, `edge`/`edge-strong` borders, `ink`/`muted`/`faint` text, `accent` (#ec1c24), plus `accent-dim` and `accent-bright` (hover). Special-purpose: `cta` (solid button, inverted in light mode), `mark-*` (gradient text), `stat-high` (green end of the Stats color scale; `accent` is the low end).
- Fonts: Inter (`font-sans`, body), Space Grotesk (`font-display`, headings/name), Hind Siliguri and Hind (Bengali and Devanagari fallbacks in both stacks), JetBrains Mono (`font-mono`, labels/dates/code). Loaded from Google Fonts in `index.html`. `RotatingText` enlarges Bengali and Hindi terms slightly, since they look small beside Latin.
- **Corners stay sharp.** Every radius step is overridden to ≤4px, so `rounded-lg` is still nearly square. Keep it that way.
- Animation is CSS-only, except the home page's canvas street: `.reveal` + `<Reveal>` for scroll-in, `animate-fade-up` for mount. All of it no-ops under `prefers-reduced-motion` — preserve that when adding more.
- **Gradient text** (`.text-gradient-accent`): the navbar wordmark and the emails. Each color layer must travel a whole number of its own tiles per loop, or the loop visibly jumps. `src/lib/gradient.js` randomizes the start and speed on each load, and its `TILES` must match the CSS `background-size`.
- **Backdrop** (`Backdrop.jsx`, mounted once in `Layout`): color glows placed at random on each load (`src/lib/glows.js`), strongest at the page's edges and masked down behind text. Over them, Home gets a lidar street on a canvas from `lg` up (`src/lib/pointCloud.js`), centered on the element marked `data-road-center`, and other pages get a random grid on each visit (`GridPattern.jsx`; add one by adding to `PATTERNS`). Its glow colors must not include the near-white `mark-tint`.
- **Custom cursor:** a hollow square that turns red over anything clickable. The colors are written into SVG data URLs, which can't read CSS variables, so keep the reds in step with `--color-accent` in both themes.
- **Pixel animals:** a dog (`src/lib/dog.js`, upcoming posts) and a cat that peeks in from the right edge on 1 in 10 visits to Home (`src/lib/cat.js`, `CAT_CHANCE` in `Home.jsx`). Frames are drawn as text; `src/lib/pixels.js` colors them from the site red and the `mark-*` tokens, so those must stay six-digit hex.
- **Cursor hints:** `CursorHint` (mounted once in `Layout`) shows a box beside the mouse over any element with `data-hint` (text) or `data-hint-image` (image path). Mouse only, so never put essential information in one. The home page buttons take a `hint` prop, which also sets `aria-description`.

## Content lives in data files, not components

Adding a project or post means editing data, never JSX:

| Content | Edit |
| --- | --- |
| Research projects | `src/data/research.js` (+ `researchInterests` for the rotating line) |
| Projects | `src/data/projects.js` (+ `projectTools`); `ongoing: true` for an unfinished one |
| Blog index | `src/data/posts.js`, body in `src/content/blog/<slug>.mdx`; `upcoming: true` and no date for an unwritten one |
| About prose | `src/content/about.mdx`; its carousels in `src/data/about.js` |
| Name, socials, emails | `src/data/site.js` |
| Home carousel, button hover hints | `src/data/home.js` |
| Stats page sections, ranges, color setpoints | `src/data/stats.js`, numbers in `public/stats.json` |

Research and Projects share `ProjectCard` + `ProjectModal`, so a change to the card shape hits both pages. The exception is Research from `lg` up, which uses `ResearchCard`: a full-width card that folds open in place (`Collapse`) instead of opening the popup. Research is only for work targeting publication; its entries can set `conference: { name, detail }`, which the card shows beside "Learn more".

Ongoing projects use `OngoingCard` (one blurred image, no modal). Upcoming posts have no page: clicking the title runs a pixel dog along the entry (`src/lib/dog.js`), as many at once as there are clicks. On Home's desktop rail, any upcoming post counts as the newest: "Latest post" then runs the dog across the button instead of opening a page. The phone/tablet row always links to the newest published post, and hides the button when there is none (`postsByDate` may be empty).

Images go in `public/media/` and are referenced by absolute URL string (not imported). See `public/media/README.md` for the naming convention. `ImageSlot` renders a dashed placeholder printing the expected path when a file is missing, which is why the site looks complete with no images present — don't "fix" a missing image by removing its slot.

## Article layout (blog + About)

`ArticleLayout` renders prose left, margin rail right. `<Figure>`, `<Gallery>` (a carousel) and `<Note>` (a footnote) are written inline in the MDX where they're referenced; on desktop each drops a zero-height inline anchor in the prose and portals its content into the rail, where a layout pass aligns it to its anchor's vertical offset and pushes later items down to avoid collisions. Below `lg`, figures and galleries render in the flow instead; inside a paragraph they become full-width floats, so the current line finishes before the item appears. Numbered notes take no space there: the number is an underlined button that opens the note in a popup (`FootnotePopup`). A `<Note>` without `n` has nothing to tap, so it stays in the flow.

The optional `lead` and `portrait` props are used by About: `lead` sits above the prose, and `portrait` tops the rail, with margin items starting below it. Between `sm` and `lg` the portrait floats right and text wraps around it; on phones it comes first.

Constraints when touching this:
- The anchor span must stay `inline-block` and zero-size. A block-level anchor breaks the line mid-sentence.
- Re-alignment is driven by a `ResizeObserver` plus font-ready and image-load listeners. The observer watches the prose, the rail and each margin item; anything else that changes prose height after paint needs to trigger `align()`.

Writing MDX (available everywhere through `mdxComponents.js`, no imports needed):
- **Links:** `[text](url "Title")`. `ArticleLink` turns the title into the cursor hint. Site paths navigate in place; other sites open in a new tab.
- **Footnotes:** `<Note n="1">…</Note>`, numbered by hand. There's no auto-numbering.
- **Carousels:** `<Gallery images={...} />`, with the image list imported from a data file at the top of the MDX (see `about.mdx`).
- **Image hints:** `<ImageHint src="/media/..." alt="...">text</ImageHint>` shows an image beside the cursor.
- **Dollar signs:** write `\$`. Otherwise remark-math reads the text between two of them as an equation.

## Stats page

`Stats.jsx` fetches `public/stats.json` in the browser and renders one `StatPanel` per entry in `statSections`. `HoursChart` draws bars for up to 14 days and a line beyond that. Calculations and formatting are in `src/lib/stats.js`.

`stats.json` holds one array per section, one entry per day in date order: `{ "date": "YYYY-MM-DD", "hours": number | null }`. Use `null` for a day with no data; `0` means a real zero. `sample` lists the sections whose numbers are made up, which the page labels as sample data. Remove a key from it once its data is real.

**Privacy.** This file is public, and stays in the git history once pushed. It may hold only a date and a total number of hours. Never add sleep or wake times, the type or time of exercise, what the work was, or anything else from the daily log.

## Email obfuscation

Addresses are never assembled into a single string. `src/data/site.js` stores `{user, domain, tld}` parts and `ObfuscatedEmail` emits the chunks in reverse DOM order, flipped back visually with `flex-row-reverse` and `select-none`. Don't add a `mailto:` link or join the parts — that defeats the whole mechanism.

## Deployment

GitHub Pages via `.github/workflows/deploy.yml`. **Every push to `master` deploys to production at `https://shounakrc.com`**, so don't push unless asked. `public/CNAME` holds the custom domain and must stay. Repo Settings → Pages must be set to "GitHub Actions" as the source. `scripts/spa-fallback.mjs` copies `index.html` to `404.html` so client-routed deep links survive a hard refresh.

**Base path.** The site is served from the domain root, so `vite.config.js` defaults to `/`. It can still be built for a subpath by setting `VITE_BASE` (e.g. `/shounakrc-site/` for a github.io project page, which would also need `public/CNAME` left out). To keep that working:
- `BrowserRouter` takes `basename={import.meta.env.BASE_URL}` in `main.jsx`.
- Anything in `public/` referenced as a plain string goes through `asset()` in `src/lib/asset.js`, since Vite never sees those strings. `ImageSlot` does this for every image; the only other callers are the CV links on Home and the `stats.json` fetch.

`public/cv.pdf` is the real CV and is committed. Replace the file to update it.

## Analytics

Cloudflare Web Analytics, loaded by an inline script at the end of `index.html` only when the hostname is `shounakrc.com` (or `www.`), so local and preview builds are never counted. Cookie-free; it tracks client-side route changes itself. The token is public by design. It can't record custom events such as CV downloads, and keeps six months of data. The domain's DNS is at Porkbun, not Cloudflare, so the script is what does the counting: don't remove it expecting automatic injection.

## Placeholders still in place

- The two ongoing projects need a timeframe, description and image, and the upcoming post needs real text.
- No blog posts are published yet. `src/content/blog/examples/` holds three sample articles as formatting references; the blog's glob doesn't reach that folder, so they never ship. Copy one up a level to start a post.
- `research-2` to `research-4` in `src/data/research.js` are invented examples, hidden because only entries with `visible: true` are shown. Replace their contents before showing one. The real entry still has placeholder image captions and a dead "Code" link (`#`).
- The two About carousels have no images yet (`src/data/about.js`).
- Exercise and work hours in `public/stats.json` are made up. Sleep is real, imported once from a CSV export, so it doesn't update.
- The "under development" bar is on. Set `SHOW_ANNOUNCEMENT` to `false` in `Layout.jsx` to remove it, which also makes the navbar hide on scroll down.

## Planned, not built yet

This doesn't exist in the code. Update this section when that changes.

**Stats from Notion.** A new Notion database will pull selected values from the private daily log, so the site never reads the log itself. Expected properties: Date, Sleep, Exercise, Work, as plain values. The plan:
- A script run by a daily scheduled GitHub Actions build reads that database and writes `stats.json` in the format above, so the page itself needs no changes.
- The Notion token is a GitHub Actions secret, shared only with that database. It must never reach client code, a `VITE_` variable, or the repo.
- If the sync fails, keep the last good data instead of publishing an empty file.
- Drop `exercise` and `work` from `sample` once they're real.

Waiting on the database being created.

## ESLint

Flat config, `js.configs.recommended` + `react-hooks` + `react-refresh`. Two rules bite regularly:
- **`react-refresh/only-export-components`**: a module exporting a component can't also export constants or helpers. This is why `iconPaths.js` and `mdxComponents.js` are separate from `Icon.jsx` and `ArticleLayout.jsx`.
- **`react-hooks/set-state-in-effect`**: don't call `setState` in an effect body. Use `useSyncExternalStore` for external state (see `useMediaQuery`) or a callback ref for DOM nodes (see `ArticleLayout`).

One known error predates this list: the unused `lorem` in `src/data/projects.js`.
