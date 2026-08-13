# Launch checklist

Everything between the current placeholder site and shounakrc.com being live.

Work top to bottom if you like, but **Phase 4 (deploy) doesn't depend on Phases 1–3** — you can prove the pipeline works with placeholder content, then fill content in afterwards. The only reason to wait is that the placeholder site would be publicly visible in the meantime.

```bash
npm run dev     # local preview at localhost:5173, hot reloads on save
npm run lint    # run before committing
npm run build   # production build; also writes dist/404.html
```

Every image slot that has no file renders as a dashed box printing the exact path it wants. That's your worklist — anything dashed is unfilled.

---

## Phase 1 — Images

**47 slots total.** All are 4:3 landscape except the About portrait (square). Aim for ~1600×1200; the largest slot on the site renders about 800px wide. Anything not 4:3 gets center-cropped to fill.

Filenames are zero-padded and sequential: `-01`, `-02`, … Captions live in the data files, not the filenames.

### Home carousel — 12 slots

`public/media/home/carousel/home-carousel-NN.png` — `01` through `12`

- [ ] Add 12 images (the brief called for 10–15; to change the count, edit the list in `src/data/home.js`)
- [ ] Rewrite all 12 captions in `src/data/home.js`

These are the first thing anyone sees. Photos of you doing things — presenting, in the lab, at a competition — beat product shots of hardware.

### Research — 14 slots

`public/media/research/<slug>/<slug>-NN.png`

- [ ] `lidar-camera-fusion` — 5 images
- [ ] `adverse-weather-detection` — 3 images
- [ ] `slam-loop-closure` — 3 images
- [ ] `pedestrian-intent` — 3 images

The **first three** of each appear on the grid card, so make those the strongest. The modal shows up to 15 — add more by appending to the `images` array in `src/data/research.js`.

### Projects — 12 slots

`public/media/projects/<slug>/<slug>-NN.png`

- [ ] `cnc-fixture-toolkit` — 3 images
- [ ] `beamng-scenario-suite` — 3 images
- [ ] `fpv-drone-frame` — 3 images
- [ ] `telemetry-dashboard` — 3 images

### Blog figures — 5 slots

`public/media/blog/<slug>/<slug>-NN.png`

- [ ] `reading-a-point-cloud` — 2 figures
- [ ] `calibration-is-the-whole-game` — 2 figures
- [ ] `notes-on-simulation-fidelity` — 1 figure

### About — 4 slots

- [ ] `public/media/about/portrait.png` — **square**, not 4:3
- [ ] `public/media/about/about-01.png`
- [ ] `public/media/about/about-02.png`
- [ ] `public/media/about/about-03.png`

> **Using PNG instead of JPG?** Update the extension in the matching data file or `<Figure src>` — the path is written out explicitly, it isn't guessed.

---

## Phase 2 — Content

### Research projects — `src/data/research.js`

Four placeholder entries to replace. Per project:

