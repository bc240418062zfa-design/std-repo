// Phantom redirects — single source of truth for both the build-time
// prerender (scripts/prerender-routes.ts) and the SPA client-side
// fallback (src/pages/DocumentViewerPage.tsx, /doc/ slugs only).
//
// These are URLs Google remembers that have NO matching file in the
// 28,328 document-page archive (0 occurrences in public/sitemap-docs.xml),
// so they can never be fixed by prerendering a real page. They redirect
// to the closest genuine page instead:
//   - same-course, same-kind file where one exists (same author /
//     same material where identifiable),
//   - the course page where the course exists but no matching file does,
//   - the topical hub (/past-papers, /vu-handouts-pdf, /courses,
//     /prep-hub) where no course file exists at all.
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
  'cit303-lecture-5-lecture-6-lecture-7-part-2-mcqs-ppt': '/prep-hub',
  // Run 50: ACC501 assignment mega-files; the dated jpg has no match.
  'acc501-mid-term-solved-papers-mega-file-docx': '/doc/acc501-midterm-solved-mcqs-mega-file-with-reference-by-shahzad-pdf',
  'acc501-final-term-solved-papers-mega-file-docx': '/doc/acc501-final-term-file-1-solved-by-hadi-pdf',
  '2016-07-07-07-36-05-jpg': '/prep-hub',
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
  'pak301-mcqs-solved-by-moazzam-mirza-pdf': '/doc/pak301-mcqs-solved-pdf',
  // Batch 2 addendum (29 Nov 2026): 10 NEW GSC 404 examples, rotated in
  // after PR #18 was pushed. Each re-verified live 404 + 0 occurrences
  // in the 28,328 document-page archive before mapping.
  // ACC501 mid-term papers: closest genuine ACC501 midterm file.
  'acc501-mid-term-papers-17-pdf': '/doc/acc501-midterm-solved-mcqs-mega-file-with-reference-by-shahzad-pdf',
  // MGT401 has zero files in the archive (course page exists) — hub.
  'mgt401-handouts-2018-2019-final-term-pdf': '/courses/mgt401',
  // STA301 final-term papers: closest genuine STA301 final-term file.
  'sta301-final-term-papers-2017-pdf': '/doc/sta301-final-term-file-1-solved-by-team-hadi-pdf',
  // ACC501 has no assignment files at all — the assignment-solutions hub.
  'acc501-assignmnet-no-2-spring-2020-solution-by-umer-pdf': '/vu-assignment-solution-2026',
  // MTH301 mid-term solved papers: closest genuine MTH301 midterm file.
  'mth301-mid-term-solved-papers-pdf': '/doc/mth301-midterm-subjective-paper-vusolutionpoint-com-pdf',
  // CS601 final-term papers: closest genuine CS601 final-term file.
  'cs601-final-term-papers-2017-pdf': '/doc/cs601-final-term-file-1-solved-by-team-hadi-pdf',
  // MGT503 grand quiz: exact-kind match (same title, solved file).
  'mgt503-grand-quiz-file-solved-by-zahin': '/doc/mgt503-grand-quiz-solved-pdf',
  // CS619 final project list: same-title file in the archive.
  'cs619-final-project-list-of-project-pdf': '/doc/cs619-final-project-list-eays-project-list-03095153290-converted-pdf',
  // CS101 mid-term papers: no 2017 file exists — generic CS101 midterm file.
  'cs101-mid-term-papers-2017-pdf': '/doc/cs101-midterm-file-1-solved-by-team-hadi-pdf',
  // ECO401 handouts: the canonical ECO401 handouts file (lectures 1-45).
  'eco401-handouts-2017-pdf': '/doc/eco401-handouts-1-45-pdf',
  // Batch 3 addendum (29 Nov 2026): 10 NEW GSC 404 examples, rotated in
  // after batch 2. Each re-verified live 404 + 0 occurrences in the
  // 28,328 document-page archive before mapping.
  // EDU201 midterm papers: the preparation mega file is the closest
  // collection of EDU201 midterm papers.
  'edu201-midterm-papers-2023-solved-by-usman-sani-pdf': '/doc/edu201-midterm-preparation-mega-file-pdf',
  // CS101 midterm grand quiz: no midterm grand-quiz file exists — the
  // generic CS101 grand-quiz file is the closest match.
  'cs101-midterm-grand-quiz-questions-pdf': '/doc/cs101-grand-quiz-1-pdf',
  // CS201 midterm grand quiz: exact-kind match (same title, 2020 file).
  'cs201midterm-grand-quiz-question-pdf': '/doc/cs201-midterm-grand-quiz-2020-docx',
  // MCM301 midterm paper: closest genuine MCM301 midterm file.
  'mcm301-midterm-paper-2023-by-waqas-ahmad-pdf': '/doc/mcm301-midterm-file-1-solved-by-team-hadi-pdf',
  // MTH101 midterm grand quiz: no midterm grand-quiz file exists — the
  // generic MTH101 grand-quiz file is the closest match.
  'mth101-midterm-grand-quiz-solved-pdf': '/doc/mth101-grand-quiz-pdf',
  // CS302 midterm past papers: the solved-MCQs file is the closest
  // topical match ("past papers solved").
  'cs302-midterm-past-papers-solved-pdf': '/doc/cs302-midterm-solved-mcqs-by-moaaz-and-asad-pdf',
  // MTH202 midterm grand quiz: closest genuine MTH202 grand-quiz file.
  'mth202-midterm-grand-quiz-solved-by-vu-answer-pdf': '/doc/mth202-grand-quiz-by-junaid-pdf',
  // MGT211 final-term papers + MCQs: the solved-MCQs file covers both.
  'mgt211-final-term-papers-and-mcqs-pdf': '/doc/mgt211-final-term-solved-mcqs-file-pdf',
  // ENG101 solved mid-term quizzes: closest genuine solved ENG101 quiz.
  'eng101-solved-quizzes-mid-term-by-arshian-ali-pdf': '/doc/eng101-quiz-1-solved-by-asfand-yarr-pdf',
  // ECO401 grand quiz: exact-kind match (same title).
  'eco401-grand-quiz-2023-pdf': '/doc/eco401-grand-quiz-pdf',
  // Batch 5 addendum (29 Nov 2026): 3 NEW GSC 404 examples. Each
  // re-verified live 404 + 0 occurrences in the 28,328 document-page archive
  // before mapping; every target is present in the archive.
  // CS502 final-term paper: same-course final-term file by Team Hadi.
  'cs502-final-term-paper-solved-by-kainat-moiz-muhammad-ali-imran-jabbar-and-maryam-khan-pdf': '/doc/cs502-final-term-file-1-solved-by-team-hadi-pdf',
  // CS615 final-term past papers: same-course final-term papers file.
  'cs615-past-papers-final-term-2021-solved-by-mehboob-ali-pdf': '/doc/cs615-final-term-papers-by-waqar-file-1-pdf',
  // CS401 mid-term past papers: exact-kind match (same title).
  'cs401-mid-term-past-papers-solved-by-moaz-and-ch-muammar-hayat-1-pdf': '/doc/cs401-mid-term-past-papers-solved-pdf',
  // Batch 6 addendum (29 Nov 2026): 9 NEW GSC 404 examples, rotated in
  // during watchdog run 85. Each re-verified live 404 + 0 occurrences in
  // the 28,328 document-page archive before mapping; every target is live 200.
  // The 10th rotated example, sta301-handouts-pdf, is REAL (live 200,
  // 1 archive occurrence) — not a phantom, no redirect. All targets
  // present in the archive except the CS201 hub fallback below.
  // CS401 final-term mega file: same-course final-term file by Team Hadi.
  'cs401-final-term-solved-papers-mega-file-pdf': '/doc/cs401-final-term-file-1-solved-by-team-hadi-pdf',
  // MGT503 grand quiz 2020-2021: exact-kind match (same title, solved).
  'mgt503-grand-quiz-solved-2020-2021-pdf': '/doc/mgt503-grand-quiz-solved-pdf',
  // CS403 quiz 2: exact quiz-2 file.
  'cs403-quiz-2-pdf': '/doc/cs403-quiz-2-by-vu-topper-rm-pdf',
  // MTH101 lecture 39: no lecture-39 file exists — the lectures 23-45
  // practice file covers lecture 39.
  'mth101-lecture-39-pdf': '/doc/mth101-practice-qs-solutions-lectures-23-to-45-pdf',
  // CS401 assignments: the only CS401 assignment file in the archive.
  'cs401-assignments-solved-pdf': '/doc/cs401-assignment-solution-1-spring-2022-by-learning4help-waqas-pdf',
  // CS302 lecture 14: no lecture-14 file exists — the lectures 1-45
  // handouts cover lecture 14.
  'cs302-lecture-14-jpg-1': '/doc/cs302-digital-logic-and-design-handouts-1-45-lectures-pdf',
  // ECO401 grand quiz 2021: exact-kind match (same title).
  'eco401-grand-quiz-solved-2021-pdf-5': '/doc/eco401-grand-quiz-pdf',
  // BT302 quiz 4: no quiz-4 file exists (quizzes 1-3 only) — the
  // nearest numbered quiz, same kind.
  'bt302-quiz-4-pdf': '/doc/bt302-quiz-3-pdf',
  // CS201 assignment 2: zero CS201 assignment files in the archive —
  // the assignment-solutions hub (same precedent as the ACC501
  // assignment phantom in batch 2 addendum).
  'cs201-assignment-2-solution-spring-2020-pdf': '/vu-assignment-solution-2026',
  // Batch 13 addendum (30 Nov 2026): 14 NEW GSC 404/5xx examples, rotated in
  // during watchdog run 104 — fresh /doc/ slugs in legacy WordPress
  // hyphenated style. Each re-verified live 404 + 0 occurrences in the
  // 28,328 document-page archive before mapping; every target is live 200.
  // MTH242 does not exist in the catalog and has zero files in the
  // archive, so both MTH242 phantoms fall back to the midterm hub.
  // MGT501 / MGT402 are in the catalog but have no midterm / handouts
  // file, so those fall back to their course pages.
  // mcqs-for-subject-mathematics: no single course — the MCQs bank hub.
  'mcqs-for-subject-mathematics': '/mcqs',
  // MTH242 quiz 6: no MTH242 course or file exists — midterm hub.
  'quiz-6-mth-242': '/prep-hub',
  // MTH301 mid-term solved paper: the only MTH301 midterm paper file.
  'mth-301-mid-term-solved-paper': '/doc/mth301-midterm-subjective-paper-vusolutionpoint-com-pdf',
  // MGT502 mid-term paper: solved MGT502 midterm file 1 (closer than the
  // suggested quiz file — a midterm paper, not a quiz).
  'mgt-502-mid-term-paper': '/doc/mgt502-midterm-file-1-solved-by-team-hadi-pdf',
  // MGT501 mid-term paper: no MGT501 midterm file exists — course page.
  'mgt-501-mid-term-paper': '/courses/mgt501',
  // ENG501 mid-term paper: solved ENG501 midterm file 1.
  'eng-501-mid-term-paper': '/doc/eng501-midterm-file-1-solved-by-team-hadi-pdf',
  // CS201 mid-term paper: solved CS201 midterm file 1.
  'cs-201-mid-term-paper': '/doc/cs201-midterm-file-1-solved-by-team-hadi-pdf',
  // STA301 mid-term paper: solved STA301 midterm file 1.
  'sta-301-mid-term-paper': '/doc/sta301-midterm-file-1-solved-by-team-hadi-pdf',
  // MTH242 final-term solved paper: no MTH242 course or file — midterm hub.
  'mth-242-final-term-solved-paper': '/prep-hub',
  // STA301 final-term solved paper: solved STA301 final-term file 1.
  'sta-301-final-term-solved-paper': '/doc/sta301-final-term-file-1-solved-by-team-hadi-pdf',
  // ENG503 lecture handouts: the only ENG503 handouts file in the archive.
  'eng-503-lecture-handouts': '/doc/eng503-handouts-by-ms-pdf',
  // MGT211 mid-term solved papers: solved MGT211 midterm file 1.
  'mgt-211-mid-term-solved-papers': '/doc/mgt211-midterm-file-1-solved-by-team-hadi-1-pdf',
  // MGT402 lecture handouts: no MGT402 handouts file exists — course page.
  'mgt-402-lecture-handouts': '/courses/mgt402',
  // ACC501 mid-term solved papers: ACC501 midterm solved mega file
  // (same target used for ACC501 phantoms in batches 1–2).
  'acc-501-mid-term-solved-papers': '/doc/acc501-midterm-solved-mcqs-mega-file-with-reference-by-shahzad-pdf',
  // Batch 18 addendum (30 Nov 2026): GSC examples rotated (watchdog
  // run 126) to a NEW school-level chapter-notes class — /doc/
  // <subject>-notes/chapter-N-<topic> URLs (10 fresh 404 examples +
  // 8 5xx examples). All 18 verified live 404. Archive check: ZERO
  // hits in sitemap-docs.xml for chemistry-notes, physics-notes,
  // biology-notes, pak-studies-notes, english-notes and math-11-notes,
  // and 0 hits for every chapter topic (electrochemistry,
  // circular-motion, biological-molecules, partial-fractions,
  // number-systems, quadratic-equations, trigonometry, matrices,
  // determinants, fundamentals-of-chemistry, historical-background,
  // geography-of-pakistan, economy-of-pakistan, prose, poetry). The
  // 27 "chapter-" hits in the archive are all VU course files (CS302,
  // CS401, CS601, ECO401, ISL201, PAK301, ZOO101) — unrelated. These
  // are Class-11 school chapter notes; the site is a VU-only bank
  // with no school-level course, file or hub, so per the batch-13
  // MTH242 precedent (no course / no file -> /midterm-prep) all 18
  // map to /midterm-prep, the study-materials hub. Keys carry the
  // nested <subject>-notes/chapter-N-<topic> path (no trailing slash),
  // matching the exact GSC URL form; the prerender emits them as
  // dist/doc/<subject>-notes/chapter-N-<topic>/index.html.
  'chemistry-notes/chapter-7-electrochemistry': '/prep-hub',
  'physics-notes/chapter-5-circular-motion-and-gravitation': '/prep-hub',
  'biology-notes/chapter-2-biological-molecules': '/prep-hub',
  'pak-studies-notes/chapter-2-historical-background-of-pakistan': '/prep-hub',
  'pak-studies-notes/chapter-5-history-and-culture-of-islam': '/prep-hub',
  'pak-studies-notes/chapter-8-economy-of-pakistan': '/prep-hub',
  'chemistry-notes/chapter-1-fundamentals-of-chemistry': '/prep-hub',
  'pak-studies-notes/chapter-7-geography-of-pakistan': '/prep-hub',
  'english-notes/chapter-4-prose': '/prep-hub',
  'english-notes/chapter-5-poetry': '/prep-hub',
  'math-11-notes/chapter-5-partial-fractions': '/prep-hub',
  'math-11-notes/chapter-1-number-systems': '/prep-hub',
  'math-11-notes/chapter-2-sets-functions-and-groups': '/prep-hub',
  'math-11-notes/chapter-3-matrices-and-determinants': '/prep-hub',
  'math-11-notes/chapter-4-quadratic-equations': '/prep-hub',
  'math-11-notes/chapter-6-basic-statistics': '/prep-hub',
  'math-11-notes/chapter-7-introduction-to-trigonometry': '/prep-hub',
  'math-11-notes/chapter-8-projection-of-a-side-of-a-triangle': '/prep-hub',
  // Batch 20 /doc/ forms (30 Nov 2026): the SAME 9 slugs as the
  // batch-20 SITE entries below, as /doc/ slugs. GSC's actual 404
  // examples are the /doc/ forms (all 10 examples in the watchdog's
  // GSC read are https://study.mihora.tech/doc/... URLs) — the root
  // forms alone would leave the /doc/ forms 404. Same targets as the
  // SITE entries. NOT included: cs411-...-pdf-3, which is a real page
  // (live 200).
  'cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-4': '/doc/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf',
  'cs615-grand-quiz-fall-2021-by-naaz-ishaq-pdf': '/doc/cs615-grand-quiz-solved-2020-pdf',
  'cs615-grand-quiz-fall-2021-by-naaz-ishaq-pdf-1': '/doc/cs615-grand-quiz-solved-2020-pdf',
  'cs607-grand-quiz-mcqs-solved-spring-2021-by-riz-mughal-pdf': '/doc/cs607-grand-quiz-spring-2021-solved-by-riz-mughal-pdf',
  'cs607-grand-quiz-mcqs-solved-spring-2021-by-riz-mughal-pdf-1': '/doc/cs607-grand-quiz-spring-2021-solved-by-riz-mughal-pdf',
  'cs601-final-terms-solved-papers-pdf': '/past-papers',
  'cs601-final-terms-solved-papers-pdf-1': '/past-papers',
  'isl202-midterm-papers-2022-3-pdf': '/doc/isl202-midterm-2022-pdf',
  'acc501-mid-term-papers-2023-pdf': '/doc/acc501-mid-term-preparation-file-pdf'
};

