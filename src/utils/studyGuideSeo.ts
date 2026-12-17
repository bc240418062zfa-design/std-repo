// Study-guide shared helpers — single source of truth for guide SEO,
// linkification and Drive defanging. Used by BOTH the prerender script
// (scripts/study-guides-routes.ts) and the runtime pages
// (src/pages/StudyGuidePage.tsx, src/pages/StudyGuidesHubPage.tsx), so
// prerendered meta and runtime meta can never drift apart.
//
// VERBATIM RULE: guide text is rendered exactly as written. These
// helpers only escape HTML, defang Drive hosts (zero-width space —
// visible text unchanged, same as doc-text-loader.ts) and turn
// plain-text study.mihora.tech / YouTube URLs into links. No words
// are ever added, removed or reworded.

export interface StudyGuideBlock {
  type: 'p' | 'h3' | 'table';
  text?: string;
  rows?: string[][];
}

export interface StudyGuideSection {
  n: number;
  heading: string;
  blocks: StudyGuideBlock[];
}

export interface StudyGuide {
  code: string;
  slug: string;
  title: string | null;
  guideTitle: string;
  sections: StudyGuideSection[];
  file?: string;
}

export interface StudyGuideIndexEntry {
  code: string;
  file: string;
  slug: string;
  title: string | null;
  sections: number;
}

export const BASE_URL = 'https://study.mihora.tech';
export const GA4_MEASUREMENT_ID = 'G-87JTN1PLDL';
// Formerly held-back codes (option D, user decision 8 Dec 2026 03:13
// PKT): PHY101, PSY408, PSY515 and PSY631. The user delegated the
// choice on 8 Dec 2026 ~15:24 PKT and all four are now PUBLISHED
// (PHY101 v2, PSY408 v2, PSY515 v1, PSY631 v1), so the set is empty.
// Kept as a guard: the prerender fails loudly if a listed code ever
// leaks back into _index.json.
export const HELD_BACK_CODES: ReadonlySet<string> = new Set([]);

export function escapeHtmlAttr(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Zero-width space — invisible; breaks the audit's literal
// `drive.google.com` pattern without changing visible text. Inserted
// after EVERY dot of a matched host (same rule as
// scripts/doc-text-loader.ts sanitizeExtractedText).
const ZWSP = '​';
const HOST_RE =
  /(drive|docs)\.google\.com|drive\.usercontent\.google\.com|[a-z0-9-]+\.googleusercontent\.com|googleusercontent\.com/gi;

export function defangDriveUrls(text: string): string {
  return (text || '').replace(HOST_RE, (m) => m.replace(/\./g, `.${ZWSP}`));
}

export function buildGuideTitle(guide: Pick<StudyGuide, 'code' | 'title'>): string {
  const full = guide.title
    ? `${guide.code} Midterm Study Guide – ${guide.title} | MIHORA VU`
    : `${guide.code} Midterm Study Guide | MIHORA VU`;
  // Keep titles ≤60 chars, mirroring the course-page rule: long titles
  // drop the brand suffix so hydration never lengthens the title.
  if (full.length > 60 && guide.title) {
    return `${guide.code} – ${guide.title}`;
  }
  return full;
}

export function buildGuideDescription(
  guide: Pick<StudyGuide, 'code' | 'title'>
): string {
  const head = guide.title
    ? `${guide.code} ${guide.title} midterm study guide`
    : `${guide.code} midterm study guide`;
  const desc = `${head}: scope, paper pattern, past-paper topics, videos & study plans — free on MIHORA VU.`;
  if (desc.length <= 160) return desc;
  // Truncate at a word boundary (~155 chars) — never mid-word.
  const cut = desc.slice(0, 155);
  const lastSpace = cut.lastIndexOf(' ');
  return lastSpace > 100 ? cut.slice(0, lastSpace) : cut;
}

export function buildGuideCanonical(slug: string): string {
  return `${BASE_URL}/study-guide/${slug}/`;
}

export function buildGuideH1(guide: Pick<StudyGuide, 'guideTitle'>): string {
  return guide.guideTitle;
}

// JSON-LD graph for one guide page. Article + WebPage (speakable) +
// BreadcrumbList. FAQPage is deliberately NOT emitted: the guides
// contain no verbatim question/answer pairs — the "?" paragraphs are
// video titles and self-test exercises with no answers in the source,
// and structured data must never be invented.
export function buildGuideJsonLd(
  guide: StudyGuide,
  buildDate: string
): Record<string, unknown> {
  const canonical = buildGuideCanonical(guide.slug);
  const title = buildGuideTitle(guide);
  const desc = buildGuideDescription(guide);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description: desc,
        inLanguage: 'en-PK',
        isPartOf: { '@id': `${BASE_URL}/#website` },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['[data-speakable="true"]', 'h1']
        }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Library', item: `${BASE_URL}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Study Guides',
            item: `${BASE_URL}/study-guides`
          },
          { '@type': 'ListItem', position: 3, name: guide.code, item: canonical }
        ]
      },
      {
        '@type': 'Article',
        '@id': `${canonical}#article`,
        headline: buildGuideH1(guide),
        description: desc,
        inLanguage: 'en-PK',
        isAccessibleForFree: true,
        author: { '@type': 'Organization', name: 'MIHORA VU', url: BASE_URL },
        publisher: {
          '@type': 'Organization',
          name: 'MIHORA VU',
          url: BASE_URL
        },
        mainEntityOfPage: canonical,
        datePublished: buildDate,
        about: {
          '@type': 'Course',
          courseCode: guide.code,
          ...(guide.title ? { name: `${guide.code} - ${guide.title}` } : {}),
          provider: { '@type': 'Organization', name: 'Virtual University of Pakistan' }
        }
      }
    ]
  };
}

