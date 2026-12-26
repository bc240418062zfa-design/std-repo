// Study-guides prerender (391 guides — the 4 formerly held-back codes
// PHY101, PSY408, PSY515, PSY631 were published 8 Dec 2026 by user
// delegation: PHY101 v2, PSY408 v2, PSY515 v1, PSY631 v1).
//
// Runs AFTER scripts/prerender-routes.ts in the build chain (see
// package.json). Reads the 391 per-subject JSONs from
// public/study-guides/ and writes one slim prerendered HTML page per
// guide at dist/study-guide/<code>/index.html plus the hub at
// dist/study-guides/index.html — same slim-template approach as the
// /doc/* pages (scripts/doc-prerender-template.ts), never the 191 KB
// base-template clone loop.
//
// Also writes public/sitemap-study-guides.xml (+ dist copy), patches
// the sitemap index (sitemap.xml) and sitemap-main.xml with the new
// entries (prerender-routes.ts regenerates both files each build, so
// this script re-applies the patch every run), and appends a
// study-guides section to llms.txt / llms-full.txt (GEO context).
//
// FAILS LOUDLY on any count mismatch: exactly 391 guides, 391 unique
// codes, no held-back codes (the former held-back set is empty — see
// HELD_BACK_CODES in src/utils/studyGuideSeo.ts) anywhere in routes,
// sitemap or hub. A silent short build must never look like success.
import fs from 'fs';
import path from 'path';
import { extractSpaAssetTags, escapeHtmlAttr, buildDocRedirectPage } from './doc-prerender-template';
import { THEME_INIT_SCRIPT } from '../src/utils/theme';
import { getMidtermDocsForCourse } from '../src/utils/midtermPrep';
import {
  BASE_URL,
  GA4_MEASUREMENT_ID,
  HELD_BACK_CODES,
  getHubTitle,
  getHubDescription,
  StudyGuide,
  StudyGuideIndexEntry,
  buildGuideCanonical,
  buildGuideDescription,
  buildGuideH1,
  buildGuideJsonLd,
  buildGuideTitle,
  buildHubJsonLd,
  classifyGuideSection,
  guideAtAGlance,
  guideDeptPrefix,
  renderGuideTextHtml,
  visibleGuideSections
} from '../src/utils/studyGuideSeo';

const EXPECTED_COUNT = 391;
// Sitemap <lastmod> (P1-2): only the honest source date from
// scripts/lastmod-manifest.json (git history of the guides index);
// never the build date. JSON-LD datePublished stays omitted.
const GUIDES_DIR = path.resolve('public/study-guides');
const DIST = path.resolve('dist');
const PUBLIC = path.resolve('public');

function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