// Non-/doc/ phantom paths (full from-paths, leading slash). Same rules
// as DOC_REDIRECTS; emitted at dist/<from-path>/index.html.
export const SITE_REDIRECTS: Readonly<Record<string, string>> = {
  // Current Reviews section alias (14 Dec 2026): canonical stays
  // /midterm-reviews for SEO; this is an instant-redirect page only,
  // deliberately NOT in any sitemap.
  '/current-reviews': '/midterm-reviews',
  // Wave A (17 Dec 2026): dead high-traffic URLs (GSC 15 Dec: EDU407
  // past paper 23 clicks, BIO101 past paper 16, /vu-assignment/ 13).
  '/vu-assignment': '/vu-assignment-solution-2026/',
  '/past-papers/edu407': '/courses/edu407/',
  '/past-papers/bio101': '/courses/bio101/',
  '/edu407-past-papers': '/courses/edu407/',
  '/bio101-past-papers': '/courses/bio101/',
  // Run 35: root-level legacy ECO201 lecture PDFs. ECO201 has no files
  // in the archive and no course page — the study hub is the fallback.
  '/eco-201-lecture-06-pdf': '/prep-hub',
  '/eco-201-lecture-07-pdf': '/prep-hub',
  '/eco-201-lecture-08-pdf': '/prep-hub',
  '/eco-201-lecture-09-pdf': '/prep-hub',
  '/eco-201-lecture-10-pdf': '/prep-hub',
  '/eco-201-lecture-11-pdf': '/prep-hub',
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
  '/subjects': '/courses',
  // Batch 4 addendum (29 Nov 2026): phantom calculator family from GSC
  // 404/5xx examples (watchdog run 68). No such routes, pages or
  // sitemap entries exist anywhere in the app. All verified live 404
  // before mapping; every one points at /gpa-calculator, the closest
  // genuine calculator page on the site.
  // /4x4-calculator/ family (10 URLs: base + 9 sub-paths).
  '/4x4-calculator/': '/gpa-calculator',
  '/4x4-calculator/calculate/': '/gpa-calculator',
  '/4x4-calculator/cost/': '/gpa-calculator',
  '/4x4-calculator/examples/': '/gpa-calculator',
  '/4x4-calculator/formula/': '/gpa-calculator',
  '/4x4-calculator/method/': '/gpa-calculator',
  '/4x4-calculator/steps/': '/gpa-calculator',
  '/4x4-calculator/uses/': '/gpa-calculator',
  '/4x4-calculator/with-3x3/': '/gpa-calculator',
  '/4x4-calculator/with-steps/': '/gpa-calculator',
  // /average-calculator/ family (10 URLs: base + 9 sub-paths).
  '/average-calculator/': '/gpa-calculator',
  '/average-calculator/calculate/': '/gpa-calculator',
  '/average-calculator/cost/': '/gpa-calculator',
  '/average-calculator/examples/': '/gpa-calculator',
  '/average-calculator/formula/': '/gpa-calculator',
  '/average-calculator/method/': '/gpa-calculator',
  '/average-calculator/steps/': '/gpa-calculator',
  '/average-calculator/uses/': '/gpa-calculator',
  '/average-calculator/with-3x3/': '/gpa-calculator',
  '/average-calculator/with-steps/': '/gpa-calculator',
  // Batch 7 addendum (29 Nov 2026): NEW phantom path class from GSC
  // 404/5xx examples (watchdog run 90). /download/<slug>/ never existed
  // as a route (no such route in src/, 0 entries in sitemap-docs.xml),
  // but Google crawled real files under it. Every slug below is a real
  // file (live 200 under /doc/), so each maps 1:1 to its /doc/ page —
  // same slug, /doc/ prefix. All 21 re-verified live 404 under
  // /download/ + live 200 under /doc/ + present in the 28,328-file
  // archive before mapping. Explicit entries (PR #17 pattern) because
  // only a prerendered page returns HTTP 200 + meta refresh — a
  // client-side prefix rule cannot fix the 404 status GitHub Pages
  // returns for unknown paths, so it could not satisfy Google's
  // validation. Future rotated /download/ examples get mapped the same
  // way in later batches.
  // 404 set (the "original 10" /doc/ slugs, last crawled Nov 25).
  '/download/eng515-quiz-2-pdf-2/': '/doc/eng515-quiz-2-pdf-2',
  '/download/cs101-lecture-no-108-to-115-pdf/': '/doc/cs101-lecture-no-108-to-115-pdf',
  '/download/zoo503-complete-solution-by-antagonist-pdf/': '/doc/zoo503-complete-solution-by-antagonist-pdf',
  '/download/bt302-m-c-q-s-mega-file-by-biotech-brainy-bunch-1-1-pdf/': '/doc/bt302-m-c-q-s-mega-file-by-biotech-brainy-bunch-1-1-pdf',
  '/download/sta641-all-quiz-pdf/': '/doc/sta641-all-quiz-pdf',
  '/download/cs301-final-term-mcq-s-by-sparrows-0-done-pdf/': '/doc/cs301-final-term-mcq-s-by-sparrows-0-done-pdf',
  '/download/phy101-grand-quiz-solved-spring-2021-by-riz-mughal-pdf/': '/doc/phy101-grand-quiz-solved-spring-2021-by-riz-mughal-pdf',
  '/download/bif501-quiz-1-fall-21-pdf-2/': '/doc/bif501-quiz-1-fall-21-pdf-2',
  '/download/eng510-quizzes-for-finals-1-pdf-2/': '/doc/eng510-quizzes-for-finals-1-pdf-2',
  '/download/eng510-collection-of-assessmnets-by-maha-malik-pdf-2/': '/doc/eng510-collection-of-assessmnets-by-maha-malik-pdf-2',
  // 5xx set (run-41 set, last crawled Nov 23-24; 11th eng503-treasure
  // included — all now return 404 under /download/, not 5xx).
  '/download/edu201-midterm-exam-pdf/': '/doc/edu201-midterm-exam-pdf',
  '/download/eco401-final-term-papers-06-pdf/': '/doc/eco401-final-term-papers-06-pdf',
  '/download/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc/': '/doc/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc',
  '/download/mgt-2-png/': '/doc/mgt-2-png',
  '/download/question013-jpg-10/': '/doc/question013-jpg-10',
  '/download/cs201-handwritten-short-notes-vuanswer-com-handwritten-pdf/': '/doc/cs201-handwritten-short-notes-vuanswer-com-handwritten-pdf',
  '/download/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3/': '/doc/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3',
  '/download/bt401-mega-file-for-mid-term-2022-pdf/': '/doc/bt401-mega-file-for-mid-term-2022-pdf',
  '/download/eng502-handouts-final-reviewed-pdf/': '/doc/eng502-handouts-final-reviewed-pdf',
  '/download/eng511-quizzes-for-finals-1-pdf/': '/doc/eng511-quizzes-for-finals-1-pdf',
  '/download/eng503-treasure-pdf/': '/doc/eng503-treasure-pdf',
  // Batch 8 addendum (29 Nov 2026): 10 NEW root-level phantom URLs
  // from GSC 404 examples (watchdog run 96, first rotation change since
  // runs 79-95 showed the original 10 /doc/ slugs). All 10 re-verified
  // live 404 + archive counts checked before mapping; every target is
  // live 200. 2 have an exact /doc/ counterpart (PHY101, MTH301);
  // the other 8 have 0 archive occurrences.
  // Assignments sitemap file: the assignments guide is the closest
  // genuine assignments page (no such sitemap file exists).
  '/sitemap-assignments.xml': '/assignment-guide',
  // MTH202 midterm papers: same-course midterm solved-MCQs file.
  '/mth202-midterm-papers-pdf/': '/doc/mth202-midterm-solved-mcqs-by-junaid-pdf',
  // PHY101 final-term solved papers: exact file in the archive.
  '/phy101-final-term-solved-papers-pdf/': '/doc/phy101-final-term-solved-papers-pdf',
  // VU knowledge base: no such page or course — the study hub fallback
  // (same precedent as the ECO201 root-level phantoms).
  '/vu-knowledge-base-pdf/': '/prep-hub',
  // ENG101 handwritten notes: no handwritten file exists — the
  // ENG101 final-term notes file is the closest notes file.
  '/eng101-handwritten-notes-pdf/': '/doc/eng101-final-term-notes-pdf',
  // EDU101 lecture 1 notes: no lecture-1 file exists — the EDU101
  // handouts file covers the lecture notes.
  '/edu-101-lecture-1-notes-pdf/': '/doc/edu101-handouts-pdf-pdf',
  // MTH301 MCQs solved: exact file in the archive.
  '/mth301-mcqs-solved-pdf/': '/doc/mth301-mcqs-solved-pdf',
  // MGT301 lecture 20: no lecture file exists — the MGT301 handouts
  // file covers the lecture material.
  '/mgt301-lecture-20-pdf/': '/doc/mgt301-handouts-pdf',
  // BIO101 final-term papers: the Team Hadi final-term file 1 is the
  // canonical BIO101 final-term papers file.
  '/bio-101-final-term-papers-pdf/': '/doc/bio101-final-term-file-1-solved-by-team-hadi-pdf',
  // ECO401 past papers: the final-term past-papers mega file.
  '/eco-401-past-papers-pdf/': '/doc/eco401-final-term-past-papers-mega-file-pdf',
  // Batch 9 addendum (29 Nov 2026): 21 /view-pdf/ phantom URLs from
  // GSC 404/5xx examples (watchdog run 98) — the same 21 slugs as
  // batch 7 (/download/), now under a new legacy /view-pdf/ prefix
  // that never existed as a route. All 21 re-verified live 404 under
  // /view-pdf/ + live 200 under /doc/ before mapping; each maps 1:1
  // to its /doc/<same-slug> page.
  // 404 set (the "original 10" /doc/ slugs, last crawled Nov 25).
  '/view-pdf/eng515-quiz-2-pdf-2/': '/doc/eng515-quiz-2-pdf-2',
  '/view-pdf/cs101-lecture-no-108-to-115-pdf/': '/doc/cs101-lecture-no-108-to-115-pdf',
  '/view-pdf/zoo503-complete-solution-by-antagonist-pdf/': '/doc/zoo503-complete-solution-by-antagonist-pdf',
  '/view-pdf/bt302-m-c-q-s-mega-file-by-biotech-brainy-bunch-1-1-pdf/': '/doc/bt302-m-c-q-s-mega-file-by-biotech-brainy-bunch-1-1-pdf',
  '/view-pdf/sta641-all-quiz-pdf/': '/doc/sta641-all-quiz-pdf',
  '/view-pdf/cs301-final-term-mcq-s-by-sparrows-0-done-pdf/': '/doc/cs301-final-term-mcq-s-by-sparrows-0-done-pdf',
  '/view-pdf/phy101-grand-quiz-solved-spring-2021-by-riz-mughal-pdf/': '/doc/phy101-grand-quiz-solved-spring-2021-by-riz-mughal-pdf',
  '/view-pdf/bif501-quiz-1-fall-21-pdf-2/': '/doc/bif501-quiz-1-fall-21-pdf-2',
  '/view-pdf/eng510-quizzes-for-finals-1-pdf-2/': '/doc/eng510-quizzes-for-finals-1-pdf-2',
  '/view-pdf/eng510-collection-of-assessmnets-by-maha-malik-pdf-2/': '/doc/eng510-collection-of-assessmnets-by-maha-malik-pdf-2',
  // 5xx set (run-41 set, last crawled Nov 23-24; all now return 404
  // under /view-pdf/, not 5xx).
  '/view-pdf/edu201-midterm-exam-pdf/': '/doc/edu201-midterm-exam-pdf',
  '/view-pdf/eco401-final-term-papers-06-pdf/': '/doc/eco401-final-term-papers-06-pdf',
  '/view-pdf/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc/': '/doc/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc',
  '/view-pdf/mgt-2-png/': '/doc/mgt-2-png',
  '/view-pdf/question013-jpg-10/': '/doc/question013-jpg-10',
  '/view-pdf/cs201-handwritten-short-notes-vuanswer-com-handwritten-pdf/': '/doc/cs201-handwritten-short-notes-vuanswer-com-handwritten-pdf',
  '/view-pdf/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3/': '/doc/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3',
  '/view-pdf/bt401-mega-file-for-mid-term-2022-pdf/': '/doc/bt401-mega-file-for-mid-term-2022-pdf',
  '/view-pdf/eng502-handouts-final-reviewed-pdf/': '/doc/eng502-handouts-final-reviewed-pdf',
  '/view-pdf/eng511-quizzes-for-finals-1-pdf/': '/doc/eng511-quizzes-for-finals-1-pdf',
  '/view-pdf/eng503-treasure-pdf/': '/doc/eng503-treasure-pdf',
  // Batch 10 addendum (29 Nov 2026): the "original 10" /doc/ slugs
  // as ROOT-level URLs from GSC 404 examples (watchdog run 99) — no
  // /doc/ prefix. All 10 re-verified live 404 at root level + live
  // 200 under /doc/ before mapping; each maps 1:1 to its /doc/
  // <same-slug> page (their /download/ and /view-pdf/ variants were
  // already mapped in batches 7 and 9; the root-level form was not).
  '/eng515-quiz-2-pdf-2/': '/doc/eng515-quiz-2-pdf-2',
  '/cs101-lecture-no-108-to-115-pdf/': '/doc/cs101-lecture-no-108-to-115-pdf',
  '/zoo503-complete-solution-by-antagonist-pdf/': '/doc/zoo503-complete-solution-by-antagonist-pdf',
  '/bt302-m-c-q-s-mega-file-by-biotech-brainy-bunch-1-1-pdf/': '/doc/bt302-m-c-q-s-mega-file-by-biotech-brainy-bunch-1-1-pdf',
  '/sta641-all-quiz-pdf/': '/doc/sta641-all-quiz-pdf',
  '/cs301-final-term-mcq-s-by-sparrows-0-done-pdf/': '/doc/cs301-final-term-mcq-s-by-sparrows-0-done-pdf',
  '/phy101-grand-quiz-solved-spring-2021-by-riz-mughal-pdf/': '/doc/phy101-grand-quiz-solved-spring-2021-by-riz-mughal-pdf',
  '/bif501-quiz-1-fall-21-pdf-2/': '/doc/bif501-quiz-1-fall-21-pdf-2',
  '/eng510-quizzes-for-finals-1-pdf-2/': '/doc/eng510-quizzes-for-finals-1-pdf-2',
  '/eng510-collection-of-assessmnets-by-maha-malik-pdf-2/': '/doc/eng510-collection-of-assessmnets-by-maha-malik-pdf-2',
  // Batch 11 (29 Nov 2026): legacy WordPress upload paths from GSC
  // 404/5xx examples (watchdog run 100). The /wp-content/uploads/2025/11/
  // files were never part of this site — thumbnails and file copies from
  // the forked WordPress-template era. All 20 verified live 404 before
  // mapping. The 5xx set's base slugs are the same files as batch 7, so
  // they map 1:1 to their /doc/ pages. The 404 set's thumbnail base slugs
  // are NOT in the archive (0 in sitemap-docs.xml), so each maps to the
  // closest genuine page: the same file minus the -1 duplicate suffix
  // where one exists, otherwise the course page.
  '/wp-content/uploads/2025/11/mgt611-short-notes-pdf-1-1024x576.png': '/courses/mgt611',
  '/wp-content/uploads/2025/11/cs619-quiz-2-1024x576.png': '/courses/cs619',
  '/wp-content/uploads/2025/11/mgt503-grand-quiz-solved-by-muhammad-munir-1-1024x576.png': '/doc/mgt503-grand-quiz-solved-pdf',
  '/wp-content/uploads/2025/11/psyt101-short-lecture-notes-pdf-1-1024x576.png': '/courses/psy101',
  '/wp-content/uploads/2025/11/soc101-short-lecture-notes-pdf-1-1024x576.png': '/courses/soc101',
  '/wp-content/uploads/2025/11/eco401-final-term-papers-06-pdf-1-1024x576.png': '/doc/eco401-final-term-papers-06-pdf',
  '/wp-content/uploads/2025/11/sta630-handouts-pdf-1-1024x576.png': '/doc/sta630-handouts-pdf',
  '/wp-content/uploads/2025/11/mgt611-grand-quiz-solved-by-muhammad-munir-1024x576.png': '/courses/mgt611',
  '/wp-content/uploads/2025/11/cs601-mid-term-papers-pdf-1-1024x576.png': '/courses/cs601',
  '/wp-content/uploads/2025/11/mgt503-grand-quiz-solved-by-muhammad-munir-2-1024x576.png': '/doc/mgt503-grand-quiz-solved-pdf',
  '/wp-content/uploads/2025/11/edu201-midterm-exam-pdf.pdf': '/doc/edu201-midterm-exam-pdf',
  '/wp-content/uploads/2025/11/eco401-final-term-papers-06-pdf.pdf': '/doc/eco401-final-term-papers-06-pdf',
  '/wp-content/uploads/2025/11/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc.pdf': '/doc/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc',
  '/wp-content/uploads/2025/11/mgt-2-png.png': '/doc/mgt-2-png',
  '/wp-content/uploads/2025/11/question013-jpg-10.jpg': '/doc/question013-jpg-10',
  '/wp-content/uploads/2025/11/cs201-handwritten-short-notes-vuanswer-com-handwritten-pdf.pdf': '/doc/cs201-handwritten-short-notes-vuanswer-com-handwritten-pdf',
  '/wp-content/uploads/2025/11/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3.pdf': '/doc/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3',
  '/wp-content/uploads/2025/11/bt401-mega-file-for-mid-term-2022-pdf.pdf': '/doc/bt401-mega-file-for-mid-term-2022-pdf',
  '/wp-content/uploads/2025/11/eng502-handouts-final-reviewed-pdf.pdf': '/doc/eng502-handouts-final-reviewed-pdf',
  '/wp-content/uploads/2025/11/eng511-quizzes-for-finals-1-pdf.pdf': '/doc/eng511-quizzes-for-finals-1-pdf',
  // Batch 12 addendum (30 Nov 2026): the run-41 5xx set (10 slugs) as
  // ROOT-level URLs from GSC 5xx examples (watchdog run 102) — no
  // prefix. All 10 re-verified live 404 at root level + live 200 with
  // a real H1 under /doc/ + present in the 28,328 document-page archive before
  // mapping; each maps 1:1 to its /doc/ <same-slug> page (their
  // /download/, /view-pdf/ and /wp-content/ variants were already
  // mapped in batches 7, 9 and 11; the root-level form was not).
  // This is the same 10-slug set as batch 7's 5xx set minus
  // eng503-treasure-pdf, which did not appear in the run-102 rotation;
  // its root-level form remains unmapped until GSC shows it.
  '/edu201-midterm-exam-pdf/': '/doc/edu201-midterm-exam-pdf',
  '/eco401-final-term-papers-06-pdf/': '/doc/eco401-final-term-papers-06-pdf',
  '/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc/': '/doc/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc',
  '/mgt-2-png/': '/doc/mgt-2-png',
  '/question013-jpg-10/': '/doc/question013-jpg-10',
  '/cs201-handwritten-short-notes-vuanswer-com-handwritten-pdf/': '/doc/cs201-handwritten-short-notes-vuanswer-com-handwritten-pdf',
  '/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3/': '/doc/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3',
  '/bt401-mega-file-for-mid-term-2022-pdf/': '/doc/bt401-mega-file-for-mid-term-2022-pdf',
  '/eng502-handouts-final-reviewed-pdf/': '/doc/eng502-handouts-final-reviewed-pdf',
  '/eng511-quizzes-for-finals-1-pdf/': '/doc/eng511-quizzes-for-finals-1-pdf',
  '/eng503-treasure-pdf/': '/doc/eng503-treasure-pdf',
  // Batch 14 addendum (30 Nov 2026): GSC examples rotated (watchdog
  // run 106) to two NEW classes — Next.js leftovers in 404 and legacy
  // /assets/images/ paths in 5xx. All sources re-verified live 404 +
  // 0 prior occurrences before mapping.
  // (a) Next.js/AI-Studio artefacts: the static GitHub Pages site has
  // no auth endpoint and no _next/image optimizer, so both map to the
  // homepage. ONE '/_next/image/' entry covers all 9 query variants
  // (GitHub Pages resolves /_next/image?url=... to the emitted
  // _next/image/index.html, ignoring the query string). The source
  // image itself (/images/ai-mindmaps.png) is also gone, so it maps
  // to '/' too (batch-11 extension convention: no trailing slash).
  '/api/auth/session/': '/',
  '/_next/image/': '/',
  '/images/ai-mindmaps.png': '/',
  // (b) /assets/images/<slug>/ legacy thumbnail paths (5xx set, 11):
  // only eng503-treasure-pdf exists in the 28,328 document-page archive.
  // eng401 is in the catalog but has zero files -> its course page.
  // eng402-407 are NOT in the catalog and have zero files -> the
  // midterm hub (same pattern as batch 13's MTH242). eng501/502
  // "notes" -> the literal short-notes files; eng502-treasure ->
  // the only ENG502 treasure file in the archive.
  '/assets/images/eng401-notes-pdf/': '/courses/eng401',
  '/assets/images/eng402-notes-pdf/': '/prep-hub',
  '/assets/images/eng403-notes-pdf/': '/prep-hub',
  '/assets/images/eng404-notes-pdf/': '/prep-hub',
  '/assets/images/eng405-notes-pdf/': '/prep-hub',
  '/assets/images/eng406-notes-pdf/': '/prep-hub',
  '/assets/images/eng407-notes-pdf/': '/prep-hub',
  '/assets/images/eng501-notes-pdf/': '/doc/eng501-short-notes-vuanswer-com-pdf',
  '/assets/images/eng502-notes-pdf/': '/doc/eng502-short-notes-vuanswer-com-pdf',
  '/assets/images/eng502-treasure-pdf/': '/doc/eng502-treasure-for-final-term-pdf',
  '/assets/images/eng503-treasure-pdf/': '/doc/eng503-treasure-pdf',
  // Batch 15 addendum (30 Nov 2026): GSC examples rotated (watchdog
  // run 109) to a NEW /file/<slug>/ prefix class — 10 fresh 404
  // examples + 8 5xx examples (same slugs as run 108's /doc/
  // rotation, now with the /file/ prefix). Same pattern as the
  // /download/ (batch 7) and /view-pdf/ (batch 9) prefix classes:
  // explicit entries, not a client-side rule, so GitHub Pages emits
  // a real page returning HTTP 200 + meta refresh 0 + canonical.
  // All 19 sources re-verified live 404 + 0 prior occurrences.
  // Every slug has an exact 1:1 /doc/ counterpart (live 200, real
  // H1, present in sitemap-docs.xml) — no closest-match judgement
  // needed. NOTE: the parent brief said 18, but the run-109 log
  // shows an 11th 404 slug (eng518-handouts-pdf-2, Pending-tab #10
  // variant), so 19 are mapped here.
  '/file/bt102-midterm-mcqs-pdf-2/': '/doc/bt102-midterm-mcqs-pdf-2',
  '/file/bio303-final-term-pdf/': '/doc/bio303-final-term-pdf',
  '/file/eng528-viva-questions-pdf/': '/doc/eng528-viva-questions-pdf',
  '/file/zoo301-current-mids-subj-by-kainat-alvi-pdf/': '/doc/zoo301-current-mids-subj-by-kainat-alvi-pdf',
  '/file/bio505t-quiz-2-finalterm-fall-2024-by-muhammad-zaman-pdf/': '/doc/bio505t-quiz-2-finalterm-fall-2024-by-muhammad-zaman-pdf',
  '/file/bt102-current-final-2023-prepared-by-asra-03166424535-pdf-2/': '/doc/bt102-current-final-2023-prepared-by-asra-03166424535-pdf-2',
  '/file/eng515-midterm-short-notes-by-pin2-and-muhammad-mas-all-rounder-pdf/': '/doc/eng515-midterm-short-notes-by-pin2-and-muhammad-mas-all-rounder-pdf',
  '/file/cs101-final-solved-mcq-2-pdf-2/': '/doc/cs101-final-solved-mcq-2-pdf-2',
  '/file/eng510-short-handouts-midterm-file-2-compiled-by-sir-zahid-pdf/': '/doc/eng510-short-handouts-midterm-file-2-compiled-by-sir-zahid-pdf',
  '/file/eng511-final-term-updated-pdf/': '/doc/eng511-final-term-updated-pdf',
  '/file/eng518-handouts-pdf-2/': '/doc/eng518-handouts-pdf-2',
  '/file/isl202-quiz-4-2023-final-term-preparation-1-1-pdf/': '/doc/isl202-quiz-4-2023-final-term-preparation-1-1-pdf',
  '/file/edu406-solved-finalterm-subjective-preparion-by-sir-nauman-malik-pdf/': '/doc/edu406-solved-finalterm-subjective-preparion-by-sir-nauman-malik-pdf',
  '/file/edu201-midterm-exam-pdf/': '/doc/edu201-midterm-exam-pdf',
  '/file/eco401-final-term-papers-06-pdf/': '/doc/eco401-final-term-papers-06-pdf',
  '/file/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc/': '/doc/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc',
  '/file/mgt-2-png/': '/doc/mgt-2-png',
  '/file/question013-jpg-10/': '/doc/question013-jpg-10',
  '/file/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3/': '/doc/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3',
  // Batch 16 addendum (30 Nov 2026): GSC examples rotated (watchdog
  // run 112). (a) 8 BARE-slug /wp-content/uploads/2025/11/ variants
  // (5xx set, same 8 slugs as run 108's /doc/ rotation) — batch 11
  // mapped only the extension-suffixed forms (e.g. .../edu201-
  // midterm-exam-pdf.pdf); these map 1:1 to the same /doc/ targets.
  // Keys carry NO trailing slash, matching the batch-11 extension
  // convention and the exact GSC URL form. (b) /category/quiz/others/
  // — NEW WordPress category-archive class; maps to /mcqs, the
  // site's quiz/MCQ hub (same hub-mapping precedent as batch 1's
  // /q/ URLs → /courses). (c) SKIPPED: 9 numbered PDFs
  // /wp-content/uploads/2025/11/{1-1,1-2,1-3,2-1,2-2,2-3,3-1,3-2,
  // 3-3}.pdf — all live 404, but 0 in sitemap-docs.xml and no course
  // or content signal; any target would be a guess. Map only if a
  // real counterpart surfaces in a later GSC example set.
  '/wp-content/uploads/2025/11/isl202-quiz-4-2023-final-term-preparation-1-1-pdf': '/doc/isl202-quiz-4-2023-final-term-preparation-1-1-pdf',
  '/wp-content/uploads/2025/11/edu406-solved-finalterm-subjective-preparion-by-sir-nauman-malik-pdf': '/doc/edu406-solved-finalterm-subjective-preparion-by-sir-nauman-malik-pdf',
  '/wp-content/uploads/2025/11/edu201-midterm-exam-pdf': '/doc/edu201-midterm-exam-pdf',
  '/wp-content/uploads/2025/11/eco401-final-term-papers-06-pdf': '/doc/eco401-final-term-papers-06-pdf',
  '/wp-content/uploads/2025/11/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc': '/doc/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc',
  '/wp-content/uploads/2025/11/mgt-2-png': '/doc/mgt-2-png',
  '/wp-content/uploads/2025/11/question013-jpg-10': '/doc/question013-jpg-10',
  '/wp-content/uploads/2025/11/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3': '/doc/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3',
  '/category/quiz/others/': '/mcqs',
  // Batch 17 addendum (30 Nov 2026): GSC examples rotated (watchdog
  // run 120) to a NEW /mcqs/<slug>/ prefix class — 10 fresh 404
  // examples + 8 5xx examples. The 18 slugs are the same as batch
  // 15's /file/ class except eng518-handouts-pdf-2, which did not
  // appear in this rotation. NOTE: /mcqs/<setId> IS a real route
  // system (12 verified MCQ sets, e.g. cs201-midterm, prerendered
  // at dist/mcqs/<id>/), but NONE of these 18 slugs matches a set
  // id or its aliases (exact, <slug>-midterm, -final -> -finalterm)
  // — all 18 return live 404 at /mcqs/<slug> while their /doc/
  // counterparts are 200. Every slug has an exact 1:1 /doc/
  // counterpart (live 200, real H1, present in sitemap-docs.xml) —
  // no closest-match judgement needed. Same prefix-class approach
  // as batches 7/9/15: explicit entries, not a client-side rule.
  '/mcqs/bt102-midterm-mcqs-pdf-2/': '/doc/bt102-midterm-mcqs-pdf-2',
  '/mcqs/bio303-final-term-pdf/': '/doc/bio303-final-term-pdf',
  '/mcqs/eng528-viva-questions-pdf/': '/doc/eng528-viva-questions-pdf',
  '/mcqs/zoo301-current-mids-subj-by-kainat-alvi-pdf/': '/doc/zoo301-current-mids-subj-by-kainat-alvi-pdf',
  '/mcqs/bio505t-quiz-2-finalterm-fall-2024-by-muhammad-zaman-pdf/': '/doc/bio505t-quiz-2-finalterm-fall-2024-by-muhammad-zaman-pdf',
  '/mcqs/bt102-current-final-2023-prepared-by-asra-03166424535-pdf-2/': '/doc/bt102-current-final-2023-prepared-by-asra-03166424535-pdf-2',
  '/mcqs/eng515-midterm-short-notes-by-pin2-and-muhammad-mas-all-rounder-pdf/': '/doc/eng515-midterm-short-notes-by-pin2-and-muhammad-mas-all-rounder-pdf',
  '/mcqs/cs101-final-solved-mcq-2-pdf-2/': '/doc/cs101-final-solved-mcq-2-pdf-2',
  '/mcqs/eng510-short-handouts-midterm-file-2-compiled-by-sir-zahid-pdf/': '/doc/eng510-short-handouts-midterm-file-2-compiled-by-sir-zahid-pdf',
  '/mcqs/eng511-final-term-updated-pdf/': '/doc/eng511-final-term-updated-pdf',
  '/mcqs/isl202-quiz-4-2023-final-term-preparation-1-1-pdf/': '/doc/isl202-quiz-4-2023-final-term-preparation-1-1-pdf',
  '/mcqs/edu406-solved-finalterm-subjective-preparion-by-sir-nauman-malik-pdf/': '/doc/edu406-solved-finalterm-subjective-preparion-by-sir-nauman-malik-pdf',
  '/mcqs/edu201-midterm-exam-pdf/': '/doc/edu201-midterm-exam-pdf',
  '/mcqs/eco401-final-term-papers-06-pdf/': '/doc/eco401-final-term-papers-06-pdf',
  '/mcqs/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc/': '/doc/cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc',
  '/mcqs/mgt-2-png/': '/doc/mgt-2-png',
  '/mcqs/question013-jpg-10/': '/doc/question013-jpg-10',
  '/mcqs/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3/': '/doc/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-3',
  // Batch 19 addendum (30 Nov 2026): GSC examples rotated (watchdog
  // run 128) to the legacy WordPress /wp-content/uploads/2025/11/
  // class again — 11 fresh 404 examples + 2 5xx suffix-gap examples.
  // All 13 are '.pdf'-suffixed forms (batch-11 extension convention,
  // keys carry NO trailing slash) mapping 1:1 to exact /doc/
  // counterparts (live 200, real H1, present in sitemap-docs.xml).
  // The 2 5xx slugs (isl202..., edu406...) already had extensionless
  // keys from batch 16 / root-level keys from batch 12 — these add
  // only the exact '.pdf'-suffixed URL forms. eng518-handouts-pdf-2
  // verified live 200 at /doc/eng518-handouts-pdf-2 (H1 "ENG518
  // Handouts.pdf") — a real 1:1 counterpart, not a guess. SKIPPED
  // deliberately: cs408midtermsubjectivewithreferencesolvedbyumairsaulat-doc,
  // mgt-2-png, question013-jpg-10 — their suffixed forms are already
  // live via batch 11 and their GSC display may truncate the
  // extension, so the exact suffixed URLs are ambiguous; left alone.
  '/wp-content/uploads/2025/11/bt102-midterm-mcqs-pdf-2.pdf': '/doc/bt102-midterm-mcqs-pdf-2',
  '/wp-content/uploads/2025/11/bio303-final-term-pdf.pdf': '/doc/bio303-final-term-pdf',
  '/wp-content/uploads/2025/11/eng528-viva-questions-pdf.pdf': '/doc/eng528-viva-questions-pdf',
  '/wp-content/uploads/2025/11/zoo301-current-mids-subj-by-kainat-alvi-pdf.pdf': '/doc/zoo301-current-mids-subj-by-kainat-alvi-pdf',
  '/wp-content/uploads/2025/11/bio505t-quiz-2-finalterm-fall-2024-by-muhammad-zaman-pdf.pdf': '/doc/bio505t-quiz-2-finalterm-fall-2024-by-muhammad-zaman-pdf',
  '/wp-content/uploads/2025/11/bt102-current-final-2023-prepared-by-asra-03166424535-pdf-2.pdf': '/doc/bt102-current-final-2023-prepared-by-asra-03166424535-pdf-2',
  '/wp-content/uploads/2025/11/eng515-midterm-short-notes-by-pin2-and-muhammad-mas-all-rounder-pdf.pdf': '/doc/eng515-midterm-short-notes-by-pin2-and-muhammad-mas-all-rounder-pdf',
  '/wp-content/uploads/2025/11/cs101-final-solved-mcq-2-pdf-2.pdf': '/doc/cs101-final-solved-mcq-2-pdf-2',
  '/wp-content/uploads/2025/11/eng510-short-handouts-midterm-file-2-compiled-by-sir-zahid-pdf.pdf': '/doc/eng510-short-handouts-midterm-file-2-compiled-by-sir-zahid-pdf',
  '/wp-content/uploads/2025/11/eng511-final-term-updated-pdf.pdf': '/doc/eng511-final-term-updated-pdf',
  '/wp-content/uploads/2025/11/eng518-handouts-pdf-2.pdf': '/doc/eng518-handouts-pdf-2',
  '/wp-content/uploads/2025/11/isl202-quiz-4-2023-final-term-preparation-1-1-pdf.pdf': '/doc/isl202-quiz-4-2023-final-term-preparation-1-1-pdf',
  '/wp-content/uploads/2025/11/edu406-solved-finalterm-subjective-preparion-by-sir-nauman-malik-pdf.pdf': '/doc/edu406-solved-finalterm-subjective-preparion-by-sir-nauman-malik-pdf',
  // Batch 20 addendum (30 Nov 2026): GSC examples rotated (watchdog
  // run 135) to 9 fresh root-level phantom URLs — all live 404.
  // Closest genuine targets verified in sitemap-docs.xml and live
  // 200; hub fallback (/past-papers) only where no genuine match
  // exists. #8 maps to /doc/isl202-midterm-2022-pdf (same course +
  // year, the base 2022 paper) rather than the hub, since a real
  // counterpart exists. The cs601 pair carries no year/author
  // signal, so the hub is the honest fallback there.
  '/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf-4': '/doc/cs411-grand-quiz-solved-spring-2021-by-riz-mughal-pdf',
  '/cs615-grand-quiz-fall-2021-by-naaz-ishaq-pdf': '/doc/cs615-grand-quiz-solved-2020-pdf',
  '/cs615-grand-quiz-fall-2021-by-naaz-ishaq-pdf-1': '/doc/cs615-grand-quiz-solved-2020-pdf',
  '/cs607-grand-quiz-mcqs-solved-spring-2021-by-riz-mughal-pdf': '/doc/cs607-grand-quiz-spring-2021-solved-by-riz-mughal-pdf',
  '/cs607-grand-quiz-mcqs-solved-spring-2021-by-riz-mughal-pdf-1': '/doc/cs607-grand-quiz-spring-2021-solved-by-riz-mughal-pdf',
  '/cs601-final-terms-solved-papers-pdf': '/past-papers',
  '/cs601-final-terms-solved-papers-pdf-1': '/past-papers',
  '/isl202-midterm-papers-2022-3-pdf': '/doc/isl202-midterm-2022-pdf',
  '/acc501-mid-term-papers-2023-pdf': '/doc/acc501-mid-term-preparation-file-pdf',
  // Prep Hub move (11 Dec 2026): the old /midterm-prep hub is replaced
  // by the new /prep-hub. The old hub URL redirects here; the individual
  // pack pages (/midterm-prep/<CODE>-...-MCQs.pdf) are untouched.
  '/midterm-prep': '/prep-hub',
  // /midterm-prep-2026 was a second legacy hub URL; it redirects to the
  // Prep Hub too (audit 11 Dec 2026 — it previously served the 404 shell).
  '/midterm-prep-2026': '/prep-hub',
};

export function getDocRedirectTarget(slug: string): string | null {
  if (!slug) return null;
  return DOC_REDIRECTS[slug.trim().toLowerCase()] ?? null;
}
