import midtermIndexData from '../../data/midterm-prep-index.json';
import type { MidtermPrepIndexEntry, MidtermDocPayload } from '../../types/midterm';
import { DEMO_EXAM_QUESTION_COUNT } from './config';

export type DemoExamTerm = 'midterm' | 'finalterm';

export interface DemoExamSubject {
  courseCode: string;
  courseTitle: string;
  faculty: string;
  /** Pack entry for the chosen term (kind 'mcqs' only). */
  entry: MidtermPrepIndexEntry;
}

export interface DemoExamQuestion {
  /** Original pack question number (kept for review traceability). */
  number: number;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
}

const entries = midtermIndexData as MidtermPrepIndexEntry[];

/** Subjects that have an MCQ pack for the given term, sorted by code. */
export function getDemoExamSubjects(term: DemoExamTerm): DemoExamSubject[] {
  const byCode = new Map<string, DemoExamSubject>();
  for (const e of entries) {
    if (e.kind !== 'mcqs') continue;
    const entryTerm: DemoExamTerm = e.term === 'finalterm' ? 'finalterm' : 'midterm';
    if (entryTerm !== term) continue;
    if (!byCode.has(e.courseCode)) {
      byCode.set(e.courseCode, {
        courseCode: e.courseCode,
        courseTitle: e.courseTitle,
        faculty: e.faculty,
        entry: e,
      });
    }
  }
  return [...byCode.values()].sort((a, b) => a.courseCode.localeCompare(b.courseCode));
}

export function findDemoExamSubject(
  courseCode: string,
  term: DemoExamTerm,
): DemoExamSubject | null {
  return (
    getDemoExamSubjects(term).find(
      (s) => s.courseCode.toUpperCase() === courseCode.toUpperCase(),
    ) || null
  );
}

/**
 * Old hand-written MCQ studio ids (/mcqs/<id>, in sitemap-main.xml) mapped
 * to the demo-exam subject+term they now preselect. Every pair has a real
 * MCQ pack, so no indexed URL loses its subject.
 */
export const OLD_MCQ_SET_PRESELECT: Record<string, { courseCode: string; term: DemoExamTerm }> = {
  'cs201-midterm': { courseCode: 'CS201', term: 'midterm' },
  'cs301-midterm': { courseCode: 'CS301', term: 'midterm' },
  'cs304-midterm': { courseCode: 'CS304', term: 'midterm' },
  'cs403-midterm': { courseCode: 'CS403', term: 'midterm' },
  'cs504-midterm': { courseCode: 'CS504', term: 'midterm' },
  'cs601-midterm': { courseCode: 'CS601', term: 'midterm' },
  'cs201-finalterm': { courseCode: 'CS201', term: 'finalterm' },
  'eng101-midterm': { courseCode: 'ENG101', term: 'midterm' },
  'eng201-midterm': { courseCode: 'ENG201', term: 'midterm' },
  'mgt301-midterm': { courseCode: 'MGT301', term: 'midterm' },
  'mgt501-midterm': { courseCode: 'MGT501', term: 'midterm' },
  'pak301-midterm': { courseCode: 'PAK301', term: 'midterm' },
};

/** Fetch one subject pack lazily (same pattern as MidtermDocPage). */
export async function fetchDemoExamPack(
  subject: DemoExamSubject,
): Promise<MidtermDocPayload> {
  const res = await fetch(
    `/midterm-data/${encodeURIComponent(subject.entry.dataKey)}.json`,
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as MidtermDocPayload;
}

/**
 * Questions usable in an exam: verified answer key present and in range,
 * at least 2 options, non-empty text. Words are kept verbatim — nothing
 * is edited, trimmed into different wording, or reordered within a question.
 */
export function usableQuestions(payload: MidtermDocPayload): DemoExamQuestion[] {
  const out: DemoExamQuestion[] = [];
  for (const q of payload.mcqs || []) {
    if (typeof q.correctIndex !== 'number') continue;
    if (!Array.isArray(q.options) || q.options.length < 2) continue;
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) continue;
    if (!q.question || !q.question.trim()) continue;
    out.push({
      number: q.number,
      topic: q.topic || '',
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
    });
  }
  return out;
}

/** Sample up to DEMO_EXAM_QUESTION_COUNT questions, shuffled. */
export function sampleQuestions(usable: DemoExamQuestion[]): DemoExamQuestion[] {
  const pool = [...usable];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, DEMO_EXAM_QUESTION_COUNT);
}
