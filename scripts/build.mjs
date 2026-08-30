#!/usr/bin/env node
/** Builds the static site into /dist. */
import fs from 'node:fs';
import path from 'node:path';
import {
  loadSite,
  loadArticles,
  loadPage,
  collectTopics,
  paths,
} from './content.mjs';
import {
  homePage,
  writingPage,
  articlePage,
  topicsPage,
  topicPage,
  standardPage,
  notFoundPage,
} from './templates.mjs';
import { escapeText } from './markdown.mjs';

const includeDrafts = process.argv.includes('--drafts');
const site = loadSite();
const articles = loadArticles({ includeDrafts });
const topics = collectTopics(articles.filter((a) => !a.draft));

function write(relPath, contents) {
  const target = path.join(paths.dist, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents);
  return relPath;
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dest);
    else fs.copyFileSync(src, dest);
  }
}

/* ------------------------------------------------------------------ feeds */

function absolute(p) {
  const origin = site.url ? site.url.replace(new RegExp(`${site.basePath}$`), '') : '';
  return origin + site.u(p);
}

function rss() {
  const items = articles
    .filter((a) => !a.draft)
    .slice(0, 30)
    .map((a) => {
      const link = a.sourceUrl && !a.hasBody ? a.sourceUrl : absolute(a.url);
      return `    <item>
      <title>${escapeText(a.title)}</title>
      <link>${escapeText(link)}</link>
      <guid isPermaLink="true">${escapeText(absolute(a.url))}</guid>
      ${a.date ? `<pubDate>${a.date.toUTCString()}</pubDate>` : ''}
      <description>${escapeText(a.summary || a.excerpt)}</description>
      ${a.topics.map((t) => `<category>${escapeText(t)}</category>`).join('')}
      ${a.html ? `<content:encoded><![CDATA[${a.html.replace(/]]>/g, ']]&gt;')}]]></content:encoded>` : ''}
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeText(site.name)} — Writing</title>
    <link>${escapeText(absolute('/'))}</link>
    <atom:link href="${escapeText(absolute('/feed.xml'))}" rel="self" type="application/rss+xml"/>
    <description>${escapeText(site.description || '')}</description>
    <language>${escapeText(site.language || 'en')}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

function sitemap(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${escapeText(absolute(u.path))}</loc>${
        u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''
      }</url>`
  )
  .join('\n')}
</urlset>
`;
}

/* ------------------------------------------------------------------ build */

console.log(`\nBuilding ${site.name}${includeDrafts ? ' (including drafts)' : ''}…`);
fs.rmSync(paths.dist, { recursive: true, force: true });
fs.mkdirSync(paths.dist, { recursive: true });

const written = [];
const urls = [{ path: '/' }, { path: '/writing/' }, { path: '/topics/' }];

const listed = articles.filter((a) => !a.draft);
const featured = listed.find((a) => a.featured) || listed[0] || null;
const recent = listed.filter((a) => a !== featured).slice(0, 4);

written.push(
  write('index.html', homePage(site, { featured, recent, topics, total: listed.length }))
);
written.push(write('writing/index.html', writingPage(site, articles, topics)));
written.push(write('topics/index.html', topicsPage(site, topics)));

for (const a of articles) {
  written.push(write(`writing/${a.slug}/index.html`, articlePage(site, a)));
  if (!a.draft) urls.push({ path: a.url, lastmod: (a.updated || a.date)?.toISOString().slice(0, 10) });
}

for (const t of topics) {
  written.push(write(`topics/${t.slug}/index.html`, topicPage(site, t)));
  urls.push({ path: t.url });
}

for (const entry of fs.existsSync(paths.pages) ? fs.readdirSync(paths.pages) : []) {
  if (!/\.md$/i.test(entry) || entry.startsWith('_')) continue;
  const name = entry.replace(/\.md$/i, '');
  const page = loadPage(name);
  if (!page) continue;
  const pagePath = `/${name}/`;
  written.push(write(`${name}/index.html`, standardPage(site, page, pagePath)));
  urls.push({ path: pagePath });
}

written.push(write('404.html', notFoundPage(site)));
written.push(write('feed.xml', rss()));
written.push(write('sitemap.xml', sitemap(urls)));
written.push(
  write(
    'robots.txt',
    `User-agent: *\nAllow: /\n${site.url ? `Sitemap: ${absolute('/sitemap.xml')}\n` : ''}`
  )
);
write('.nojekyll', '');

if (fs.existsSync(path.join(paths.content, 'CNAME'))) {
  fs.copyFileSync(path.join(paths.content, 'CNAME'), path.join(paths.dist, 'CNAME'));
}

copyDir(paths.assets, path.join(paths.dist, 'assets'));

const drafts = articles.filter((a) => a.draft).length;
console.log(`  ${listed.length} published ${listed.length === 1 ? 'piece' : 'pieces'}${drafts ? `, ${drafts} draft${drafts === 1 ? '' : 's'}` : ''}`);
console.log(`  ${topics.length} topics`);
console.log(`  ${written.length} files written to dist/`);
console.log(`  base path: ${site.basePath || '(root)'}\n`);
