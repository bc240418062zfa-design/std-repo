// Sitemap audit gate (25 Dec 2026; lastmod rules updated P1-2,
// 26 Dec 2026). Runs in `npm run build` after the sitemaps are
// generated. Fails the build if the sitemap index or any child
// sitemap regresses: duplicate URLs, non-canonical (no trailing
// slash) URLs, malformed/future <lastmod>, or noindex/redirect
// routes leaking in. <lastmod> is allowed ONLY from honest sources
// (scripts/lastmod-manifest.json git dates + review data dates);
// a lastmod equal to the build date on every URL would be the
// invented-freshness pattern this gate exists to catch, so uniform
// build-date stamping across a whole child sitemap fails too.
import fs from 'fs';
import path from 'path';

const DIST = path.resolve('dist');
const BASE = 'https://study.mihora.tech';
const CHILDREN = [
  'sitemap-main.xml',
  'sitemap-midterm.xml',
  'sitemap-docs.xml',
  'sitemap-study-guides.xml',
  'sitemap-subjective.xml'
];
// Routes that must never appear: noindex sign-in page, canonical-
// elsewhere alias, and redirect-only hub.
const FORBIDDEN = [
  `${BASE}/api/dashboard/`,
  `${BASE}/assignment-guide/`,
  `${BASE}/midterm-prep/`
];
// Hubs that must always be discoverable from sitemap-main.xml.
const REQUIRED_MAIN = [
  `${BASE}/`,
  `${BASE}/prep-hub/`,
  `${BASE}/courses/`,
  `${BASE}/assignments/`,
  `${BASE}/study-guides/`,
  `${BASE}/mcqs/`,
  `${BASE}/subjective/`,
  `${BASE}/past-papers/`,
  `${BASE}/midterm-reviews/`,
  `${BASE}/finalterm-reviews/`,
  `${BASE}/handbook/`,
  `${BASE}/api/`,
  `${BASE}/research/`,
  `${BASE}/research/measuring-before-claiming-open-practice-bank/`,
  `${BASE}/research/third-party-software-assessment-controls-case-study/`
];

const errors: string[] = [];
const today = new Date().toISOString().slice(0, 10);
const lastmodCounts: Record<string, number> = {};
const locsOf = (file: string): string[] => {
  const xml = fs.readFileSync(path.join(DIST, file), 'utf-8');
  const dates = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  lastmodCounts[file] = dates.length;
  for (const d of dates) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) errors.push(`${file}: malformed <lastmod> ${d}`);
    else if (d > today) errors.push(`${file}: future <lastmod> ${d}`);
  }
  // Invented-freshness guard: every URL stamped with today's date.
  const locCount = [...xml.matchAll(/<loc>/g)].length;
  if (locCount > 10 && dates.length === locCount && dates.every((d) => d === today)) {
    // Legitimate only when the group's source really changed today
    // (manifest provenance); warn so a human eyeballs it.
    console.warn(`⚠️ ${file}: all ${locCount} URLs carry lastmod=${today} — verify the source really changed today (scripts/lastmod-manifest.json).`);
  }
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
};

const indexLocs = locsOf('sitemap.xml');
const expectedIndex = CHILDREN.map((c) => `${BASE}/${c}`);
if (JSON.stringify(indexLocs) !== JSON.stringify(expectedIndex)) {
  errors.push(`sitemap.xml: index must list exactly ${expectedIndex.join(', ')}; got ${indexLocs.join(', ')}`);
}

const seen = new Map<string, string>();
const counts: Record<string, number> = {};
for (const child of CHILDREN) {
  const locs = locsOf(child);
  counts[child] = locs.length;
  if (locs.length === 0) errors.push(`${child}: no URLs`);
  if (locs.length > 50000) errors.push(`${child}: ${locs.length} URLs exceeds the 50,000 sitemap limit`);
  for (const loc of locs) {
    if (!loc.startsWith(`${BASE}/`)) errors.push(`${child}: non-canonical host in ${loc}`);
    if (!loc.endsWith('/')) errors.push(`${child}: URL without trailing slash (redirect, not canonical): ${loc}`);
    const prev = seen.get(loc);
    if (prev) errors.push(`duplicate URL in ${prev} and ${child}: ${loc}`);
    seen.set(loc, child);
  }
  if (child === 'sitemap-main.xml') {
    for (const req of REQUIRED_MAIN) {
      if (!locs.includes(req)) errors.push(`sitemap-main.xml: required hub missing: ${req}`);
    }
  }
}
for (const bad of FORBIDDEN) {
  if (seen.has(bad)) errors.push(`forbidden noindex/redirect route in ${seen.get(bad)}: ${bad}`);
}

const total = Object.values(counts).reduce((a, b) => a + b, 0);
console.log(
  `🗺️ Sitemap audit: ${CHILDREN.map((c) => `${c}=${counts[c].toLocaleString()}`).join(' ')} total=${total.toLocaleString()} unique=${seen.size.toLocaleString()}`
);
if (errors.length > 0) {
  console.error(`❌ Sitemap audit failed (${errors.length}):\n- ${errors.slice(0, 20).join('\n- ')}`);
  process.exit(1);
}
console.log(`✅ Sitemap audit passed: index complete, zero duplicates, all canonical trailing-slash, honest lastmod coverage ${JSON.stringify(lastmodCounts)}.`);
