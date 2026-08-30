/**
 * Loads site configuration, articles, and standalone pages from /content.
 * Front matter is a small YAML subset: scalars, quoted strings, booleans,
 * inline arrays ([a, b]), block arrays (- item), and block scalars (| or >).
 */
import fs from 'node:fs';
import path from 'node:path';
import { renderMarkdown, toPlainText, slugify } from './markdown.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const paths = {
  root: ROOT,
  content: path.join(ROOT, 'content'),
  articles: path.join(ROOT, 'content', 'articles'),
  pages: path.join(ROOT, 'content', 'pages'),
  assets: path.join(ROOT, 'assets'),
  dist: path.join(ROOT, 'dist'),
};

function coerce(value) {
  const v = value.trim();
  if (v === '') return '';
  if (/^-?\d+$/.test(v)) return Number(v);
  if (v === 'true' || v === 'yes') return true;
  if (v === 'false' || v === 'no') return false;
  if (v === 'null' || v === '~') return null;
  if (/^"[\s\S]*"$/.test(v) || /^'[\s\S]*'$/.test(v)) return v.slice(1, -1);
  if (/^\[[\s\S]*\]$/.test(v)) {
    return v
      .slice(1, -1)
      .split(',')
      .map((s) => coerce(s))
      .filter((s) => s !== '');
  }
  return v;
}

export function parseFrontMatter(raw) {
  const text = raw.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { data: {}, body: text };

  const data = {};
  const lines = m[1].split('\n');
  let key = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || /^\s*#/.test(line)) continue;

    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && key) {
      if (!Array.isArray(data[key])) data[key] = [];
      data[key].push(coerce(item[1]));
      continue;
    }

    const kv = line.match(/^([A-Za-z0-9_-]+):\s*([\s\S]*)$/);
    if (!kv) continue;
    key = kv[1];
    const value = kv[2].trim();

    if (value === '|' || value === '>' || value === '|-' || value === '>-') {
      const block = [];
      let j = i + 1;
      while (j < lines.length && (!lines[j].trim() || /^\s{2,}/.test(lines[j]))) {
        block.push(lines[j].replace(/^\s{2}/, ''));
        j++;
      }
      i = j - 1;
      data[key] = value.startsWith('>')
        ? block.join(' ').replace(/\s+/g, ' ').trim()
        : block.join('\n').trim();
      continue;
    }

    data[key] = value === '' ? [] : coerce(value);
  }

  return { data, body: text.slice(m[0].length) };
}

export function loadSite() {
  const site = JSON.parse(fs.readFileSync(path.join(paths.content, 'site.json'), 'utf8'));
  const envBase = process.env.BASE_PATH;
  const base = (envBase !== undefined ? envBase : site.basePath || '').replace(/\/$/, '');
  site.basePath = base;
  site.url = (process.env.SITE_URL || site.url || '').replace(/\/$/, '');
  site.u = (p = '/') => (p.startsWith('http') ? p : base + (p.startsWith('/') ? p : '/' + p));
  site.abs = (p = '/') => (p.startsWith('http') ? p : site.url.replace(base, '') + site.u(p));
  return site;
}

const DATE_FMT = { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' };
const SHORT_FMT = { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' };

export function formatDate(date, short = false) {
  if (!date) return '';
  return date.toLocaleDateString('en-US', short ? SHORT_FMT : DATE_FMT);
}

function toDate(value) {
  if (!value) return null;
  const s = String(value).trim();
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + 'T12:00:00Z') : new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function loadArticles({ includeDrafts = false } = {}) {
  if (!fs.existsSync(paths.articles)) return [];

  const files = fs
    .readdirSync(paths.articles)
    .filter((f) => /\.(md|markdown)$/i.test(f) && !f.startsWith('_'));

  const articles = files
    .map((file) => {
      const raw = fs.readFileSync(path.join(paths.articles, file), 'utf8');
      const { data, body } = parseFrontMatter(raw);
      const title = data.title || file.replace(/\.(md|markdown)$/i, '').replace(/[-_]/g, ' ');
      const slug = String(data.slug || file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.(md|markdown)$/i, ''))
        .trim();
      const draft = data.draft === true || String(data.status || '').toLowerCase() === 'draft';
      const date = toDate(data.date) || toDate((file.match(/^(\d{4}-\d{2}-\d{2})/) || [])[1]);
      const plain = toPlainText(body);
      const words = plain ? plain.split(/\s+/).length : 0;
      const rendered = body.trim() ? renderMarkdown(body) : { html: '', toc: [], footnotes: 0 };
      const topics = (Array.isArray(data.topics) ? data.topics : data.topics ? [data.topics] : [])
        .map((t) => String(t).trim())
        .filter(Boolean);

      return {
        file,
        slug: slugify(slug),
        title: String(title),
        subtitle: data.subtitle ? String(data.subtitle) : '',
        summary: String(data.summary || data.dek || '').trim(),
        date,
        updated: toDate(data.updated),
        year: date ? date.getUTCFullYear() : '',
        dateLabel: formatDate(date),
        dateShort: formatDate(date, true),
        dateISO: date ? date.toISOString().slice(0, 10) : '',
        topics,
        featured: data.featured === true,
        draft,
        form: data.form ? String(data.form) : '',
        pages: data.length ? String(data.length) : '',
        publication: data.publication ? String(data.publication) : '',
        sourceUrl: data.source_url ? String(data.source_url) : '',
        pdf: data.pdf ? String(data.pdf) : '',
        image: data.image ? String(data.image) : '',
        imageAlt: data.image_alt ? String(data.image_alt) : '',
        author: data.author ? String(data.author) : '',
        body,
        html: rendered.html,
        toc: rendered.toc,
        words,
        readingTime: Number(data.reading_time) || Math.max(1, Math.round(words / 225)),
        excerpt: (data.summary || data.dek || plain).slice(0, 320),
        hasBody: Boolean(body.trim()),
        url: `/writing/${slugify(slug)}/`,
      };
    })
    .filter((a) => includeDrafts || !a.draft);

  articles.sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0) || a.title.localeCompare(b.title));

  const seen = new Set();
  for (const a of articles) {
    if (seen.has(a.slug)) throw new Error(`Duplicate article slug "${a.slug}" (${a.file})`);
    seen.add(a.slug);
    if (!a.date) console.warn(`  ! ${a.file} has no date; it will sort last.`);
  }

  articles.forEach((a, i) => {
    a.newer = articles[i - 1] || null;
    a.older = articles[i + 1] || null;
  });

  return articles;
}

export function collectTopics(articles) {
  const map = new Map();
  for (const a of articles) {
    for (const name of a.topics) {
      const slug = slugify(name);
      if (!map.has(slug)) map.set(slug, { name, slug, url: `/topics/${slug}/`, articles: [] });
      map.get(slug).articles.push(a);
    }
  }
  return [...map.values()].sort(
    (a, b) => b.articles.length - a.articles.length || a.name.localeCompare(b.name)
  );
}

export function loadPage(name) {
  const file = path.join(paths.pages, `${name}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, body } = parseFrontMatter(fs.readFileSync(file, 'utf8'));
  const rendered = renderMarkdown(body);
  return { ...data, html: rendered.html, toc: rendered.toc, body };
}
