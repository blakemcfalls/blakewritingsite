/**
 * A small, dependency-free Markdown renderer tuned for long-form essays:
 * headings with anchors, footnotes, tables, blockquotes, lists, code,
 * figures with captions, and typographic punctuation.
 */

const NUL = String.fromCharCode(0);

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60) || 'section';

const escapeText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s) => escapeText(s).replace(/"/g, '&quot;');

const indentOf = (line) => line.match(/^[ ]*/)[0].length;
const normalize = (src) => src.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');

/* ---------------------------------------------------------------- inline */

function emphasize(s) {
  return s
    .replace(/\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*(?=\S)([\s\S]*?\S)\*(?![\w*])/g, '$1<em>$2</em>')
    .replace(/(^|[^\w_])__(?=\S)([\s\S]*?\S)__(?!\w)/g, '$1<strong>$2</strong>')
    .replace(/(^|[^\w_])_(?=\S)([\s\S]*?\S)_(?!\w)/g, '$1<em>$2</em>')
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>');
}

function typography(s) {
  return s
    .replace(/---/g, '—')
    .replace(/(\d)\s?--\s?(\d)/g, '$1–$2')
    .replace(/--/g, '–')
    .replace(/\.\.\./g, '…')
    .replace(/(^|[\s([{—–>])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s([{—–“>])'/g, '$1‘')
    .replace(/'/g, '’');
}

function inline(text, st) {
  const stash = [];
  const keep = (html) => NUL + (stash.push(html) - 1) + NUL;
  let s = escapeText(text);

  // code spans
  s = s.replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, (_, __, code) =>
    keep('<code>' + code.replace(/^ | $/g, '') + '</code>')
  );

  // images
  s = s.replace(/!\[([^\]]*)\]\(\s*(\S+?)(?:\s+"([^"]*)")?\s*\)/g, (_, alt, src, title) =>
    keep(
      `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}"${
        title ? ` title="${escapeAttr(title)}"` : ''
      } loading="lazy" decoding="async">`
    )
  );

  // footnote references
  s = s.replace(/\[\^([^\]\s]+)\]/g, (m, id) =>
    st && st.footnoteRef ? keep(st.footnoteRef(id)) : m
  );

  // links, then bare autolinks
  s = s.replace(/\[([^\]]*)\]\(\s*(\S+?)(?:\s+"([^"]*)")?\s*\)/g, (_, label, href, title) => {
    const external = /^https?:\/\//i.test(href);
    return keep(
      `<a href="${escapeAttr(href)}"${title ? ` title="${escapeAttr(title)}"` : ''}${
        external ? ' target="_blank" rel="noopener noreferrer"' : ''
      }>${typography(emphasize(label))}</a>`
    );
  });
  s = s.replace(/&lt;(https?:\/\/[^\s>]+)&gt;/g, (_, href) =>
    keep(`<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">${href}</a>`)
  );

  s = typography(emphasize(s));
  s = s.replace(/ {2,}\n/g, '<br>\n');

  let guard = 0;
  const holes = new RegExp(NUL + '(\\d+)' + NUL, 'g');
  while (s.includes(NUL) && guard++ < 12) {
    s = s.replace(holes, (_, n) => stash[Number(n)]);
  }
  return s;
}

/* ----------------------------------------------------------------- blocks */

const BLOCK_TAGS =
  /^(div|section|article|aside|figure|figcaption|table|thead|tbody|tr|td|th|ul|ol|li|p|blockquote|pre|hr|img|video|audio|iframe|details|summary|dl|dt|dd|h[1-6]|nav|span|small|em|strong|a|br)\b/i;

function isThematicBreak(line) {
  return /^ {0,3}((\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(line);
}

function itemMatch(line, baseIndent, ordered) {
  const indent = indentOf(line);
  if (indent > baseIndent + 3) return null;
  const rest = line.slice(indent);
  const m = ordered ? rest.match(/^(\d+)[.)]\s+/) : rest.match(/^[-*+]\s+/);
  if (!m) return null;
  return { rest: rest.slice(m[0].length), contentIndent: indent + m[0].length, num: m[1] };
}

function isListStart(line) {
  const rest = line.slice(indentOf(line));
  return (/^[-*+]\s+\S/.test(rest) || /^\d+[.)]\s+\S/.test(rest)) && !isThematicBreak(line);
}

function isTableStart(lines, i) {
  const head = lines[i] || '';
  const sep = lines[i + 1] || '';
  return head.includes('|') && /^\s*\|?[\s:|-]*-[\s:|-]*\|[\s:|-]*$/.test(sep);
}

function splitRow(row) {
  return row
    .replace(/^\s*\|/, '')
    .replace(/\|\s*$/, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.replace(/\\\|/g, '|').trim());
}

function blocks(lines, st) {
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // fenced code
    let m = line.match(/^ {0,3}(```+|~~~+)\s*([\w+#.-]*)\s*$/);
    if (m) {
      const fence = m[1][0];
      const lang = m[2];
      const closer = new RegExp('^ {0,3}\\' + fence + '{' + m[1].length + ',}\\s*$');
      const body = [];
      i++;
      while (i < lines.length && !closer.test(lines[i])) {
        body.push(lines[i]);
        i++;
      }
      i++;
      out.push(
        `<pre${lang ? ` data-lang="${escapeAttr(lang)}"` : ''}><code${
          lang ? ` class="language-${escapeAttr(lang)}"` : ''
        }>${escapeText(body.join('\n'))}</code></pre>`
      );
      continue;
    }

    if (isThematicBreak(line)) {
      out.push('<hr>');
      i++;
      continue;
    }

    // heading
    m = line.match(/^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (m) {
      const level = m[1].length;
      const html = inline(m[2], st);
      let id = slugify(m[2]);
      if (st && st.slugs) {
        const seen = st.slugs.get(id) || 0;
        st.slugs.set(id, seen + 1);
        if (seen) id = `${id}-${seen + 1}`;
        if (level >= 2 && level <= 3) st.toc.push({ id, level, text: html.replace(/<[^>]+>/g, '') });
      }
      out.push(
        `<h${level} id="${id}">${html}<a class="anchor" href="#${id}" aria-label="Permalink to this section">#</a></h${level}>`
      );
      i++;
      continue;
    }

    // blockquote
    if (/^ {0,3}>/.test(line)) {
      const body = [];
      while (i < lines.length && (/^ {0,3}>/.test(lines[i]) || (lines[i].trim() && body.length))) {
        body.push(lines[i].replace(/^ {0,3}>\s?/, ''));
        i++;
      }
      // a closing line beginning with an em dash is an attribution, not prose
      let attribution = '';
      while (body.length && !body[body.length - 1].trim()) body.pop();
      const last = body[body.length - 1] || '';
      const am = last.match(/^\s*(?:—|--)\s*(\S.*)$/);
      if (am && body.length > 1) {
        attribution = inline(am[1], st);
        body.pop();
      }
      const inner = blocks(body, st);
      out.push(
        `<blockquote>${inner}${attribution ? `<cite>${attribution}</cite>` : ''}</blockquote>`
      );
      continue;
    }

    // list
    if (isListStart(line)) {
      const ordered = /^\d+[.)]\s+/.test(line.slice(indentOf(line)));
      const baseIndent = indentOf(line);
      const items = [];
      let cur = null;
      let contentIndent = baseIndent + 2;
      let loose = false;
      let startNum = null;

      while (i < lines.length) {
        const l = lines[i];
        if (!l.trim()) {
          let j = i + 1;
          while (j < lines.length && !lines[j].trim()) j++;
          const next = lines[j];
          if (
            j < lines.length &&
            (indentOf(next) >= contentIndent || itemMatch(next, baseIndent, ordered))
          ) {
            if (cur) cur.push('');
            loose = true;
            i = j;
            continue;
          }
          break;
        }
        // indented past the marker: content of the current item (nested lists land here)
        if (cur && indentOf(l) >= contentIndent) {
          cur.push(l.slice(contentIndent));
          i++;
          continue;
        }
        const im = itemMatch(l, baseIndent, ordered);
        if (im) {
          if (startNum === null) startNum = im.num;
          contentIndent = im.contentIndent;
          cur = [im.rest];
          items.push(cur);
          i++;
          continue;
        }
        if (!cur) break;
        cur.push(l.trim()); // lazy continuation
        i++;
      }

      const rendered = items.map((item) => {
        let html = blocks(item, st);
        if (!loose) html = html.replace(/^<p>([\s\S]*?)<\/p>\s*/, '$1');
        return `<li>${html}</li>`;
      });
      const tag = ordered ? 'ol' : 'ul';
      const attrs = ordered && startNum && startNum !== '1' ? ` start="${Number(startNum)}"` : '';
      out.push(`<${tag}${attrs}>${rendered.join('')}</${tag}>`);
      continue;
    }

    // table
    if (isTableStart(lines, i)) {
      const head = splitRow(lines[i]);
      const align = splitRow(lines[i + 1]).map((c) =>
        /^:-+:$/.test(c) ? 'center' : /-+:$/.test(c) ? 'right' : /^:-+/.test(c) ? 'left' : ''
      );
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      const cell = (c, n, tag) =>
        `<${tag}${align[n] ? ` style="text-align:${align[n]}"` : ''}>${inline(c, st)}</${tag}>`;
      out.push(
        `<div class="table-wrap"><table><thead><tr>${head
          .map((c, n) => cell(c, n, 'th'))
          .join('')}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c, n) => cell(c, n, 'td')).join('')}</tr>`)
          .join('')}</tbody></table></div>`
      );
      continue;
    }

    // raw HTML block, including comments (handy for editorial notes in drafts)
    if (
      /^ {0,3}<!--/.test(line) ||
      (/^ {0,3}<\/?[a-zA-Z]/.test(line) && BLOCK_TAGS.test(line.trim().replace(/^<\/?/, '')))
    ) {
      const body = [];
      while (i < lines.length && lines[i].trim()) {
        body.push(lines[i]);
        i++;
      }
      out.push(body.join('\n'));
      continue;
    }

    // paragraph
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !isThematicBreak(lines[i]) &&
      !/^ {0,3}#{1,6}\s/.test(lines[i]) &&
      !/^ {0,3}>/.test(lines[i]) &&
      !/^ {0,3}(```|~~~)/.test(lines[i]) &&
      !isListStart(lines[i]) &&
      !isTableStart(lines, i)
    ) {
      para.push(lines[i].trim());
      i++;
    }
    const html = inline(para.join('\n'), st);
    const figure = html.match(/^<img [^>]+>(?:\s*<em>([\s\S]*?)<\/em>)?$/);
    if (figure) {
      out.push(
        `<figure>${html.replace(/\s*<em>[\s\S]*?<\/em>$/, '')}${
          figure[1] ? `<figcaption>${figure[1]}</figcaption>` : ''
        }</figure>`
      );
    } else {
      out.push(`<p>${html}</p>`);
    }
  }

  return out.join('\n');
}