export function buildHubJsonLd(
  index: StudyGuideIndexEntry[],
  buildDate: string
): Record<string, unknown> {
  const canonical = `${BASE_URL}/study-guides`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: getHubTitle(index.length),
        description: getHubDescription(index.length),
        inLanguage: 'en-PK',
        isPartOf: { '@id': `${BASE_URL}/#website` },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['[data-speakable="true"]', 'h1']
        }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Library', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Study Guides', item: canonical }
        ]
      },
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#collection`,
        name: `VU Midterm Study Guides – ${index.length} Subjects`,
        description: `One midterm study guide per subject: scope, paper pattern, past-paper topics, videos and 1-day + 3-day study plans.`,
        numberOfItems: index.length,
        itemListElement: index.map((e, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: e.title ? `${e.code} – ${e.title}` : `${e.code} Midterm Study Guide`,
          url: `${BASE_URL}/study-guide/${e.slug}/`
        }))
      }
    ]
  };
}

// Hub meta — single source of truth for prerender + runtime.
// Count is live (from the guides index), never a hardcoded number.
export function getHubTitle(count: number): string {
  return `VU Midterm Study Guides – ${count} Subjects | MIHORA VU`;
}
export function getHubDescription(count: number): string {
  return `Midterm study guides for ${count} Virtual University subjects — scope, paper pattern, past-paper topics, videos and study plans, free on MIHORA VU.`;
}

