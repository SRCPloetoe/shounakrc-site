# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal site for Shounak Ray Chaudhuri (shounakrc.com) — research-forward, aimed at a technical/academic audience. Dark and light themes. Still in development: see [Unfinished content](#unfinished-content) and [Planned work](#planned-not-built-yet).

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
- Page animation is CSS-only, except the home page's WebGL street, the carousels' slides, the blog's compact/wide switch, and the canvas and mouse effects below: `.reveal` + `<Reveal>` for scroll-in (`useStagger` makes a group of them start one at a time; `ArticleLayout` does this for every paragraph and margin item), `animate-fade-up` for mount. All of it no-ops under `prefers-reduced-motion` — preserve that when adding more.
- **Gradient text** (`.text-gradient-accent`): the navbar wordmark and the emails. Each color layer must travel a whole number of its own tiles per loop, or the loop visibly jumps. `src/lib/gradient.js` randomizes the start and speed on each load, and its `TILES` must match the CSS `background-size`.
- **Backdrop** (`Backdrop.jsx`, mounted in `Layout`): color glows placed at random on each load (`src/lib/glows.js`), strongest at the page's edges and covered partly by `.backdrop-shade` behind text. They scroll with the page, in screen-tall sheets that only exist near the screen. Over them, Home gets a lidar street from `lg` up, centered on the element marked `data-road-center`, and other pages get a random grid on each visit (`GridPattern.jsx`; add one by adding to `PATTERNS`). The street and grids sit inside `<main>`, so they stop at the footer. The glow colors must not include the near-white `mark-tint`.
- **Water drop** (`src/lib/dropLens.js`): a small rounded square that follows the mouse and bends the glows behind it. CSS can't do that in every browser, so it recomputes the glows' colors itself: its falloff must match `.glow` in `index.css`, and it must stay between the glows and `.backdrop-shade`. Text, grids and the street aren't bent. The constants at the top set its size, shape, strength and how softly it fades out. Mouse only, off under reduced motion.
- **Lidar street:** each load of Home picks one of four streets and one of two beams (`pulse` or `rotate`) at random; `/?street=freeway&beam=rotate` forces a choice. `src/lib/pointCloud.js` draws it with WebGL, `streetScenes.js` lays out the streets, and `streetModels.js` has the cars, buildings and other objects. The sensor car's lane is always centered on x = 0. `NOISE` in `pointCloud.js` sets how far points stray from the surfaces. The tokens it reads (`muted`, `accent`) must stay six-digit hex.
- **Announcement bar:** `useAnnouncement` in `Layout.jsx` decides what it says. It shows on preview posts; the site-wide "under development" one is off (`SHOW_ANNOUNCEMENT`). The desktop navbar hides on scroll down, behind the bar if there is one. Anything placed below the navbar has to add `--bar`, the bar's height or 0px.
- **Custom cursor:** a hollow square that turns red over anything clickable. The colors are written into SVG data URLs, which can't read CSS variables, so keep the reds in step with `--color-accent` in both themes.
- **Carousels** (`Carousel.jsx`) loop in both directions without duplicate slides: `placeSlides` moves the slides that are out of sight to whichever end needs them, and each move is a Web Animations slide that can start midway through the last one. Counters and dots always follow the real index.
- **Full-screen images** (`Lightbox.jsx`), from `lg` up: clicking an image or carousel opens it over the whole window. `Carousel` renders its own popup from the same state, so the two always show the same image; turn it off with `zoom={false}`, as Home does. Use `ZoomImage` instead of `ImageSlot` for a single image that should open. Not included: the blurred ongoing-project images (kept blurred on purpose), author portraits, cursor hints and video thumbnails.
- **Footer:** one row from 360px wide, two below that.
- **Pixel animals:** a dog (`src/lib/dog.js`, upcoming posts) and a cat that peeks in from the right edge on 1 in 10 visits to Home (`src/lib/cat.js`, `CAT_CHANCE` in `Home.jsx`). Frames are drawn as text; `src/lib/pixels.js` colors them from the site red and the `mark-*` tokens, so those must stay six-digit hex.
- **Confetti:** clicking the icon on a "coming soon" item five times or more in a row throws pixels, and clicking the words "coming soon" throws "Coming Soon™" (`ComingSoon.jsx`). The [at] and [dot] in the emails throw @ and . characters the same way. `ConfettiSpot.jsx` counts the clicks and `src/lib/confetti.js` draws the pieces.
- **Cursor hints:** `CursorHint` (mounted once in `Layout`) shows a box beside the mouse over any element with `data-hint` (text) or `data-hint-image` (image path). Mouse only, unless the element also has `data-hint-tap` (the emails do), which shows the hint on tap on a touchscreen, until a tap elsewhere or a scroll fades it out. Never put essential information in one. The home page buttons take a `hint` prop, which also sets `aria-description`.

