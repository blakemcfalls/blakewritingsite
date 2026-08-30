/** HTML templates for every page type. */
import { escapeAttr, renderInline } from './markdown.mjs';

const esc = escapeAttr;
const year = new Date().getFullYear();

/* ------------------------------------------------------------------ shell */

export function layout(site, opts = {}) {
  const {
    title,
    description = site.description,
    path: pagePath = '/',
    bodyClass = '',
    main = '',
    ogType = 'website',
    head = '',
    schema = null,
  } = opts;

  const fullTitle = title && title !== site.name ? `${title} — ${site.name}` : `${site.name} — Writing`;
  const canonical = site.url ? site.url.replace(site.basePath, '') + site.u(pagePath) : '';

  return `<!doctype html>
<html lang="${esc(site.language || 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(site.name)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title || site.name)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${esc(ogType)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#12202e" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#fbfaf7" media="(prefers-color-scheme: light)">
<link rel="icon" href="${site.u('/assets/img/favicon.svg')}" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(site.name)} — Writing" href="${site.u('/feed.xml')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&family=Inter:wght@400;500;600&display=swap">
<link rel="stylesheet" href="${site.u('/assets/css/style.css')}">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
${head}
<script>(function(){try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;}}catch(e){}})();</script>
</head>
<body class="${esc(bodyClass)}" data-base="${esc(site.basePath)}">
<a class="skip-link" href="#main">Skip to content</a>
${header(site, pagePath)}
<main id="main">
${main}
</main>
${footer(site)}
<script src="${site.u('/assets/js/site.js')}" defer></script>
</body>
</html>`;
}

