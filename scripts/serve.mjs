#!/usr/bin/env node
/** Minimal static server for previewing dist/ locally. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { paths, loadSite } from './content.mjs';

const site = loadSite();
const port = Number(process.env.PORT || 8080);
const base = site.basePath;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
};

if (!fs.existsSync(paths.dist)) {
  console.error('dist/ is missing. Run `npm run build` first.');
  process.exit(1);
}

http
  .createServer((req, res) => {
    let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (base && pathname.startsWith(base)) pathname = pathname.slice(base.length) || '/';

    let file = path.join(paths.dist, path.normalize(pathname).replace(/^(\.\.[/\\])+/, ''));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';

    if (!fs.existsSync(file) || !file.startsWith(paths.dist)) {
      const notFound = path.join(paths.dist, '404.html');
      res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
      res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : 'Not found');
      return;
    }

    res.writeHead(200, {
      'content-type': TYPES[path.extname(file)] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(fs.readFileSync(file));
  })
  .listen(port, () => {
    console.log(`\n  Serving dist/ at http://localhost:${port}${base}/\n  Ctrl-C to stop.\n`);
  });
