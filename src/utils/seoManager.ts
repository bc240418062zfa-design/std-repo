import { Course, McqSet, Resource, SubjectiveSet } from '../types';
import { MidtermPrepIndexEntry } from '../types/midterm';
import { enrichDocumentMetadata } from './docEnricher';
import { getAllMidtermPrepEntries, getMidtermCoursesGrouped } from './midtermPrep';
import { DEMO_EXAM_QUESTION_COUNT_TOTAL, DEMO_EXAM_SUBJECT_COUNT } from '../components/demo-exam/stats';
import { MCQ_BANK_DESCRIPTION, MCQ_BANK_TITLE, buildMcqBankArticleJsonLd, buildMcqBankFaqJsonLd } from '../data/mcqBankArticle';
import { ASSIGNMENT_STUDIOS, ASSIGNMENTS_HUB_SEO, assignmentStudioSeo, getAssignmentStudio } from '../data/assignments/meta';
import { ASSIGNMENT_2_GUIDE, buildAssignment2GuideArticleJsonLd, buildAssignment2GuideFaqJsonLd } from '../data/assignment2Guide';
import { BLOG_SEO, buildBlogItemListJsonLd, buildBlogJsonLd } from '../data/blog';
import { VU_TOOLKIT_BLOG, buildVuToolkitBlogArticleJsonLd, buildVuToolkitBlogFaqJsonLd } from '../data/vuToolkitBlog';
import { SCHOLARSHIPS_BLOG, buildScholarshipsBlogArticleJsonLd, buildScholarshipsBlogFaqJsonLd } from '../data/scholarshipsBlog';
import { TURKIYE_BLOG, buildTurkiyeBlogArticleJsonLd, buildTurkiyeBlogFaqJsonLd } from '../data/turkiyeBlog';
import { ERASMUS_BLOG, buildErasmusBlogArticleJsonLd, buildErasmusBlogFaqJsonLd } from '../data/erasmusBlog';
import { ENGLISH_TESTS_BLOG, buildEnglishTestsBlogArticleJsonLd, buildEnglishTestsBlogFaqJsonLd } from '../data/englishTestsBlog';
import { CSC_BLOG, buildCscBlogArticleJsonLd, buildCscBlogFaqJsonLd } from '../data/cscBlog';
import { RESEARCH_PAPERS, RESEARCH_SEO, buildResearchHubJsonLd, buildScholarlyArticleJsonLd } from '../data/researchPapers';
import { UNIQUE_RESOURCES_FALLBACK, UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK, UNIQUE_FILES_BY_COURSE, UNIQUE_TYPE_COUNTS_BY_COURSE } from './libraryStats';
import { buildCourseKeywords, buildCoursePageDescription, buildCoursePageTitle } from './courseSeo';
import {
  buildDocJsonLdGraph,
  buildDocMetaDescription,
  buildDocPageTitle
} from './docPageSeo';

export interface SeoSyncParams {
  page: string;
  selectedMcqSet: McqSet | null;
  selectedSubjectiveSet: SubjectiveSet | null;
  selectedDocSlug?: string | null;
  selectedDoc?: Resource | null;
  selectedMidtermEntry?: MidtermPrepIndexEntry | null;
  selectedAssignmentSlug?: string | null;
  selectedCourseCode: string;
  activeFilterType?: string;
  pathnameOverride?: string;
  courses: Course[];
  totalResources: number;
  totalMcqQuestions: number;
  totalSubjectiveQuestions: number;
}

