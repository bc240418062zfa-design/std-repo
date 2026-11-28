// Phantom redirects — single source of truth for both the build-time
// prerender (scripts/prerender-routes.ts) and the SPA client-side
// fallback (src/pages/DocumentViewerPage.tsx, /doc/ slugs only).
//
// These are URLs Google remembers that have NO matching file in the
// 28,328-document archive (0 occurrences in public/sitemap-docs.xml),
// so they can never be fixed by prerendering a real page. They redirect
// to the closest genuine page instead:
//   - same-course, same-kind file where one exists (same author /
//     same material where identifiable),
//   - the course page where the course exists but no matching file does,
//   - the topical hub (/past-papers, /vu-handouts-pdf, /courses,
//     /midterm-prep) where no course file exists at all.
//
// DOC_REDIRECTS keys are /doc/ slugs; SITE_REDIRECTS keys are full
// from-paths for everything else (root-level legacy URLs, /q/ URLs,
// /auth/*, /subjects). GitHub Pages cannot do server-side 301s, so
// each gets a static instant-redirect page (meta refresh 0 + canonical).
//
// NEVER add these slugs/paths to public/sitemap-docs.xml — redirects
// are not content. A redirect must never shadow a real page: the
// prerender fails loudly if a from-slug ever collides with a real doc
// page or a from-path collides with a real site route.
export const DOC_REDIRECTS: Readonly<Record<string, string>> = {
  // PR #17 (28 Nov 2026): first 3 phantoms.
  'cs101-midterm-solved-past-papers-by-moaaz': '/doc/cs101-midterm-subjective-by-moaaz-pdf',
  'eng101-midterm-solved-past-papers-by-moaaz': '/doc/eng101-midterm-mcqs-solved-with-references-by-moaaz-pdf',
  'english-waec-past-questions-and-answers': '/past-papers',
  // Batch 2 (29 Nov 2026): GSC 404/5xx examples, runs 38/40/45/50/52.
  // ENG503 phantoms (run 38, 5xx examples): no eng503-midterm, quiz-5
  // or final-term-papers file exists; closest genuine ENG503 files.
  'eng503-midterm-pdf': '/doc/eng503-midterm-papers-compiled-by-shahnawaz-pdf',
  'eng503-midterm-papers': '/doc/eng503-midterm-papers-compiled-by-shahnawaz-pdf',
  'eng503-quiz-5-pdf': '/doc/eng503-quiz-04-pdf',
  'eng503-final-term-papers': '/doc/eng503-final-term-compiled-by-shahnawaz-ch-2-docx',
  'eng503-midterm-solved-papers': '/doc/eng503-midterm-papers-compiled-by-shahnawaz-pdf',
  'eng503-midterm-past-papers': '/doc/eng503-midterm-papers-compiled-by-shahnawaz-pdf',
  // Run 40: no near match for edu202 (no EDU202 files or course) or
  // acc501-quiz-1-2024 (the quiz-1-to-20 file is the closest ACC501
  // quiz). MGT101 has no mid-term files at all — course page is the hub.
  'edu202-lecture-handouts-pdf-2': '/vu-handouts-pdf',
  'acc501-quiz-1-2024-solved-pdf': '/doc/acc501-quiz-1-to-20-solved-conf-by-virtualustaad-blogspot-com-pdf',
  'eco401-mcqs-for-final-term-2023-1-pdf': '/doc/eco401-mcqs-vuanswer-com-pdf',
  'mgt-101-mid-term-solved-papers-2022-2-pdf': '/courses/mgt101',
  'cs201-final-term-papers-2023-pdf': '/doc/cs201-final-term-papers-by-waqar-file-1-pdf',
  'cs201-mid-term-papers-2023-pdf': '/doc/cs201-midterm-current-paper-2023-pdf',
  'sta301-handouts-pdf-1': '/doc/sta301-handouts-1-pdf',
  'phy101-handouts-pdf-1': '/doc/phy101-complete-handouts-1-pdf',
  'mgt101-mid-term-solved-papers-by-hamza-pdf': '/courses/mgt101',
  'bt301-mega-file-for-final-term-2022-pdf': '/doc/bt301-final-term-file-by-asmat-khan-naizi-pdf',
  // Run 45: no "arsh-mughal" slugs anywhere; no CIT303 files or course.
  'cs101-mid-term-solved-papers-mega-file-by-arsh-mughal-pdf-2': '/doc/cs101-solved-mcqs-mega-file-for-mid-term-papers-with-115-pages-www-vuhelpinghands-blogspot-c-pdf',
  'cit303-lecture-5-lecture-6-lecture-7-part-2-mcqs-ppt': '/midterm-prep',
  // Run 50: ACC501 assignment mega-files; the dated jpg has no match.
  'acc501-mid-term-solved-papers-mega-file-docx': '/doc/acc501-midterm-solved-mcqs-mega-file-with-reference-by-shahzad-pdf',
  'acc501-final-term-solved-papers-mega-file-docx': '/doc/acc501-final-term-file-1-solved-by-hadi-pdf',
  '2016-07-07-07-36-05-jpg': '/midterm-prep',
  // Run 52: MGT613 has a course page but zero files — course page hub.
  'cs201-short-questions-important-short-questions-1': '/doc/cs201-final-term-short-notes-1-pdf',
  'pak301-final-terms-solved-papers-for-final-term-pdf': '/doc/pak301-solved-final-term-papers-docx',
  'mth101-lecture-1-to-15-mid-term-solved-papers-by-hadi-ali-pdf': '/doc/mth101-final-term-file-1-solved-by-team-hadi-pdf',
  'phy101-final-term-solved-papers-by-moaaaz-pdf': '/doc/phy101-final-term-solved-papers-pdf',
  'eng201-mcqs-solved-2010-2011-for-midterm-doc': '/doc/eng201-midterm-mcqs-solved-with-references-by-moaaz-1-pdf',
  'mgt613-past-papers-solved-by-moazzam-docx': '/courses/mgt613',
  'mcm301-short-notes-lecture-23-to-45-by-samra-siddiqui-pdf': '/doc/mcm301-lec-23-45-finlterm-quiz-pdf',
  'sta301-handouts-lecture-1-to-45-pdf': '/doc/sta301-handouts-1-pdf',
  'edu201-final-term-papers-2017-pdf': '/doc/edu201-final-term-solved-pdf',
  'pak301-mcqs-solved-by-moazzam-mirza-pdf': '/doc/pak301-mcqs-solved-pdf'
};