/* ------------------------------------------------------------------- api */

export function renderMarkdown(src) {
  const lines = normalize(src || '');
  const defs = new Map();
  const body = [];

  // pull footnote definitions out first
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^ {0,3}\[\^([^\]]+)\]:\s?(.*)$/);
    if (!m) {
      body.push(lines[i]);
      continue;
    }
    const content = [m[2]];
    let j = i + 1;
    while (j < lines.length) {
      const l = lines[j];
      if (!l.trim()) break;
      if (indentOf(l) >= 2 && !/^ {0,3}\[\^/.test(l)) {
        content.push(l.replace(/^ {2,4}/, ''));
        j++;
        continue;
      }
      break;
    }
    defs.set(m[1], content.join('\n'));
    i = j - 1;
  }

  const order = [];
  const counts = new Map();
  const st = {
    toc: [],
    slugs: new Map(),
    footnoteRef(id) {
      if (!order.includes(id)) order.push(id);
      const n = order.indexOf(id) + 1;
      const seen = (counts.get(id) || 0) + 1;
      counts.set(id, seen);
      const refId = `fnref-${slugify(id)}${seen > 1 ? `-${seen}` : ''}`;
      return `<sup class="fn-ref"><a href="#fn-${slugify(
        id
      )}" id="${refId}" role="doc-noteref" aria-label="Footnote ${n}">${n}</a></sup>`;
    },
  };

  let html = blocks(body, st);

  if (order.length) {
    const notes = order
      .map((id) => {
        const inner = blocks(normalize(defs.get(id) ?? '*Note not found.*'), st);
        const back = `<a class="fn-back" href="#fnref-${slugify(id)}" aria-label="Back to reference">&#8617;</a>`;
        const closed = /<\/p>\s*$/.test(inner);
        return `<li id="fn-${slugify(id)}" role="doc-endnote">${
          closed ? inner.replace(/<\/p>\s*$/, ` ${back}</p>`) : inner + back
        }</li>`;
      })
      .join('');
    html += `\n<section class="footnotes" role="doc-endnotes"><h2 id="notes">Notes</h2><ol>${notes}</ol></section>`;
  }

  return { html, toc: st.toc, footnotes: order.length };
}

export function renderInline(src) {
  return inline(String(src || ''), null);
}

export function toPlainText(src) {
  return String(src || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^ {0,3}\[\^[^\]]+\]:.*$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[\^[^\]]+\]/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export { slugify, escapeAttr, escapeText };
