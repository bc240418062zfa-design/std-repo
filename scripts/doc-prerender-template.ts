// Slim /doc/* prerender template (DESIGN §1).
//
// Doc pages do NOT go through the base-template clone loop in
// prerender-routes.ts: cloning the 191 KB homepage shell for 28,328 pages
// would be ~5.7 GB. This standalone template averages ~13.4 KB/page.
// It shares only three things with the existing pipeline:
//   1. escapeHtmlAttr() (same escaping rules as prerender-routes.ts),
//   2. the site-wide JSON-LD nodes (Organization + WebSite) extracted from
//      dist/index.html by the caller,
//   3. the hashed SPA asset URLs extracted from dist/index.html.
//
// Deliberate omissions: no Google Fonts, no meta keywords, no homepage
// catalog/hero. No Drive URL or Drive ID ever appears in the output
// (Phase 1 decision — scripts/audit-public.ts fails the build otherwise).
import { DocSlugEntry } from '../src/utils/docSlugBase';
import { cleanDocumentDisplayTitle } from '../src/utils/docSlugBase';
import { THEME_INIT_SCRIPT } from '../src/utils/theme';
import { getRelatedDocEntries } from '../src/utils/docSlug';
import { enrichDocumentMetadata } from '../src/utils/docEnricher';
import {
  buildDocJsonLdGraph,
  buildDocMetaDescription,
  buildDocPageTitle,
  docTypeLabel
} from '../src/utils/docPageSeo';

