# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal site for Shounak Ray Chaudhuri (shounakrc.com) — research-forward, aimed at a technical/academic audience. Dark mode only.

## Commands

```bash
npm run dev      # Vite dev server with HMR
npm run build    # production build to dist/, then copies index.html -> 404.html
npm run preview  # serve the built dist/ locally
npm run lint     # eslint over the repo
```

No test runner is configured.

## Stack

Vite + React 19, JavaScript (no TypeScript). Tailwind v4, react-router-dom v7, MDX for long-form content, KaTeX for math, simple-icons for brand glyphs.

## Design system

All tokens live in the `@theme` block of `src/index.css`; Tailwind generates utilities from them (`--color-ground` → `bg-ground`). Don't hardcode colors in components.

- Palette: `ground`/`panel`/`raised` backgrounds, `edge`/`edge-strong` borders, `ink`/`muted`/`faint` text, `accent` (#ec1c24), plus `accent-dim` and `accent-bright` (hover).
- Fonts: Inter (`font-sans`, body), Space Grotesk (`font-display`, headings/name), JetBrains Mono (`font-mono`, labels/dates/code).
- **Corners stay sharp.** Every radius step is overridden to ≤4px, so `rounded-lg` is still nearly square. Keep it that way.
- Animation is CSS-only: `.reveal` + `<Reveal>` for scroll-in, `animate-fade-up` for mount. All of it no-ops under `prefers-reduced-motion` — preserve that when adding more.

## Content lives in data files, not components

Adding a project or post means editing data, never JSX:

| Content | Edit |
| --- | --- |
| Research projects | `src/data/research.js` (+ `researchInterests` for the rotating line) |
| Projects | `src/data/projects.js` (+ `projectTools`) |
| Blog index | `src/data/posts.js`, body in `src/content/blog/<slug>.mdx` |
| About prose | `src/content/about.mdx` |
| Name, socials, emails | `src/data/site.js` |
| Home carousel | `src/data/home.js` |

Research and Projects share `ProjectCard` + `ProjectModal` and differ only in data — a change to the card shape hits both pages.

Images go in `public/media/` and are referenced by absolute URL string (not imported). See `public/media/README.md` for the naming convention. `ImageSlot` renders a dashed placeholder printing the expected path when a file is missing, which is why the site looks complete with no images present — don't "fix" a missing image by removing its slot.

## Article layout (blog + About)

`ArticleLayout` renders prose left, margin rail right. `<Figure>` and `<Note>` are written inline in the MDX where they're referenced; on desktop each drops a zero-height inline anchor in the prose and portals its content into the rail, where a layout pass aligns it to its anchor's vertical offset and pushes later items down to avoid collisions. Below `lg` they render inline in the flow instead.

Two constraints when touching this:
- The anchor span must stay `inline-block` and zero-size. A block-level anchor breaks the line mid-sentence.
- Re-alignment is driven by a `ResizeObserver` plus font-ready and image-load listeners. Anything that changes prose height after paint needs to trigger `align()`.

Footnotes are numbered by hand via the `n` prop — there's no auto-numbering.

## Email obfuscation

Addresses are never assembled into a single string. `src/data/site.js` stores `{user, domain, tld}` parts and `ObfuscatedEmail` emits the chunks in reverse DOM order, flipped back visually with `flex-row-reverse` and `select-none`. Don't add a `mailto:` link or join the parts — that defeats the whole mechanism.

## Deployment

GitHub Pages via `.github/workflows/deploy.yml`, currently triggered on push to **`github-pages`** — a staging branch publishing to `https://srcploetoe.github.io/shounakrc-site/`. Only one branch may deploy, since a repo has exactly one Pages site. `scripts/spa-fallback.mjs` copies `index.html` to `404.html` so client-routed deep links survive a hard refresh. Repo Settings → Pages must be set to "GitHub Actions" as the source.

**Base path.** A project page is served from a subpath, so the workflow builds with `VITE_BASE=/shounakrc-site/`; `vite.config.js` defaults to `/`. Two things have to follow that base:
- `BrowserRouter basename={import.meta.env.BASE_URL}` in `main.jsx`.
- Anything in `public/` referenced as a plain string — Vite never sees those, so `asset()` in `src/lib/asset.js` prefixes them. Every image goes through `ImageSlot`, which calls it; the only other callers are the two CV links. **A new hardcoded `/media/...` or `/cv.pdf` outside `ImageSlot` will 404 on the project page and work fine locally.**

The workflow also deletes `public/CNAME` before building — a CNAME in the artifact makes Pages claim `shounakrc.com` repo-wide and takes the github.io URL down. Switching to the custom domain means reversing all three: trigger on `master`, drop the `VITE_BASE` env, drop the CNAME step.

`public/cv.pdf` is gitignored — it's currently an unrelated placeholder PDF. Swap in the real CV and remove the `.gitignore` line to ship it.

## ESLint

Flat config, `js.configs.recommended` + `react-hooks` + `react-refresh`. Two rules bite regularly:
- **`react-refresh/only-export-components`**: a module exporting a component can't also export constants or helpers. This is why `iconPaths.js` and `mdxComponents.js` are separate from `Icon.jsx` and `ArticleLayout.jsx`.
- **`react-hooks/set-state-in-effect`**: don't call `setState` in an effect body. Use `useSyncExternalStore` for external state (see `useMediaQuery`) or a callback ref for DOM nodes (see `ArticleLayout`).