// Minimal inline CSS (~2.1 KB): system font stack, 800px column, link
// colour, table styles. Header matches the slim /doc/* template (single
// row, 66px) so the page does not reflow when React replaces it.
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
// Responsiveness mega-fix F1 (9 Dec 2026): guide bodies linkify raw
// URLs verbatim (6,013 in 391 guides, longest 153 chars) — the
// .guide-link / p / p a / prevnext rules below carry
// overflow-wrap:break-word so long URLs wrap inside the 390px column
// instead of overflowing and being clipped by body overflow-x:hidden.
// Mirrors the .guide-link rule + break-words <p> in src/index.css /
// src/pages/StudyGuidePage.tsx (React render parity).
const GUIDE_CSS =
  'body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f172a;background:#fff;line-height:1.6}' +
  '.guide-link{color:#1d4ed8;text-decoration:underline;font-weight:600;overflow-wrap:break-word}' +
  'nav.breadcrumb a{color:#1d4ed8;text-decoration:underline}' +
  'main.prerender-shell p a{color:#1d4ed8;text-decoration:underline;overflow-wrap:break-word}' +
  'section.related p a{color:#1d4ed8;text-decoration:underline;font-weight:600;overflow-wrap:break-word}' +
  'nav.prevnext a{color:#1d4ed8;text-decoration:underline;font-weight:700;overflow-wrap:break-word}' +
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
  'main.prerender-shell h2{font-size:1.15rem;margin-top:2rem}main.prerender-shell h3{font-size:1rem;margin:.9rem 0 .2rem}main.prerender-shell p{margin:.6rem 0;overflow-wrap:break-word}' +
  'main.prerender-shell table{border-collapse:collapse;width:100%;margin:1rem 0;font-size:.92rem}main.prerender-shell th,main.prerender-shell td{border:1px solid #e2e8f0;padding:.45rem .6rem;text-align:left}main.prerender-shell th{background:#f8fafc}' +
  'main.prerender-shell ol,main.prerender-shell ul{padding-left:1.25rem}main.prerender-shell li{margin:.35rem 0}footer.prerender-shell{border-top:1px solid #e2e8f0;padding:1rem;text-align:center;font-size:.85rem;color:#64748b}' +
  'footer.prerender-shell a{color:#1d4ed8}nav.breadcrumb.prerender-shell{max-width:800px;margin:0 auto;padding:.7rem 1rem 0;font-size:.85rem;color:#64748b}' +
  'main.prerender-shell section.related{margin-top:2rem;padding:1rem 1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px}' +
  'main.prerender-shell nav.prevnext{display:flex;justify-content:space-between;gap:1rem;margin-top:2rem;font-size:.92rem}' +
  'html.dark body{background:#070D1A;color:#DCE5F2}' +
  'html.dark header.prerender-shell{background:#0A1328;border-color:#1E293B}' +
  'html.dark header.prerender-shell .nav-links a{color:#9AA8BF}' +
  'html.dark header.prerender-shell a.brand .wm b{color:#F1F5F9}' +
  'html.dark header.prerender-shell a.brand .wm small{color:#8B9AB2}' +
  'html.dark header.prerender-shell .menu-btn{background:#0F1B2E;border-color:#24344D;color:#D5DEEB}' +
  'html.dark .guide-link,html.dark nav.breadcrumb a,html.dark main.prerender-shell p a,html.dark section.related p a,html.dark nav.prevnext a,html.dark footer.prerender-shell a{color:#7AA7F0}' +
  'html.dark main.prerender-shell section.related{background:#0F1B2E;border-color:#1E293B}' +
  'html.dark main.prerender-shell th{background:#0F1B2E}html.dark main.prerender-shell th,html.dark main.prerender-shell td{border-color:#1E293B}' +
  'html.dark footer.prerender-shell{border-color:#1E293B;color:#8B9AB2}' +
  'html.dark nav.breadcrumb.prerender-shell{color:#8B9AB2}' +
  // Student-clarity rework (9 Dec 2026): at-a-glance jump nav, section
  // cards + eyebrows, hub hero / steps / stats. Every rule is scoped
  // under main.prerender-shell (never a bare element rule) and has a
  // matching html.dark rule, mirroring the React tree's Tailwind
  // classes so both renders look the same in light and dark.
  'main.prerender-shell section{scroll-margin-top:84px}' +
  'main.prerender-shell .glance-card{margin-top:1.5rem;padding:1.25rem;border:1px solid #e2e8f0;border-radius:16px;background:#f8fafc}' +
  'main.prerender-shell .glance-card p.glance-title{font-weight:800;color:#0f172a;margin:0 0 .25rem}' +
  'main.prerender-shell .glance-card p.glance-cap{color:#475569;font-size:.92rem;margin:0}' +
  'main.prerender-shell .glance-chips{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.75rem}' +
  'main.prerender-shell a.glance-chip{display:inline-block;padding:.45rem .8rem;border:1px solid #cbd5e1;border-radius:9999px;background:#fff;color:#334155;font-size:.88rem;font-weight:700;text-decoration:none}' +
  'main.prerender-shell .sec-card{border:1px solid #e2e8f0;border-radius:16px;padding:1.25rem;margin-top:2rem;background:#fff}' +
  'main.prerender-shell .sec-card h2{margin-top:.4rem}' +
  'main.prerender-shell .sec-card-scope{border-color:#bfdbfe;background:#eff6ff}' +
  'main.prerender-shell .sec-card-videos{border-color:#e2e8f0;background:#f0f9ff}' +
  'main.prerender-shell .sec-card-plans{border-color:#fde68a;background:#fffbeb}' +
  'main.prerender-shell .sec-eyebrow{font-size:.75rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin:0 0 .4rem}' +
  'main.prerender-shell .sec-eyebrow-scope{color:#1d4ed8}' +
  'main.prerender-shell .sec-eyebrow-videos{color:#0369a1}' +
  'main.prerender-shell .sec-eyebrow-plans{color:#b45309}' +
  'main.prerender-shell .sec-eyebrow-muted{color:#64748b}' +
  'main.prerender-shell .hub-hero{border:1px solid #e2e8f0;border-radius:24px;background:linear-gradient(135deg,#eff6ff,#eef2ff 55%,#f0f9ff);padding:1.75rem 1.5rem}' +
  'main.prerender-shell .hub-eyebrow{font-size:.75rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#1d4ed8;margin:0 0 .5rem}' +
  'main.prerender-shell .hub-stats{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1rem}' +
  'main.prerender-shell .hub-stat{display:inline-block;padding:.4rem .8rem;border:1px solid #e2e8f0;border-radius:9999px;background:#fff;color:#334155;font-size:.88rem;font-weight:700}' +
  'main.prerender-shell .hub-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem;margin-top:1.5rem}' +
  'main.prerender-shell .hub-step{padding:1rem;border:1px solid #e2e8f0;border-radius:12px;background:#fff}' +
  'main.prerender-shell .hub-step p{color:#475569;font-size:.92rem;margin:.3rem 0 0}' +
  'main.prerender-shell .hub-step p:first-child{color:#0f172a;font-weight:700;margin:0}' +
  'main.prerender-shell .hub-step .step-n{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;background:#1d4ed8;color:#fff;font-size:.75rem;font-weight:800;margin-right:.4rem}' +
  'html.dark main.prerender-shell .glance-card{background:#0A1328;border-color:#1E293B}' +
  'html.dark main.prerender-shell .glance-card p.glance-title{color:#E8EEF7}' +
  'html.dark main.prerender-shell .glance-card p.glance-cap{color:#9AA8BF}' +
  'html.dark main.prerender-shell a.glance-chip{background:#0F1B2E;border-color:#334155;color:#B9C5D8}' +
  'html.dark main.prerender-shell .sec-card{background:#0F1B2E;border-color:#1E293B}' +
  'html.dark main.prerender-shell .sec-card-scope{background:rgba(29,78,216,0.12);border-color:rgba(59,130,246,0.35)}' +
  'html.dark main.prerender-shell .sec-card-videos{background:rgba(14,165,233,0.10);border-color:#1E293B}' +
  'html.dark main.prerender-shell .sec-card-plans{background:rgba(217,119,6,0.10);border-color:rgba(217,119,6,0.35)}' +
  'html.dark main.prerender-shell .sec-eyebrow-scope{color:#7AA7F0}' +
  'html.dark main.prerender-shell .sec-eyebrow-videos{color:#38BDF8}' +
  'html.dark main.prerender-shell .sec-eyebrow-plans{color:#FBBF24}' +
  'html.dark main.prerender-shell .sec-eyebrow-muted{color:#8B9AB2}' +
  'html.dark main.prerender-shell .hub-hero{background:linear-gradient(135deg,#132242,#132242 55%,#0A1328);border-color:#1E293B}' +
  'html.dark main.prerender-shell .hub-eyebrow{color:#7AA7F0}' +
  'html.dark main.prerender-shell .hub-stat{background:#0F1B2E;border-color:#1E293B;color:#B9C5D8}' +
  'html.dark main.prerender-shell .hub-step{background:#0F1B2E;border-color:#1E293B}' +
  'html.dark main.prerender-shell .hub-step p{color:#9AA8BF}' +
  'html.dark main.prerender-shell .hub-step p:first-child{color:#E8EEF7}';