export function escapeHtmlAttr(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface SpaAssetTags {
  js: string;
  css: string;
}

// Extract the hashed SPA asset URLs from the built dist/index.html.
// Throws (fails the build loudly) if either tag is missing — never ship
// doc pages whose preview/download bootstrap cannot load.
export function extractSpaAssetTags(baseHtml: string): SpaAssetTags {
  const jsMatch = baseHtml.match(/\/assets\/index-[^"'`\s]+\.js/);
  const cssMatch = baseHtml.match(/\/assets\/index-[^"'`\s]+\.css/);
  if (!jsMatch || !cssMatch) {
    throw new Error(
      'doc prerender: could not extract SPA asset tags (index JS/CSS) from dist/index.html — refusing to emit JS-less doc pages.'
    );
  }
  return { js: jsMatch[0], css: cssMatch[0] };
}

export interface SlimDocPageContext {
  siteWideJsonLdNodes: Array<Record<string, unknown>>;
  spaAssets: SpaAssetTags;
  docsByCourse: Map<string, DocSlugEntry[]>;
  includedSlugs: Set<string>;
  // Phase 2: capped verbatim extracted text for a slug, or null when the
  // file has none. When null the template renders NO text section at all
  // (never a placeholder / "not available" note).
  getDocText?: (slug: string) => string | null;
  // Duplicate containment: same file (rlh) -> keeper slug canonical.
  canonicalSlugByRlh?: Map<string, string>;
}

const BASE_URL = 'https://study.mihora.tech';

// Minimal inline CSS (~1.3 KB): system font stack, 800px column, link colour.
// The header is a single-row sticky shell matching the React Navbar
// (white, 64px row + 2px gradient bar = 66px) so the page does not reflow
// when React replaces it on load — no wrapping link list.
//
// SCOPING RULE (readability fix, 8 Dec 2026): every rule is scoped
// under .prerender-shell (a class carried ONLY by the static shell
// elements React replaces on hydration). The old bare `a{color:#1d4ed8}`
// rule was unlayered, so it beat every Tailwind text colour on EVERY
// link on the page — white button text rendered blue on blue/orange
// backgrounds (invisible), footer links rendered royal blue on dark
// navy, the header pill rendered blue-on-navy. Bare element rules
// must never leak into the hydrated React tree.
// Dark shell rules (html.dark ...) keep the static shell dark before
// hydration; the React tree is themed by src/index.css.
const SLIM_CSS =
  'body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f172a;background:#fff;line-height:1.6}' +
  'nav.breadcrumb a{color:#1d4ed8;text-decoration:underline}' +
  'main.prerender-shell a{color:#1d4ed8;text-decoration:underline}' +
  'footer.prerender-shell a{color:#1d4ed8}' +
  'header.prerender-shell{position:sticky;top:0;z-index:40;background:#fff;border-bottom:1px solid #e2e8f0;height:66px}' +
  'header.prerender-shell nav{max-width:800px;margin:0 auto;height:64px;padding:0 1rem;display:flex;justify-content:space-between;align-items:center}' +
  'header.prerender-shell a.brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;white-space:nowrap}' +
  'header.prerender-shell a.brand .wm{line-height:1}header.prerender-shell a.brand .wm b{display:block;font-weight:800;font-size:17px;letter-spacing:-.02em;color:#0f172a}' +
  'header.prerender-shell a.brand .wm b em{font-style:normal;color:#1d4ed8}header.prerender-shell a.brand .wm small{display:block;font-size:9.5px;font-weight:600;letter-spacing:.16em;color:#64748b;margin-top:2px}' +
  'header.prerender-shell .menu-btn{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;min-height:44px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;color:#1e293b;font-size:12px;font-weight:600}' +
  'header.prerender-shell .nav-links{display:inline-flex;gap:14px;align-items:center}' +
  'header.prerender-shell .nav-links a{color:#475569;text-decoration:none;font-weight:600;font-size:13px;white-space:nowrap}' +
  '@media (max-width:760px){header.prerender-shell .nav-links{display:none}}' +
  'header.prerender-shell .pbar{height:2px;background:linear-gradient(to right,#1d4ed8,#0ea5e9,#f59e0b)}' +
  'main.prerender-shell{max-width:800px;margin:0 auto;padding:1.5rem 1rem 3rem}main.prerender-shell h1{font-size:1.5rem;line-height:1.3;overflow-wrap:break-word}' +
  'main.prerender-shell h2{font-size:1.15rem;margin-top:2rem}main.prerender-shell h3{font-size:1rem;margin:.9rem 0 .2rem}main.prerender-shell p{margin:.6rem 0}' +
  'main.prerender-shell dl{display:grid;grid-template-columns:auto 1fr;gap:.3rem 1rem;font-size:.92rem}main.prerender-shell dt{color:#64748b}main.prerender-shell dd{margin:0}' +
  'main.prerender-shell ol,main.prerender-shell ul{padding-left:1.25rem}main.prerender-shell li{margin:.35rem 0}footer.prerender-shell{border-top:1px solid #e2e8f0;padding:1rem;text-align:center;font-size:.85rem;color:#64748b}' +
  'nav.breadcrumb.prerender-shell{max-width:800px;margin:0 auto;padding:.7rem 1rem 0;font-size:.85rem;color:#64748b}' +
  'main.prerender-shell section.doc-text pre{white-space:pre-wrap;overflow-wrap:break-word;font:inherit;font-size:.92rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:.5rem;padding:1rem}' +
  'html.dark body{background:#070D1A;color:#DCE5F2}' +
  'html.dark header.prerender-shell{background:#0A1328;border-color:#1E293B}' +
  'html.dark header.prerender-shell .nav-links a{color:#9AA8BF}' +
  'html.dark header.prerender-shell a.brand .wm b{color:#F1F5F9}' +
  'html.dark header.prerender-shell a.brand .wm small{color:#8B9AB2}' +
  'html.dark header.prerender-shell .menu-btn{background:#0F1B2E;border-color:#24344D;color:#D5DEEB}' +
  'html.dark nav.breadcrumb a,html.dark main.prerender-shell a,html.dark footer.prerender-shell a{color:#7AA7F0}' +
  'html.dark main.prerender-shell dt{color:#8B9AB2}' +
  'html.dark main.prerender-shell section.doc-text pre{background:#0F1B2E;border-color:#1E293B;color:#DCE5F2}' +
  'html.dark footer.prerender-shell{border-color:#1E293B;color:#8B9AB2}' +
  'html.dark nav.breadcrumb.prerender-shell{color:#8B9AB2}';

function truncateLinkText(text: string, max = 60): string {
  return text.length > max ? text.slice(0, max) : text;
}

// JSON for the <script type="application/json"> block: escape '<' so a
// filename can never break out of the script element.
function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function buildSlimDocPage(entry: DocSlugEntry, ctx: SlimDocPageContext): string {
  const { resource } = entry;
  const enriched = enrichDocumentMetadata(resource);
  const slug = entry.slug;
  const dupKey = `${(resource.course||'').toUpperCase()}|${(resource.name||'').trim().toLowerCase()}|${(resource.format||'').toUpperCase()}|${(resource.type||'').toUpperCase()}`;
  const keeperSlug = ctx.canonicalSlugByRlh?.get(dupKey) || slug;
  const canonical = `${BASE_URL}/doc/${keeperSlug}/`;
  const title = buildDocPageTitle(enriched);
  const description = buildDocMetaDescription(enriched);
  const code = enriched.courseCode;
  const courseLower = code.toLowerCase();

  // Prev/next within the same course, in resources.json order, filtered to
  // slugs already prerendered (current or earlier waves). A filtered-out
  // neighbour is omitted, never linked to a 404ing slug.
  const courseEntries = ctx.docsByCourse.get(code) || [];
  const idxInCourse = courseEntries.findIndex((e) => e.slug === slug);
  const prevEntry =
    idxInCourse > 0 && ctx.includedSlugs.has(courseEntries[idxInCourse - 1].slug)
      ? courseEntries[idxInCourse - 1]
      : null;
  const nextEntry =
    idxInCourse >= 0 &&
    idxInCourse < courseEntries.length - 1 &&
    ctx.includedSlugs.has(courseEntries[idxInCourse + 1].slug)
      ? courseEntries[idxInCourse + 1]
      : null;

  const relatedEntries = getRelatedDocEntries(resource, 8).filter((e) =>
    ctx.includedSlugs.has(e.slug)
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [...ctx.siteWideJsonLdNodes, ...buildDocJsonLdGraph(enriched, canonical)]
  };

  // Per-page pre-resolved resource record (§5.1): lets the viewer + SEO
  // sync use this file's data without the 4.1 MB catalog lookup. It
  // carries only the rlh hash (already public in the shipped catalog
  // chunk) — never a Drive ID or Drive URL.
  const dataBlock = safeJson({
    course: resource.course,
    name: resource.name,
    format: resource.format,
    type: resource.type,
    tags: resource.tags || [],
    rlh: resource.rlh,
    slug
  });

  const esc = escapeHtmlAttr;
  const typeLabel = docTypeLabel(enriched.type);

  const metaRows: string[] = [
    `<dt>Course</dt><dd><a href="/courses/${esc(courseLower)}/">${esc(code)} – ${esc(enriched.courseTitle)}</a></dd>`,
    `<dt>Faculty</dt><dd>${esc(enriched.faculty)}</dd>`,
    `<dt>Format</dt><dd>${esc(enriched.format)}</dd>`,
    `<dt>Type</dt><dd>${esc(typeLabel)}</dd>`,
    `<dt>Coverage</dt><dd>${esc(enriched.termScope)}</dd>`
  ];
  if (enriched.contributor) {
    metaRows.push(`<dt>Compiled by</dt><dd>${esc(enriched.contributor)}</dd>`);
  }
  if (resource.tags && resource.tags.length > 0) {
    metaRows.push(`<dt>Tags</dt><dd>${esc(resource.tags.join(', '))}</dd>`);
  }

  const factsHtml = enriched.fileFacts.map((f) => `<li>${esc(f)}</li>`).join('');

  const faqsHtml = enriched.faqs
    .slice(0, 4)
    .map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`)
    .join('');

  // Phase 2: verbatim extracted text of the file itself (capped at build
  // time by the bundle builder). Rendered only when text exists; when the
  // file has no extractable text there is simply no section — never a
  // placeholder or warning note.
  const docText = ctx.getDocText ? ctx.getDocText(slug) : null;
  // Thin-page rule (audit 25 Dec 2026, mihora approval): inside-file
  // text under 100 words = boilerplate-only page. It stays live for
  // download/preview but is noindex,follow and out of sitemap-docs.
  const insideWords = docText ? docText.trim().split(/\s+/).filter(Boolean).length : 0;
  const quarantined = slug === 'cs301-1-pdf';
  const robots = insideWords < 100 || quarantined ? 'noindex, follow' : 'index, follow, max-snippet:-1, max-image-preview:large';
  const textHtml =
    !quarantined && docText && docText.trim().length > 0
      ? `<section class="doc-text"><h2>Inside this file</h2><pre>${esc(docText)}</pre></section>`
      : '';

  const prevNextHtml = `<nav>${prevEntry ? `<a href="/doc/${esc(prevEntry.slug)}/">&larr; ${esc(truncateLinkText(cleanDocumentDisplayTitle(prevEntry.resource.name)))}</a>` : ''}${prevEntry && nextEntry ? ' · ' : ''}${nextEntry ? `<a href="/doc/${esc(nextEntry.slug)}/">${esc(truncateLinkText(cleanDocumentDisplayTitle(nextEntry.resource.name)))} &rarr;</a>` : ''}</nav>`;

  const relatedHtml =
    relatedEntries.length > 0
      ? `<section><h2>More ${esc(code)} files</h2><ul>${relatedEntries
          .map(
            (e) =>
              `<li><a href="/doc/${esc(e.slug)}/">${esc(truncateLinkText(cleanDocumentDisplayTitle(e.resource.name)))}</a> (${esc(e.resource.format)} · ${esc(docTypeLabel(e.resource.type))})</li>`
          )
          .join('')}</ul>`
      : '';

  return `<!doctype html>
<html lang="en-US">
<head>
<!-- Canonical FIRST: the gtag config below reads it, so the initial
     page_view is recorded at the canonical path (see note there). -->
<link rel="canonical" href="${esc(canonical)}">
<!-- Google tag (gtag.js) — GA4, Measurement ID G-87JTN1PLDL -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-87JTN1PLDL"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
// Record the first page_view at this page's prerendered canonical path,
// not at the raw served URL. GitHub Pages serves /doc/ pages at the
// slashed URL (/doc/<slug>/) while the SPA's manual page_view
// (seoManager) uses the canonical (/doc/<slug>) — the same content was
// splitting across two Analytics rows. The 404 shell's canonical is '/'
// while its real URL is the missing page, so the override is skipped
// there — bad URLs must stay visible in Analytics.
(function () {
  var canon = document.querySelector('link[rel="canonical"]');
  var canonPath = null;
  try { canonPath = canon ? new URL(canon.href).pathname : null; } catch (e) { canonPath = null; }
  var locPath = window.location.pathname;
  var cfg = {};
  if (canonPath && !(canonPath === '/' && locPath !== '/')) cfg.page_path = canonPath;
  gtag('config', 'G-87JTN1PLDL', cfg);
})();
</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots}">
<meta name="tdm-reservation" content="1">
<meta name="tdm-policy" content="https://study.mihora.tech/humans.txt">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:type" content="article">
<meta property="og:site_name" content="MIHORA VU STUDY LIBRARY">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${BASE_URL}/og-cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="MIHORA VU Study Library — Virtual University past papers and midterm prep">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${BASE_URL}/og-cover.jpg">
<meta name="theme-color" content="#001738">
<link rel="icon" type="image/svg+xml" href="/logo.svg">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<!-- Theme init (dark mode): applies the saved/system theme before first
     paint so there is no flash of the wrong theme. -->
<script>${THEME_INIT_SCRIPT}</script>
<style>${SLIM_CSS}</style>
<link rel="stylesheet" crossorigin href="${esc(ctx.spaAssets.css)}">
<script type="application/ld+json">${safeJson(jsonLd)}</script>
<script type="application/json" id="mihora-doc-data">${dataBlock}</script>
</head>
<body>
<noscript>
<div style="max-width: 620px; margin: 48px auto; padding: 32px 24px; text-align: center; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a;">
  <p style="margin: 0 0 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.18em; color: #d97706;">MIHORA VU &middot; STUDY LIBRARY</p>
  <p style="margin: 16px 0 8px; font-size: 24px; font-weight: 800; color: #0b1526;">JavaScript is turned off</p>
  <p style="margin: 0 auto 20px; font-size: 14px; line-height: 1.6; color: #475569; max-width: 480px;">This page needs JavaScript to load the MIHORA VU study library, and JavaScript is turned off in your browser. Turn it on and reload, or use one of the links below.</p>
  <p style="margin: 0; font-size: 14px; line-height: 2;">
    <a href="/" style="color: #1d4ed8; font-weight: 700;">MIHORA VU Homepage</a>
    &nbsp;&middot;&nbsp;
    <a href="/prep-hub/" style="color: #1d4ed8; font-weight: 700;">Prep Hub</a>
    &nbsp;&middot;&nbsp;
    <a href="/mcqs/" style="color: #1d4ed8; font-weight: 700;">MCQ Bank</a>
    &nbsp;&middot;&nbsp;
    <a href="/courses/" style="color: #1d4ed8; font-weight: 700;">All Courses</a>
  </p>
</div>
</noscript>
<div id="root">
<a href="#main-content" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;" onfocus="this.style.left='8px';this.style.top='8px';this.style.width='auto';this.style.height='auto';this.style.padding='0.5rem 1rem';this.style.background='#1d4ed8';this.style.color='#fff';this.style.zIndex='100';this.style.borderRadius='8px';">Skip to main content</a>
<header class="prerender-shell"><nav><a href="/" class="brand"><svg width="32" height="32" viewBox="0 0 1024 1024" aria-hidden="true"><rect x="32" y="32" width="960" height="960" rx="224" fill="#0A357F"/><ellipse cx="512" cy="512" rx="448" ry="178" fill="none" stroke="#3FB6F7" stroke-width="26" transform="rotate(-16 512 512)"/><path fill="#FFFFFF" d="M260 716 L260 308 L368 308 L512 468 L656 308 L764 308 L764 716 L656 716 L656 472 L512 612 L368 472 L368 716 Z"/><path fill="#3FB6F7" opacity="0.25" d="M368 308 L512 468 L512 612 L368 472 Z"/><circle cx="512" cy="512" r="34" fill="#0A5FE0"/><circle cx="512" cy="512" r="15" fill="#FFFFFF"/></svg><span class="wm"><b>MIHORA <em>VU</em></b><small>STUDY LIBRARY</small></span></a><span class="nav-links"><a href="/prep-hub/">Prep Hub</a><a href="/mcqs/">MCQs</a><a href="/subjective/">Subjective</a><a href="/past-papers/">Past Papers</a><a href="/courses/">Courses</a></span><span class="menu-btn"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="5" x2="17" y2="5"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="3" y1="15" x2="17" y2="15"/></svg>Menu</span></nav><div class="pbar"></div></header>
<nav class="breadcrumb prerender-shell" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/courses/">Courses</a> › <a href="/courses/${esc(courseLower)}/">${esc(code)}</a> › ${esc(enriched.displayName)}</nav>
<main class="prerender-shell" id="main-content">
<h1>${esc(enriched.displayName)}</h1>
<p>${esc(enriched.overviewSummary)}</p>
<p><a href="/doc/${esc(slug)}/?download=1" style="display:inline-block;padding:0.8rem 1.4rem;background:#1d4ed8;color:#ffffff;font-weight:800;text-decoration:none;border-radius:12px;">Download ${esc(enriched.format)} file</a> <span style="color:#475569;">Free, no sign-up. This page is the online reader page for the file; the download starts after a quick check.</span></p>
<dl>${metaRows.join('')}</dl>
<p><em>${esc(enriched.examTips)}</em></p>
<section><h2>About this file</h2><ul>${factsHtml}</ul></section>
<section><h2>Frequently asked questions</h2>${faqsHtml}</section>
${textHtml}
${prevNextHtml}
${relatedHtml}
<p><a href="/courses/${esc(courseLower)}/">All ${esc(code)} files</a> · <a href="/prep-hub/">Prep Hub</a> · <a href="/vu-mcqs-bank/">MCQs Bank</a></p>
</main>
<footer class="prerender-shell"><p>© MIHORA VU Study — independent, not affiliated with Virtual University · <a href="/about/">About</a> · <a href="/disclaimer/">Disclaimer</a> · <a href="/privacy-policy/">Privacy Policy</a> · <a href="/terms/">Terms</a> · <a href="/dmca/">Copyright / DMCA</a> · <a href="/contact/">Contact</a></p><a href="/api/export-all.json" rel="nofollow" aria-hidden="true" tabindex="-1" style="display:none">Archive</a></footer>
</div>
<script type="module" crossorigin src="${esc(ctx.spaAssets.js)}"></script>
</body>
</html>
`;
}

// Phantom-URL redirect page (see src/utils/docRedirects.ts).
//
// GitHub Pages cannot do server-side 301s, so a phantom slug — a URL
// Google remembers that has NO file in the archive — gets a static page
// that redirects instantly: meta refresh 0s + JS location.replace
// fallback + a human-readable link. robots is noindex (a redirect is
// not content) with follow so link equity passes to the target, and the
// canonical points at the target. No SPA assets and no analytics tag:
// the redirect fires immediately, so they would never run — the target
// page's own pageview is what counts.
export function buildDocRedirectPage(fromSlug: string, targetPath: string): string {
  const targetUrl = `${BASE_URL}${targetPath}`;
  const esc = escapeHtmlAttr;
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Redirecting… | MIHORA VU</title>
<meta name="robots" content="noindex, follow">
<meta name="tdm-reservation" content="1">
<meta name="tdm-policy" content="https://study.mihora.tech/humans.txt">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="canonical" href="${esc(targetUrl)}">
<meta http-equiv="refresh" content="0; url=${esc(targetUrl)}">
<script>window.location.replace(${JSON.stringify(targetUrl)});</script>
</head>
<body>
<main style="max-width:800px;margin:3rem auto;padding:0 1rem;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#0f172a;line-height:1.6">
<h1>This page has moved</h1>
<p>The document you were looking for has moved to a new address.</p>
<p><a href="${esc(targetUrl)}">Continue to the file &rarr;</a></p>
<p><a href="/">MIHORA VU Study Library</a> · <a href="/past-papers/">Past Papers</a></p>
</main>
</body>
</html>
`;
}

