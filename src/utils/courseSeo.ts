// Shared course-page SEO builders (P1-4, mega audit 26 Dec 2026).
// Used by BOTH the prerenderer (scripts/prerender-routes.ts) and the
// runtime seoManager so hydration never rewrites the title/description
// to a different (longer, claim-heavier) form.
//
// Rules:
// - Title leads with the search intent students actually type
//   ("CS301 Past Papers 2026") and only promises categories that exist
//   for this course (count > 0). Never "Assignment 1 & 2 + GDB" for a
//   course with no assignment files.
// - Title ≤ 60 chars, description ≤ 160 chars (audit F-32/F-33).
// - Description carries the real unique-file count and one natural
//   Roman Urdu phrase (audit F-34: Roman Urdu targeting was zero).

export interface CourseTypeCounts {
  FINALTERM?: number;
  MIDTERM?: number;
  QUIZ?: number;
  MCQFILE?: number;
  HANDOUT?: number;
  ASSIGNMENT?: number;
  OTHER?: number;
}

export function buildCoursePageTitle(
  code: string,
  title: string,
  counts: CourseTypeCounts,
  prepQuestionCount = 0
): string {
  const finalCnt = counts.FINALTERM || 0;
  const midCnt = counts.MIDTERM || 0;
  const quizMcq = (counts.QUIZ || 0) + (counts.MCQFILE || 0);
  const handoutCnt = counts.HANDOUT || 0;
  const assignCnt = counts.ASSIGNMENT || 0;
  const total =
    finalCnt + midCnt + quizMcq + handoutCnt + assignCnt + (counts.OTHER || 0);

  let intent: string;
  if (total === 0 && prepQuestionCount > 0) {
    intent = `${code} Solved MCQs & Subjective 2026 – Prep Hub`;
  } else if (midCnt > 0 && finalCnt > 0) {
    intent = `${code} Past Papers 2026 – Solved Midterm & Final PDF`;
  } else if (midCnt > 0 || quizMcq > 0) {
    intent = `${code} Past Papers 2026 – Solved Midterm MCQs PDF`;
  } else if (finalCnt > 0) {
    intent = `${code} Past Papers 2026 – Solved Final Term PDF`;
  } else if (handoutCnt > 0) {
    intent = `${code} Handouts PDF 2026 – ${title}`;
  } else if (assignCnt > 0) {
    intent = `${code} Assignment Files 2026 – ${title}`;
  } else {
    intent = `${code} – ${title} Study Files`;
  }
  if (intent.length <= 60) return intent;
  // Long official titles: fall back to code + intent words only.
  const short = `${code} Past Papers 2026 – Solved Papers PDF`;
  return short.length <= 60 ? short : `${code} Past Papers 2026`;
}

export function buildCoursePageDescription(
  code: string,
  title: string,
  counts: CourseTypeCounts,
  uniqueFileCount: number,
  prepQuestionCount = 0
): string {
  const parts: string[] = [];
  if ((counts.MIDTERM || 0) > 0) parts.push('midterm papers');
  if ((counts.FINALTERM || 0) > 0) parts.push('final papers');
  if ((counts.QUIZ || 0) + (counts.MCQFILE || 0) > 0) parts.push('MCQ files');
  if ((counts.HANDOUT || 0) > 0) parts.push('handouts PDF');
  if ((counts.ASSIGNMENT || 0) > 0) parts.push('assignment files');

  let desc: string;
  if (uniqueFileCount > 0 && parts.length > 0) {
    desc = `${code} ${title}: ${uniqueFileCount} unique files — ${parts.join(', ')}. ${code} past papers download karein, free, no login.`;
  } else if (uniqueFileCount > 0) {
    desc = `${code} ${title}: ${uniqueFileCount} unique VU study files on MIHORA VU. ${code} past papers download karein, free, no login.`;
  } else if (prepQuestionCount > 0) {
    desc = `${code} ${title}: ${prepQuestionCount} solved Prep Hub questions — midterm MCQs and subjective Q&As readable on-page. Free, no login.`;
  } else {
    desc = `${code} ${title} on MIHORA VU: study guide, demo exam, reviews and Prep Hub packs for this Virtual University course. Free, no login.`;
  }
  if (desc.length <= 160) return desc;
  // Trim the category list first, then the title, never mid-word.
  const noCats = `${code} ${title}: ${uniqueFileCount} unique VU study files. ${code} past papers download karein, free, no login.`;
  if (noCats.length <= 160) return noCats;
  const codeOnly = `${code}: ${uniqueFileCount} unique VU study files — past papers, handouts and MCQs. ${code} past papers download karein, free.`;
  return codeOnly.length <= 160 ? codeOnly : codeOnly.slice(0, 157).trimEnd() + '…';
}

export function buildCourseKeywords(code: string, counts: CourseTypeCounts): string {
  const lower = code.toLowerCase();
  const kw = [
    `${lower} past papers`,
    `${lower} past papers 2026`,
    `${lower} past papers download`,
    `${lower} solved papers`,
    `${lower} midterm mcqs`,
    `${lower} final term papers`,
    `${lower} handouts pdf`,
    `${lower} mcqs bank`,
    `${lower} study guide`,
    `${lower} paper review`,
    `vu ${lower}`,
    `virtual university ${lower}`,
    // Roman Urdu long-tail (students search exactly like this).
    `${lower} ke past papers`,
    `${lower} solved past papers chahiye`,
    `${lower} midterm ki tayyari`
  ];
  if ((counts.ASSIGNMENT || 0) > 0) {
    kw.push(`${lower} assignment solution 2026`, `${lower} gdb solution`);
  }
  return kw.join(', ');
}
