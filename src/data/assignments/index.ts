// MIHORA Assignments Studio — FULL content index (Fall 2026, Assignment No. 2).
// Studio page only: this module imports every content JSON. Light metadata,
// slugs and SEO helpers live in ./meta.ts (no JSON) for App/Navbar/seoManager/
// prerender/hub — re-exported here so studio imports stay in one place.

import { assignmentSlug } from './meta';
import cs301 from './cs301.json';
import cs403p from './cs403p.json';
import cs502 from './cs502.json';
import cs601 from './cs601.json';
import cs614 from './cs614.json';
import cs615 from './cs615.json';
import cs625 from './cs625.json';
import cs605 from './cs605.json';
import cs636 from './cs636.json';
import zoo513p from './zoo513p.json';
import cs202 from './cs202.json';
import cs403 from './cs403.json';
import cs504 from './cs504.json';
import cs304 from './cs304.json';
import cs407 from './cs407.json';
import cs508 from './cs508.json';
import cs627 from './cs627.json';
import cs205 from './cs205.json';
import cs304p from './cs304p.json';
import cs406 from './cs406.json';
import pak522 from './pak522.json';
import cs521 from './cs521.json';
import cs306 from './cs306.json';
import cs401 from './cs401.json';

export type AssignmentBlock =
  | { type: 'para'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'table'; headers: string[]; rows: Array<Array<string | number>> }
  | { type: 'code'; language?: string; text: string }
  | { type: 'image'; src: string; alt?: string }
  | { type: 'image-placeholder'; label: string; text?: string };

export interface AssignmentTable {
  headers: string[];
  rows: Array<Array<string | number>>;
}

export interface AssignmentSection {
  title: string;
  blocks?: AssignmentBlock[];
  bodyMarkdown?: string;
  tables?: AssignmentTable[];
}

export interface AssignmentSubject {
  code: string;
  fullName: string;
  assignmentNo: number;
  semester: string;
  marks: number;
  /** Raw due date exactly as stored in the content JSON (formats vary). */
  dueDate: string;
  /** Normalised display form, e.g. "28 Dec 2026". */
  dueDateDisplay: string;
  /** ISO form (YYYY-MM-DD) used only for sorting / filtering. */
  dueDateIso: string;
  route: string;
  subtitle: string;
  sampleNotice: string;
  questionSections: AssignmentSection[];
  solutionSections: AssignmentSection[];
  checklist: string[];
  /** Variant names / filenames, exactly as stored in the JSON. */
  variants: string[];
  /** Subject-specific interactive payload; shape depends on `type`. */
  interactive: { type?: string } & Record<string, unknown>;
  keyAnswers: Record<string, unknown>;
}

interface RawAssignment {
  code: string;
  fullName: string;
  assignmentNo: number;
  semester: string;
  marks: number;
  dueDate: string;
  dueDateDisplay?: string;
  route: string;
  subtitle: string;
  sampleNotice: string;
  questionSections: AssignmentSection[];
  solutionSections: AssignmentSection[];
  checklist: string[];
  variants: string[];
  interactive: { type?: string } & Record<string, unknown>;
  keyAnswers: Record<string, unknown>;
}

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Parse the mixed due-date formats used across the content JSONs. */
function parseDueDate(raw: string): { iso: string; display: string } {
  const value = (raw || '').trim();
  let year = 0;
  let month = 0;
  let day = 0;
  let match = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); // 2026-12-29
  if (match) {
    year = Number(match[1]); month = Number(match[2]); day = Number(match[3]);
  } else if ((match = value.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/))) { // 28-12-2026 / 29/12/2026
    day = Number(match[1]); month = Number(match[2]); year = Number(match[3]);
  } else if ((match = value.match(/^(\d{1,2})(?:st|nd|rd|th)?[-\s]+([A-Za-z]{3,9})[-\s]+(\d{4})$/))) { // 28-Dec-2026 / 31st December 2026
    day = Number(match[1]);
    month = MONTHS[match[2].slice(0, 3).toLowerCase()] ?? 0;
    year = Number(match[3]);
  }
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) {
    return { iso: '9999-12-31', display: value };
  }
  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return { iso, display: `${day} ${MONTH_NAMES[month - 1]} ${year}` };
}

function normalise(raw: RawAssignment): AssignmentSubject {
  const due = parseDueDate(raw.dueDateDisplay || raw.dueDate);
  return {
    code: raw.code,
    fullName: raw.fullName,
    assignmentNo: raw.assignmentNo,
    semester: raw.semester,
    marks: raw.marks,
    dueDate: raw.dueDate,
    dueDateDisplay: due.display,
    dueDateIso: due.iso,
    route: raw.route,
    subtitle: raw.subtitle,
    sampleNotice: raw.sampleNotice,
    questionSections: raw.questionSections ?? [],
    solutionSections: raw.solutionSections ?? [],
    checklist: raw.checklist ?? [],
    variants: raw.variants ?? [],
    interactive: raw.interactive ?? {},
    keyAnswers: raw.keyAnswers ?? {},
  };
}

const RAW: RawAssignment[] = [
  cs614, cs502, cs601, cs403p, cs301, cs625, cs615, cs605, cs636, zoo513p, cs202, cs403, cs504, cs304, cs407, cs508, cs627, cs205, cs304p, cs406, pak522, cs521, cs306, cs401,
] as unknown as RawAssignment[];

/** All studio subjects, sorted by due date, then subject code. */
export const ASSIGNMENTS: AssignmentSubject[] = RAW
  .map(normalise)
  .sort((a, b) => a.dueDateIso.localeCompare(b.dueDateIso) || a.code.localeCompare(b.code));

export function getAssignmentBySlug(slug: string): AssignmentSubject | undefined {
  const wanted = (slug || '').trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  return ASSIGNMENTS.find((subject) => assignmentSlug(subject).toLowerCase() === wanted);
}

/**
 * Human display name for a stored variant name/filename.
 * "CS614-Assignment2-SAMPLE-01-navy-classic.docx" -> "01 Navy Classic"
 * "variant-01-iterative-while"                    -> "Variant 01 Iterative While"
 * "01 Navy Academic"                              -> "01 Navy Academic"
 */
export function variantDisplayName(variant: string, code?: string): string {
  let name = (variant || '').trim().replace(/\.(docx|cpp|pdf|html|zip|txt)$/i, '');
  if (code && name.toLowerCase().startsWith(code.toLowerCase())) {
    name = name.slice(code.length).replace(/^[-_\s]+/, '');
  }
  name = name
    .replace(/^assignment\s*2[-_\s]*/i, '')
    .replace(/sample[-_\s]*/gi, '')
    .replace(/variant[-_\s]*\d+[-_\s]*/gi, '')
    .replace(/^\d+[-_\s]*/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!name) return 'Classic';
  return name
    .split(' ')
    .map((word) => (/^\d+$/.test(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(' ');
}


export {
  ASSIGNMENT_SLUGS,
  ASSIGNMENT_STUDIOS,
  ASSIGNMENT_STUDIO_SLUGS,
  ASSIGNMENTS_HUB_SEO,
  assignmentSlug,
  assignmentHubSeo,
  assignmentSeo,
  assignmentStudioSeo,
  getAssignmentStudio,
} from './meta';
export type { AssignmentMeta, AssignmentSeo } from './meta';
