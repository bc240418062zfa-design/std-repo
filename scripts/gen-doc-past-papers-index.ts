// Generates src/data/doc-past-papers-by-course.json — a small static index
// mapping each midterm course code to its top /doc/ past-paper pages.
//
// Source of truth: src/data/resources.json via the same createDocSlugIndex()
// the /doc/ pages themselves are built from, so every slug emitted here
// corresponds to a real prerendered /doc/<slug> page. Never hand-write slugs.
//
// Selection per course (deterministic):
//   1. Same course code only.
//   2. Type priority: MIDTERM, FINALTERM, MCQFILE, QUIZ, HANDOUT,
//      ASSIGNMENT, OTHER — past papers first, handouts last.
//   3. Original catalog order within the same type.
//   4. De-duplicated by normalized display title (the catalog holds
//      near-duplicate files, e.g. the same PDF twice with different case).
//   5. Top 6 kept. Courses with no /doc/ entries are omitted entirely.
//
// Regenerate with: npx tsx scripts/gen-doc-past-papers-index.ts
// (runs in <10s; reads the 4.1 MB catalog, writes ~200 KB of JSON).
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import resourcesData from '../src/data/resources.json';
import midtermIndexData from '../src/data/midterm-prep-index.json';
import {
  cleanDocumentDisplayTitle,
  createDocSlugIndex
} from '../src/utils/docSlugBase';
import type { Resource } from '../src/types';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, '../src/data/doc-past-papers-by-course.json');

const TYPE_PRIORITY: Record<string, number> = {
  MIDTERM: 0,
  FINALTERM: 1,
  MCQFILE: 2,
  QUIZ: 3,
  HANDOUT: 4,
  ASSIGNMENT: 5,
  OTHER: 6
};

const MAX_PER_COURSE = 6;

function normalizeTitle(title: string): string {
  return title
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function main(): void {
  const index = createDocSlugIndex(resourcesData as Resource[]);
  const byCourse = new Map<string, typeof index.entries>();
  for (const entry of index.entries) {
    const course = entry.resource.course.toUpperCase();
    const list = byCourse.get(course);
    if (list) list.push(entry);
    else byCourse.set(course, [entry]);
  }

  const midtermCodes = Array.from(
    new Set(
      (midtermIndexData as Array<{ courseCode: string }>).map((e) =>
        e.courseCode.toUpperCase()
      )
    )
  ).sort();

  const out: Record<string, Array<{ slug: string; title: string }>> = {};
  let covered = 0;
  let totalLinks = 0;

  for (const code of midtermCodes) {
    const entries = byCourse.get(code);
    if (!entries || entries.length === 0) continue;

    const sorted = [...entries].sort((a, b) => {
      const pa = TYPE_PRIORITY[a.resource.type] ?? 9;
      const pb = TYPE_PRIORITY[b.resource.type] ?? 9;
      if (pa !== pb) return pa - pb;
      return a.index - b.index;
    });

    const picked: Array<{ slug: string; title: string }> = [];
    const seenTitles = new Set<string>();
    for (const entry of sorted) {
      if (picked.length >= MAX_PER_COURSE) break;
      const title = cleanDocumentDisplayTitle(entry.resource.name);
      const norm = normalizeTitle(title);
      if (!norm || seenTitles.has(norm)) continue;
      seenTitles.add(norm);
      picked.push({ slug: entry.slug, title });
    }

    if (picked.length > 0) {
      out[code] = picked;
      covered += 1;
      totalLinks += picked.length;
    }
  }

  writeFileSync(OUT_PATH, JSON.stringify(out, null, 1) + '\n', 'utf8');
  console.log(
    `Wrote ${OUT_PATH}: ${covered}/${midtermCodes.length} midterm courses covered, ${totalLinks} links total.`
  );
}

main();
