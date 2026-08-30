/**
 * HTML for every page type, built on the Industry design system.
 * Square corners, hairline frames with registration marks, Barlow Condensed
 * over Barlow, one steel accent — see assets/css/industry-readme.md.
 */
import { escapeAttr, renderInline } from './markdown.mjs';

const esc = escapeAttr;
const thisYear = new Date().getFullYear();

const marks = '<i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i>';

const arrow = '<span class="arw" aria-hidden="true">&rarr;</span>';

function citation(site, a) {
  const name = a.author || site.name;
  const parts = name.trim().split(/\s+/);
  const inverted = parts.length > 1 ? `${parts.slice(-1)}, ${parts.slice(0, -1).join(' ')}` : name;
  return `${inverted}. "${a.title}," ${a.year || thisYear}.`;
}

/* ------------------------------------------------------------------ shell */

export function layout(site, opts = {}) {
  const {
    title,
    description = site.description,
    path: pagePath = '/',
    bodyClass = '',
    main = '',
    ogType = 'website',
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
<meta name="theme-color" content="#1d2d3d" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#f2f2f3" media="(prefers-color-scheme: light)">
<link rel="icon" href="${site.u('/assets/img/favicon.svg')}" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(site.name)} — Writing" href="${site.u('/feed.xml')}">
<link rel="preload" href="${site.u('/assets/fonts/Barlow-400-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${site.u('/assets/fonts/BarlowCondensed-600-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${site.u('/assets/css/fonts.css')}">
<link rel="stylesheet" href="${site.u('/assets/css/industry.css')}">
<link rel="stylesheet" href="${site.u('/assets/css/style.css')}">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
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
  <div class="nav">
    <a class="nav-brand" href="${site.u('/')}">${esc(site.wordmark || site.name)}<small>${esc(site.role || '')}</small></a>
    <nav class="site-nav" id="site-nav" aria-label="Primary"><ul>${nav}</ul></nav>
    <button class="icon-button theme-toggle" type="button" aria-label="Switch color theme" title="Switch color theme">
      <svg viewBox="0 0 24 24" aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path class="sun" d="M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-5.66l1.41-1.41M4.93 19.07l1.41-1.41m0-11.32L4.93 4.93m14.14 14.14l-1.41-1.41M16 12a4 4 0 11-8 0 4 4 0 018 0z"/><path class="moon" d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" stroke-linejoin="round"/></svg>
    </button>
    <button class="icon-button nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu">
      <svg viewBox="0 0 24 24" aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
    </button>
  </div>
</header>`;
}

function footer(site) {
  const links = (site.links || [])
    .map((l) => `<li><a href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></li>`)
    .join('');
  const nav = (site.nav || []).map((l) => `<li><a href="${site.u(l.href)}">${esc(l.label)}</a></li>`).join('');

  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-inner">
      <div class="footer-brand">
        <p class="footer-name">${esc(site.name)}</p>
        <p class="footer-tagline">${esc(site.tagline || '')}</p>
        ${site.footerNote ? `<p class="footer-note">${esc(site.footerNote)}</p>` : ''}
      </div>
      <div class="footer-cols">
        <div class="footer-col"><h2>Site</h2><ul>${nav}</ul></div>
        <div class="footer-col"><h2>Elsewhere</h2><ul>${links}${
          site.email ? `<li><a href="mailto:${esc(site.email)}">Email</a></li>` : ''
        }<li><a href="${site.u('/feed.xml')}">RSS</a></li></ul></div>
      </div>
    </div>
    <div class="footer-base"><span>© ${thisYear} ${esc(site.name)}</span><span>${esc(site.location || '')}</span></div>
  </div>
</footer>`;
}

/* ------------------------------------------------------------- the index */

function indexRow(site, a) {
  const search = [a.title, a.summary, a.topics.join(' '), a.form, a.publication].join(' ').toLowerCase();
  const length = a.pages || (a.hasBody ? `${a.readingTime} min` : '');
  return `<tr class="entry${a.draft ? ' row-draft' : ''}" data-topics="${esc(
    a.topics.map((t) => t.toLowerCase()).join('|')
  )}" data-search="${esc(search)}">
  <td class="col-year">${esc(a.dateShort || 'Undated')}</td>
  <td>
    <a class="entry-link" href="${site.u(a.url)}"><span class="t">${renderInline(a.title)}</span>${arrow}</a>
    ${a.summary ? `<p class="entry-summary">${renderInline(a.summary)}</p>` : ''}
    ${a.topics.length ? `<p class="entry-topics">${a.topics.map((t) => esc(t)).join(' · ')}</p>` : ''}
  </td>
  <td class="col-form">${
    a.form ? `<span class="tag tag-accent">${esc(a.form)}</span>` : ''
  }${a.publication ? `<span class="tag tag-neutral">${esc(a.publication)}</span>` : ''}${
    a.draft ? '<span class="tag tag-outline">Draft</span>' : ''
  }</td>
  <td class="col-len">${esc(length)}</td>
</tr>`;
}