const GTAG_HEAD = `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
(function () {
  var canon = document.querySelector('link[rel="canonical"]');
  var canonPath = null;
  try { canonPath = canon ? new URL(canon.href).pathname : null; } catch (e) { canonPath = null; }
  var locPath = window.location.pathname;
  var cfg = {};
  if (canonPath && !(canonPath === '/' && locPath !== '/')) cfg.page_path = canonPath;
  gtag('config', '${GA4_MEASUREMENT_ID}', cfg);
})();
</script>`;

const NOSCRIPT = `<noscript>
<div style="max-width: 620px; margin: 48px auto; padding: 32px 24px; text-align: center; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a;">
  <p style="margin: 0 0 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.18em; color: #d97706;">MIHORA VU &middot; STUDY LIBRARY</p>
  <p style="margin: 16px 0 8px; font-size: 24px; font-weight: 800; color: #0b1526;">JavaScript is turned off</p>
  <p style="margin: 0 auto 20px; font-size: 14px; line-height: 1.6; color: #475569; max-width: 480px;">This page needs JavaScript to load the MIHORA VU study library, and JavaScript is turned off in your browser. Turn it on and reload, or use one of the links below.</p>
  <p style="margin: 0; font-size: 14px; line-height: 2;">
    <a href="/" style="color: #1d4ed8; font-weight: 700;">MIHORA VU Homepage</a>
    &nbsp;&middot;&nbsp;
    <a href="/prep-hub/" style="color: #1d4ed8; font-weight: 700;">Prep Hub</a>
    &nbsp;&middot;&nbsp;
    <a href="/study-guides/" style="color: #1d4ed8; font-weight: 700;">Study Guides</a>
    &nbsp;&middot;&nbsp;
    <a href="/courses/" style="color: #1d4ed8; font-weight: 700;">All Courses</a>
  </p>
</div>
</noscript>`;

