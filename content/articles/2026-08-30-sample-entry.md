---
title: "Sample entry: how this site handles a piece"
subtitle: A working demonstration of the formatting available to every article
summary: >
  A placeholder post that shows how headings, footnotes, tables, and pull
  quotes render. Delete this file once real writing is up.
date: 2026-08-30
topics:
  - Site Notes
featured: false
status: published
---

This entry exists so the site has something to render before the real writing
lands. It is not an argument about anything; it is a demonstration of what the
page does with an article. Delete `content/articles/2026-08-30-sample-entry.md`
whenever it has outlived its usefulness.

## Structure

Every piece is a single Markdown file with a block of metadata at the top. The
title, date, summary, and topics in that block drive the home page, the
archive, the topic filters, the RSS feed, and the link preview that appears
when someone shares the URL. Nothing else has to be edited by hand.

Headings become anchors, and once a piece has three or more of them a table of
contents appears in the left margin on wide screens and tracks your position as
you scroll.

## Citations

Footnotes work the way an academic paper needs them to. A marker in the text[^npt]
lands the reader at a numbered note at the bottom of the page, and the arrow at
the end of the note carries them back to where they left off.[^second]

Longer references, treaty texts, and archival documents can all be linked
inline — [as with a source link](https://example.com/source) — without breaking
the reading line.

## Tables and quotes

Illustrative data, formatted as a table:

| Instrument | Opened for signature | Status |
|---|---:|:---|
| Non-Proliferation Treaty | 1968 | In force since 1970 |
| Comprehensive Test Ban Treaty | 1996 | Signed; not in force |
| New START | 2010 | Entered into force 2011 |

*Sample table. Replace with real data.*

Block quotes carry an optional attribution line:

> The atomic bomb made the prospect of future war unendurable. It has led us
> up those last few steps to the mountain pass; and beyond there is a
> different country.
> — J. Robert Oppenheimer, 1946

## What to do next

1. Write the piece, or hand it over in any format and it gets converted here.
2. Drop the file in `content/articles/`.
3. Run `npm run build` — or just push, and the site rebuilds itself.

[^npt]: Footnotes accept full citations: Author, *Title* (Publisher, 2025), 22–24.
[^second]: A second note, to show numbering and the return link.
