# blakewritingsite

A static site that platforms Blake McFalls's writing on nuclear weapons,
deterrence, and defense policy. No frameworks, no dependencies — Node builds
plain HTML into `dist/`, and GitHub Pages serves it.

---

## Publishing an article

**The short version:** hand the piece over in whatever form it exists (a Google
Doc, a PDF, a draft in a message) and ask for it to be put on the site. It gets
converted to a Markdown file in `content/articles/` and pushed.

**Doing it yourself:**

```bash
npm run new -- "Title of the piece" --topics "Deterrence, Arms Control"
```

That writes `content/articles/YYYY-MM-DD-title-of-the-piece.md`. Open it, paste
the writing under the metadata block, change `status: draft` to
`status: published`, then:

```bash
npm run dev      # builds (drafts included) and serves at localhost:8080
git add -A && git commit -m "Publish: title of the piece" && git push
```

The push triggers a rebuild and the piece is live in about a minute. Nothing
else has to be touched — the home page, archive, topic pages, RSS feed, and
sitemap all pick it up automatically.

### Article metadata

Every field is optional except `title` and `date`. `content/articles/_TEMPLATE.md`
is a copyable version with all of them.

| Field | What it does |
|---|---|
| `title` | The headline. Wrap in quotes if it contains a colon. |
| `form` | What kind of piece it is — "Research paper", "Essay". Shown as a tag in the index. |
| `length` | Extent for the index's Length column, e.g. "36 pages". Falls back to reading time. |
| `subtitle` | Second line under the title, on the article page only. |
| `summary` | Blurb used on the home page, the archive, RSS, and link previews. |
| `date` | `YYYY-MM-DD`. Also sets sort order. |
| `updated` | Shown as "Updated …" under the byline. |
| `topics` | A list. Each becomes a filter chip and a `/topics/<name>/` page. |
| `featured` | `true` pins the piece to the top of the home page. |
| `status` | `published` or `draft`. Drafts build only with `npm run build:drafts`. |
| `publication` | Outlet name, for work that ran somewhere else. |
| `source_url` | Link to the original. Adds a "read it at the source" line. |
| `pdf` | Link to a PDF version. Adds a download button. |
| `image` / `image_alt` | Header image above the article body. |
| `author` | Defaults to the site owner. |

### Pieces published elsewhere

Give the file a `publication` and a `source_url`, and either paste the full text
(the site hosts it and credits the outlet) or leave the body empty (the page
becomes a landing card that links out). Both appear in the archive.

### What the Markdown supports

Headings (which become anchors and, past three of them, a table of contents),
**bold**, *italic*, `code`, links, images with italic captions, block quotes with
`— attribution` lines, tables, ordered and nested lists, fenced code blocks, and
footnotes:

```markdown
A claim that needs a source.[^1]

[^1]: Author, *Title* (Publisher, 2025), 14.
```

Em dashes, en dashes, and curly quotes are produced automatically from `---`,
`--`, and straight quotes.

---

## Running it locally

```bash
npm run build          # build dist/
npm run build:drafts   # build including drafts
npm run dev            # build with drafts, then serve at http://localhost:8080
npm run serve          # serve an existing dist/
```

There are no dependencies to install. Node 18 or newer.

## Layout

```
content/
  site.json            name, headline, nav, links, hero plate, base path
  articles/*.md        one file per piece (files starting with _ are ignored)
  pages/about.md       standalone pages; each becomes /<filename>/
assets/
  css/industry.css     the Industry design system: tokens and components
  css/industry-readme.md  how that system is meant to be used
  css/fonts.css        @font-face for the self-hosted Barlow families
  css/style.css        the site layer — layout, hero, index, reading view
  js/site.js           theme, nav, filters, reading progress, contents, footnote cards
  fonts/*.woff2        Barlow and Barlow Condensed, latin and latin-ext
  files/*.pdf          PDFs linked from articles
  img/favicon.svg
scripts/
  build.mjs            generates dist/
  markdown.mjs         Markdown renderer
  content.mjs          front matter and content loading
  templates.mjs        page HTML
  new.mjs              scaffolds an article
  serve.mjs            local preview server
```

## Design

The site is built on **Industry**, a wireframe design system: steel blue on a
light technical ground, Barlow Condensed headings over Barlow, square corners,
hairline frames with `+` registration marks, and photographs duotoned into the
accent. `assets/css/industry.css` holds its tokens and components and is the
source of truth for the look — retune the variables at the top of that file to
change the palette or type, and read `assets/css/industry-readme.md` before
adding components. `assets/css/style.css` is the site layer on top of it and
should take every color, font and shadow from those tokens rather than
introducing its own.

The fonts are self-hosted in `assets/fonts/`, so the site makes no third-party
requests at all.

### The hero plate

The homepage hero is a drawn steel plate by default. To use a photograph, set
`heroImage` in `content/site.json` to a path under `assets/img/`, with
`heroImageAlt` and an optional `heroCaption` (rendered in brackets in the
corner, in the manner of an archival plate caption). The image is duotoned into
the accent automatically.

## Configuration

`content/site.json` holds the name, wordmark, headline, tagline, intro
paragraph, nav, hero plate, and outbound links. Two fields matter for
deployment:

- `basePath` — `/blakewritingsite` for a GitHub Pages project site. Set it to
  `""` when using a custom domain.
- `url` — the full public URL, used for canonical links, RSS, and the sitemap.

`email` is empty by default. Filling it in publishes that address on the About
page and in the footer.

### Custom domain

Put the domain in `content/CNAME` (one line), set `basePath` to `""`, update
`url`, and point the domain's DNS at GitHub Pages.

## Deployment

`.github/workflows/deploy.yml` builds on every push and publishes to GitHub
Pages from the repository's default branch. Pushes to other branches and pull
requests run the build as a check without deploying.

**One-time setup:** turn Pages on under **Settings → Pages → Build and
deployment → Source: GitHub Actions**. Until that is done the workflow builds
successfully and logs a warning instead of deploying — a workflow token is not
allowed to create the Pages site itself.

The published URL follows the default branch. While it is
`claude/writing-platform-website-sa3nji` the site is live at
<https://blakemcfalls.github.io/blakewritingsite/> — the same URL it keeps
after that branch is merged into `main`.