- [ ] `title` — the real project name
- [ ] `subtitle` — venue and status (`"NeurIPS 2026 Workshop"`, `"Under review"`, `"In progress"`), or delete the field
- [ ] `blurb` — **10–15 words**, shown on the card. What it does, not why it matters
- [ ] `summary` — **~50 words**, shown in the modal's right rail. Input, output, headline result
- [ ] `body` — the full write-up, an array of paragraph strings. No length limit; the panel scrolls
- [ ] `location` and `lab` — e.g. `"Pasadena, CA"` / `"Burdick Lab, Caltech"`
- [ ] `collaborators` — array of names, in author order
- [ ] `paper` — `{ href, label }`, or `null` if unpublished (the card's document icon disappears when null)
- [ ] `links` — array of `{ label, href, icon }`. Icons available: `document`, `github`, `youtube`, `external`
- [ ] `skills` — array of labels; icons auto-match by name and fall back to a generic mark
- [ ] `slug` — must match the media folder name

Also:

- [ ] Edit `researchInterests` — the rotating "I'm interested in ___" list
- [ ] Adjust the `fields` text on `<Collaborate>` in `src/pages/Research.jsx`

Adding a fifth project is just another object in the array plus a matching media folder. Fewer than four: delete objects.

### Projects — `src/data/projects.js`

- [ ] Same field list as above, for all four entries
- [ ] Edit `projectTools` — the rotating "I use ___" list
- [ ] Adjust the `<Collaborate>` text in `src/pages/Projects.jsx`

### Blog — `src/data/posts.js` + `src/content/blog/*.mdx`

Three placeholder posts. For each:

- [ ] Metadata in `src/data/posts.js`: `title`, `subtitle`, `date` (`YYYY-MM-DD`), `authors`, `summary`, `links`
- [ ] Body in `src/content/blog/<slug>.mdx`

Writing MDX — plain Markdown, plus:

| Element | Syntax |
| --- | --- |
| Margin figure | `<Figure src="..." heading="Figure 1" caption="..." />` |
| Numbered footnote | `<Note n="1">text</Note>` |
| Unnumbered aside | `<Note>text</Note>` |
| Inline math | `$r^2$` |
| Display math | `$$ ... $$` |
| Code | ` ```python ` fenced blocks |

Figures and notes go **inline, at the point in the prose they relate to** — they get pulled into the right rail and aligned to that spot automatically. Footnotes are numbered **by hand** via `n`; there's no auto-numbering, so renumber if you reorder.

To add a post: create the `.mdx` file, add the entry to `posts.js`, create `public/media/blog/<slug>/`. To delete one, remove both. The index sorts by date automatically.

### About — `src/content/about.mdx`

- [ ] Replace all five lorem paragraphs (brief called for 3–5 of 5–7 sentences: who you are, your life, where you're headed at Caltech, how you got here)
- [ ] Replace the 3 `<Figure>` captions and headings
- [ ] Replace the 2 `<Note>` footnotes
- [ ] Check the intro line and tagline in `src/pages/About.jsx`

### Site-wide — `src/data/site.js`

- [ ] Confirm `tagline` ("MechE + Robotics @ Caltech")
- [ ] Confirm `location` ("San Diego / Pasadena, CA")
- [ ] Verify all social URLs still resolve
- [ ] Email parts are already correct — **but see the warning below**

> ⚠️ **Never join the email parts into one string** and never add a `mailto:` link. The addresses are stored split and rendered in reverse DOM order specifically so scrapers can't lift them. Joining them defeats the entire mechanism.

---

## Phase 3 — Identity assets

- [ ] **Favicon** — replace `public/favicon.ico` (currently a generated placeholder: an accent square, deliberately ugly so you'd notice). 32×32 minimum; a multi-size `.ico` is better
- [ ] **CV** — replace `public/cv.pdf` (currently the unrelated AP Gov PDF)
- [ ] **Un-ignore the CV** once it's the real one: delete the `public/cv.pdf` line from `.gitignore`, then `git add -f public/cv.pdf`. Until you do this the file is local-only and **the live site's CV link will 404**
- [ ] **Page title** — `<title>` in `index.html` (currently "Shounak Ray Chaudhuri")
- [ ] **Meta description** — in `index.html`; this is the text Google shows under your name

---

## Phase 4 — Deploy

Two stages: a **staging site** on github.io you can open on a phone and send to friends, and the **custom domain** later. A repo has exactly one Pages site, so these are sequential, not parallel — the staging site goes away when you cut over.

### 4a. Staging — `https://srcploetoe.github.io/shounakrc-site/`

Already set up on the `github-pages` branch:

- The workflow triggers on pushes to `github-pages` only, so `master` no longer deploys anything
- It builds with `VITE_BASE=/shounakrc-site/`, because a project page is served from a subpath rather than the domain root
- It deletes `public/CNAME` before building — a CNAME in the artifact would make Pages claim `shounakrc.com` repo-wide and take the github.io URL down with it

To turn it on:

- [ ] Repo → **Settings** → **Pages** → **Source** → select **GitHub Actions**

**This is the step everything hinges on.** The default is the older branch-based mode, and until you switch it the workflow will build fine and then fail at the deploy step.

- [ ] Settings → Pages → **Custom domain** must be **empty** at this stage. If a domain is set there, github.io redirects to it
- [ ] Watch the run in the **Actions** tab; confirm both `build` and `deploy` jobs go green
- [ ] Open `https://srcploetoe.github.io/shounakrc-site/` on a phone

Redeploy any time with `git checkout github-pages && git merge master && git push`.

> The **CV link 404s** on the staging site — `public/cv.pdf` is gitignored, so it never reaches the build. That's Phase 3's job. Everything else works.

### 4b. Cutting over to shounakrc.com

Three edits, all in `.github/workflows/deploy.yml`, then merge to `master`:

- [ ] Trigger on `branches: [master]` instead of `[github-pages]`
- [ ] Delete the `VITE_BASE` env under `npm run build` — base falls back to `/`
- [ ] Delete the "Drop the custom-domain CNAME" step so `public/CNAME` ships again

### 4c. DNS for the custom domain

At your domain registrar, for the apex `shounakrc.com`, create four **A** records pointing at GitHub Pages:

```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

- [ ] Add the four A records (verify current values against GitHub's "Managing a custom domain" docs — these change rarely but do change)
- [ ] Optionally add AAAA records for IPv6
- [ ] Optionally add a `CNAME` for `www` → `SRCPloetoe.github.io`
- [ ] Repo → Settings → Pages → **Custom domain** → enter `shounakrc.com` → Save
- [ ] Wait for the DNS check to pass (minutes to a few hours)
- [ ] Tick **Enforce HTTPS** once the certificate is issued — it's greyed out until DNS resolves

> Don't delete `public/CNAME`. GitHub writes a `CNAME` file into the published site, and a build that doesn't include one will drop your custom domain on the next deploy.

### 4d. Verify live

- [ ] `https://shounakrc.com` loads over HTTPS
- [ ] Hard-refresh on `https://shounakrc.com/blog/<a-post>` — should load, not 404 (this is what `404.html` is for)
- [ ] `https://shounakrc.com/cv.pdf` opens the PDF
- [ ] Favicon appears in the tab
- [ ] Check on an actual phone, not just a narrow browser window
- [ ] Toggle light/dark; confirm both read well
- [ ] Click every external link — socials, papers, project links

---

## Phase 5 — After launch

- [ ] **Cloudflare Web Analytics** — add the snippet to `index.html` before `</body>`
- [ ] **Open Graph / Twitter card tags** — not built yet. Without them, links to your site on LinkedIn/X/Slack render as a bare URL with no image. Worth adding before you share the link anywhere
- [ ] **`robots.txt` and `sitemap.xml`** — not built yet; minor SEO gain
- [ ] Ask someone in your field to read the Research page cold and tell you what they think you work on
- [ ] Redirect or retire the old site

---

## Reference

### Where everything lives

| What | Where |
| --- | --- |
| Research entries | `src/data/research.js` |
| Project entries | `src/data/projects.js` |
| Blog index | `src/data/posts.js` |
| Blog bodies | `src/content/blog/<slug>.mdx` |
| About prose | `src/content/about.mdx` |
| Home carousel | `src/data/home.js` |
| Name, socials, emails, CV path | `src/data/site.js` |
| Colors, fonts, corner radius | `@theme` block in `src/index.css` |
| Images | `public/media/` (see its README) |

### Adding a project later

1. Add an object to the array in `src/data/research.js` or `src/data/projects.js`
2. Create `public/media/<research|projects>/<slug>/`
3. Drop in images named `<slug>-01.png` onward

The grid, card, and modal all pick it up. No component changes.

### Things that will bite you

- **Renaming a `slug`** breaks its image paths and, for blog posts, its URL. Rename the media folder and the `.mdx` file to match
- **Image extension must match the data file** — the site expects `.png`; a `.jpg` file at a `.png` path silently renders as a placeholder
- **Footnote numbers are manual** — reordering paragraphs doesn't renumber them
- **Dark Reader** (installed in your Chrome) repaints the site regardless of theme. Disable it for the site when checking colors
- **Hardcoded `/media/...` or `/cv.pdf` paths outside `ImageSlot`** work locally and 404 on the staging site, which is served from `/shounakrc-site/`. Wrap them in `asset()` from `src/lib/asset.js`
- **Fonts load from Google Fonts**, so first paint depends on an external request. Say the word if you'd rather self-host them
