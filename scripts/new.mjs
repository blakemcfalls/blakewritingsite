#!/usr/bin/env node
/**
 * Scaffolds a new article file.
 *   npm run new -- "Title of the piece"
 *   npm run new -- "Title" --topics "Deterrence, Arms Control" --date 2026-09-01
 */
import fs from 'node:fs';
import path from 'node:path';
import { paths } from './content.mjs';
import { slugify } from './markdown.mjs';

const argv = process.argv.slice(2);
const flags = {};
const words = [];

for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) flags[argv[i].slice(2)] = argv[++i] ?? true;
  else words.push(argv[i]);
}

const title = words.join(' ').trim();
if (!title) {
  console.error('Usage: npm run new -- "Title of the piece" [--topics "A, B"] [--date YYYY-MM-DD]');
  process.exit(1);
}

const date = String(flags.date || new Date().toISOString().slice(0, 10));
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  console.error(`Invalid --date "${date}". Use YYYY-MM-DD.`);
  process.exit(1);
}

const slug = slugify(flags.slug || title);
const topics = String(flags.topics || '')
  .split(',')
  .map((t) => t.trim())
  .filter(Boolean);

const file = path.join(paths.articles, `${date}-${slug}.md`);
if (fs.existsSync(file)) {
  console.error(`${path.relative(paths.root, file)} already exists.`);
  process.exit(1);
}

const quoted = /[:#"']/.test(title) ? JSON.stringify(title) : title;
const body = `---
title: ${quoted}
summary: >
  One or two sentences for the home page, the archive, and link previews.
date: ${date}
topics:
${topics.length ? topics.map((t) => `  - ${t}`).join('\n') : '  - Nuclear Weapons'}
featured: false
status: draft
---

Write here. Delete \`status: draft\` (or set it to \`published\`) when it is ready.
`;

fs.mkdirSync(paths.articles, { recursive: true });
fs.writeFileSync(file, body);
console.log(`\nCreated ${path.relative(paths.root, file)}`);
console.log(`Preview with drafts: npm run dev\n`);