// Non-/doc/ phantom paths (full from-paths, leading slash). Same rules
// as DOC_REDIRECTS; emitted at dist/<from-path>/index.html.
export const SITE_REDIRECTS: Readonly<Record<string, string>> = {
  // Run 35: root-level legacy ECO201 lecture PDFs. ECO201 has no files
  // in the archive and no course page — the study hub is the fallback.
  '/eco-201-lecture-06-pdf': '/midterm-prep',
  '/eco-201-lecture-07-pdf': '/midterm-prep',
  '/eco-201-lecture-08-pdf': '/midterm-prep',
  '/eco-201-lecture-09-pdf': '/midterm-prep',
  '/eco-201-lecture-10-pdf': '/midterm-prep',
  '/eco-201-lecture-11-pdf': '/midterm-prep',
  // Run 44: /q/ fundamentals pages from the forked-template era. No
  // such routes or sitemap entries exist; the courses catalog is the
  // closest subject index.
  '/q/a-level-english-language-fundamentals/': '/courses',
  '/q/a-level-maths-fundamentals/': '/courses',
  '/q/a-level-chemistry-fundamentals/': '/courses',
  '/q/a-level-physics-fundamentals/': '/courses',
  '/q/gcse-biology-fundamentals/': '/courses',
  '/q/igcse-chemistry-fundamentals/': '/courses',
  '/q/a-level-economics-fundamentals/': '/courses',
  '/q/gcse-maths-fundamentals/': '/courses',
  '/q/igcse-english-language-fundamentals/': '/courses',
  '/q/igcse-maths-fundamentals/': '/courses',
  // Run 44: legacy auth/subjects routes from the forked template. The
  // site has no sign-in and no /subjects route; home / catalog instead.
  '/auth/sign-in': '/',
  '/auth/sign-up': '/',
  '/auth/reset': '/',
  '/auth/callback': '/',
  '/subjects': '/courses'
};

export function getDocRedirectTarget(slug: string): string | null {
  if (!slug) return null;
  return DOC_REDIRECTS[slug.trim().toLowerCase()] ?? null;
}
