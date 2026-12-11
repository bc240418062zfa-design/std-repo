import coursesData from '../data/courses.json';
import studyGuidesIndex from '../../public/study-guides/_index.json';
import { getAllMidtermPrepEntries } from './midtermPrep';

// Single source for the /doc/ library size fallback.
// The library catalog (resources.json, 28,328 records) loads as its own
// chunk after mount, so counts shown before it arrives use this fallback.
// Keep in sync with the prerender script's totalResourceCount default
// (scripts/prerender-routes.ts) and with resources.json. The build-time
// generator computes the same value from resources.json directly.
export const TOTAL_RESOURCES_FALLBACK = 28328;

// Verified historical figure (PR #37, 11 Dec 2026): MCQs added in that
// wave. Not derivable from the current index, so it stays a named literal.
export const NEW_MCQS_ADDED = 111667;

const prepEntries = getAllMidtermPrepEntries();
const midtermEntries = prepEntries.filter((e) => e.term !== 'finalterm');
const finaltermEntries = prepEntries.filter((e) => e.term === 'finalterm');

/** Every landing/header count, computed from the data registers. */
export const LIBRARY_STATS = {
  courses: coursesData.length,
  documents: TOTAL_RESOURCES_FALLBACK,
  guides: Array.isArray(studyGuidesIndex) ? studyGuidesIndex.length : 0,
  packs: prepEntries.length,
  midtermPacks: midtermEntries.length,
  finaltermPacks: finaltermEntries.length,
  prepCourses: new Set(prepEntries.map((e) => e.courseCode)).size,
  packMcqs: prepEntries.reduce(
    (sum, e) => sum + (e.kind === 'mcqs' ? e.itemCount : 0),
    0
  ),
  midtermMcqs: midtermEntries.reduce(
    (sum, e) => sum + (e.kind === 'mcqs' ? e.itemCount : 0),
    0
  ),
  finaltermMcqs: finaltermEntries.reduce(
    (sum, e) => sum + (e.kind === 'mcqs' ? e.itemCount : 0),
    0
  ),
  newMcqsAdded: NEW_MCQS_ADDED
} as const;

export const fmt = (n: number) => n.toLocaleString('en-US');