const HEADER = `<header class="prerender-shell"><nav><a href="/" class="brand"><svg width="32" height="32" viewBox="0 0 1024 1024" aria-hidden="true"><rect x="32" y="32" width="960" height="960" rx="224" fill="#0A357F"/><ellipse cx="512" cy="512" rx="448" ry="178" fill="none" stroke="#3FB6F7" stroke-width="26" transform="rotate(-16 512 512)"/><path fill="#FFFFFF" d="M260 716 L260 308 L368 308 L512 468 L656 308 L764 308 L764 716 L656 716 L656 472 L512 612 L368 472 L368 716 Z"/><path fill="#3FB6F7" opacity="0.25" d="M368 308 L512 468 L512 612 L368 472 Z"/><circle cx="512" cy="512" r="34" fill="#0A5FE0"/><circle cx="512" cy="512" r="15" fill="#FFFFFF"/></svg><span class="wm"><b>MIHORA <em>VU</em></b><small>STUDY LIBRARY</small></span></a><span class="nav-links"><a href="/prep-hub/">Prep Hub</a><a href="/study-guides/">Study Guides</a><a href="/mcqs/">MCQs</a><a href="/subjective/">Subjective</a><a href="/past-papers/">Past Papers</a><a href="/courses/">Courses</a></span><span class="menu-btn"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="5" x2="17" y2="5"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="3" y1="15" x2="17" y2="15"/></svg>Menu</span></nav><div class="pbar"></div></header>`;

const FOOTER = `<footer class="prerender-shell"><p>© MIHORA VU Study · <a href="/about/">About</a> · <a href="/disclaimer/">Disclaimer</a> · <a href="/security/">Privacy</a></p><a href="/api/export-all.json" rel="nofollow" aria-hidden="true" tabindex="-1" style="display:none">Archive</a></footer>`;

interface Ctx {
  siteWideJsonLdNodes: Array<Record<string, unknown>>;
  spaAssets: { js: string; css: string };
  courseExists: Set<string>;
}

function head(
  title: string,
  description: string,
  canonical: string,
  jsonLd: Record<string, unknown>,
  jsonLdId: string,
  ctx: Ctx
): string {
  const esc = escapeHtmlAttr;
  return `<head>
<link rel="canonical" href="${esc(canonical)}">
${GTAG_HEAD}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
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
<style>${GUIDE_CSS}</style>
<link rel="stylesheet" crossorigin href="${esc(ctx.spaAssets.css)}">
<script type="application/ld+json" id="${jsonLdId}">${safeJson({
    '@context': 'https://schema.org',
    '@graph': [...ctx.siteWideJsonLdNodes, ...(jsonLd['@graph'] as Array<Record<string, unknown>>)]
  })}</script>
</head>`;
}