export function indexTable(site, articles) {
  return `<div class="table-wrap"><table class="index-table">
  <thead><tr><th class="col-year">Date</th><th>Title</th><th class="col-form">Form</th><th class="col-len">Length</th></tr></thead>
  <tbody>${articles.map((a) => indexRow(site, a)).join('')}</tbody>
</table></div>`;
}

/* ------------------------------------------------------------------ home */

export function homePage(site, { articles, topics, featured }) {
  const plate = site.heroImage
    ? `<div class="plate-art"><img src="${esc(
        site.heroImage.startsWith('http') ? site.heroImage : site.u(site.heroImage)
      )}" alt="${esc(site.heroImageAlt || '')}"></div>`
    : '<div class="plate-art"><div class="plate-hatch"></div></div>';

  const main = `
<section class="hero">
  <div class="hero-plate duotone" aria-hidden="true">
    ${plate}
  </div>
  <div class="hero-scrim" aria-hidden="true"></div>
  <div class="hero-sweep" aria-hidden="true"></div>
  <div class="wrap hero-inner on-field">
    <p class="mono">${esc(site.eyebrow || site.role || '')}</p>
    <h1 class="hero-name">${(site.name || '').split(' ').map(esc).join('<br>')}</h1>
    <div class="hero-rule" aria-hidden="true"></div>
    <p class="hero-lede">${renderInline(site.intro || site.tagline || '')}</p>
    ${
      featured
        ? `<p class="hero-actions">
      <a class="btn btn-primary btn-lg blueprint" href="${site.u(featured.url)}">${marks}Read ${esc(
        featured.form ? `the ${featured.form.toLowerCase()}` : 'the latest piece'
      )} ${arrow}</a>
      <a class="btn btn-secondary btn-lg" href="${site.u('/writing/')}">Full index</a>
    </p>`
        : ''
    }
  </div>
  ${site.heroCaption ? `<p class="plate-caption">[ ${esc(site.heroCaption)} ]</p>` : ''}
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <h2>Index</h2>
      <span class="rule"></span>
      <span class="mono">${articles.length} ${articles.length === 1 ? 'entry' : 'entries'}</span>
    </div>
    ${
      articles.length
        ? indexTable(site, articles)
        : '<p class="page-lede">Nothing published yet. The first piece goes in <code>content/articles/</code>.</p>'
    }
  </div>
</section>

${
  topics.length
    ? `<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>Topics</h2><span class="rule"></span><a class="link-arrow" href="${site.u(
      '/topics/'
    )}">All topics ${arrow}</a></div>
    <ul class="topic-grid">${topics
      .slice(0, 4)
      .map(
        (t) =>
          `<li class="blueprint">${marks}<a class="topic-card" href="${site.u(t.url)}"><span class="topic-name">${esc(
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

<section class="section">
  <div class="wrap contact-inner">
    <div class="section-head"><h2>Contact</h2><span class="rule"></span></div>
    <p>${esc(site.contactNote || 'For citations, questions, or an argument worth having in writing.')}</p>
    <p class="contact-actions">${(site.links || [])
      .map(
        (l) =>
          `<a class="btn btn-secondary" href="${esc(
            l.href
          )}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ${arrow}</a>`
      )
      .join('')}${
    site.email ? `<a class="btn btn-secondary" href="mailto:${esc(site.email)}">Email ${arrow}</a>` : ''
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

/* --------------------------------------------------------------- archive */

export function writingPage(site, articles, topics) {
  const main = `
