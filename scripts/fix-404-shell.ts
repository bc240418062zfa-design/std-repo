// Fix the build-generated 404 shell (audit 11 Dec 2026, H-10).
//
// dist/404.html is copied from dist/index.html, so it carries the home
// page title and an indexable robots meta. A URL that returns HTTP 404
// must not look like the home page to a crawler, and the SPA can hydrate
// real content on that URL (e.g. a lowercase guide code). Rewrite both:
// a real "Page Not Found" title and a noindex robots meta. Runs after
// the branded 404 fallback injection in the build chain.
import fs from 'node:fs';
import { UNIQUE_RESOURCES_FALLBACK } from '../src/utils/libraryStats';

const p = 'dist/404.html';
let s = fs.readFileSync(p, 'utf8');
s = s.replace(/<title>[^<]*<\/title>/, '<title>Page Not Found | MIHORA VU</title>');
s = s.replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, follow">');
// Audit 25 Dec 2026: a 404 must not carry the homepage canonical (or its
// hreflang alternates / og:url) — Google could read the missing page as a
// homepage duplicate. noindex above + no canonical is the correct pair.
// The GA4 head script already handles a missing canonical (null check).
s = s.replace(/<link rel="canonical"[^>]*>\s*/, '');
s = s.replace(/<link rel="alternate"[^>]*hreflang[^>]*>\s*/g, '');
s = s.replace(/<meta property="og:url"[^>]*>\s*/, '');
const notFoundDesc = `This page does not exist on MIHORA VU. Search ${UNIQUE_RESOURCES_FALLBACK.toLocaleString()} unique Virtual University study files, midterm MCQs and solved subjective questions, or go back to the study library homepage.`;
s = s.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${notFoundDesc}" />`);
s = s.replace(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="Page Not Found | MIHORA VU" />');
s = s.replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${notFoundDesc}" />`);
s = s.replace(/<meta name="twitter:title"[^>]*>/, '<meta name="twitter:title" content="Page Not Found | MIHORA VU" />');
s = s.replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${notFoundDesc}" />`);
fs.writeFileSync(p, s);
console.log('404 shell fixed: title + noindex robots, canonical removed in dist/404.html');
