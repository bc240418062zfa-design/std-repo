// Smart 404 fallback for legacy paper URLs.
//
// When a visitor lands on a URL that has no page — a WordPress
// duplicate name Google still links, a rotated phantom the batches
// have not mapped yet, a typo of a real paper — this resolves it to
// the closest genuine page instead of a dead end:
//
//   1. Exact map lookup in src/utils/docRedirects.ts (DOC + SITE maps).
//   2. Normalised lookups: WordPress -N duplicate suffixes stripped,
//      legacy prefixes (/download/, /view-pdf/, /file/, /mcqs/,
//      /wp-content/uploads/<yyyy>/<mm>/, /assets/images/) stripped,
//      file extensions and thumbnail size suffixes stripped — then the
//      maps and the real doc index are tried again. This is what makes
//      a future '-5' or '-7' variant of a known base redirect without
//      waiting for the next batch.
//   3. Fuzzy match against the real doc index: same course code plus
//      overlapping author/year/topic tokens, with a kind bonus
//      (midterm / final / quiz / handout / MCQ). Only confident
//      matches redirect; guesses do not.
//   4. Paper-ish URLs with no match at all fall back to the
//      /past-papers hub (the same precedent the redirect batches use).
//   5. Anything else returns null and the branded 404 stays.
//
// This is for USERS, not for Google: GitHub Pages returns HTTP 404
// for an unknown path no matter what client-side JavaScript does, so
// only the generated redirect files (scripts/prerender-routes.ts)
// clear GSC's 404 list. A future base slug Google has never shown
// still needs an explicit mapping the first time it appears.
import { DOC_REDIRECTS, SITE_REDIRECTS, getDocRedirectTarget } from './docRedirects';
import { findDocEntryBySlug, getDocSlugIndex } from './docSlug';

export interface PhantomFallbackOptions {
  /**
   * Redirect paper-ish unknown paths to the /past-papers hub when
   * nothing matches. The /doc/ viewer passes false — an unknown doc
   * slug keeps its branded doc-not-found card instead.
   */
  allowHubFallback?: boolean;
}

const LEGACY_PREFIXES: RegExp[] = [
  /^download\//,
  /^view-pdf\//,
  /^file\//,
  /^mcqs\//,
  /^assets\/images\//,
  /^wp-content\/uploads\/\d{4}\/\d{2}\//,
  /^wp-content\/uploads\//
];

const FILE_EXTENSION = /\.(pdf|doc|docx|ppt|pptx|jpg|jpeg|png)$/i;
const THUMBNAIL_SUFFIX = /-\d+x\d+$/i;
const VARIANT_SUFFIX = /-\d+$/;
const COURSE_RE = /^([a-z]{2,4}\d{3}[a-z]?)/i;
const YEAR_RE = /^(19|20)\d{2}$/;

// Segments that carry no discriminating power in this corpus — type
// words, filler words, and sequence numbers. What is left after
// removing them is the author / year / topic signal the fuzzy match
// scores on.
const STOPWORDS = new Set([
  'pdf', 'doc', 'docx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png',
  'by', 'the', 'and', 'for', 'of', 'to', 'in', 'a', 'an',
  'solved', 'quiz', 'quizzes', 'midterm', 'mid', 'final', 'finalterm',
  'term', 'terms', 'papers', 'paper', 'mcqs', 'mcq', 'notes', 'note',
  'handouts', 'handout', 'file', 'mega', 'important', 'past',
  'questions', 'question', 'answers', 'answer', 'current', 'short',
  'lecture', 'lectures', 'chapter', 'grand', 'guess', 'formula',
  'preparation', 'prep', 'compiled', 'with', 'references', 'reference',
  'part', 'ch', 'no', 's'
]);