<section class="page-head">
  <div class="wrap">
    <p class="mono mono-accent">Archive</p>
    <h1>Writing</h1>
    <p class="page-lede">${esc(site.tagline || '')}</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="filters" data-filters>
      <label class="search-field">
        <svg viewBox="0 0 24 24" aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5" stroke-linecap="round"/></svg>
        <input type="search" id="archive-search" placeholder="Search titles, topics, forms" aria-label="Search writing" autocomplete="off">
      </label>
      <ul class="filter-row">
        <li><button class="chip is-active" type="button" data-topic="">All</button></li>
        ${topics
          .map(
            (t) =>
              `<li><button class="chip" type="button" data-topic="${esc(
                t.name.toLowerCase()
              )}">${esc(t.name)}</button></li>`
          )
          .join('')}
      </ul>
    </div>
    <p class="no-results" hidden>Nothing matches that. <button type="button" class="link-button" data-clear>Clear filters</button></p>
    ${articles.length ? indexTable(site, articles) : '<p class="page-lede">Nothing published yet.</p>'}
  </div>
</section>`;

  return layout(site, {
    title: 'Writing',
    description: `Research and essays by ${site.name}.`,
    path: '/writing/',
    bodyClass: 'page-writing',
    main,
  });
}

/* --------------------------------------------------------------- article */

export function articlePage(site, a) {
  const toc = a.toc.length
    ? `<p class="mono">Contents</p>
<nav aria-label="Contents"><ul class="toc">${a.toc
        .map((h) => `<li class="toc-l${h.level}"><a href="#${esc(h.id)}">${esc(h.text)}</a></li>`)
        .join('')}</ul></nav>`
    : '';

  const rail = `<aside class="rail">
  ${toc}
  <div class="cite-box blueprint">${marks}
    <p class="mono">Cite</p>
    <p class="cite-text">${esc(citation(site, a))}</p>
  </div>
  ${
    a.pdf || a.sourceUrl
      ? `<div class="rail-actions">${
          a.pdf
            ? `<a class="btn btn-secondary" href="${esc(
                a.pdf.startsWith('http') ? a.pdf : site.u(a.pdf)
              )}" target="_blank" rel="noopener noreferrer">Download PDF</a>`
            : ''
        }${
          a.sourceUrl
            ? `<a class="btn btn-secondary" href="${esc(
                a.sourceUrl
              )}" target="_blank" rel="noopener noreferrer">Read at the source</a>`
            : ''
        }</div>`
      : ''
  }
</aside>`;

  const kicker = [a.form ? a.form.toUpperCase() : '', a.pages ? a.pages.toUpperCase() : '', a.publication ? a.publication.toUpperCase() : '']
    .filter(Boolean)
    .join(' · ');

  const pager = [a.newer, a.older].some(Boolean)
    ? `<nav class="pager" aria-label="More writing">
  ${
    a.newer
      ? `<a class="pager-link" href="${site.u(a.newer.url)}"><span class="mono">Newer</span><span class="pager-title">${renderInline(
          a.newer.title
        )}</span></a>`
      : '<span class="pager-blank"></span>'
  }
  ${
    a.older
      ? `<a class="pager-link pager-next" href="${site.u(a.older.url)}"><span class="mono">Older</span><span class="pager-title">${renderInline(
          a.older.title
        )}</span></a>`
      : '<span class="pager-blank"></span>'
  }
</nav>`
    : '';

  const main = `
<div class="progress" aria-hidden="true"><div class="progress-bar" data-progress></div></div>
<article class="post">
  <div class="wrap post-grid">
    ${rail}
    <div class="post-main">
      ${a.draft ? '<p class="draft-banner">Draft — not listed publicly</p>' : ''}
      <p class="post-crumb">/ Writing / ${esc(a.topics[0] || 'Piece')}</p>
      ${kicker ? `<p class="mono mono-accent" style="margin-top:14px">${esc(kicker)}</p>` : ''}
      <h1 class="post-title">${renderInline(a.title)}</h1>
      ${a.subtitle ? `<p class="post-sub">${renderInline(a.subtitle)}</p>` : ''}
      <p class="post-byline">
        <span>By ${esc(a.author || site.name)}</span>
        ${a.dateLabel ? `<span>·</span><time datetime="${esc(a.dateISO)}">${esc(a.dateLabel)}</time>` : ''}
        ${site.location ? `<span>·</span><span>${esc(site.location)}</span>` : ''}
        ${a.hasBody ? `<span>·</span><span>${a.readingTime} min read</span>` : ''}
      </p>
      ${a.summary ? `<p class="post-abstract">${renderInline(a.summary)}</p>` : ''}
      ${
        a.pdf
          ? `<p class="post-actions"><a class="btn btn-secondary only-narrow" href="${esc(
              a.pdf.startsWith('http') ? a.pdf : site.u(a.pdf)
            )}" target="_blank" rel="noopener noreferrer">Download PDF</a></p>`
          : ''
      }
      ${
        !a.hasBody && a.sourceUrl
          ? `<p class="post-actions"><a class="btn btn-primary btn-lg blueprint" href="${esc(
              a.sourceUrl
            )}" target="_blank" rel="noopener noreferrer">${marks}Read the full piece${
              a.publication ? ` at ${esc(a.publication)}` : ''
            } ${arrow}</a></p>`
          : ''
      }
      ${
        a.image
          ? `<figure class="blueprint duotone" style="margin:32px 0 0">${marks}<img src="${esc(
              a.image.startsWith('http') ? a.image : site.u(a.image)
            )}" alt="${esc(a.imageAlt || '')}"></figure>${
              a.imageAlt ? `<figcaption>${esc(a.imageAlt)}</figcaption>` : ''
            }`
          : ''
      }
      <div class="prose" data-prose>
        ${a.html || ''}
      </div>
      ${
        a.sourceUrl && a.hasBody
          ? `<p class="post-crumb" style="margin-top:32px">Originally published${
              a.publication ? ` in ${esc(a.publication)}` : ''
            } — <a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener noreferrer">read it at the source</a></p>`
          : ''
      }
    </div>
  </div>
  <footer class="post-foot">
    <div class="wrap">
      ${
        a.topics.length
          ? `<ul class="filter-row">${a.topics
              .map(
                (t) =>
                  `<li><a class="chip" href="${site.u(
                    `/topics/${t.toLowerCase().replace(/[^\w]+/g, '-')}/`
                  )}">${esc(t)}</a></li>`
              )
              .join('')}</ul>`
          : ''
      }
      ${pager}
      <a class="link-arrow" href="${site.u('/writing/')}"><span aria-hidden="true">&larr;</span> All writing</a>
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
      '@type': a.form && /paper|research/i.test(a.form) ? 'ScholarlyArticle' : 'Article',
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

/* ---------------------------------------------------------------- topics */

export function topicsPage(site, topics) {
  const main = `