function header(site, pagePath) {
  const nav = (site.nav || [])
    .map((item) => {
      const active = pagePath === item.href || (item.href !== '/' && pagePath.startsWith(item.href));
      return `<li><a href="${site.u(item.href)}"${active ? ' aria-current="page"' : ''}>${esc(item.label)}</a></li>`;
    })
    .join('');

  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="wordmark" href="${site.u('/')}">
      <span class="wordmark-name">${esc(site.name)}</span>
      <span class="wordmark-role">${esc(site.role || '')}</span>
    </a>
    <div class="header-actions">
      <nav class="site-nav" id="site-nav" aria-label="Primary"><ul>${nav}</ul></nav>
      <button class="icon-button theme-toggle" type="button" aria-label="Switch color theme" title="Switch color theme">
        <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18"><path class="sun" d="M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-5.66l1.41-1.41M4.93 19.07l1.41-1.41m0-11.32L4.93 4.93m14.14 14.14l-1.41-1.41M16 12a4 4 0 11-8 0 4 4 0 018 0z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path class="moon" d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
      </button>
      <button class="icon-button nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu">
        <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18"><path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
    </div>
  </div>
</header>`;
}

function footer(site) {
  const links = (site.links || [])
    .map(
      (l) =>
        `<li><a href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></li>`
    )
    .join('');
  const nav = (site.nav || [])
    .map((l) => `<li><a href="${site.u(l.href)}">${esc(l.label)}</a></li>`)
    .join('');

  return `<footer class="site-footer">
  <div class="wrap footer-inner">
    <div class="footer-brand">
      <p class="footer-name">${esc(site.name)}</p>
      <p class="footer-tagline">${esc(site.tagline || '')}</p>
      ${site.footerNote ? `<p class="footer-note">${esc(site.footerNote)}</p>` : ''}
    </div>
    <div class="footer-cols">
      <div class="footer-col">
        <h2>Site</h2>
        <ul>${nav}</ul>
      </div>
      <div class="footer-col">
        <h2>Elsewhere</h2>
        <ul>${links}${site.email ? `<li><a href="mailto:${esc(site.email)}">Email</a></li>` : ''}<li><a href="${site.u('/feed.xml')}">RSS</a></li></ul>
      </div>
    </div>
  </div>
  <div class="wrap footer-base"><p>© ${year} ${esc(site.name)}</p><p>${esc(site.location || '')}</p></div>
</footer>`;
}

/* ------------------------------------------------------------- components */

export function topicPills(site, topics, linked = true) {
  if (!topics || !topics.length) return '';
  return `<ul class="pill-row">${topics
    .map((t) => {
      const slug = t.slug || String(t).toLowerCase().replace(/[^\w]+/g, '-');
      const name = t.name || t;
      return linked
        ? `<li><a class="pill" href="${site.u(`/topics/${slug}/`)}">${esc(name)}</a></li>`
        : `<li><span class="pill">${esc(name)}</span></li>`;
    })
    .join('')}</ul>`;
}

function articleMeta(a, extra = []) {
  const bits = [];
  if (a.dateLabel) bits.push(`<time datetime="${esc(a.dateISO)}">${esc(a.dateLabel)}</time>`);
  if (a.hasBody) bits.push(`<span>${a.readingTime} min read</span>`);
  if (a.publication) bits.push(`<span class="meta-pub">${esc(a.publication)}</span>`);
  return [...bits, ...extra].join('<span class="dot" aria-hidden="true"></span>');
}

export function featuredCard(site, a) {
  return `<article class="feature">
  <p class="eyebrow">${a.featured ? 'Featured' : 'Latest'}${
    a.topics[0] ? ` · ${esc(a.topics[0])}` : ''
  }</p>
  <h2 class="feature-title"><a href="${site.u(a.url)}">${renderInline(a.title)}</a></h2>
  ${a.summary ? `<p class="feature-summary">${renderInline(a.summary)}</p>` : ''}
  <p class="meta">${articleMeta(a)}</p>
  <p class="feature-cta"><span class="link-arrow">${a.hasBody ? 'Read the piece' : 'View the piece'} <span aria-hidden="true">&rarr;</span></span></p>
</article>`;
}

export function articleCard(site, a) {
  return `<article class="card">
  <p class="card-meta">${articleMeta(a)}</p>
  <h3 class="card-title"><a href="${site.u(a.url)}">${renderInline(a.title)}</a></h3>
  ${a.summary ? `<p class="card-summary">${renderInline(a.summary)}</p>` : ''}
  ${a.topics.length ? `<p class="card-topics">${a.topics.map((t) => esc(t)).join(' · ')}</p>` : ''}
</article>`;
}

export function articleEntry(site, a) {
  const search = [a.title, a.summary, a.topics.join(' '), a.publication].join(' ').toLowerCase();
  return `<li class="entry" data-topics="${esc(a.topics.map((t) => t.toLowerCase()).join('|'))}" data-search="${esc(search)}">
  <div class="entry-date"><time datetime="${esc(a.dateISO)}">${esc(a.dateShort || 'Undated')}</time></div>
  <div class="entry-body">
    <h3 class="entry-title"><a href="${site.u(a.url)}">${renderInline(a.title)}</a></h3>
    ${a.summary ? `<p class="entry-summary">${renderInline(a.summary)}</p>` : ''}
    <p class="entry-meta">${[
      a.hasBody ? `<span>${a.readingTime} min read</span>` : '',
      a.publication ? `<span class="meta-pub">${esc(a.publication)}</span>` : '',
      a.topics.length ? `<span>${a.topics.map((t) => esc(t)).join(' · ')}</span>` : '',
      a.draft ? '<span class="tag-draft">Draft</span>' : '',
    ]
      .filter(Boolean)
      .join('<span class="dot" aria-hidden="true"></span>')}</p>
  </div>
</li>`;
}

/* ------------------------------------------------------------------ pages */

export function homePage(site, { featured, recent, topics, total }) {
  const main = `
<section class="hero">
  <div class="wrap"><div class="hero-inner">
    <p class="eyebrow">${esc(site.role || 'Writing')}${site.location ? ` · ${esc(site.location)}` : ''}</p>
    <h1 class="hero-name">${esc(site.name)}</h1>
    <p class="hero-headline">${esc(site.headline || site.tagline || '')}</p>
    ${site.intro ? `<p class="hero-intro">${renderInline(site.intro)}</p>` : ''}
    <p class="hero-actions">
      <a class="button" href="${site.u('/writing/')}">Read the writing</a>
      <a class="button button-ghost" href="${site.u('/about/')}">About</a>
    </p>
    </div>
  </div>
</section>

${
  featured
    ? `<section class="section section-feature"><div class="wrap">${featuredCard(site, featured)}</div></section>`
    : `<section class="section"><div class="wrap"><p class="empty">No pieces published yet. The first one goes in <code>content/articles/</code>.</p></div></section>`
}

${
  recent.length
    ? `<section class="section">
  <div class="wrap">
    <div class="section-head">
      <h2 class="section-title">Recent writing</h2>
      <a class="link-arrow" href="${site.u('/writing/')}">All ${total} pieces <span aria-hidden="true">&rarr;</span></a>
    </div>
    <div class="card-grid">${recent.map((a) => articleCard(site, a)).join('')}</div>
  </div>
</section>`
    : ''
}

${
  topics.length
    ? `<section class="section section-topics">
  <div class="wrap">
    <div class="section-head"><h2 class="section-title">Topics</h2></div>
    <ul class="topic-grid">${topics
      .slice(0, 8)
      .map(
        (t) =>
          `<li><a class="topic-card" href="${site.u(t.url)}"><span class="topic-name">${esc(
            t.name
          )}</span><span class="topic-count">${t.articles.length} ${
            t.articles.length === 1 ? 'piece' : 'pieces'
          }</span></a></li>`
      )
      .join('')}</ul>
  </div>
</section>`
    : ''
}

<section class="section section-contact">
  <div class="wrap contact-inner">
    <h2 class="section-title">Get in touch</h2>
    <p>${esc(site.contactNote || 'For citations, commissions, speaking, or a disagreement worth having in writing.')}</p>
    <p class="hero-actions">${(site.links || [])
      .map(
        (l) =>
          `<a class="button button-ghost" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(
            l.label
          )}</a>`
      )
      .join('')}${
    site.email ? `<a class="button button-ghost" href="mailto:${esc(site.email)}">Email</a>` : ''
  }</p>
  </div>
</section>`;

  return layout(site, {
    title: site.name,
    description: site.description,
    path: '/',
    bodyClass: 'page-home',
    main,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: site.name,
      description: site.headline,
      url: site.url || undefined,
      sameAs: (site.links || []).map((l) => l.href),
    },
  });
}

export function writingPage(site, articles, topics) {
  const groups = new Map();
  for (const a of articles) {
    const key = a.year || 'Undated';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(a);
  }

  const list = [...groups.entries()]
    .map(
      ([y, items]) => `<section class="year-group" data-year="${esc(String(y))}">
  <h2 class="year-heading"><span>${esc(String(y))}</span></h2>
  <ul class="entry-list">${items.map((a) => articleEntry(site, a)).join('')}</ul>
</section>`
    )
    .join('');

  const main = `
<section class="page-head">
  <div class="wrap">
    <p class="eyebrow">Archive</p>
    <h1>Writing</h1>
    <p class="page-lede">${esc(site.tagline || '')} ${
      articles.length === 1 ? 'One piece so far.' : `${articles.length} pieces so far.`
    }</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="filters" data-filters>
      <div class="search-field">
        <svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <input type="search" id="archive-search" placeholder="Search titles, topics, outlets" aria-label="Search writing" autocomplete="off">
      </div>
      <ul class="filter-row">
        <li><button class="pill pill-button is-active" type="button" data-topic="">All</button></li>
        ${topics
          .map(
            (t) =>
              `<li><button class="pill pill-button" type="button" data-topic="${esc(
                t.name.toLowerCase()
              )}">${esc(t.name)}</button></li>`
          )
          .join('')}
      </ul>
    </div>
    <p class="no-results" hidden>No pieces match that. <button type="button" class="link-button" data-clear>Clear filters</button></p>
    ${list || '<p class="empty">Nothing published yet.</p>'}
  </div>
</section>`;

  return layout(site, {
    title: 'Writing',
    description: `Essays, research, and analysis by ${site.name}.`,
    path: '/writing/',
    bodyClass: 'page-writing',
    main,
  });
}

export function articlePage(site, a) {
  const toc =
    a.toc.length >= 3
      ? `<nav class="toc" aria-label="Contents">
  <p class="toc-title">Contents</p>
  <ul>${a.toc
    .map(
      (h) =>
        `<li class="toc-l${h.level}"><a href="#${esc(h.id)}">${esc(h.text)}</a></li>`
    )
    .join('')}</ul>
</nav>`
      : '';

  const source = a.sourceUrl
    ? `<p class="source-note">${
        a.hasBody ? 'Originally published' : 'Published'
      }${a.publication ? ` in <strong>${esc(a.publication)}</strong>` : ''} — <a href="${esc(
        a.sourceUrl
      )}" target="_blank" rel="noopener noreferrer">read it at the source</a>.</p>`
    : '';

  const outbound = !a.hasBody && a.sourceUrl
    ? `<p class="hero-actions"><a class="button" href="${esc(
        a.sourceUrl
      )}" target="_blank" rel="noopener noreferrer">Read the full piece${
        a.publication ? ` at ${esc(a.publication)}` : ''
      } <span aria-hidden="true">&rarr;</span></a>${
        a.pdf
          ? `<a class="button button-ghost" href="${esc(a.pdf)}" target="_blank" rel="noopener noreferrer">PDF</a>`
          : ''
      }</p>`
    : a.pdf
      ? `<p class="hero-actions"><a class="button button-ghost" href="${esc(
          a.pdf
        )}" target="_blank" rel="noopener noreferrer">Download PDF</a></p>`
      : '';

  const pager = [a.newer, a.older].some(Boolean)
    ? `<nav class="pager" aria-label="More writing">
  ${
    a.newer
      ? `<a class="pager-link" href="${site.u(a.newer.url)}"><span class="pager-label">Newer</span><span class="pager-title">${renderInline(
          a.newer.title
        )}</span></a>`
      : '<span class="pager-blank"></span>'
  }
  ${
    a.older
      ? `<a class="pager-link pager-next" href="${site.u(a.older.url)}"><span class="pager-label">Older</span><span class="pager-title">${renderInline(
          a.older.title
        )}</span></a>`
      : '<span class="pager-blank"></span>'
  }
</nav>`
    : '';

  const main = `
<article class="post">
  <header class="post-head">
    <div class="wrap wrap-narrow">
      ${a.draft ? '<p class="draft-banner">Draft — not listed publicly.</p>' : ''}
      <p class="eyebrow">${a.topics.length ? a.topics.map((t) => esc(t)).join(' · ') : 'Writing'}</p>
      <h1 class="post-title">${renderInline(a.title)}</h1>
      ${a.subtitle ? `<p class="post-subtitle">${renderInline(a.subtitle)}</p>` : ''}
      ${a.summary && a.subtitle !== a.summary ? `<p class="post-dek">${renderInline(a.summary)}</p>` : ''}
      <p class="meta post-meta">${[
        `<span>By ${esc(a.author || site.name)}</span>`,
        a.dateLabel ? `<time datetime="${esc(a.dateISO)}">${esc(a.dateLabel)}</time>` : '',
        a.hasBody ? `<span>${a.readingTime} min read</span>` : '',
        a.publication ? `<span class="meta-pub">${esc(a.publication)}</span>` : '',
      ]
        .filter(Boolean)
        .join('<span class="dot" aria-hidden="true"></span>')}</p>
      ${a.updated ? `<p class="post-updated">Updated ${esc(new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(a.updated))}</p>` : ''}
      ${outbound}
    </div>
  </header>

  ${
    a.image
      ? `<figure class="post-figure wrap"><img src="${esc(
          a.image.startsWith('http') ? a.image : site.u(a.image)
        )}" alt="${esc(a.imageAlt || '')}">${
          a.imageAlt ? `<figcaption>${esc(a.imageAlt)}</figcaption>` : ''
        }</figure>`
      : ''
  }

  <div class="wrap post-body${toc ? ' has-toc' : ''}">
    ${toc}
    <div class="prose">
      ${a.html || '<p class="empty">The full text lives at the source link above.</p>'}
      ${source}
    </div>
  </div>

  <footer class="post-foot">
    <div class="wrap wrap-narrow">
      ${topicPills(site, a.topics)}
      ${pager}
      <p class="back-link"><a class="link-arrow" href="${site.u('/writing/')}"><span aria-hidden="true">&larr;</span> All writing</a></p>
    </div>
  </footer>
</article>`;

  return layout(site, {
    title: a.title,
    description: a.summary || a.excerpt,
    path: a.url,
    bodyClass: 'page-article',
    ogType: 'article',
    main,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: a.title,
      description: a.summary || a.excerpt,
      datePublished: a.dateISO || undefined,
      dateModified: a.updated ? a.updated.toISOString().slice(0, 10) : undefined,
      author: { '@type': 'Person', name: a.author || site.name },
      keywords: a.topics.join(', ') || undefined,
      url: site.url ? site.url.replace(site.basePath, '') + site.u(a.url) : undefined,
    },
  });
}