const PAPER_SIGNAL_WORDS = new Set([
  'quiz', 'midterm', 'final', 'handout', 'notes', 'paper', 'papers',
  'mcq', 'mcqs', 'pdf', 'doc', 'assignment', 'gdb', 'subjective',
  'lecture', 'solved', 'grand', 'exam', 'preparation', 'file', 'mega',
  'important', 'past', 'questions', 'answers', 'current', 'short',
  'chapter', 'formula', 'guess', 'viva', 'treasure', 'collection'
]);

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Leading-slash, lowercased, no trailing slash, no query/hash. */
export function normalizeLegacyPath(pathname: string): string {
  let clean = safeDecode(pathname.trim());
  clean = clean.replace(/^https?:\/\/[^/]+/i, '');
  clean = clean.split(/[?#]/)[0];
  clean = clean.normalize('NFKC').toLowerCase();
  clean = `/${clean.replace(/^\/+/, '').replace(/\/+$/, '')}`;
  return clean;
}

/**
 * The paper slug hidden inside a legacy path: legacy prefixes,
 * file extensions and thumbnail size suffixes removed.
 * '/wp-content/uploads/2025/11/edu201-midterm-exam-pdf.pdf'
 *   -> 'edu201-midterm-exam-pdf'
 * '/download/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3/'
 *   -> 'cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3'
 * '/cs615-grand-quiz-fall-2021-by-naaz-ishaq-pdf-1'
 *   -> 'cs615-grand-quiz-fall-2021-by-naaz-ishaq-pdf-1'
 */
export function extractCandidateSlug(pathname: string): string {
  let slug = normalizeLegacyPath(pathname).replace(/^\/+/, '');
  slug = slug.replace(/^doc\//, '');
  for (const prefix of LEGACY_PREFIXES) {
    if (prefix.test(slug)) {
      slug = slug.replace(prefix, '');
      break;
    }
  }
  slug = slug.replace(/\/+$/, '');
  slug = slug.replace(FILE_EXTENSION, '');
  slug = slug.replace(THUMBNAIL_SUFFIX, '');
  return slug;
}

/** Strips ONE trailing WordPress duplicate number: 'x-pdf-4' -> 'x-pdf'. */
export function stripVariantSuffix(slug: string): string {
  return slug.replace(VARIANT_SUFFIX, '');
}

function isPureNumber(token: string): boolean {
  return /^\d+$/.test(token) && !YEAR_RE.test(token);
}

/** Discriminating tokens of a slug: course code removed, stopwords removed. */
export function meaningfulTokens(slug: string): string[] {
  const course = extractCourseCode(slug)?.toLowerCase() ?? null;
  const tokens = slug.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return tokens.filter(
    (t) => t !== course && !STOPWORDS.has(t) && !isPureNumber(t)
  );
}

export function extractCourseCode(slug: string): string | null {
  const m = COURSE_RE.exec(slug);
  return m ? m[1].toUpperCase() : null;
}

function detectKind(slug: string): string | null {
  const s = slug.toLowerCase();
  if (/grand-quiz/.test(s)) return 'QUIZ';
  if (/mid-?term/.test(s)) return 'MIDTERM';
  if (/final-?term/.test(s)) return 'FINALTERM';
  if (/quiz/.test(s)) return 'QUIZ';
  if (/handout/.test(s) || /short-notes/.test(s)) return 'HANDOUT';
  if (/mcq/.test(s)) return 'MCQFILE';
  if (/assignment/.test(s)) return 'ASSIGNMENT';
  return null;
}

function hasPaperSignal(slug: string): boolean {
  if (extractCourseCode(slug)) return true;
  const tokens = slug.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return tokens.some((t) => PAPER_SIGNAL_WORDS.has(t));
}

/**
 * Best real doc page for a candidate slug, or null. Requires the same
 * course code and a confident token overlap: at least 2 shared
 * meaningful tokens, or 1 shared token plus a matching kind
 * (midterm / final / quiz / handout / MCQ / assignment). Ties resolve
 * to the earliest entry in the doc index, so the result is stable.
 */
export function findClosestDocSlug(candidateSlug: string): string | null {
  const course = extractCourseCode(candidateSlug);
  if (!course) return null;
  const meaningful = meaningfulTokens(candidateSlug);
  if (meaningful.length === 0) return null;
  const kind = detectKind(candidateSlug);

  let bestSlug: string | null = null;
  let bestScore = -1;
  for (const entry of getDocSlugIndex().entries) {
    if (entry.resource.course.toUpperCase() !== course) continue;
    const slugTokens = new Set(entry.slug.split('-'));
    let overlap = 0;
    for (const token of meaningful) {
      if (slugTokens.has(token)) overlap++;
    }
    if (overlap === 0) continue;
    const kindMatch = kind !== null && entry.resource.type === kind;
    if (!(overlap >= 2 || (overlap >= 1 && kindMatch))) continue;
    const score = overlap * 2 + (kindMatch ? 1 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestSlug = entry.slug;
    }
  }
  return bestSlug ? `/doc/${bestSlug}` : null;
}

function lookupMaps(slug: string, cleanPath: string): string | null {
  // Full-path SITE lookup (both slash forms — mapped keys are mixed).
  const siteHit = SITE_REDIRECTS[cleanPath] ?? SITE_REDIRECTS[`${cleanPath}/`] ?? null;
  if (siteHit) return siteHit;
  // /doc/ slug lookup.
  const docSlug = cleanPath.startsWith('/doc/') ? cleanPath.slice(5) : slug;
  const docHit = getDocRedirectTarget(docSlug);
  if (docHit) return docHit;
  // Bare slug as a SITE key ('/cs411-...-pdf-4' style).
  const bareHit = SITE_REDIRECTS[`/${slug}`] ?? SITE_REDIRECTS[`/${slug}/`] ?? null;
  if (bareHit) return bareHit;
  return null;
}

/**
 * Resolve an unknown path to the closest genuine page, or null when
 * the branded 404 should stay. Never returns the requested path
 * itself, and never returns a /doc/ slug that is not a real page.
 */
export function resolveLegacyTarget(
  pathname: string,
  options: PhantomFallbackOptions = {}
): string | null {
  const allowHubFallback = options.allowHubFallback !== false;
  const cleanPath = normalizeLegacyPath(pathname);
  if (!cleanPath || cleanPath === '/') return null;

  const target = resolveLegacyTargetInner(pathname, cleanPath, allowHubFallback);
  // Never redirect a path to itself (e.g. a real /doc/ slug passed
  // in by mistake) — that would reload the 404 instead of leaving it.
  if (target && normalizeLegacyPath(target) === cleanPath) return null;
  return target;
}

function resolveLegacyTargetInner(
  pathname: string,
  cleanPath: string,
  allowHubFallback: boolean
): string | null {
  // 1. Exact map lookup.
  const exact = lookupMaps(extractCandidateSlug(pathname), cleanPath);
  if (exact) return exact;

  // 2. Normalised lookups: strip WordPress duplicate numbers one at
  // a time (up to 3 levels: 'x-pdf-2-1' -> 'x-pdf-2' -> 'x-pdf'),
  // trying the maps and the real doc index after each strip.
  let candidate = extractCandidateSlug(pathname);
  for (let level = 0; level < 3; level++) {
    const stripped = stripVariantSuffix(candidate);
    if (stripped === candidate) break;
    candidate = stripped;
    const mapHit =
      getDocRedirectTarget(candidate) ??
      SITE_REDIRECTS[`/${candidate}`] ??
      SITE_REDIRECTS[`/${candidate}/`] ??
      null;
    if (mapHit) return mapHit;
    const entry = findDocEntryBySlug(candidate);
    if (entry) return `/doc/${entry.slug}`;
  }

  // 3. The candidate itself may be a real page (e.g. a legacy prefix
  // in front of a real slug: '/download/<real-slug>/').
  const directEntry = findDocEntryBySlug(candidate);
  if (directEntry) return `/doc/${directEntry.slug}`;

  // 4. Fuzzy match against the real doc index.
  const fuzzy = findClosestDocSlug(candidate);
  if (fuzzy) return fuzzy;

  // 5. Paper-ish URL, no genuine match: the study hub, same
  // precedent as the redirect batches.
  if (allowHubFallback && hasPaperSignal(candidate)) return '/past-papers';

  return null;
}

/**
 * Search-box query for the branded 404 when nothing resolves: course
 * code first, then the discriminating tokens. '' when the path
 * carries no usable signal.
 */
export function deriveSearchQuery(pathname: string): string {
  const candidate = extractCandidateSlug(pathname);
  const course = extractCourseCode(candidate);
  const tokens = meaningfulTokens(candidate).slice(0, 6);
  const parts = [course, ...tokens].filter(Boolean) as string[];
  return parts.join(' ');
}