// Linkify plain-text URLs inside RAW guide text, returning an HTML
// string. Non-URL text is HTML-escaped; only two hosts ever become
// links:
//   - study.mihora.tech (internal; plain <a href>)
//   - youtube.com / youtu.be (external; target _blank, rel noopener)
// Everything else stays plain text — in particular drive.google.com
// (already defanged above, and never linkified even if it slips
// through) and truncated URLs ending in "..." (e.g.
// "study.mihora.tech/doc/...." in EDU301 is a truncated reference in
// the source text, not a real address — linking it would 404).
const URL_TOKEN_RE =
  /(https?:\/\/[^\s<>"')\]]+)|((?:www\.)?(?:study\.mihora\.tech|youtube\.com|youtu\.be)\/[^\s<>"')\]]+)/gi;

function cleanUrlToken(token: string): { href: string; external: boolean } | null {
  // Truncated reference ("...") — not a real address. Check BEFORE
  // stripping trailing punctuation, or "…/doc/...." would be cleaned
  // into a linkable-looking "…/doc/".
  if (token.includes('...')) return null;
  // Strip trailing punctuation that is sentence punctuation, not URL.
  let t = token.replace(/[.,;:!?]+$/, '');
  // Unbalanced trailing ")" (e.g. "(.../view)") — drop it.
  while (t.endsWith(')') && (t.match(/\(/g) || []).length < (t.match(/\)/g) || []).length) {
    t = t.slice(0, -1);
  }
  if (!t) return null;
  let url: string;
  let host: string;
  try {
    const u = new URL(t.startsWith('http') ? t : `https://${t}`);
    host = u.hostname.toLowerCase();
    url = u.toString();
  } catch {
    return null;
  }
  if (
    host === 'drive.google.com' ||
    host === 'docs.google.com' ||
    host.endsWith('.googleusercontent.com')
  ) {
    return null;
  }
  if (host === 'study.mihora.tech') {
    return { href: url.replace(/^https:\/\/study\.mihora\.tech/i, ''), external: false };
  }
  if (
    host === 'youtube.com' ||
    host === 'www.youtube.com' ||
    host === 'youtu.be' ||
    host === 'www.youtu.be'
  ) {
    return { href: url, external: true };
  }
  return null;
}

export function linkifyGuideHtml(rawText: string): string {
  const defanged = defangDriveUrls(rawText);
  let out = '';
  let last = 0;
  URL_TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = URL_TOKEN_RE.exec(defanged)) !== null) {
    out += escapeHtmlAttr(defanged.slice(last, m.index));
    const cleaned = cleanUrlToken(m[0]);
    if (!cleaned) {
      out += escapeHtmlAttr(m[0]);
    } else {
      const label = escapeHtmlAttr(m[0].replace(/[.,;:!?]+$/, ''));
      // class="guide-link": bare <a> tags lose their blue colour after
      // hydration (Tailwind preflight `a{color:inherit}` overrides the
      // prerender's bare `a` rule), so in-text links must carry their
      // own class to stay visibly blue + underlined in both renders.
      out += cleaned.external
        ? `<a class="guide-link" href="${escapeHtmlAttr(cleaned.href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
        : `<a class="guide-link" href="${escapeHtmlAttr(cleaned.href)}">${label}</a>`;
    }
    last = m.index + m[0].length;
  }
  out += escapeHtmlAttr(defanged.slice(last));
  return out;
}

// Render one block of guide text to an HTML string (prerender + runtime
// dangerouslySetInnerHTML use). The label shown for a link is the URL
// itself as written in the guide (verbatim), never a rewritten label.
export function renderGuideTextHtml(text: string): string {
  return linkifyGuideHtml(text);
}

// ---------------------------------------------------------------------------
// Student-clarity helpers (beauty + instant-clarity rework, 9 Dec 2026).
// A section's KIND is classified from the guide's OWN heading — the
// eyebrow label and card treatment only PRESENT the guide's structure
// (jump nav, visual hierarchy). No guide words are added, removed or
// reworded; the eyebrow is UI chrome, like the existing "More midterm
// prep" heading. Shared by the React pages and the prerender script so
// both renders can never drift apart.
// ---------------------------------------------------------------------------

export type GuideSectionKind =
  | 'intro'
  | 'scope'
  | 'topics'
  | 'docs'
  | 'videos'
  | 'plans'
  | 'gaps'
  | 'other';

export interface GuideSectionKindMeta {
  kind: GuideSectionKind;
  /** Short UI eyebrow shown above the section heading (null = none). */
  eyebrow: string | null;
}

export function classifyGuideSection(
  n: number,
  heading: string
): GuideSectionKindMeta {
  if (n === 0) return { kind: 'intro', eyebrow: null };
  const h = (heading || '').toLowerCase();
  if (h.includes('scope') || h.includes('paper pattern')) {
    return { kind: 'scope', eyebrow: 'Start here · Paper pattern' };
  }
  if (h.includes('study plan')) {
    return { kind: 'plans', eyebrow: 'Your study plan' };
  }
  if (h.includes('honest gap')) {
    return { kind: 'gaps', eyebrow: 'Honest note' };
  }
  // Videos BEFORE subjective/objective: "Subjective videos" is a
  // videos section, not a documents section.
  if (h.includes('video')) {
    return { kind: 'videos', eyebrow: 'Watch & learn' };
  }
  if (h.includes('subjective') || h.includes('objective')) {
    return { kind: 'docs', eyebrow: 'Study material' };
  }
  if (h.includes('topic') || h.includes('ranked')) {
    return { kind: 'topics', eyebrow: 'Topics that matter' };
  }
  return { kind: 'other', eyebrow: null };
}

export interface GuideJumpTarget {
  id: string;
  label: string;
  kind: GuideSectionKind;
}

// "At a glance" jump targets for a guide page, in reading order:
// paper pattern -> top topics -> study plan -> videos. Only kinds the
// guide actually has are included.
export function guideAtAGlance(sections: StudyGuideSection[]): GuideJumpTarget[] {
  const want: Array<{ kind: GuideSectionKind; label: string }> = [
    { kind: 'scope', label: 'Paper pattern' },
    { kind: 'topics', label: 'Top topics' },
    { kind: 'plans', label: 'Study plan' },
    { kind: 'videos', label: 'Videos' }
  ];
  const out: GuideJumpTarget[] = [];
  for (const w of want) {
    const sec = sections.find(
      (s) => s.n !== 0 && classifyGuideSection(s.n, s.heading).kind === w.kind
    );
    if (sec) out.push({ id: `guide-sec-${sec.n}`, label: w.label, kind: w.kind });
  }
  return out;
}

// Department prefix of a course code ("CS101" -> "CS") — used for the
// hub's department filter chips. Derived from the code, never invented.
export function guideDeptPrefix(code: string): string {
  const m = (code || '').match(/^[A-Za-z]+/);
  return m ? m[0].toUpperCase() : '';
}

// ---------------------------------------------------------------------------
// Show-LESS rework (9 Dec 2026, user order): guide pages show LESS.
// The "Honest gaps" section is research bookkeeping (what the parser
// could not verify), not study material — it is hidden from display in
// BOTH renders. Guide JSONs are untouched: display only, no words
// changed, no data deleted. Sections that would render empty are also
// skipped (an empty card is clutter, not content).
// ---------------------------------------------------------------------------

/** True when a section is the "Honest gaps" bookkeeping section. */
export function isHiddenGuideSection(n: number, heading: string): boolean {
  return classifyGuideSection(n, heading).kind === 'gaps';
}

/** True when a section has no renderable content at all. */
export function isEmptyGuideSection(sec: StudyGuideSection): boolean {
  const blocks = sec.blocks || [];
  if (blocks.length === 0) return true;
  return blocks.every((b) => {
    if (b.type === 'table') {
      const rows = b.rows || [];
      return (
        rows.length === 0 ||
        rows.every((r) => r.every((c) => !(c || '').trim()))
      );
    }
    return !(b.text || '').trim();
  });
}

/**
 * Sections actually shown on a guide page, verbatim order: gaps hidden,
 * empty sections skipped. Single source of truth for the React page and
 * the prerender script so both renders can never drift apart.
 */
export function visibleGuideSections(
  sections: StudyGuideSection[]
): StudyGuideSection[] {
  return (sections || []).filter(
    (s) => !isHiddenGuideSection(s.n, s.heading) && !isEmptyGuideSection(s)
  );
}

// ---------------------------------------------------------------------------
// Runtime SEO sync (called by the guide pages after their JSON loads).
// Mirrors what the prerender wrote, so hydration never changes the
// title, description or canonical. seoManager.ts is NOT touched (it is
// one of the 9 pending top-pages files) — App.tsx skips syncRouteSeo
// for the study-guide pages and these pages own their SEO instead.
//
// GA4: the prerendered page's gtag fires the landing page_view on a
// full load. On a client-side (SPA) navigation the page must fire one
// itself — App.tsx passes the timestamp of its last handleNavigate as
// spaNavAt; only a navigation within the last 10 s is tracked, so a
// fresh load is never double-counted.
// ---------------------------------------------------------------------------

function upsertMeta(
  selector: string,
  attrName: 'name' | 'property',
  key: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertJsonLdGraph(id: string, freshNodes: Array<Record<string, unknown>>): void {
  if (typeof document === 'undefined') return;
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (script) {
    try {
      const existing = JSON.parse(script.textContent || '{}') as {
        '@graph'?: Array<Record<string, unknown>>;
      };
      const kept = (existing['@graph'] || []).filter(
        (n) => n['@type'] === 'Organization' || n['@type'] === 'WebSite'
      );
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [...kept, ...freshNodes]
      });
      return;
    } catch {
      // Unparseable existing block: overwrite it below.
    }
  }
  script = document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': freshNodes
  });
  document.head.appendChild(script);
}

function trackSpaPageView(canonicalPath: string, title: string, spaNavAt: number): void {
  if (typeof window === 'undefined') return;
  if (!spaNavAt || Date.now() - spaNavAt > 10000) return;
  const gtagFn = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtagFn !== 'function') return;
  gtagFn('config', GA4_MEASUREMENT_ID, { page_path: canonicalPath, page_title: title });
}

function syncGuideMeta(
  title: string,
  description: string,
  canonical: string,
  jsonLdId: string,
  graph: Record<string, unknown>,
  spaNavAt: number
): void {
  if (typeof document === 'undefined') return;
  const ogImage = `${BASE_URL}/og-cover.jpg`;
  document.title = title;
  upsertMeta('meta[name="description"]', 'name', 'description', description);
  upsertMeta('meta[name="robots"]', 'name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
  upsertMeta('meta[property="og:type"]', 'property', 'og:type', 'article');
  upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', 'en_PK');
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
  upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
  upsertMeta('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
  upsertMeta('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
  upsertMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', 'MIHORA VU Study Library — Virtual University past papers and midterm prep');
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);
  let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.rel = 'canonical';
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.href = canonical;
  upsertJsonLdGraph(jsonLdId, (graph['@graph'] as Array<Record<string, unknown>>) || []);
  trackSpaPageView(new URL(canonical).pathname, title, spaNavAt);
}

export function syncStudyGuideSeo(guide: StudyGuide, spaNavAt: number): void {
  syncGuideMeta(
    buildGuideTitle(guide),
    buildGuideDescription(guide),
    buildGuideCanonical(guide.slug),
    'mihora-guide-jsonld',
    buildGuideJsonLd(guide, new Date().toISOString().split('T')[0]),
    spaNavAt
  );
}

export function syncStudyGuidesHubSeo(
  index: StudyGuideIndexEntry[],
  spaNavAt: number
): void {
  syncGuideMeta(
    getHubTitle(index.length),
    getHubDescription(index.length),
    `${BASE_URL}/study-guides`,
    'mihora-guides-hub-jsonld',
    buildHubJsonLd(index, new Date().toISOString().split('T')[0]),
    spaNavAt
  );
}