function renderGuideBody(
  guide: StudyGuide,
  prev: StudyGuideIndexEntry | null,
  next: StudyGuideIndexEntry | null,
  ctx: Ctx
): string {
  const esc = escapeHtmlAttr;
  const canonical = buildGuideCanonical(guide.slug);
  const courseLower = guide.code.toLowerCase();
  const hasCoursePage = ctx.courseExists.has(guide.code);
  const packs = getMidtermDocsForCourse(guide.code);
  const mcqsPack = packs.find((p) => p.kind === 'mcqs');
  const subjPack = packs.find((p) => p.kind === 'subjective');

  let firstPara = true;
  // Show less (9 Dec 2026, user order): "Honest gaps" hidden, empty
  // sections skipped — same visibleGuideSections() filter as the React
  // page, so prerendered HTML and the hydrated page show the same
  // sections.
  const visibleSections = visibleGuideSections(guide.sections);
  const sectionsHtml = visibleSections
    .map((sec) => {
      const blocksHtml = sec.blocks
        .map((b) => {
          if (b.type === 'h3') {
            return `<h3>${esc(b.text || '')}</h3>`;
          }
          if (b.type === 'table') {
            const rows = b.rows || [];
            if (rows.length === 0) return '';
            const [headerRow, ...bodyRows] = rows;
            return `<table><thead><tr>${headerRow
              .map((c) => `<th>${esc(c)}</th>`)
              .join('')}</tr></thead><tbody>${bodyRows
              .map(
                (r) =>
                  `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`
              )
              .join('')}</tbody></table>`;
          }
          const speakable = firstPara ? ' data-speakable="true"' : '';
          firstPara = false;
          return `<p${speakable}>${renderGuideTextHtml(b.text || '')}</p>`;
        })
        .join('');
      if (sec.n === 0) {
        // Leading intro paragraphs before §1 — no heading, verbatim order.
        return blocksHtml;
      }
      const meta = classifyGuideSection(sec.n, sec.heading);
      const eyebrowClass =
        meta.kind === 'scope'
          ? 'sec-eyebrow-scope'
          : meta.kind === 'videos'
            ? 'sec-eyebrow-videos'
            : meta.kind === 'plans'
              ? 'sec-eyebrow-plans'
              : 'sec-eyebrow-muted';
      const eyebrowHtml = meta.eyebrow
        ? `<p class="sec-eyebrow ${eyebrowClass}">${esc(meta.eyebrow)}</p>`
        : '';
      return `<section id="guide-sec-${sec.n}" class="sec-card sec-card-${meta.kind}">${eyebrowHtml}<h2>${sec.n}. ${esc(sec.heading)}</h2>${blocksHtml}</section>`;
    })
    .join('');

  // "At a glance" jump nav — same targets as the React page, from the
  // guide's own section headings (visible sections only).
  const glance = guideAtAGlance(visibleSections);
  const glanceHtml =
    glance.length > 0
      ? `<div class="glance-card"><p class="glance-title">How to use this guide</p><p class="glance-cap">Jump to what you need:</p><div class="glance-chips">${glance
          .map((t) => `<a class="glance-chip" href="#${t.id}">${esc(t.label)}</a>`)
          .join('')}</div></div>`
      : '';

  const packsHtml =
    mcqsPack || subjPack
      ? `<div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 0.75rem;">
        ${mcqsPack ? `<a href="/midterm-prep/${esc(mcqsPack.filename)}/" style="display: inline-block; padding: 0.65rem 1rem; background: #1d4ed8; color: #ffffff; font-weight: 700; text-decoration: none; border-radius: 8px; font-size: 0.88rem; overflow-wrap: break-word; max-width: 100%;">${esc(mcqsPack.filename)} (${mcqsPack.itemCount} MCQs)</a>` : ''}
        ${subjPack ? `<a href="/midterm-prep/${esc(subjPack.filename)}/" style="display: inline-block; padding: 0.65rem 1rem; background: #b45309; color: #ffffff; font-weight: 700; text-decoration: none; border-radius: 8px; font-size: 0.88rem; overflow-wrap: break-word; max-width: 100%;">${esc(subjPack.filename)} (${subjPack.itemCount} Q&amp;As)</a>` : ''}
      </div>`
      : '';

  return `<nav class="breadcrumb prerender-shell" aria-label="Breadcrumb"><a href="/">Library</a> › <a href="/study-guides/">Study Guides</a> › ${esc(guide.code)}</nav>
<main class="prerender-shell" id="top">
<h1>${esc(buildGuideH1(guide))}</h1>
<p style="color: #475569; font-size: 1.05rem; line-height: 1.6;">${esc(guide.code)}${guide.title ? ` – ${esc(guide.title)}` : ''} midterm study guide — scope, paper pattern, past-paper topics, videos and study plans, free on MIHORA VU.</p>
${glanceHtml}
${sectionsHtml}
<section class="related">
<h2 style="margin-top: 0;">More ${esc(guide.code)} midterm prep</h2>
${packsHtml}
<p style="margin-top: 0.75rem;">
${hasCoursePage ? `<a href="/courses/${courseLower}/">${esc(guide.code)} course page &rarr;</a> · ` : ''}<a href="/prep-hub/">${esc(guide.code)} midterm packs</a> · <a href="/study-guides/">All 391 study guides</a>
</p>
</section>
<nav class="prevnext" aria-label="More study guides">
${prev ? `<a href="/study-guide/${esc(prev.slug)}/">&larr; ${esc(prev.code)}${prev.title ? ` – ${esc(prev.title)}` : ''}</a>` : '<span></span>'}
${next ? `<a href="/study-guide/${esc(next.slug)}/">${esc(next.code)}${next.title ? ` – ${esc(next.title)}` : ''} &rarr;</a>` : '<span></span>'}
</nav>
<p style="text-align: center; margin-top: 2rem; font-size: .92rem;"><a href="#top">↑ Back to top</a></p>
</main>`;
}