const BASE_URL = 'https://study.mihora.tech';
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-cover.jpg`;

// GA4 (G-87JTN1PLDL) SPA pageviews: gtag.js fires its own page_view on
// load (first page). Send a page_view only on subsequent route changes,
// and only when the path actually changed, so the landing page is never
// double-counted.
const GA4_MEASUREMENT_ID = 'G-87JTN1PLDL';
let firstSeoSync = true;
let lastTrackedPath = '';

function trackSpaPageView(canonicalPath: string, title: string): void {
  if (typeof window === 'undefined') return;
  const gtagFn = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtagFn !== 'function') return;
  if (firstSeoSync) {
    firstSeoSync = false;
    lastTrackedPath = canonicalPath;
    return;
  }
  if (canonicalPath === lastTrackedPath) return;
  lastTrackedPath = canonicalPath;
  gtagFn('config', GA4_MEASUREMENT_ID, { page_path: canonicalPath, page_title: title });
}

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertJsonLd(id: string, data: Record<string, unknown>) {
  // On prerendered route pages, update the SAME script block the prerender
  // wrote (id mihora-route-jsonld) instead of appending a second one, and
  // keep its site-wide Organization/WebSite nodes — the runtime graph only
  // carries this route's WebPage/BreadcrumbList nodes.
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.getElementById('mihora-route-jsonld') as HTMLScriptElement | null;
    if (script) {
      try {
        const existing = JSON.parse(script.textContent || '{}') as {
          '@graph'?: Array<Record<string, unknown>>;
        };
        const incoming = (data['@graph'] as Array<Record<string, unknown>> | undefined) || [];
        // Keep the site-wide nodes, plus a prerendered FAQPage node that
        // belongs to THIS page (its @id sits under the incoming canonical)
        // when the runtime graph does not supply one — otherwise hydration
        // would silently drop the handbook FAQ schema. The canonical guard
        // stops a previous route's FAQPage leaking onto the next page.
        const canonicalUrl = incoming.find((n) => n['@type'] === 'WebPage')?.url;
        const kept = (existing['@graph'] || []).filter(
          (n) =>
            n['@type'] === 'Organization' ||
            n['@type'] === 'WebSite' ||
            (n['@type'] === 'FAQPage' &&
              typeof canonicalUrl === 'string' &&
              typeof n['@id'] === 'string' &&
              (n['@id'] as string).startsWith(canonicalUrl) &&
              !incoming.some((i) => i['@type'] === 'FAQPage'))
        );
        data = { ...data, '@graph': [...kept, ...incoming] };
      } catch {
        // Unparseable existing block: overwrite it below.
      }
    }
  }
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function syncRouteSeo({
  page,
  selectedMcqSet,
  selectedSubjectiveSet,
  selectedDocSlug = null,
  selectedDoc = null,
  selectedMidtermEntry = null,
  selectedAssignmentSlug = null,
  selectedCourseCode,
  activeFilterType = '',
  pathnameOverride = '',
  courses,
  totalResources,
  totalMcqQuestions,
  totalSubjectiveQuestions
}: SeoSyncParams): void {
  if (typeof document === 'undefined') return;

  const cleanPath = pathnameOverride.toLowerCase().replace(/\/$/, '') || '';
  // Titles/descriptions must match the short prerendered titles exactly:
  // the runtime overwrites document.title on hydration, so a longer title
  // here would undo the prerender's ≤60-char titles in search results.
  let title = 'MIHORA VU – VU Assignment Solution 2026 & Past Papers';
  let desc = `MIHORA VU Study Library: VU Assignment Solution 2026, ${totalResources.toLocaleString()} unique study files — past papers, handouts & quizzes for ${courses.length} Virtual University courses.`;
  let keywords = 'vu past papers, vu mcqs bank, vu live mids mcqs, vu live quiz bank, vu solved handouts pdf, vu midterm solved papers, vu final term solved papers, vu assignment solution 2026, virtual university passing marks calculator, vu subjective solved questions, moaaz past papers, waqar siddhu past papers, mihora vu';
  let canonicalPath = '/';
  const breadcrumbs: Array<{ name: string; item: string }> = [
    { name: 'Library', item: `${BASE_URL}/` }
  ];
  const graphNodes: Array<Record<string, unknown>> = [];

  if (page === 'midterm-doc' && selectedMidtermEntry) {
    const isMcq = selectedMidtermEntry.kind === 'mcqs';
    const isFinalterm = selectedMidtermEntry.term === 'finalterm';
    const termWord = isFinalterm ? 'Finalterm' : 'Midterm';
    const termLower = isFinalterm ? 'finalterm' : 'midterm';
    canonicalPath = `/midterm-prep/${selectedMidtermEntry.filename}`;
    title = isMcq
      ? `${selectedMidtermEntry.courseCode} ${termWord} Important MCQs (${selectedMidtermEntry.itemCount} Qs) | MIHORA VU`
      : `${selectedMidtermEntry.courseCode} Midterm Subjective (${selectedMidtermEntry.itemCount} Q&As) | MIHORA VU`;
    desc = isMcq
      ? `Read all ${selectedMidtermEntry.itemCount} solved ${selectedMidtermEntry.courseCode} ${termWord} Important MCQs (${selectedMidtermEntry.courseTitle}) with verified answer keys directly on-page, free, no login.`
      : `Read all ${selectedMidtermEntry.itemCount} solved ${selectedMidtermEntry.courseCode} Midterm Important Subjective Q&As (${selectedMidtermEntry.courseTitle}) with model answers directly on-page, free, no login.`;
    keywords = `${selectedMidtermEntry.courseCode} ${termLower} important ${
      isMcq ? 'mcqs' : 'subjective'
    }, ${selectedMidtermEntry.courseCode} ${termLower} solved, ${selectedMidtermEntry.courseTitle} ${termLower} preparation, ${selectedMidtermEntry.courseCode} past papers 2026, mihora vu`;
    breadcrumbs.push(
      { name: 'Prep Hub', item: `${BASE_URL}/prep-hub` },
      { name: selectedMidtermEntry.courseCode, item: `${BASE_URL}/courses/${selectedMidtermEntry.courseCode.toLowerCase()}` },
      { name: selectedMidtermEntry.filename, item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push({
      '@type': isMcq ? 'Quiz' : 'LearningResource',
      '@id': `${BASE_URL}${canonicalPath}#resource`,
      name: `${selectedMidtermEntry.courseCode} – ${selectedMidtermEntry.courseTitle} (${
        isMcq ? `${termWord} Important MCQs` : 'Midterm Important Subjective Solved'
      })`,
      description: desc,
      learningResourceType: isMcq ? 'Practice Quiz & MCQ Bank' : 'Solved Subjective Exam Q&As',
      numberOfPages: selectedMidtermEntry.pageCount,
      ...(isMcq ? { numberOfQuestions: selectedMidtermEntry.itemCount } : {}),
      teaches: `${selectedMidtermEntry.courseCode} – ${selectedMidtermEntry.courseTitle}`,
      isAccessibleForFree: true,
      inLanguage: 'en-US',
      url: `${BASE_URL}${canonicalPath}`
    });
  } else if (page === 'prep-hub') {
    const allPrepEntries = getAllMidtermPrepEntries();
    const midtermPackCount = allPrepEntries.filter((e) => e.term !== 'finalterm').length;
    const finaltermPackCount = allPrepEntries.length - midtermPackCount;
    canonicalPath = '/prep-hub';
    title = 'VU Prep Hub – Midterm & Finalterm Past Papers';
    desc =
      `VU Prep Hub 2026: ${midtermPackCount} midterm packs and ${finaltermPackCount} finalterm packs across ${getMidtermCoursesGrouped().length} courses — verified MCQs with answer keys and subjective Q&As, free to read directly online, no login.`;
    keywords =
      'vu prep hub, vu midterm preparation 2026, vu finalterm preparation 2026, vu midterm important mcqs, vu finalterm important mcqs, vu midterm important subjective solved, vu midterm solved question banks, acc311 midterm mcqs, cs101 midterm mcqs, cs201 midterm solved, mihora vu';
    breadcrumbs.push({ name: 'Prep Hub', item: `${BASE_URL}/prep-hub` });
    graphNodes.push({
      '@type': 'CollectionPage',
      '@id': `${BASE_URL}/prep-hub#collection`,
      name: `VU Prep Hub 2026 – ${allPrepEntries.length} Solved Question Banks`,
      description: desc,
      numberOfItems: allPrepEntries.length
    });
  } else if (page === 'doc' && selectedDoc) {
    const enriched = enrichDocumentMetadata(selectedDoc);
    // selectedDocSlug is the canonical slug resolved by the caller; the
    // prerendered page carries the same canonical URL.
    const canonicalSlug = selectedDocSlug || '';
    canonicalPath = `/doc/${canonicalSlug}`;
    // Shared builders (src/utils/docPageSeo.ts) — identical to the
    // prerendered values, so hydration never lengthens the title or
    // restores the 5th FAQ in structured data.
    title = buildDocPageTitle(enriched);
    desc = buildDocMetaDescription(enriched);
    keywords = enriched.targetKeywords.join(', ');
    breadcrumbs.push(
      { name: 'Courses', item: `${BASE_URL}/courses` },
      { name: enriched.courseCode, item: `${BASE_URL}/courses/${enriched.courseCode.toLowerCase()}` },
      { name: enriched.displayName, item: `${BASE_URL}${canonicalPath}` }
    );
    // WebPage + BreadcrumbList are built by the common code below; only
    // the doc-specific nodes come from the shared builder.
    graphNodes.push(
      ...buildDocJsonLdGraph(enriched, `${BASE_URL}${canonicalPath}`).filter((n) =>
        ['DigitalDocument', 'LearningResource', 'FAQPage'].includes(n['@type'] as string)
      )
    );
  } else if (page === 'home' && activeFilterType === 'HANDOUT' && !selectedCourseCode) {
    title = `VU Lecture Handouts PDF Free Download | MIHORA VU`;
    desc = `Download ${(UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK.HANDOUT || 0).toLocaleString()} unique official Virtual University lecture handouts PDF, highlighted short notes, and reference books across CS, MTH, ENG, MGT, and all ${courses.length} subjects free with zero login.`;
    keywords = 'vu handouts pdf, virtual university lecture handouts free download, vu highlighted handouts pdf, cs101 handouts pdf, cs201 handouts pdf, mth101 handouts pdf, vu short notes pdf';
    canonicalPath = '/vu-handouts-pdf';
    breadcrumbs.push({ name: 'VU Handouts PDF', item: `${BASE_URL}/vu-handouts-pdf` });
  } else if (page === 'home' && selectedCourseCode) {
    const match = courses.find((c) => c.code === selectedCourseCode);
    const titleSuffix = match ? ` – ${match.title}` : '';
    // Shared course SEO builders (P1-4) — identical to the prerender,
    // intent-led title, only existing categories promised, ≤60/≤160.
    const courseCounts = UNIQUE_TYPE_COUNTS_BY_COURSE[selectedCourseCode.toUpperCase()] || {};
    const courseUniqueFiles = UNIQUE_FILES_BY_COURSE[selectedCourseCode.toUpperCase()] || 0;
    const coursePrepQuestions = getAllMidtermPrepEntries()
      .filter((e) => e.courseCode.toUpperCase() === selectedCourseCode.toUpperCase())
      .reduce((n, e) => n + (e.itemCount || 0), 0);
    title = buildCoursePageTitle(selectedCourseCode, match?.title || selectedCourseCode, courseCounts, coursePrepQuestions);
    desc = buildCoursePageDescription(selectedCourseCode, match?.title || selectedCourseCode, courseCounts, courseUniqueFiles, coursePrepQuestions);
    keywords = buildCourseKeywords(selectedCourseCode, courseCounts);
    canonicalPath = `/courses/${selectedCourseCode.toLowerCase()}`;
    breadcrumbs.push(
      { name: 'Courses', item: `${BASE_URL}/courses` },
      { name: selectedCourseCode, item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push({
      '@type': 'Course',
      '@id': `${BASE_URL}${canonicalPath}#course`,
      name: `${selectedCourseCode}${match ? ` - ${match.title}` : ''}`,
      courseCode: selectedCourseCode,
      description: desc,
      provider: {
        '@type': 'Organization',
        name: 'MIHORA VU Study',
        url: 'https://study.mihora.tech/'
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock'
      }
    });
  } else if (page === 'courses') {
    title = `VU Course List – All ${courses.length} Subjects & Past Papers`;
    desc = `Virtual University course list: all ${courses.length} subject codes with past papers, handouts PDF, Prep Hub packs and study guides where available. Free, no login.`;
    keywords = 'vu course list, virtual university all courses list, vu course codes, vu subjects directory, vu past papers list, vu assignment solution 2026';
    canonicalPath = '/courses';
    breadcrumbs.push({ name: `Courses (${courses.length})`, item: `${BASE_URL}/courses` });
    graphNodes.push({
      '@type': 'CollectionPage',
      '@id': `${BASE_URL}/courses#collection`,
      name: `All ${courses.length} Virtual University Courses`,
      description: desc,
      numberOfItems: courses.length
    });
  } else if (page === 'mcq-bank') {
    title = MCQ_BANK_TITLE;
    desc = MCQ_BANK_DESCRIPTION;
    keywords = 'vu mcqs bank, virtual university mcqs bank, vu solved mcqs, vu midterm mcqs, vu finalterm mcqs, vu demo exam, vutes practice, cs201 mcqs, eng101 mcqs';
    canonicalPath = '/vu-mcqs-bank';
    breadcrumbs.push({ name: 'VU MCQs Bank', item: `${BASE_URL}/vu-mcqs-bank` });
    graphNodes.push(buildMcqBankArticleJsonLd(), buildMcqBankFaqJsonLd());
  } else if (page === 'mcqs') {
    // Demo Exam replaced the old MCQs section; old set URLs preselect the
    // subject in the demo exam, so titles keep the course + term keywords.
    if (selectedMcqSet) {
      title = `${selectedMcqSet.courseCode} ${selectedMcqSet.termLabel} Demo Exam & MCQs | MIHORA VU`;
      desc = `Sit a timed ${selectedMcqSet.courseCode} (${selectedMcqSet.courseTitle}) ${selectedMcqSet.termLabel} demo exam in VUTES-style screens (unofficial demo): 28 MCQs sampled from the verified bank, 1 mark and 1 minute per question, summary palette, Save and Flag.`;
      canonicalPath = `/mcqs/${selectedMcqSet.id}`;
      breadcrumbs.push(
        { name: 'Demo Exam', item: `${BASE_URL}/mcqs` },
        { name: `${selectedMcqSet.courseCode} ${selectedMcqSet.termLabel}`, item: `${BASE_URL}${canonicalPath}` }
      );
      graphNodes.push({
        '@type': 'Quiz',
        '@id': `${BASE_URL}${canonicalPath}#quiz`,
        name: `${selectedMcqSet.courseCode} ${selectedMcqSet.termLabel} Demo Exam`,
        about: selectedMcqSet.courseTitle,
        description: desc,
        numberOfQuestions: 28,
        educationalAlignment: {
          '@type': 'AlignmentObject',
          alignmentType: 'educationalSubject',
          targetName: `${selectedMcqSet.courseCode} ${selectedMcqSet.termLabel}`
        }
      });
    } else if (cleanPath === '/live-mids-mcqs') {
      title = `VU Live Mids MCQs — Demo Exam & Midterm Quiz Bank | MIHORA VU`;
      desc = `Practise live VU Midterm MCQs in a timed demo exam that mirrors the VUTES paper format (unofficial demo): pick your subject, 28 questions, 28 minutes, summary palette, instant results review.`;
      keywords = 'vu live mids mcqs, vu live quiz mcqs, vu current midterm papers 2026, vu midterm mcqs quiz bank, vu demo exam, vutes demo';
      canonicalPath = '/live-mids-mcqs';
      breadcrumbs.push({ name: 'Live Mids MCQs — Demo Exam', item: `${BASE_URL}/live-mids-mcqs` });
    } else if (cleanPath === '/vu-mcqs-bank') {
      title = `VU MCQs Bank — Demo Exam with ${DEMO_EXAM_QUESTION_COUNT_TOTAL.toLocaleString()} Interactive MCQs | MIHORA VU`;
      desc = `Complete Virtual University MCQs Bank as a timed demo exam: 28 MCQs sampled per attempt from ${DEMO_EXAM_SUBJECT_COUNT} subjects (${DEMO_EXAM_QUESTION_COUNT_TOTAL.toLocaleString()} MCQs), in VUTES-style exam screens (unofficial demo), with results review and dashboard.`;
      keywords = 'vu mcqs bank, virtual university mcqs bank pdf, vu solved mcqs file, vu quiz bank, vu demo exam, vutes practice';
      canonicalPath = '/vu-mcqs-bank';
      breadcrumbs.push({ name: 'VU MCQs Bank — Demo Exam', item: `${BASE_URL}/vu-mcqs-bank` });
    } else {
      title = `VU Demo Exam — Practice MCQs Like a VUTES Paper (Unofficial Demo) | MIHORA VU`;
      // Must match the prerendered description in scripts/prerender-routes.ts
      // exactly — the runtime overwrites the meta description on hydration.
      desc = `Sit a free VU demo exam in VUTES-style screens (unofficial demo): login, conduct instructions, 28 timed MCQs sampled from ${DEMO_EXAM_SUBJECT_COUNT} subjects, summary palette, Save and Flag, results review and dashboard.`;
      keywords = 'vu demo exam, vutes demo, vu mcqs bank, vu live mids mcqs, vu online quiz practice, vu midterm solved mcqs, vu final term mcqs';
      canonicalPath = '/mcqs';
      breadcrumbs.push({ name: 'Demo Exam', item: `${BASE_URL}/mcqs` });
      graphNodes.push({
        '@type': 'CollectionPage',
        '@id': `${BASE_URL}/mcqs#hub`,
        name: 'VU Demo Exam',
        description: desc
      });
    }
  } else if (page === 'subjective') {
    if (selectedSubjectiveSet) {
      title = `${selectedSubjectiveSet.courseCode} Subjective Fast-Learning (${selectedSubjectiveSet.questions.length} Q&As) | MIHORA VU`;
      desc = `Fast-learn ${selectedSubjectiveSet.questions.length} high-yield ${selectedSubjectiveSet.courseCode} (${selectedSubjectiveSet.courseTitle}) 2, 3, and 5-mark subjective questions with 10-second memory hooks and examiner rubrics.`;
      canonicalPath = `/subjective/${selectedSubjectiveSet.id}`;
      breadcrumbs.push(
        { name: 'Subjective Fast-Learning', item: `${BASE_URL}/subjective` },
        { name: selectedSubjectiveSet.courseCode, item: `${BASE_URL}${canonicalPath}` }
      );
      graphNodes.push({
        '@type': 'FAQPage',
        '@id': `${BASE_URL}${canonicalPath}#faq`,
        name: `${selectedSubjectiveSet.courseCode} Subjective Fast-Learning`,
        mainEntity: selectedSubjectiveSet.questions.slice(0, 6).map((q) => ({
          '@type': 'Question',
          name: `[${q.marks} Marks] ${q.question}`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `${q.quickHook} Key points: ${q.keyPoints.join('; ')}`
          }
        }))
      });
    } else if (cleanPath === '/vu-subjective-solved') {
      title = `Solved VU Subjective Questions (2, 3 & 5 Marks)`;
      desc = `Master Virtual University short (2 & 3 mark) and long (5 mark) subjective exam questions using 10-second memory hooks, examiner marking keys, and model answers across ${courses.length} subjects.`;
      keywords = 'vu subjective solved, vu short questions solved, vu long questions 5 marks, vu midterm subjective, vu finalterm subjective questions';
      canonicalPath = '/vu-subjective-solved';
      breadcrumbs.push({ name: 'VU Subjective Solved', item: `${BASE_URL}/vu-subjective-solved` });
    } else {
      title = `VU Solved Subjective Questions – 2, 3 & 5 Marks | MIHORA VU`;
      // Must match the prerendered description in scripts/prerender-routes.ts
      // exactly (6 subject studios in src/data/subjective/index) — the
      // runtime overwrites the meta description on hydration.
      desc = 'Master VU 2, 3 and 5-mark subjective questions with flash-recall cards, 10-second memory hooks and cram sheets across 6 subject studios.';
      canonicalPath = '/subjective';
      breadcrumbs.push({ name: 'Subjective Fast-Learning', item: `${BASE_URL}/subjective` });
      graphNodes.push({
        '@type': 'CollectionPage',
        '@id': `${BASE_URL}/subjective#hub`,
        name: 'VU Subjective Fast-Learning Studios',
        description: desc
      });
    }
  } else if (page === 'past-papers') {
    title = 'VU Solved Past Papers – Midterm & Finalterm';
    desc = 'VU solved past papers 2026: Moaaz & Waqar Siddhu midterm and final term papers, repeat MCQs and subjective solutions for VU courses with available files, free to download.';
    canonicalPath = '/past-papers';
    breadcrumbs.push({ name: 'Past Papers', item: `${BASE_URL}/past-papers` });
  } else if (page === 'student-offers') {
    title = 'Student Discounts 2026 — 589 Free Software, AI Tools & .edu Email Offers | MIHORA VU';
    desc = '589 student discounts in one place: free software, AI tools, GitHub Student Pack offers, design apps and shopping discounts claimable with your student (.edu) email. For VU and all students.';
    canonicalPath = '/student-offers';
    breadcrumbs.push({ name: 'Student Offers', item: `${BASE_URL}/student-offers` });
    graphNodes.push({
      '@type': 'CollectionPage',
      '@id': `${BASE_URL}/student-offers#collection`,
      name: 'Student Discounts & Free Tools Directory',
      description: desc
    });
  } else if (page === 'assignments') {
    title = ASSIGNMENTS_HUB_SEO.title;
    desc = ASSIGNMENTS_HUB_SEO.description;
    keywords = ASSIGNMENTS_HUB_SEO.keywords;
    canonicalPath = ASSIGNMENTS_HUB_SEO.canonicalPath;
    breadcrumbs.push({ name: 'Assignment Studios', item: `${BASE_URL}/assignments/` });
    graphNodes.push({
      '@type': 'CollectionPage',
      '@id': `${BASE_URL}/assignments/#collection`,
      name: ASSIGNMENTS_HUB_SEO.title,
      description: desc,
      numberOfItems: ASSIGNMENT_STUDIOS.length
    });
  } else if (page === 'assignment-studio' && selectedAssignmentSlug && getAssignmentStudio(selectedAssignmentSlug)) {
    const studio = getAssignmentStudio(selectedAssignmentSlug)!;
    const seo = assignmentStudioSeo(studio);
    title = seo.title;
    desc = seo.description;
    keywords = seo.keywords;
    canonicalPath = seo.canonicalPath;
    breadcrumbs.push(
      { name: 'Assignment Studios', item: `${BASE_URL}/assignments/` },
      { name: `${studio.code} Assignment 2`, item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push({
      '@type': 'LearningResource',
      '@id': `${BASE_URL}${canonicalPath}#resource`,
      name: seo.title,
      description: desc,
      learningResourceType: 'Assignment Studio',
      teaches: `${studio.code} – ${studio.fullName}`,
      isAccessibleForFree: true,
      inLanguage: 'en-US',
      url: `${BASE_URL}${canonicalPath}`
    });
  } else if (page === 'blog') {
    title = BLOG_SEO.title;
    desc = BLOG_SEO.description;
    keywords = BLOG_SEO.keywords;
    canonicalPath = BLOG_SEO.canonicalPath;
    breadcrumbs.push({ name: 'Blog', item: `${BASE_URL}/blog/` });
    graphNodes.push(buildBlogJsonLd(), buildBlogItemListJsonLd());
  } else if (page === 'assignment-2-guide') {
    title = ASSIGNMENT_2_GUIDE.seo.title;
    desc = ASSIGNMENT_2_GUIDE.seo.description;
    keywords = ASSIGNMENT_2_GUIDE.seo.keywords;
    canonicalPath = ASSIGNMENT_2_GUIDE.seo.canonicalPath;
    breadcrumbs.push(
      { name: 'Blog', item: `${BASE_URL}/blog/` },
      { name: 'Assignment 2 Fall 2026 Guide', item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push(buildAssignment2GuideArticleJsonLd(), buildAssignment2GuideFaqJsonLd());
  } else if (page === 'blog-vu-toolkit') {
    title = VU_TOOLKIT_BLOG.title;
    desc = VU_TOOLKIT_BLOG.description;
    keywords = VU_TOOLKIT_BLOG.keywords;
    canonicalPath = VU_TOOLKIT_BLOG.canonicalPath;
    breadcrumbs.push(
      { name: 'Blog', item: `${BASE_URL}/blog/` },
      { name: 'Is VU Toolkit Safe, Legal and Ethical?', item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push(buildVuToolkitBlogArticleJsonLd(), buildVuToolkitBlogFaqJsonLd());
  } else if (page === 'blog-scholarships') {
    title = SCHOLARSHIPS_BLOG.title;
    desc = SCHOLARSHIPS_BLOG.description;
    keywords = SCHOLARSHIPS_BLOG.keywords;
    canonicalPath = SCHOLARSHIPS_BLOG.canonicalPath;
    breadcrumbs.push(
      { name: 'Blog', item: `${BASE_URL}/blog/` },
      { name: 'Fully Funded Scholarships 2027', item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push(buildScholarshipsBlogArticleJsonLd(), buildScholarshipsBlogFaqJsonLd());
  } else if (page === 'blog-turkiye') {
    title = TURKIYE_BLOG.title;
    desc = TURKIYE_BLOG.description;
    keywords = TURKIYE_BLOG.keywords;
    canonicalPath = TURKIYE_BLOG.canonicalPath;
    breadcrumbs.push(
      { name: 'Blog', item: `${BASE_URL}/blog/` },
      { name: 'Türkiye Bursları 2027 Guide', item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push(buildTurkiyeBlogArticleJsonLd(), buildTurkiyeBlogFaqJsonLd());
  } else if (page === 'blog-erasmus') {
    title = ERASMUS_BLOG.title;
    desc = ERASMUS_BLOG.description;
    keywords = ERASMUS_BLOG.keywords;
    canonicalPath = ERASMUS_BLOG.canonicalPath;
    breadcrumbs.push(
      { name: 'Blog', item: `${BASE_URL}/blog/` },
      { name: 'Erasmus Mundus 2027 Guide', item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push(buildErasmusBlogArticleJsonLd(), buildErasmusBlogFaqJsonLd());
  } else if (page === 'blog-english-tests') {
    title = ENGLISH_TESTS_BLOG.title;
    desc = ENGLISH_TESTS_BLOG.description;
    keywords = ENGLISH_TESTS_BLOG.keywords;
    canonicalPath = ENGLISH_TESTS_BLOG.canonicalPath;
    breadcrumbs.push(
      { name: 'Blog', item: `${BASE_URL}/blog/` },
      { name: 'IELTS vs PTE vs Duolingo 2027', item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push(buildEnglishTestsBlogArticleJsonLd(), buildEnglishTestsBlogFaqJsonLd());
  } else if (page === 'blog-csc') {
    title = CSC_BLOG.title;
    desc = CSC_BLOG.description;
    keywords = CSC_BLOG.keywords;
    canonicalPath = CSC_BLOG.canonicalPath;
    breadcrumbs.push(
      { name: 'Blog', item: `${BASE_URL}/blog/` },
      { name: 'CSC Scholarship 2027-28 via HEC', item: `${BASE_URL}${canonicalPath}` }
    );
    graphNodes.push(buildCscBlogArticleJsonLd(), buildCscBlogFaqJsonLd());
  } else if (page === 'research') {
    title = RESEARCH_SEO.title; desc = RESEARCH_SEO.description; keywords = RESEARCH_SEO.keywords; canonicalPath = RESEARCH_SEO.canonicalPath;
    breadcrumbs.push({ name: 'Research', item: `${BASE_URL}/research/` });
    graphNodes.push(buildResearchHubJsonLd());
  } else if (page === 'research-paper-1' || page === 'research-paper-2') {
    const paper = RESEARCH_PAPERS[page === 'research-paper-1' ? 0 : 1];
    title = paper.seoTitle; desc = paper.description; keywords = paper.keywords; canonicalPath = paper.canonicalPath;
    breadcrumbs.push({ name: 'Research', item: `${BASE_URL}/research/` }, { name: page === 'research-paper-1' ? 'Measuring Before Claiming' : 'Assessment Controls Case Study', item: `${BASE_URL}${canonicalPath}` });
    graphNodes.push(buildScholarlyArticleJsonLd(paper));
  } else if (page === 'assignment-guide') {
    title = 'VU Assignment Guide 2026 – Turnitin, Grace Period & Formatting';
    desc = 'VU assignment guide 2026: Turnitin similarity under 19%, the 24-hour grace period, MathType equation formatting, allowed file formats and GDB word limits.';
    canonicalPath = '/vu-assignment-solution-2026';
    breadcrumbs.push(
      { name: 'VU Handbook', item: `${BASE_URL}/handbook` },
      { name: 'Assignment Guide 2026', item: `${BASE_URL}${canonicalPath}` }
    );
  } else if (page === 'handbook') {
    title = 'VU Student Handbook — Admission, Fee, Exams, Grading & Degree Guide';
    desc = 'Virtual University student handbook in Roman Urdu: admission, programs, fee model, VULMS, course selection, assignments, datesheet, grading, scholarships, freeze, FYP, degree aur official sources.';
    keywords = 'vu student handbook, virtual university handbook, vu admission guide, vu fee structure, vulms login, vu course selection, vu datesheet, vu grading gpa cgpa, vu scholarships, vu semester freeze, vu degree transcript';
    canonicalPath = '/handbook';
    breadcrumbs.push({ name: 'VU Handbook', item: `${BASE_URL}/handbook` });
  } else if (page === 'simulator') {
    title = 'VU Mid Calculator & Passing Marks Simulator';
    desc = 'Official VU Mid Calculator & Passing Marks Simulator: Calculate your midterm, sessional, and exact Final-Term marks required to pass or reach an A grade under Virtual University 20% Two-Half rules.';
    keywords = 'vu mid calculator, vu midterm calculator, vu passing marks simulator, vu final term marks calculator, vu 20 percent rule calculator, virtual university grade calculator';
    canonicalPath = '/simulator';
    breadcrumbs.push({ name: 'Passing Marks Simulator', item: `${BASE_URL}/simulator` });
    graphNodes.push({
      '@type': 'WebApplication',
      '@id': `${BASE_URL}/simulator#app`,
      name: 'VU Passing Marks Simulator',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'PKR' }
    });
  } else if (page === 'gpa-calculator') {
    title = 'VU GPA & CGPA Calculator 4.0 – Grade Forecaster | MIHORA VU';
    desc = 'Calculate Virtual University semester GPA and cumulative CGPA on the HEC 4.0 scale with probation warning checks and repeat course guidance.';
    canonicalPath = '/gpa-calculator';
    breadcrumbs.push({ name: 'GPA & CGPA Calculator', item: `${BASE_URL}/gpa-calculator` });
    graphNodes.push({
      '@type': 'WebApplication',
      '@id': `${BASE_URL}/gpa-calculator#app`,
      name: 'VU GPA & CGPA Calculator',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'PKR' }
    });
  } else if (page === 'datesheet-guide') {
    title = 'VU Datesheet Maker & Seat Booking Guide 2026';
    desc = 'Step-by-step strategy for VU datesheet opening, first-come first-served lab seats, exam timeslots, and paper reschedule rules.';
    canonicalPath = '/datesheet-guide';
    breadcrumbs.push(
      { name: 'VU Handbook', item: `${BASE_URL}/handbook` },
      { name: 'Datesheet Guide', item: `${BASE_URL}/datesheet-guide` }
    );
  } else if (page === 'cs619-guide') {
    title = 'CS619 Final Year Project (FYP) Roadmap & Viva Guide | MIHORA VU';
    desc = 'Complete CS619 capstone guide covering SRS documentation, ERD design, prototype build phases, and top viva voce defense questions.';
    canonicalPath = '/cs619-guide';
    breadcrumbs.push(
      { name: 'Courses', item: `${BASE_URL}/courses` },
      { name: 'CS619 FYP Guide', item: `${BASE_URL}/cs619-guide` }
    );
  } else if (page === 'security') {
    title = 'Privacy & Trust – Zero Data Collection | MIHORA VU';
    desc = 'Zero login walls, anonymous visit analytics, verified educational files, and direct instant downloads for Virtual University students.';
    canonicalPath = '/security';
    breadcrumbs.push(
      { name: 'About MIHORA', item: `${BASE_URL}/about` },
      { name: 'Privacy & Safety', item: `${BASE_URL}/security` }
    );
  } else if (page === 'about') {
    title = 'About MIHORA VU Study – Free VU Study Resources';
    desc = 'Learn about MIHORA TECH’s independent, non-commercial CSR initiative organizing Virtual University academic resources for VU students.';
    canonicalPath = '/about';
    breadcrumbs.push({ name: 'About', item: `${BASE_URL}/about` });
  } else if (page === 'sitemap') {
    title = `VU Curriculum & Faculty Sitemap | MIHORA VU`;
    desc = `Complete faculty-by-faculty index of all ${courses.length} Virtual University courses, interactive quiz studios, and academic calculators.`;
    canonicalPath = '/sitemap';
    breadcrumbs.push({ name: 'Curriculum Directory', item: `${BASE_URL}/sitemap` });
  } else if (page === 'disclaimer') {
    title = 'Academic Disclaimer & Fair Use Notice | MIHORA VU';
    desc = 'Independent educational resource fair-use notice and non-affiliation disclosure for Virtual University students.';
    canonicalPath = '/disclaimer';
    breadcrumbs.push(
      { name: 'About MIHORA', item: `${BASE_URL}/about` },
      { name: 'Disclaimer', item: `${BASE_URL}/disclaimer` }
    );
  } else if (page === 'api-dashboard') {
    title = 'MIHORA MCQ API Dashboard — Sign In | MIHORA VU Study';
    desc = 'Sign in to your MIHORA MCQ API account to view usage, regenerate or revoke your free API key.';
    canonicalPath = '/api/dashboard';
  } else if (page === 'not-found') {
    title = 'Page Not Found | MIHORA VU';
    desc = `This page does not exist on MIHORA VU. Search ${UNIQUE_RESOURCES_FALLBACK.toLocaleString()} unique Virtual University past papers, midterm MCQs and solved subjective questions, or go back to the study library homepage.`;
    keywords = 'mihora vu 404, page not found, vu past papers, vu mcqs bank';
    canonicalPath = '/';
  }

  // 404 pages must never be indexed; every other page stays indexable.
  // Thin doc pages are prerendered noindex,follow (audit 25 Dec 2026);
  // hydration must never flip them back to index.
  const prerenderedRobots = document.querySelector('meta[name="robots"]')?.getAttribute('content') || '';
  const robots = page === 'not-found' ? 'noindex, nofollow' : page === 'api-dashboard' ? 'noindex, follow' : page === 'doc' && prerenderedRobots.includes('noindex') ? 'noindex, follow' : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

  // Served URLs redirect to the trailing-slash form (GitHub Pages
  // directory index), so the canonical must match that final form.
  if (canonicalPath !== '/' && !canonicalPath.endsWith('/')) canonicalPath = `${canonicalPath}/`;
  const canonicalUrl = `${BASE_URL}${canonicalPath}`;

  document.title = title;
  upsertMeta('meta[name="description"]', 'name', 'description', desc);
  // Meta keywords removed site-wide (audit 25 Dec 2026) — Google ignores
  // the tag. The keywords values above stay as an internal keyword map.
  document.querySelector('meta[name="keywords"]')?.remove();
  void keywords;
  upsertMeta('meta[name="robots"]', 'name', 'robots', robots);
  upsertMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
  upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', 'en_US');
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', desc);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMeta('meta[property="og:image"]', 'property', 'og:image', DEFAULT_OG_IMAGE);
  upsertMeta('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
  upsertMeta('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
  upsertMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', 'MIHORA VU Study Library — Virtual University past papers and midterm prep');
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', desc);
  upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', DEFAULT_OG_IMAGE);

  let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.rel = 'canonical';
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.href = canonicalUrl;

  const webPageNode: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: title,
    description: desc,
    inLanguage: 'en-US',
    isPartOf: { '@id': `${BASE_URL}/#website` },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['[data-speakable="true"]', 'h1']
    }
  };

  const breadcrumbNode: Record<string, unknown> = {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl}#breadcrumb`,
    itemListElement: breadcrumbs.map((b, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: b.name,
      item: b.item
    }))
  };

  upsertJsonLd('mihora-dynamic-jsonld', {
    '@context': 'https://schema.org',
    '@graph': [webPageNode, breadcrumbNode, ...graphNodes]
  });

  trackSpaPageView(canonicalPath, title);
}