export function topicsPage(site, topics) {
  const main = `
<section class="page-head">
  <div class="wrap">
    <p class="eyebrow">Index</p>
    <h1>Topics</h1>
    <p class="page-lede">The threads this writing keeps returning to.</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    ${
      topics.length
        ? `<ul class="topic-grid topic-grid-wide">${topics
            .map(
              (t) =>
                `<li><a class="topic-card" href="${site.u(t.url)}"><span class="topic-name">${esc(
                  t.name
                )}</span><span class="topic-count">${t.articles.length} ${
                  t.articles.length === 1 ? 'piece' : 'pieces'
                }</span><span class="topic-latest">Latest: ${esc(
                  t.articles[0].title
                )}</span></a></li>`
            )
            .join('')}</ul>`
        : '<p class="empty">No topics yet.</p>'
    }
  </div>
</section>`;

  return layout(site, {
    title: 'Topics',
    description: `Topics covered by ${site.name}.`,
    path: '/topics/',
    bodyClass: 'page-topics',
    main,
  });
}

export function topicPage(site, topic) {
  const main = `
<section class="page-head">
  <div class="wrap">
    <p class="eyebrow"><a href="${site.u('/topics/')}">Topics</a></p>
    <h1>${esc(topic.name)}</h1>
    <p class="page-lede">${topic.articles.length} ${
      topic.articles.length === 1 ? 'piece' : 'pieces'
    } on ${esc(topic.name.toLowerCase())}.</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <ul class="entry-list">${topic.articles.map((a) => articleEntry(site, a)).join('')}</ul>
  </div>
</section>`;

  return layout(site, {
    title: topic.name,
    description: `Writing on ${topic.name} by ${site.name}.`,
    path: topic.url,
    bodyClass: 'page-topic',
    main,
  });
}

export function standardPage(site, page, pagePath) {
  const main = `
<section class="page-head">
  <div class="wrap wrap-narrow">
    ${page.eyebrow ? `<p class="eyebrow">${esc(page.eyebrow)}</p>` : ''}
    <h1>${esc(page.title || '')}</h1>
    ${page.lede ? `<p class="page-lede">${renderInline(page.lede)}</p>` : ''}
  </div>
</section>
<section class="section">
  <div class="wrap wrap-narrow"><div class="prose">${page.html}</div></div>
</section>`;

  return layout(site, {
    title: page.title,
    description: page.description || page.lede || site.description,
    path: pagePath,
    bodyClass: 'page-standard',
    main,
  });
}

export function notFoundPage(site) {
  const main = `
<section class="page-head">
  <div class="wrap wrap-narrow">
    <p class="eyebrow">404</p>
    <h1>This page isn't here</h1>
    <p class="page-lede">The link may be old, or the piece may have moved.</p>
    <p class="hero-actions"><a class="button" href="${site.u('/writing/')}">Browse the writing</a><a class="button button-ghost" href="${site.u('/')}">Home</a></p>
  </div>
</section>`;
  return layout(site, { title: 'Not found', path: '/404', bodyClass: 'page-404', main });
}
