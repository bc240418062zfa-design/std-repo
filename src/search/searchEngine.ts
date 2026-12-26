import { Resource, FilterState } from '../types';

export interface SearchMatch {
  resource: Resource;
  score: number;
}

export interface SearchResult {
  resources: Resource[];
  totalCount: number;
  /** "Did you mean …?" correction, only on zero/weak results. */
  suggestion?: string | null;
}

// Common synonym mapping based on VU Bot Spec and student terminology
const SYNONYM_MAP: Record<string, { type?: string; tag?: string }> = {
  mid: { type: 'MIDTERM' },
  midterm: { type: 'MIDTERM' },
  'mid-term': { type: 'MIDTERM' },
  midterms: { type: 'MIDTERM' },
  final: { type: 'FINALTERM' },
  finalterm: { type: 'FINALTERM' },
  'final-term': { type: 'FINALTERM' },
  finals: { type: 'FINALTERM' },
  handout: { type: 'HANDOUT' },
  handouts: { type: 'HANDOUT' },
  notes: { tag: 'HANDOUT' },
  'short-notes': { tag: 'HANDOUT' },
  book: { tag: 'HANDOUT' },
  books: { tag: 'HANDOUT' },
  quiz: { type: 'QUIZ' },
  quizzes: { type: 'QUIZ' },
  assignment: { type: 'ASSIGNMENT' },
  assignments: { type: 'ASSIGNMENT' },
  gdb: { tag: 'GDB' },
  gdbs: { tag: 'GDB' },
  mcq: { tag: 'MCQ', type: 'MCQFILE' },
  mcqs: { tag: 'MCQ', type: 'MCQFILE' },
  mcqfile: { type: 'MCQFILE' },
  objective: { tag: 'OBJECTIVE' },
  subjective: { tag: 'SUBJECTIVE' },
  solved: { tag: 'SOLVED' },
  solution: { tag: 'SOLVED' },
  solutions: { tag: 'SOLVED' },
  pastpaper: { tag: 'PAST-PAPER' },
  'past-paper': { tag: 'PAST-PAPER' },
  'past-papers': { tag: 'PAST-PAPER' },
  pastpapers: { tag: 'PAST-PAPER' },
  past: { tag: 'PAST-PAPER' },
  paper: { tag: 'PAPER' },
  papers: { tag: 'PAPER' },
  current: { tag: 'CURRENT' },
  important: { tag: 'IMPORTANT' },
  imp: { tag: 'IMPORTANT' },
  moaaz: { tag: 'MOAAZ' },
  waqar: { tag: 'WAQAR' },
  slides: { tag: 'SLIDES' },
  slide: { tag: 'SLIDES' },
  ppt: { tag: 'SLIDES' },
  powerpoint: { tag: 'SLIDES' },
  lecture: { tag: 'LECTURE' },
  lectures: { tag: 'LECTURE' },
  grand: { tag: 'GRAND-QUIZ' },
  'grand-quiz': { tag: 'GRAND-QUIZ' },
  guess: { tag: 'GUESS' },
  formula: { tag: 'FORMULA' }
};

// Normalize course codes: "cs 302" -> "CS302", "CS-302" -> "CS302"
export function normalizeCourseCode(query: string): string {
  return query
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/-/g, '');
}

// Tokenize query with hyphen/space normalization
export function parseQuery(query: string) {
  const clean = query.trim().toLowerCase();
  if (!clean) return { course: null, types: [], tags: [], terms: [] };

  // Detect course code pattern e.g. "CS302", "CS 302", "CS-302", "MTH101", "ACC311"
  const courseMatch = clean.match(/\b([a-z]{2,4})\s*-?\s*([0-9]{3}[a-z]?)\b/i);
  let detectedCourse: string | null = null;
  let remainingQuery = clean;

  if (courseMatch) {
    detectedCourse = `${courseMatch[1].toUpperCase()}${courseMatch[2].toUpperCase()}`;
    remainingQuery = clean.replace(courseMatch[0], ' ').trim();
  }

  const rawTokens = remainingQuery.split(/[\s,+/_-]+/).filter(Boolean);
  const matchedTypes = new Set<string>();
  const matchedTags = new Set<string>();
  const freeTerms: string[] = [];

  for (const token of rawTokens) {
    if (SYNONYM_MAP[token]) {
      const mapping = SYNONYM_MAP[token];
      if (mapping.type) matchedTypes.add(mapping.type);
      if (mapping.tag) matchedTags.add(mapping.tag);
    } else {
      freeTerms.push(token);
    }
  }

  return {
    course: detectedCourse,
    types: Array.from(matchedTypes),
    tags: Array.from(matchedTags),
    terms: freeTerms
  };
}