function buildGuidePage(guide: StudyGuide, prev: StudyGuideIndexEntry | null, next: StudyGuideIndexEntry | null, ctx: Ctx): string {
  const canonical = buildGuideCanonical(guide.slug);
  const title = buildGuideTitle(guide);
  const description = buildGuideDescription(guide);
  const jsonLd = buildGuideJsonLd(guide);
  return `<!doctype html>
<html lang="en-US">
${head(title, description, canonical, jsonLd, 'mihora-guide-jsonld', ctx)}
<body>
${NOSCRIPT}
<div id="root">
${HEADER}
${renderGuideBody(guide, prev, next, ctx)}
${FOOTER}
</div>
<script type="module" crossorigin src="${escapeHtmlAttr(ctx.spaAssets.js)}"></script>
</body>
</html>
`;
}

function buildHubPage(index: StudyGuideIndexEntry[], ctx: Ctx): string {
  const canonical = `${BASE_URL}/study-guides/`;
  const jsonLd = buildHubJsonLd(index);
  const esc = escapeHtmlAttr;
  const cards = index
    .map(
      (e) =>
        `<div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
          <a href="/study-guide/${esc(e.slug)}/" style="text-decoration: none; font-weight: 700; color: #1d4ed8; font-size: 1.05rem;">${esc(e.code)}${e.title ? ` – ${esc(e.title)}` : ''}</a>
          <div style="color: #64748b; font-size: 0.85rem; margin-top: 0.25rem;">${esc(guideDeptPrefix(e.code))} · ${e.sections} sections · Midterm Study Guide</div>
        </div>`
    )
    .join('');
  return `<!doctype html>
<html lang="en-US">
${head(getHubTitle(index.length), getHubDescription(index.length), canonical, jsonLd, 'mihora-guides-hub-jsonld', ctx)}
<body>
${NOSCRIPT}
<div id="root">
${HEADER}
<nav class="breadcrumb prerender-shell" aria-label="Breadcrumb"><a href="/">Library</a> › Study Guides</nav>
<main class="prerender-shell">
<div class="hub-hero">
<p class="hub-eyebrow">MIHORA VU · Prep Hub</p>
<h1>VU Midterm Study Guides – ${index.length} Subjects</h1>
<p data-speakable="true" style="color: #475569; font-size: 1.05rem; line-height: 1.6;">One midterm study guide per subject: scope, paper pattern, past-paper topics, videos and 1-day + 3-day study plans — free on MIHORA VU. Pick your course below, or start from the <a href="/prep-hub/">Prep Hub</a> for solved MCQ &amp; subjective question banks.</p>
<div class="hub-stats"><span class="hub-stat">${index.length} subjects</span><span class="hub-stat">1 guide per subject</span><span class="hub-stat">Free on MIHORA VU</span></div>
</div>
<div class="hub-steps">
<div class="hub-step"><p><span class="step-n">1</span>Pick your course</p><p>Search or browse below and open your guide.</p></div>
<div class="hub-step"><p><span class="step-n">2</span>Read the paper pattern</p><p>Start with the scope and paper pattern section — know the exam before you study.</p></div>
<div class="hub-step"><p><span class="step-n">3</span>Follow the study plan</p><p>Use the 1-day and 3-day plans inside each guide to finish on time.</p></div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; margin-top: 1.5rem;">
${cards}
</div>
</main>
${FOOTER}
</div>
<script type="module" crossorigin src="${escapeHtmlAttr(ctx.spaAssets.js)}"></script>
</body>
</html>
`;
}

function writeBoth(relPath: string, content: string): void {
  fs.writeFileSync(path.join(DIST, relPath), content, 'utf-8');
  fs.writeFileSync(path.join(PUBLIC, relPath), content, 'utf-8');
}

function patchFileBoth(relPath: string, patch: (s: string) => string, label: string): void {
  for (const base of [DIST, PUBLIC]) {
    const p = path.join(base, relPath);
    if (!fs.existsSync(p)) {
      throw new Error(`study-guides prerender: expected ${relPath} in ${base} (written by prerender-routes.ts) — missing.`);
    }
    const before = fs.readFileSync(p, 'utf-8');
    const after = patch(before);
    if (after !== before) {
      fs.writeFileSync(p, after, 'utf-8');
      console.log(`📝 Patched ${label} in ${base}/${relPath}.`);
    }
  }
}

