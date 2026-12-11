// Fix the build-generated 404 shell (audit 11 Dec 2026, H-10).
//
// dist/404.html is copied from dist/index.html, so it carries the home
// page title and an indexable robots meta. A URL that returns HTTP 404
// must not look like the home page to a crawler, and the SPA can hydrate
// real content on that URL (e.g. a lowercase guide code). Rewrite both:
// a real "Page Not Found" title and a noindex robots meta. Runs after
// the branded 404 fallback injection in the build chain.
import fs from 'node:fs';

const p = 'dist/404.html';
let s = fs.readFileSync(p, 'utf8');
s = s.replace(/<title>[^<]*<\/title>/, '<title>Page Not Found | MIHORA VU</title>');
s = s.replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, follow">');
fs.writeFileSync(p, s);
console.log('404 shell fixed: title + noindex robots in dist/404.html');