## Content lives in data files, not components

Adding a project or post means editing data, never JSX:

| Content | Edit |
| --- | --- |
| Research projects | `src/data/research.js` (+ `researchInterests` for the rotating line) |
| Projects | `src/data/projects.js` (+ `projectTools`); `ongoing: true` for an unfinished one |
| Blog index | `src/data/posts.js`, body in `src/content/blog/<slug>.mdx`; `upcoming: true` and no date for an unwritten one, with an optional `expected: 'Jan 2027'`; add `preview: true`, a date and the body to let people read it early |
| Portraits beside blog authors | `src/data/authors.js`, by exact name; anyone else gets a generic face |
| About prose | `src/content/about.mdx`; its carousels in `src/data/about.js` |
| Name, socials, emails | `src/data/site.js` |
| Home carousel, button hover hints | `src/data/home.js` |
| Stats page sections, ranges, color setpoints | `src/data/stats.js`, numbers in `public/stats.json` |

Research and Projects share `ProjectCard` + `ProjectModal`, so a change to the card shape hits both pages. The exception is Research from `lg` up, which uses `ResearchCard`: a full-width card that folds open in place (`Collapse`) instead of opening the popup. Research is only for work targeting publication; its entries can set `conference: { name, detail }`, which the card shows beside "Learn more".

Ongoing projects use `OngoingCard` (one blurred image, no modal). Save their images at about 160x120, since the blur is only visual and the files are public. Upcoming posts have no page, except previews (see below): clicking the title or its gray "Coming soon" button (published posts get a red "Read" one) runs a pixel dog along the entry (`src/lib/dog.js`), as many at once as there are clicks. On Home's desktop rail, any upcoming post counts as the newest: "Latest post" then opens `/blog`, where that post is listed first. The phone/tablet grid always links to the newest published post, and hides the button when there is none (`postsByDate` may be empty).

Images go in `public/media/` and are referenced by absolute URL string (not imported). They are WebP, at most 1800px on the longest side, at quality 85 (higher or lossless where an image needs it). The only exceptions are the two SVG maps and the favicons. The full-size originals are in `image-backup/`, which git ignores and exists only on Shounak's computer: convert from those, never from an already compressed file. The exception is `project-nextech-02`, whose original shows people's email addresses. They're blurred in the site's copy, so don't regenerate it from the backup without blurring them again. See `public/media/README.md` for the naming convention. `ImageSlot` renders a dashed placeholder printing the expected path when a file is missing, which is why the site looks complete with no images present — don't "fix" a missing image by removing its slot.

## Article layout (blog + About)

`ArticleLayout` renders prose left, margin rail right. `<Figure>`, `<Gallery>` (a carousel, with its dots over the image) and `<Note>` (a footnote) are written inline in the MDX where they're referenced; on desktop each drops a zero-height inline anchor in the prose and portals its content into the rail, where a layout pass aligns it to its anchor's vertical offset and pushes later items down to avoid collisions. Below `lg`, figures and galleries render in the flow instead; inside a paragraph they become full-width floats, so the current line finishes before the item appears. Numbered notes take no space there: the number is an underlined button that opens the note in a popup (`FootnotePopup`). A `<Note>` without `n` has nothing to tap, so it stays in the flow.

The optional `lead` and `portrait` props are used by About: `lead` sits above the prose, and `portrait` tops the rail, with margin items starting below it. Between `sm` and `lg` the portrait floats right and text wraps around it; on phones it comes first.

