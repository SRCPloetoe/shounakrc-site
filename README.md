# shounakrc.com

The personal website of Shounak Ray Chaudhuri, an engineering student at Caltech working on autonomous vehicles, computer vision, and robotics.

**Visit it at [shounakrc.com](https://shounakrc.com).** It's still in development, so some content is placeholder text.

## What's on it

- **Research:** work aimed at publication, with links to papers, preprints, and talks
- **Projects:** finished builds, plus a preview of what's in progress
- **Blog:** articles with margin notes, figures, math, and code (the first one is on its way)
- **About:** background and motivation
- **Stats:** charts of hours slept, exercised, and worked each day. Sleep is real data; exercise and work are sample data for now, and labeled that way.

There are dark and light themes, and a pixelated animal or two if you click around or get lucky.

## How it works

It's a static site: there's no server or database, just files built ahead of time and hosted on GitHub Pages.

| Part | Built with |
| --- | --- |
| Interface | [React](https://react.dev) and [React Router](https://reactrouter.com), in JavaScript |
| Styling | [Tailwind CSS](https://tailwindcss.com), with every color and font defined once in `src/index.css` |
| Articles | [MDX](https://mdxjs.com) (Markdown with components), and [KaTeX](https://katex.org) for math |
| Build | [Vite](https://vite.dev) |
| Hosting | GitHub Pages, deployed by GitHub Actions on every push to `master` |
| Analytics | Cloudflare Web Analytics, which doesn't use cookies |

A few parts that might be interesting to read:

- **Margin notes** (`src/components/ArticleLayout.jsx`): footnotes and figures are written inline in the article, then placed in the right-hand column level with the line that mentions them, and moved down when they'd overlap. On small screens figures go back into the text, and footnotes open in a popup when their number is tapped.
- **Charts** (`src/components/HoursChart.jsx`): drawn directly as SVG, without a chart library. Color shows how close each day was to a target.
- **Flowing gradient text** (`src/index.css`, `src/lib/gradient.js`): CSS only, with a random starting point on each visit.
- **Pixel animals** (`src/lib/dog.js`, `src/lib/cat.js`): each frame is drawn as rows of text characters, and every animal gets its own random coat.
- **Email addresses** (`src/components/ObfuscatedEmail.jsx`): never appear in order in the page's code, to make them harder for spam bots to collect.

Animations are turned off for visitors whose device is set to reduce motion.

## Where things are

```
src/
  pages/        one file per page
  components/   shared pieces of the interface
  data/         projects, research, posts, links, and other content
  content/      the About text and blog articles, in MDX
  lib/          helpers for stats, themes, and pixel animals
public/         images, the CV, and stats.json
```

Most updates mean editing a file in `src/data/` or `src/content/`, not the interface code.

## Running it locally

You'll need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run dev      # local site that updates as you edit
npm run build    # production build in dist/
npm run preview  # serve that build locally
npm run lint     # check the code
```

[`CLAUDE.md`](CLAUDE.md) has more detailed notes on the design and code, written for the AI coding assistant used to help build this site.