<section class="page-head">
  <div class="wrap">
    <p class="mono mono-accent">Index</p>
    <h1>Topics</h1>
    <p class="page-lede">The threads this writing keeps returning to.</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    ${
      topics.length
        ? `<ul class="topic-grid">${topics
            .map(
              (t) =>
                `<li class="blueprint">${marks}<a class="topic-card" href="${site.u(
                  t.url
                )}"><span class="topic-name">${esc(t.name)}</span><span class="topic-count">${
                  t.articles.length
                } ${t.articles.length === 1 ? 'piece' : 'pieces'}</span><span class="topic-latest">${esc(
                  t.articles[0].title
                )}</span></a></li>`
            )
            .join('')}</ul>`
        : '<p class="page-lede">No topics yet.</p>'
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
    <p class="mono mono-accent"><a href="${site.u('/topics/')}">Topics</a></p>
    <h1>${esc(topic.name)}</h1>
    <p class="page-lede">${topic.articles.length} ${
      topic.articles.length === 1 ? 'piece' : 'pieces'
    } on ${esc(topic.name.toLowerCase())}.</p>
  </div>
</section>
<section class="section"><div class="wrap">${indexTable(site, topic.articles)}</div></section>`;

  return layout(site, {
    title: topic.name,
    description: `Writing on ${topic.name} by ${site.name}.`,
    path: topic.url,
    bodyClass: 'page-topic',
    main,
  });
}

/* ----------------------------------------------------------------- pages */

export function standardPage(site, page, pagePath) {
  const main = `
<section class="page-head">
  <div class="wrap">
    ${page.eyebrow ? `<p class="mono mono-accent">${esc(page.eyebrow)}</p>` : ''}
    <h1>${esc(page.title || '')}</h1>
    ${page.lede ? `<p class="page-lede">${renderInline(page.lede)}</p>` : ''}
  </div>
</section>
<section class="section">
  <div class="wrap"><div class="prose" style="max-width:var(--measure)">${page.html}</div></div>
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
  <div class="wrap">
    <p class="mono mono-accent">404</p>
    <h1>This page isn't here</h1>
    <p class="page-lede">The link may be old, or the piece may have moved.</p>
    <p class="contact-actions"><a class="btn btn-primary blueprint" href="${site.u(
      '/writing/'
    )}">${marks}Browse the writing</a><a class="btn btn-secondary" href="${site.u('/')}">Home</a></p>
  </div>
</section>`;
  return layout(site, { title: 'Not found', path: '/404', bodyClass: 'page-404', main });
}
