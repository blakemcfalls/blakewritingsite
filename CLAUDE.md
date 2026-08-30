# Working in this repository

A dependency-free static site that publishes Blake McFalls's writing on nuclear
weapons, deterrence, and defense policy. `node scripts/build.mjs` renders
`content/` into `dist/`; GitHub Actions deploys `dist/` to GitHub Pages on
pushes to `main`.

## The common request: "here's an article, put it on the site"

1. Create `content/articles/YYYY-MM-DD-slug.md` with front matter (see
   `content/articles/_TEMPLATE.md` for every supported field) and the piece
   converted to Markdown.
2. Preserve the author's text exactly. Convert formatting — headings, emphasis,
   block quotes, tables, and especially citations, which become
   `[^id]` footnote markers with `[^id]: …` definitions at the end of the file.
   Do not rewrite, condense, or "improve" prose that was handed over, and do not
   invent a summary that makes claims the piece does not make.
3. Fill `title`, `date`, `summary`, and `topics`. Reuse existing topic names
   where they fit — check what other files use, because each distinct string
   becomes its own filter chip and topic page.
4. If it ran somewhere else first, set `publication` and `source_url`.
5. Run `node scripts/build.mjs` and confirm it succeeds, then commit and push.

Never publish a piece under this byline that was not written by the site owner,
and never fabricate a citation, a publication name, or a date.

## Conventions

- No dependencies. Nothing in `package.json` beyond scripts, and it stays that
  way — the Markdown renderer, front matter parser, and dev server are all local.
- `dist/` is generated and gitignored. Never edit it; edit `content/`, `assets/`,
  or `scripts/` and rebuild.
- All internal links go through `site.u(path)` so the GitHub Pages base path is
  applied. A hardcoded `/writing/` will 404 in production.
- Markdown features live in `scripts/markdown.mjs`. If a piece needs something
  the renderer does not handle, add it there rather than embedding raw HTML in
  the content file.
- `assets/css/style.css` is the whole design system: tokens at the top, then
  layout, components, and prose. Both light and dark palettes must stay in sync —
  a token defined only in one is a bug.
- Check work by building and, when the change is visual, screenshotting the
  result (Chromium and Playwright are available; serve with `npm run serve`).
