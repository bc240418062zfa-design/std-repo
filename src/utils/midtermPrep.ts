import midtermIndexData from '../data/midterm-prep-index.json';
import pastPapersIndexData from '../data/doc-past-papers-by-course.json';
import { MidtermDocPayload, MidtermPrepIndexEntry } from '../types/midterm';

/** One prerendered /doc/ past-paper page for a course. Slugs come from
 *  scripts/gen-doc-past-papers-index.ts, built from the same slug index
 *  the /doc/ pages use — every slug here is a real /doc/<slug> page. */
export interface PastPaperDocLink {
  slug: string;
  title: string;
}

const pastPapersByCourse = pastPapersIndexData as Record<
  string,
  PastPaperDocLink[]
>;

const entries = midtermIndexData as MidtermPrepIndexEntry[];

const entryByExactLower = new Map<string, MidtermPrepIndexEntry>();
const entryByBaseLower = new Map<string, MidtermPrepIndexEntry>();
const entriesByCourse = new Map<string, MidtermPrepIndexEntry[]>();

for (const entry of entries) {
  entryByExactLower.set(entry.filename.toLowerCase(), entry);
  entryByBaseLower.set(entry.dataKey.toLowerCase(), entry);

  const code = entry.courseCode.toUpperCase();
  if (!entriesByCourse.has(code)) {
    entriesByCourse.set(code, []);
  }
  entriesByCourse.get(code)!.push(entry);
}

export function getAllMidtermPrepEntries(): MidtermPrepIndexEntry[] {
  return entries;
}

export function getMidtermCoursesGrouped(): Array<{
  courseCode: string;
  courseTitle: string;
  faculty: string;
  mcqsEntry?: MidtermPrepIndexEntry;
  subjectiveEntry?: MidtermPrepIndexEntry;
  finaltermEntry?: MidtermPrepIndexEntry;
  topics: string[];
}> {
  const result: Array<{
    courseCode: string;
    courseTitle: string;
    faculty: string;
    mcqsEntry?: MidtermPrepIndexEntry;
    subjectiveEntry?: MidtermPrepIndexEntry;
    finaltermEntry?: MidtermPrepIndexEntry;
    topics: string[];
  }> = [];

  for (const [courseCode, list] of entriesByCourse.entries()) {
    const mcqsEntry = list.find((e) => e.kind === 'mcqs' && e.term !== 'finalterm');
    const subjectiveEntry = list.find((e) => e.kind === 'subjective');
    const finaltermEntry = list.find((e) => e.kind === 'mcqs' && e.term === 'finalterm');
    const primary = mcqsEntry || subjectiveEntry || finaltermEntry!;
    const topicSet = new Set<string>([
      ...(mcqsEntry?.topics || []),
      ...(subjectiveEntry?.topics || [])
    ]);

    result.push({
      courseCode,
      courseTitle: primary.courseTitle,
      faculty: primary.faculty,
      mcqsEntry,
      subjectiveEntry,
      finaltermEntry,
      topics: Array.from(topicSet)
    });
  }

  result.sort((a, b) => a.courseCode.localeCompare(b.courseCode));
  return result;
}

export function extractMidtermSlugFromPath(pathname: string): string | null {
  const clean = (pathname || '').split('?')[0].split('#')[0];
  const match = clean.match(/^\/midterm-prep\/(.+?)\/?$/i);
  if (!match || !match[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function findMidtermEntryBySlug(rawSlugOrPath: string): MidtermPrepIndexEntry | null {
  if (!rawSlugOrPath) return null;
  let clean = rawSlugOrPath.trim();
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // Use raw value if malformed encoding
  }
  clean = clean
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^\/?midterm-prep\//i, '')
    .replace(/\/+$/g, '')
    .toLowerCase();

  if (!clean) return null;

  const exact = entryByExactLower.get(clean);
  if (exact) return exact;

  const withoutExt = clean.replace(/\.pdf$/i, '');
  const byBase = entryByBaseLower.get(withoutExt);
  if (byBase) return byBase;

  const withPdf = `${withoutExt}.pdf`;
  const byWithPdf = entryByExactLower.get(withPdf);
  if (byWithPdf) return byWithPdf;

  return null;
}

export function getMidtermDocsForCourse(courseCode: string): MidtermPrepIndexEntry[] {
  if (!courseCode) return [];
  return entriesByCourse.get(courseCode.toUpperCase()) || [];
}

/**
 * Top /doc/ past-paper pages for a course (up to 6, past papers first),
 * for internal linking from the high-traffic midterm pages into the
 * 28,328-page /doc/ archive. Returns [] for courses with no /doc/
 * entries (93 of the 381 midterm courses) — callers render nothing then.
 */
export function getPastPaperDocLinks(courseCode: string): PastPaperDocLink[] {
  if (!courseCode) return [];
  return pastPapersByCourse[courseCode.toUpperCase()] || [];
}

export function getMidtermSiblingEntry(entry: MidtermPrepIndexEntry): MidtermPrepIndexEntry | null {
  const list = entriesByCourse.get(entry.courseCode.toUpperCase()) || [];
  // A finalterm pack's natural sibling is the same course's midterm MCQ
  // pack (same kind, other term); every other pack keeps the old rule
  // (first pack of a different kind — the subjective pack).
  if (entry.term === 'finalterm') {
    return list.find((item) => item.kind === 'mcqs' && item.term !== 'finalterm') || list.find((item) => item.kind !== entry.kind) || null;
  }
  return list.find((item) => item.kind !== entry.kind) || null;
}

export function getMidtermCoursePrefixNeighbors(
  entry: MidtermPrepIndexEntry,
  limit = 8
): MidtermPrepIndexEntry[] {
  const prefix = entry.courseCode.replace(/\d+.*$/, '').toUpperCase();
  return entries
    .filter(
      (item) =>
        item.filename !== entry.filename &&
        item.courseCode.toUpperCase().startsWith(prefix)
    )
    .slice(0, limit);
}

export function readInlineSsrMidtermDoc(targetDataKey: string): MidtermDocPayload | null {
  if (typeof document === 'undefined') return null;
  try {
    const scriptEl = document.getElementById('mihora-midterm-ssr-data');
    if (!scriptEl || !scriptEl.textContent) return null;
    const parsed = JSON.parse(scriptEl.textContent) as MidtermDocPayload;
    if (parsed && parsed.dataKey?.toLowerCase() === targetDataKey.toLowerCase()) {
      return parsed;
    }
  } catch {
    // Ignore parse errors and fall back to network fetch
  }
  return null;
}