export function prerenderStudyGuides(): void {
  console.log('📚 Study-guides prerender: loading 391 guides…');
  if (!fs.existsSync(DIST)) {
    throw new Error('study-guides prerender: dist/ not found — run vite build + prerender-routes.ts first.');
  }
  const baseHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8');

  // Site-wide JSON-LD nodes (Organization + WebSite) from the base template.
  let siteWideJsonLdNodes: Array<Record<string, unknown>> = [];
  const baseLdMatch = baseHtml.match(
    /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/
  );
  if (baseLdMatch) {
    try {
      const baseLd = JSON.parse(baseLdMatch[1]) as { '@graph'?: Array<Record<string, unknown>> };
      siteWideJsonLdNodes = (baseLd['@graph'] || []).filter(
        (n) => n['@type'] === 'Organization' || n['@type'] === 'WebSite'
      );
    } catch {
      console.warn('⚠️  Study-guides: base JSON-LD did not parse; guide pages will carry their own graph only.');
    }
  }
  const ctx: Ctx = {
    siteWideJsonLdNodes,
    spaAssets: extractSpaAssetTags(baseHtml),
    courseExists: new Set<string>()
  };
  const coursesPath = path.resolve('src/data/courses.json');
  if (fs.existsSync(coursesPath)) {
    const list = JSON.parse(fs.readFileSync(coursesPath, 'utf-8')) as Array<{ code: string }>;
    for (const c of list) ctx.courseExists.add(c.code.toUpperCase());
  }

  const indexPath = path.join(GUIDES_DIR, '_index.json');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`study-guides prerender: ${indexPath} missing — run the parser into public/study-guides first.`);
  }
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf-8')) as StudyGuideIndexEntry[];
  if (index.length !== EXPECTED_COUNT) {
    throw new Error(
      `study-guides prerender: _index.json has ${index.length} entries, expected exactly ${EXPECTED_COUNT}. Refusing to ship a short set.`
    );
  }
  const codes = index.map((e) => e.code.toUpperCase());
  if (new Set(codes).size !== EXPECTED_COUNT) {
    throw new Error('study-guides prerender: duplicate course codes in _index.json.');
  }
  for (const code of codes) {
    if (HELD_BACK_CODES.has(code)) {
      throw new Error(
        `study-guides prerender: held-back code ${code} leaked into _index.json — option D holds it back entirely.`
      );
    }
  }

  const sorted = [...index].sort((a, b) => a.code.localeCompare(b.code));
  let written = 0;
  let withPacks = 0;
  for (let i = 0; i < sorted.length; i++) {
    const entry = sorted[i];
    const guidePath = path.join(GUIDES_DIR, `${entry.file}.json`);
    if (!fs.existsSync(guidePath)) {
      throw new Error(`study-guides prerender: missing guide JSON ${guidePath}.`);
    }
    const guide = JSON.parse(fs.readFileSync(guidePath, 'utf-8')) as StudyGuide;
    if (guide.code.toUpperCase() !== entry.code.toUpperCase()) {
      throw new Error(`study-guides prerender: ${guidePath} code mismatch (${guide.code} vs ${entry.code}).`);
    }
    if (getMidtermDocsForCourse(guide.code).length > 0) withPacks++;
    const prev = i > 0 ? sorted[i - 1] : null;
    const next = i < sorted.length - 1 ? sorted[i + 1] : null;
    const html = buildGuidePage(guide, prev, next, ctx);
    if (html.includes('drive.google.com') || html.includes('googleusercontent.com')) {
      throw new Error(
        `study-guides prerender: ${guide.code} page still contains a Drive/googleusercontent string — defang failed.`
      );
    }
    const outDir = path.join(DIST, 'study-guide', guide.slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
    written++;
  }
  if (written !== EXPECTED_COUNT) {
    throw new Error(`study-guides prerender: wrote ${written} guide pages, expected ${EXPECTED_COUNT}.`);
  }

  // Hub page.
  const hubHtml = buildHubPage(sorted, ctx);
  const hubDir = path.join(DIST, 'study-guides');
  fs.mkdirSync(hubDir, { recursive: true });
  fs.writeFileSync(path.join(hubDir, 'index.html'), hubHtml, 'utf-8');

  // Case/plural variant redirects (P1-3): /study-guide/acc311/ and
  // /study-guides/ACC311/ (+ lowercase) resolve to the canonical
  // /study-guide/ACC311/ instead of 404ing on case-sensitive hosting.
  let guideRedirects = 0;
  for (const entry of sorted) {
    const canonical = `/study-guide/${entry.slug}/`;
    for (const from of [
      `/study-guide/${entry.slug.toLowerCase()}`,
      `/study-guides/${entry.slug}`,
      `/study-guides/${entry.slug.toLowerCase()}`
    ]) {
      if (from === canonical.replace(/\/$/, '')) continue;
      const outDir = path.join(DIST, from.replace(/^\/+/, ''));
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'index.html'), buildDocRedirectPage(from, canonical), 'utf-8');
      guideRedirects++;
    }
  }
  console.log(`🔀 Study-guide case/plural redirects: ${guideRedirects} written.`);

  // Honest lastmod for guide URLs from the manifest (may be absent).
  const guidesLastmod = (() => {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.resolve('scripts/lastmod-manifest.json'), 'utf-8')) as { groups?: Record<string, string> };
      const d = parsed.groups?.studyGuides || '';
      return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '';
    } catch { return ''; }
  })();
  const guidesLastmodTag = guidesLastmod ? `<lastmod>${guidesLastmod}</lastmod>` : '';

  // Sitemap for the 391 guide pages (hub lives in sitemap-main.xml).
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${sorted
  .map(
    (e) =>
      `  <url><loc>${escapeHtmlAttr(
        buildGuideCanonical(e.slug)
      )}</loc>${guidesLastmodTag}<changefreq>monthly</changefreq><priority>0.80</priority></url>`
  )
  .join('\n')}