// Collapse repeat listings of the same file: the archive holds the same
// document under several Drive file IDs (same course + same file name, e.g.
// "ACC311 - MEGA SOLVED BY vulmshelp.com.doc" listed 4 times). Showing every
// copy in the grid reads as duplicated data, so the grid shows each unique
// file once. First occurrence in the given order wins. The match is
// case-insensitive: "CS201 SOLVED MCQs..." and "CS201 Solved MCQs..." are
// the same file listed twice.
export function dedupeResources(resources: Resource[]): Resource[] {
  const seen = new Set<string>();
  const out: Resource[] = [];
  for (const res of resources) {
    const key = `${res.course.toUpperCase()}\0${res.name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(res);
  }
  return out;
}

// Unique-file counts per type/format, for filter labels that must stay
// truthful once the grid is deduped.
export function countDedupedResources(resources: Resource[]): {
  byType: Record<string, number>;
  byFormat: Record<string, number>;
} {
  const unique = dedupeResources(resources);
  const byType: Record<string, number> = {};
  const byFormat: Record<string, number> = {};
  for (const res of unique) {
    byType[res.type] = (byType[res.type] ?? 0) + 1;
    byFormat[res.format] = (byFormat[res.format] ?? 0) + 1;
  }
  return { byType, byFormat };
}

// --- Typo tolerance ---------------------------------------------------
// Hand-rolled Levenshtein (no library): only consulted when exact/prefix
// search came back empty or weak, so good queries never pay for it and
// never get "corrected" away from what the student typed.
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = cur;
  }
  return prev[b.length];
}

function maxDistance(token: string): number {
  return token.length <= 4 ? 1 : 2;
}

/**
 * Best correction for a query that found nothing (or almost nothing):
 * course codes first (CS210 -> CS201), then known search words
 * (midtrm -> midterm). Returns the full corrected query, or null.
 */
export function suggestQuery(resources: Resource[], query: string): string | null {
  const parsed = parseQuery(query);
  const courseCodes = [...new Set(resources.map((r) => r.course.toUpperCase()))];

  if (parsed.course && !courseCodes.includes(parsed.course)) {
    let best: string | null = null;
    let bestDist = Infinity;
    for (const code of courseCodes) {
      const d = levenshtein(parsed.course, code);
      if (d < bestDist) {
        bestDist = d;
        best = code;
      }
    }
    if (best && bestDist <= maxDistance(parsed.course)) {
      const rest = query.replace(/\b[a-z]{2,4}\s*-?\s*[0-9]{3}[a-z]?\b/i, best).trim();
      return rest || best;
    }
  }

  // Code-ish typo the parser missed (CS20I, CS-20l): compare the
  // normalised token against real course codes.
  for (const term of parsed.terms) {
    const norm = normalizeCourseCode(term);
    if (!/^[A-Z]{2,4}[0-9A-Z]{3,4}$/.test(norm) || courseCodes.includes(norm)) continue;
    let best: string | null = null;
    let bestDist = Infinity;
    for (const code of courseCodes) {
      const d = levenshtein(norm, code);
      if (d < bestDist) {
        bestDist = d;
        best = code;
      }
    }
    if (best && bestDist <= maxDistance(norm)) {
      return query.toLowerCase().replace(term, best);
    }
  }

  const knownWords = Object.keys(SYNONYM_MAP);
  for (const term of parsed.terms) {
    if (term.length < 4) continue;
    let best: string | null = null;
    let bestDist = Infinity;
    for (const word of knownWords) {
      const d = levenshtein(term, word);
      if (d < bestDist) {
        bestDist = d;
        best = word;
      }
    }
    if (best && bestDist > 0 && bestDist <= maxDistance(term)) {
      return query.toLowerCase().replace(term, best);
    }
  }
  return null;
}

export function searchResources(
  resources: Resource[],
  query: string,
  filters: FilterState,
  limit: number = 12
): SearchResult {
  const trimmed = query.trim();
  const parsed = parseQuery(trimmed);

  // If no query and no filters, return top slice
  const hasActiveFilters =
    Boolean(filters.course) ||
    Boolean(filters.type) ||
    Boolean(filters.format) ||
    filters.tags.length > 0 ||
    filters.solvedOnly ||
    filters.pastPapersOnly ||
    filters.currentOnly;

  if (!trimmed && !hasActiveFilters) {
    // Curated high-relevance initial ordering across popular courses (CS101, MTH101, CS201, CS302, ACC311, etc.)
    const popularCodes = new Set(['CS101', 'CS201', 'CS301', 'CS302', 'MTH101', 'ACC311', 'MGT101', 'STA301', 'ZOO507', 'ENG101']);
    const initialList = [...resources].sort((a, b) => {
      const aPop = popularCodes.has(a.course) ? 1 : 0;
      const bPop = popularCodes.has(b.course) ? 1 : 0;
      if (aPop !== bPop) return bPop - aPop;
      const aSolved = a.tags.includes('SOLVED') || a.tags.includes('CURRENT') ? 1 : 0;
      const bSolved = b.tags.includes('SOLVED') || b.tags.includes('CURRENT') ? 1 : 0;
      return bSolved - aSolved;
    });

    // Show each unique file once (repeat Drive listings of the same file
    // are collapsed; totalCount is the unique-file count).
    const uniqueInitial = dedupeResources(initialList);
    return {
      resources: uniqueInitial.slice(0, limit),
      totalCount: uniqueInitial.length
    };
  }

  const knownCourseCodes = new Set(resources.map((r) => normalizeCourseCode(r.course)));
  const scoredList: SearchMatch[] = [];

  for (let i = 0; i < resources.length; i++) {
    const res = resources[i];
    let score = 0;

    // Filter checks (Strict Disqualifiers)
    if (filters.course && res.course.toUpperCase() !== filters.course.toUpperCase()) {
      continue;
    }
    if (filters.type && res.type.toUpperCase() !== filters.type.toUpperCase()) {
      continue;
    }
    if (filters.format && res.format.toUpperCase() !== filters.format.toUpperCase()) {
      continue;
    }
    if (filters.solvedOnly && !res.tags.includes('SOLVED')) {
      continue;
    }
    if (filters.pastPapersOnly && !res.tags.includes('PAST-PAPER')) {
      continue;
    }
    if (filters.currentOnly && !res.tags.includes('CURRENT')) {
      continue;
    }
    if (filters.tags.length > 0) {
      const hasAllTags = filters.tags.every(t => res.tags.includes(t.toUpperCase()));
      if (!hasAllTags) continue;
    }

    // Scoring weights based on Part 23
    const nameLower = res.name.toLowerCase();
    const courseNorm = normalizeCourseCode(res.course);

    // 1. Course Code Match (Highest weight: 100pts)
    if (parsed.course) {
      if (courseNorm === parsed.course) {
        score += 100;
      } else if (courseNorm.startsWith(parsed.course) || parsed.course.startsWith(courseNorm)) {
        score += 60;
      } else if (knownCourseCodes.has(parsed.course)) {
        // A real course code was typed (e.g. "CS301 midterm"): other
        // courses are excluded, not merely penalised — a -50 penalty
        // still let type/tag bonuses float wrong-course files in
        // (P1-10). Unknown codes keep the soft penalty so typo
        // suggestions still have something to rank.
        continue;
      } else {
        score -= 50;
      }
    }

    // 2. Type Match (Very High: 45pts)
    for (const t of parsed.types) {
      if (res.type.toUpperCase() === t) {
        score += 45;
      }
    }

    // 3. Tag Match (High: 30pts each)
    for (const tag of parsed.tags) {
      if (res.tags.includes(tag)) {
        score += 30;
      }
    }

    // 4. Free text term matches in name
    for (const term of parsed.terms) {
      if (nameLower.includes(term)) {
        score += 35;
      }
      if (courseNorm.toLowerCase().includes(term)) {
        score += 40;
      }
    }

    // 5. Semantic quality bonuses (Part 23)
    if (res.tags.includes('SOLVED')) score += 15;
    if (res.tags.includes('CURRENT')) score += 12;
    if (res.tags.includes('PAST-PAPER')) score += 10;
    if (res.tags.includes('IMPORTANT')) score += 8;

    if (score > 0 || hasActiveFilters) {
      scoredList.push({ resource: res, score });
    }
  }

  // Sort descending by score
  scoredList.sort((a, b) => b.score - a.score);

  // Show each unique file once (highest-scored copy wins); totalCount is
  // the unique-file count so pagination stays consistent.
  const uniqueScored = dedupeResources(scoredList.map(item => item.resource));
  // Typo fallback: only when the student got nothing (or a near-empty
  // shelf) for a typed query — never second-guess a working search.
  // Quality bonuses (SOLVED/CURRENT/…) give unrelated files a small
  // positive score, so "weak" is judged by the best real match score,
  // not by result count alone.
  const bestScore = scoredList.length ? scoredList[0].score : 0;
  const suggestion =
    trimmed && (uniqueScored.length < 3 || bestScore < 35)
      ? suggestQuery(resources, trimmed)
      : null;
  return {
    resources: uniqueScored.slice(0, limit),
    totalCount: uniqueScored.length,
    suggestion
  };
}
