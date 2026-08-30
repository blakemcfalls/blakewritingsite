---
# Copy this file, rename it, and delete the fields you don't need.
# Files starting with "_" are never published.
title: The full title of the piece
subtitle: An optional second line that runs under the title
summary: >
  One or two sentences that appear on the home page, the archive, and in
  link previews. Plain text, no markdown headings.
date: 2026-01-31          # YYYY-MM-DD. Also sets the sort order.
updated:                  # optional, same format
topics:                   # each becomes a filter chip and a /topics/ page
  - Nuclear Weapons
  - Deterrence
featured: false           # true pins it to the top of the home page
status: published         # "draft" builds only with `npm run build:drafts`
author:                   # defaults to the site owner
publication:              # outlet name, if it ran somewhere else first
source_url:               # link to the original, if any
pdf:                      # link to a PDF version, if any
image:                    # /assets/img/something.jpg — optional header image
image_alt:
---

Open with the argument, not with throat-clearing. The first paragraph is what
gets read.

## A section heading

Body text supports **bold**, *italic*, `code`, [links](https://example.com),
and footnotes.[^source] Em dashes---like this---and "smart quotes" are handled
automatically.

> A pulled quote sits here.
> — Attribution line

| Column | Column | Column |
|---|---:|:---:|
| Left | Right | Center |

- Bulleted lists
- With nesting
  - Like this

[^source]: Author, *Title of the Source* (Publisher, 2025), 14.