**Preview posts** (`preview: true`) are unfinished posts people can read early. They stay listed as upcoming, with a gray "Preview" button that opens `PreviewDialog`: they have to tick a box before the post opens, with the announcement bar on it. `src/lib/preview.js` holds that permission in memory for one visit, so a reload, leaving the post, or a shared link leads back to the popup (`useAccess` in `BlogPost.jsx`). It's a notice, not protection: the text ships in the public JavaScript and is in the public repo, so nothing private can go in one.

Blog posts only (`BlogPost.jsx`), not About:
- **Table of contents** (`TableOfContents.jsx`), from `lg` up. It reads the `h2` and `h3` elements from the page, so nothing is listed by hand, and scrolls separately from the page. In the compact view it sits in the window's left margin when there's room (about 1650px), so the article keeps the site's usual edges; below that the article gives up width.
- **Compact/wide switch** (`ViewToggle.jsx`), above the table of contents. Wide puts the outline and the margin rail at the window's edges and gives the text everything between. The choice is saved in `localStorage` (`src/lib/articleView.js`). The header's right margin in the wide view must match `ArticleLayout`'s rail width plus its gap. Switching is animated with the View Transitions API (`src/lib/articleMorph.js`, timing at the end of `index.css`): each block near the window gets a name, so a new kind of block needs to match a selector there or it only cross-fades. Browsers without the API, and reduced motion, switch instantly.
- **Collapsible sections** (`ArticleSection.jsx`): an arrow beside each `h2` folds everything up to the next one. `scripts/rehype-sections.mjs` groups the MDX into `<section>`s at build time, for every MDX file, so an `h2` in About would get a plain section. An `h3` folds only if it's marked `[-]` or `[+]`, and its arrow comes after its words. With a mouse the arrow shows on hover or while folded; touchscreens always show it. Folded content is `inert`, which `align()` and the outline use to skip it. The outline unfolds a section before jumping into it (`src/lib/sections.js`).
- **Fold-out text** (`ArticleDetails.jsx`): a line of `-# Label` in the MDX becomes a centered gray button that hides everything up to the next `-#` or `##`. Opening it draws a line out to both sides from behind the button, then pulls a second line down to make a box around that text (`ACROSS` and `DOWN`, each delayed by the other's duration). It isn't Markdown: `rehype-sections.mjs` finds it in the paragraph text. It shares its folding with the sections through `useFold`. On desktop the box spans the text and the margin rail, and has a rail of its own, so figures, galleries and notes written in it open and close with it. A box is pushed down when an image from the text above would run into it. In About it would be a plain `<details>`.
- **Heading links** (`ArticleHeading.jsx`): hovering a heading on desktop shows a button after its words that copies a link to it. The link's end comes from the heading's text, so renaming a heading breaks links already shared to it. Opening one unfolds whatever the heading is in.
- **YouTube videos** (`YouTube.jsx`), as wide as the text up to 896px (`max-w-4xl`), which only the wide view reaches. Only a thumbnail loads until it's clicked. It's in `blogComponents` rather than `mdxComponents`, so About can't use it.
- **Spacing:** blog posts are packed closer than About and the project write-ups, through the `[data-view]` rules in `index.css`. `data-view` is only on blog posts.
- **Opening paragraph:** in the compact view, a post's first paragraph spans the rail too (`index.css`), and its margin items go below it.

Constraints when touching this:
- `useMarginRail.js` does the aligning, for the article's rail and each fold-out box's. Anything new that spans the rail has to be added to its `ACROSS`. `--rail` in `ArticleLayout` must match the rail width plus its gap.
- The anchor span must stay `inline-block` and zero-size. A block-level anchor breaks the line mid-sentence.
- Re-alignment is driven by a `ResizeObserver` plus font-ready and image-load listeners. The observer watches the prose, the rail and each margin item; anything else that changes prose height after paint needs to trigger `align()`.

Writing MDX (available everywhere through `mdxComponents.js`, no imports needed):
- **Links:** `[text](url "Title")`. `ArticleLink` turns the title into the cursor hint. Site paths navigate in place; other sites open in a new tab.
- **Footnotes:** `<Note n="1">…</Note>`, numbered by hand. There's no auto-numbering.
- **Carousels:** `<Gallery images={...} />`, with the image list imported from a data file at the top of the MDX (see `about.mdx`). Add `autoplay` to start at a random image, advance by itself and show a pause button, as About does.
- **Videos (blog only):** `<YouTube url="https://www.youtube.com/watch?v=..." title="..." caption="..." />` on a line of its own. `title` is for screen readers; `caption` is optional, and so are `start="1:30"` and `end="2:45"`, both counted from the beginning of the video.
- **Open or closed at first (blog only):** end a `##`, `###` or `-#` line with `[-]` to start it closed or `[+]` to start it open. Without a mark, `##` starts open, `-#` starts closed, and `###` can't be folded. A closed heading hides whatever is in it; opening it shows each inner one in its own state. The plugin removes the marks, so it must stay ahead of `rehype-slug` in `vite.config.js`.
- **Fold-out text (blog only):** `-# Label` on a line of its own, with a blank line above and below. Right under a list, a missing blank line makes it part of the last item.
- **Placement:** put figures, galleries and notes right after a sentence, on the same line. On a line of their own they leave an extra gap on desktop.
- **Image hints:** `<ImageHint src="/media/..." alt="...">text</ImageHint>` shows an image beside the cursor.
- **Dollar signs:** write `\$`. Otherwise remark-math reads the text between two of them as an equation.

## Stats page

`Stats.jsx` fetches `public/stats.json` in the browser and renders one `StatPanel` per entry in `statSections`. `HoursChart` draws bars for up to 14 days and a line beyond that. Calculations and formatting are in `src/lib/stats.js`.

`stats.json` holds one array per section, one entry per day in date order: `{ "date": "YYYY-MM-DD", "hours": number | null }`. Use `null` for a day with no data; `0` means a real zero. `sample` lists the sections whose numbers are made up, which the page labels as sample data. Remove a key from it once its data is real. A section's `note` in `src/data/stats.js` is shown in the same kind of box: sleep has one saying its data is static, to remove once the Notion sync works.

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

## Unfinished content

- No blog posts are published yet. The high school one is a preview post, and still has placeholder text and videos. `src/content/blog/examples/` holds three sample articles as formatting references; the blog's glob doesn't reach that folder, so they never ship. Copy one up a level to start a post.
- `research-1` is the only research entry, and has no "Code" link until there's a repository to link. Don't add invented or filler entries, even with `visible: false`: hidden ones still ship in the public JavaScript.
- The first Home carousel image has no caption.
- Exercise and work hours in `public/stats.json` are made up. Sleep is real, but static: it was imported from a CSV export, and newer days are added by hand when Shounak gives them.

## Planned, not built yet

None of this exists in the code. Update this section, and "Planned" in `README.md`, when that changes.

**Calendar booking link.** A way for visitors to book time with Shounak.

**Tutoring.** Offering tutoring services through the site.

**Freelancing.** Offering paid engineering work through the site.

The details of these three (booking service, where they go on the site, subjects, rates) are undecided: ask before building, and don't invent them. The site has no backend, so bookings and payments would need an outside service. Keep the email obfuscation for any contact details.

**Organizations section on About.** A bit about Shounak's involvement with certain organizations, such as PNT (Project NexTech) and IRO. Which ones to include and what to say are undecided: ask, including what IRO stands for, and don't invent roles or details.

**Stats from Notion.** A new Notion database will pull selected values from the private daily log, so the site never reads the log itself. Expected properties: Date, Sleep, Exercise, Work, as plain values. The plan:
- A script run by a daily scheduled GitHub Actions build reads that database and writes `stats.json` in the format above, so the page itself needs no changes.
- The Notion token is a GitHub Actions secret, shared only with that database. It must never reach client code, a `VITE_` variable, or the repo.
- If the sync fails, keep the last good data instead of publishing an empty file.
- Drop `exercise` and `work` from `sample` once they're real, and sleep's `note` once it updates.

Waiting on the database being created. Planned for after the current work is published.

## ESLint

Flat config, `js.configs.recommended` + `react-hooks` + `react-refresh`. Two rules bite regularly:
- **`react-refresh/only-export-components`**: a module exporting a component can't also export constants or helpers. This is why `iconPaths.js` and `mdxComponents.js` are separate from `Icon.jsx` and `ArticleLayout.jsx`.
- **`react-hooks/set-state-in-effect`**: don't call `setState` in an effect body. Use `useSyncExternalStore` for external state (see `useMediaQuery`) or a callback ref for DOM nodes (see `ArticleLayout`).

The repo lints clean; keep it that way.