</urlset>`;
  writeBoth('sitemap-study-guides.xml', sitemapXml);

  // Patch the sitemap index (regenerated by prerender-routes.ts each
  // build): add the study-guides sitemap entry, once.
  patchFileBoth('sitemap.xml', (s) => {
    if (s.includes('sitemap-study-guides.xml')) return s;
    return s.replace(
      '</sitemapindex>',
      `  <sitemap>\n    <loc>https://study.mihora.tech/sitemap-study-guides.xml</loc>${guidesLastmod ? `\n    <lastmod>${guidesLastmod}</lastmod>` : ''}\n  </sitemap>\n</sitemapindex>`
    );
  }, 'sitemap-study-guides.xml entry');

  // Patch sitemap-main.xml (also regenerated each build): the hub URL.
  patchFileBoth('sitemap-main.xml', (s) => {
    if (s.includes('<loc>https://study.mihora.tech/study-guides/</loc>')) return s;
    return s.replace(
      '</urlset>',
      `  <url>\n    <loc>https://study.mihora.tech/study-guides/</loc>${guidesLastmod ? `\n    <lastmod>${guidesLastmod}</lastmod>` : ''}\n    <changefreq>weekly</changefreq>\n    <priority>0.95</priority>\n  </url>\n</urlset>`
    );
  }, 'study-guides hub URL');

  // GEO context: append a study-guides section to llms.txt /
  // llms-full.txt (both regenerated by prerender-routes.ts each build).
  // The section is REPLACED when present (count or slugs may have
  // changed since the last build — append-only would go stale), else
  // appended. The guides block always runs to EOF in both files.
  const upsertGuidesSection = (s: string, marker: string, section: string): string => {
    const i = s.indexOf(marker);
    if (i === -1) return s + section;
    // Text before the marker already ends with a blank line, so drop
    // the section's leading newline when replacing.
    return s.slice(0, i) + section.replace(/^\n/, '');
  };
  const llmsSection = `\n## Midterm Study Guides — ${EXPECTED_COUNT} Subjects\n- [VU Midterm Study Guides Hub](https://study.mihora.tech/study-guides/): One midterm study guide per subject — scope, paper pattern, past-paper topics, videos and 1-day + 3-day study plans.\n- [Study Guides Sitemap](https://study.mihora.tech/sitemap-study-guides.xml): Complete index of all ${EXPECTED_COUNT} guide pages.\n`;
  const llmsFullSection =
    llmsSection +
    `\n## Midterm Study Guides — All ${EXPECTED_COUNT} Subjects\n${sorted
      .map(
        (e) =>
          `- [${e.code}${e.title ? ` – ${e.title}` : ''} Midterm Study Guide](https://study.mihora.tech/study-guide/${e.slug}/)`
      )
      .join('\n')}\n`;
  patchFileBoth('llms.txt', (s) =>
    upsertGuidesSection(s, '## Midterm Study Guides', llmsSection)
  , 'study-guides llms.txt section');
  patchFileBoth('llms-full.txt', (s) =>
    upsertGuidesSection(s, '## Midterm Study Guides', llmsFullSection)
  , 'study-guides llms-full.txt section');

  console.log(
    `📚 Study-guides prerender: ${written} guide pages + hub written to dist/. ${withPacks} guides link to midterm packs.`
  );
  console.log(
    `🗺️ sitemap-study-guides.xml written (${EXPECTED_COUNT} URLs) + sitemap index patched in dist/ and public/.`
  );
}

prerenderStudyGuides();

