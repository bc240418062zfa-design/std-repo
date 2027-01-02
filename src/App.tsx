import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import { Resource, Course, FilterState, DownloadSession } from './types';
import { CONTACT_EMAILS } from './config/contact';
import { searchResources, countDedupedResources } from './search/searchEngine';
import { resolveResourceLocally } from './security/shardResolver';
import { checkDownloadAllowed } from './security/downloadGuard';
import { Navbar } from './components/Navbar';
import { ContinueStrip } from './components/Retention';
import { trackDownloadClick, trackYoutubeClick, trackSearchNoResults } from './utils/analytics';
import { PwaInstallPill } from './components/PwaInstallPill';
import { DEMO_EXAM_SUBJECT_CODES } from './components/demo-exam/subjectCodes';
import { ASSIGNMENT_STUDIO_SLUGS, getAssignmentStudio } from './data/assignments/meta';
import { recordRecentView } from './utils/recentlyViewed';
import { BreadcrumbBar, BreadcrumbItem } from './components/BreadcrumbBar';
import { Hero } from './components/Hero';
import { FilterBar } from './components/FilterBar';
// Modals/bar load on first use only (audit 25 Dec 2026 code-splitting).
const MultiDownloadBar = lazy(() => import('./components/MultiDownloadBar').then((m) => ({ default: m.MultiDownloadBar })));
const DownloadModal = lazy(() => import('./components/DownloadModal').then((m) => ({ default: m.DownloadModal })));
const FilePreviewModal = lazy(() => import('./components/FilePreviewModal').then((m) => ({ default: m.FilePreviewModal })));
import { MihoraLogo } from './components/MihoraLogo';
import {
  ScrollReveal,
  AnimatedButton,
  SpotlightCard,
  FloatingScrollTop,
  SmoothScroll,
  ScrollProgress,
  useScrollReveal,
  EASE_OUT_EXPO
} from './components/MotionPrimitives';
import { CelestialStarfield, CelestialOrbitalRings, CelestialDivider } from './components/CelestialBackdrop';
import observatoryArt from './assets/images/mihora_observatory_art_1795287185839.jpg';
// Route-based code splitting (Phase 2 speed fix): every page is a lazy
// chunk so the first load only ships the app shell + home view. The
// SEO manager is also lazy — it is only needed after mount, and its
// static import used to drag the 4.1 MB resources catalog into the
// main bundle via docSlug. Pages export named components, so each lazy
// import maps the named export to a default export.
const CoursesPage = lazy(() => import('./pages/CoursesPage').then((m) => ({ default: m.CoursesPage })));
const SecurityPage = lazy(() => import('./pages/SecurityPage').then((m) => ({ default: m.SecurityPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const SitemapPage = lazy(() => import('./pages/SitemapPage').then((m) => ({ default: m.SitemapPage })));
const DisclaimerPage = lazy(() => import('./pages/DisclaimerPage').then((m) => ({ default: m.DisclaimerPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const PassingSimulatorPage = lazy(() => import('./pages/PassingSimulatorPage').then((m) => ({ default: m.PassingSimulatorPage })));
const StudentHandbookPage = lazy(() => import('./pages/StudentHandbookPage').then((m) => ({ default: m.StudentHandbookPage })));
const VUGPACalculatorPage = lazy(() => import('./pages/VUGPACalculatorPage').then((m) => ({ default: m.VUGPACalculatorPage })));
const VUDatesheetGuidePage = lazy(() => import('./pages/VUDatesheetGuidePage').then((m) => ({ default: m.VUDatesheetGuidePage })));
const VUCS619GuidePage = lazy(() => import('./pages/VUCS619GuidePage').then((m) => ({ default: m.VUCS619GuidePage })));
const VUAssignmentGuidePage = lazy(() => import('./pages/VUAssignmentGuidePage').then((m) => ({ default: m.VUAssignmentGuidePage })));
const AssignmentsHubPage = lazy(() => import('./pages/AssignmentsHubPage').then((m) => ({ default: m.AssignmentsHubPage })));
const Assignment2GuidePage = lazy(() => import('./pages/Assignment2GuidePage').then((m) => ({ default: m.Assignment2GuidePage })));
const BlogHubPage = lazy(() => import('./pages/BlogHubPage').then((m) => ({ default: m.BlogHubPage })));
const VuToolkitBlogPage = lazy(() => import('./pages/VuToolkitBlogPage').then((m) => ({ default: m.VuToolkitBlogPage })));
const ScholarshipsBlogPage = lazy(() => import('./pages/ScholarshipsBlogPage').then((m) => ({ default: m.ScholarshipsBlogPage })));
const TurkiyeBlogPage = lazy(() => import('./pages/TurkiyeBlogPage').then((m) => ({ default: m.TurkiyeBlogPage })));
const ErasmusBlogPage = lazy(() => import('./pages/ErasmusBlogPage').then((m) => ({ default: m.ErasmusBlogPage })));
const EnglishTestsBlogPage = lazy(() => import('./pages/EnglishTestsBlogPage').then((m) => ({ default: m.EnglishTestsBlogPage })));
const CscBlogPage = lazy(() => import('./pages/CscBlogPage').then((m) => ({ default: m.CscBlogPage })));
const ResearchHubPage = lazy(() => import('./pages/ResearchPages').then((m) => ({ default: m.ResearchHubPage })));
const ResearchPaperPage = lazy(() => import('./pages/ResearchPages').then((m) => ({ default: m.ResearchPaperPage })));
import { RESEARCH_PAPERS } from './data/researchPapers';
const AssignmentStudioPage = lazy(() => import('./pages/AssignmentStudioPage').then((m) => ({ default: m.AssignmentStudioPage })));
const PastPapersPage = lazy(() => import('./pages/PastPapersPage').then((m) => ({ default: m.PastPapersPage })));
const StudentOffersPage = lazy(() => import('./pages/StudentOffersPage').then((m) => ({ default: m.StudentOffersPage })));
const MidtermReviewsPage = lazy(() => import('./pages/MidtermReviewsPage').then((m) => ({ default: m.MidtermReviewsPage })));
// Demo Exam replaced the old MCQs section (13 Dec 2026): /mcqs and its
// aliases render the VUTES-style demo exam; old /mcqs/<setId> URLs
// preselect that subject. src/pages/MCQsPage.tsx is left unused.
const McqBankArticlePage = lazy(() => import('./pages/McqBankArticlePage').then((m) => ({ default: m.McqBankArticlePage })));
const ApiDocsPage = lazy(() => import('./pages/ApiDocsPage').then((m) => ({ default: m.ApiDocsPage })));
const ApiDashboardPage = lazy(() => import('./pages/ApiDashboardPage').then((m) => ({ default: m.ApiDashboardPage })));
const RequestPage = lazy(() => import('./pages/RequestPage').then((m) => ({ default: m.RequestPage })));
const DemoExamPage = lazy(() => import('./components/demo-exam/DemoExamPage').then((m) => ({ default: m.DemoExamPage })));
const SubjectivePage = lazy(() => import('./pages/SubjectivePage').then((m) => ({ default: m.SubjectivePage })));
const DocumentViewerPage = lazy(() => import('./pages/DocumentViewerPage').then((m) => ({ default: m.DocumentViewerPage })));
const PrepHubPage = lazy(() => import('./pages/PrepHubPage').then((m) => ({ default: m.PrepHubPage })));
const MidtermDocPage = lazy(() => import('./pages/MidtermDocPage').then((m) => ({ default: m.MidtermDocPage })));
const StudyGuidePage = lazy(() => import('./pages/StudyGuidePage').then((m) => ({ default: m.StudyGuidePage })));
const StudyGuidesHubPage = lazy(() => import('./pages/StudyGuidesHubPage').then((m) => ({ default: m.StudyGuidesHubPage })));
// The library card pulls the doc-slug index (and with it the catalog
// chunk) — lazy so the home shell paints before the cards arrive.
const ResourceCard = lazy(() => import('./components/ResourceCard').then((m) => ({ default: m.ResourceCard })));
// Pure slug helpers only — importing these from ./docSlug would bundle
// the whole catalog into the main chunk (see docSlugBase.ts).
import {
  cleanDocumentDisplayTitle,
  extractDocSlugFromPath
} from './utils/docSlugBase';
import type { DocSlugEntry } from './utils/docSlugBase';
// Shell-safe only: the full midterm index (~820 KB JSON) and starter
// question data (~450 KB) load with lazy routes, never in the homepage
// bundle (audit 25 Dec 2026). Counts/metadata come from generated
// libraryStats; midtermPrep itself is dynamic-imported on demand below.
import { extractMidtermSlugFromPath } from './utils/midtermPrepLight';
import {
  TOTAL_RESOURCES_FALLBACK,
  UNIQUE_RESOURCES_FALLBACK,
  UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK,
  STUDY_GUIDE_COUNT,
  MIDTERM_PREP_PACK_COUNT,
  MIDTERM_PREP_COURSE_COUNT,
  STARTER_MCQ_SETS,
  STARTER_SUBJECTIVE_SETS,
  STARTER_MCQ_QUESTION_TOTAL,
  STARTER_SUBJECTIVE_QUESTION_TOTAL
} from './utils/libraryStats';

// Starter set metadata (no questions) for slug routing, breadcrumbs and
// home cards. Full question data loads with SubjectivePage / the SEO
// sync on subjective routes only.
const mcqSets = STARTER_MCQ_SETS;
const subjectiveSets = STARTER_SUBJECTIVE_SETS;
import { DEMO_EXAM_QUESTION_COUNT_TOTAL, DEMO_EXAM_SUBJECT_COUNT } from './components/demo-exam/stats';
import { BASE_REVIEWS_SUBJECTS, useReviewsCount } from './utils/reviewsApi';
import {
  BookOpen,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ListChecks,
  ArrowRight,
  Calculator,
  Award,
  FileText,
  GraduationCap,
  Flame,
  MessageSquareQuote,
  Loader2,
  WifiOff,
  Zap
} from 'lucide-react';

// Static sanitized data compiled at build time
import coursesData from './data/courses.json';

const courses: Course[] = coursesData as Course[];

// Shown while a lazy route chunk is downloading.
function PageFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-3">
      <Loader2 className="w-7 h-7 animate-spin text-blue-700 mx-auto" />
      <p className="text-sm font-semibold text-slate-700">Loading page…</p>
    </div>
  );
}

export type AppPage = 
  | 'home'
  | 'courses'
  | 'course'
  | 'doc'
  | 'prep-hub'
  | 'midterm-doc'
  | 'study-guide'
  | 'study-guides'
  | 'simulator' 
  | 'handbook' 
  | 'gpa-calculator' 
  | 'datesheet-guide' 
  | 'cs619-guide' 
  | 'assignment-guide'
  | 'assignments'
  | 'assignment-2-guide'
  | 'blog'
  | 'blog-vu-toolkit'
  | 'blog-scholarships'
  | 'blog-turkiye'
  | 'blog-erasmus'
  | 'blog-english-tests'
  | 'blog-csc'
  | 'research'
  | 'research-paper-1'
  | 'research-paper-2'
  | 'assignment-studio'
  | 'past-papers'
  | 'student-offers'
  | 'midterm-reviews'
  | 'mcqs'
  | 'mcq-bank'
  | 'api-docs'
  | 'api-dashboard'
  | 'subjective'
  | 'security' 
  | 'about' 
  | 'sitemap' 
  | 'disclaimer'
  | 'privacy-policy'
  | 'terms'
  | 'dmca'
  | 'contact'
  | 'request'
  | 'not-found';

const pagePathMap: Record<AppPage, string> = {
  home: '/',
  courses: '/courses',
  // Fallback only — course navigation always passes /courses/<code>.
  course: '/courses',
  doc: '/doc',
  'prep-hub': '/prep-hub',
  'midterm-doc': '/midterm-prep',
  'study-guide': '/study-guide',
  'study-guides': '/study-guides',
  simulator: '/simulator',
  handbook: '/handbook',
  'gpa-calculator': '/gpa-calculator',
  'datesheet-guide': '/datesheet-guide',
  'cs619-guide': '/cs619-guide',
  'assignment-guide': '/vu-assignment-solution-2026',
  assignments: '/assignments/',
  'assignment-2-guide': '/assignments/assignment-2-fall-2026-guide/',
  blog: '/blog/',
  'blog-vu-toolkit': '/blog/is-vu-toolkit-safe-legal-ethical/',
  'blog-scholarships': '/blog/fully-funded-scholarships-2027-january-february-deadlines/',
  'blog-turkiye': '/blog/turkiye-burslari-2027-complete-guide/',
  'blog-erasmus': '/blog/erasmus-mundus-joint-masters-2027-complete-guide/',
  'blog-english-tests': '/blog/ielts-vs-pte-vs-duolingo-pakistan-2027/',
  'blog-csc': '/blog/chinese-government-scholarship-csc-2027-28-hec-guide/',
  research: '/research/',
  'research-paper-1': '/research/measuring-before-claiming-open-practice-bank/',
  'research-paper-2': '/research/third-party-software-assessment-controls-case-study/',
  // Fallback only — studio navigation always passes /assignments/<slug>.
  'assignment-studio': '/assignments/',
  'past-papers': '/past-papers',
  'student-offers': '/student-offers',
  'midterm-reviews': '/midterm-reviews',
  mcqs: '/mcqs',
  'mcq-bank': '/vu-mcqs-bank',
  'api-docs': '/api',
  'api-dashboard': '/api/dashboard',
  subjective: '/subjective',
  security: '/security',
  about: '/about',
  sitemap: '/sitemap',
  disclaimer: '/disclaimer',
  'privacy-policy': '/privacy-policy',
  terms: '/terms',
  dmca: '/dmca',
  contact: '/contact',
  request: '/request',
  // No canonical path of its own; only reached for unmatched URLs.
  'not-found': '/'
};

function getPageFromPath(): AppPage {
  if (typeof window === 'undefined') return 'home';
  const pathname = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
  if (pathname.startsWith('/midterm-prep/')) return 'midterm-doc';
  if (pathname === '/prep-hub') return 'prep-hub';
  // Old hub URL (and its 2026 alias): the hub moved to /prep-hub —
  // the page renders the new hub; the address bar is corrected to
  // /prep-hub/ by the mount effect and the popstate handler below.
  if (pathname === '/midterm-prep' || pathname === '/midterm-prep-2026') return 'prep-hub';
  if (pathname.startsWith('/doc/')) return 'doc';
  if (pathname === '/study-guides') return 'study-guides';
  if (pathname.startsWith('/study-guide/')) return 'study-guide';
  if (pathname === '/courses' || pathname === '/vu-course-list' || pathname === '/course-list') return 'courses';
  if (pathname.startsWith('/courses/')) {
    // /courses/<code> is the dedicated course page (prerendered for
    // every catalog course at the lowercase path). An unknown code —
    // or extra path segments — is a genuine 404; it must never
    // silently land on the homepage or the directory.
    return getCourseCodeFromPath() ? 'course' : 'not-found';
  }
  if (pathname === '/simulator' || pathname === '/calculator' || pathname === '/mid-calculator' || pathname === '/vu-mid-calculator') return 'simulator';
  if (pathname === '/handbook' || pathname === '/guide' || pathname === '/rules' || pathname === '/vu-student-handbook') return 'handbook';
  if (pathname === '/gpa-calculator' || pathname === '/cgpa-calculator' || pathname === '/gpa') return 'gpa-calculator';
  if (pathname === '/datesheet-guide' || pathname === '/datesheet' || pathname === '/datesheet-maker') return 'datesheet-guide';
  if (pathname === '/cs619-guide' || pathname === '/cs619' || pathname === '/fyp') return 'cs619-guide';
  if (pathname === '/blog') return 'blog';
  if (pathname === '/blog/is-vu-toolkit-safe-legal-ethical') return 'blog-vu-toolkit';
  if (pathname === '/blog/fully-funded-scholarships-2027-january-february-deadlines') return 'blog-scholarships';
  if (pathname === '/blog/turkiye-burslari-2027-complete-guide') return 'blog-turkiye';
  if (pathname === '/blog/erasmus-mundus-joint-masters-2027-complete-guide') return 'blog-erasmus';
  if (pathname === '/blog/ielts-vs-pte-vs-duolingo-pakistan-2027') return 'blog-english-tests';
  if (pathname === '/blog/chinese-government-scholarship-csc-2027-28-hec-guide') return 'blog-csc';
  if (pathname === '/research') return 'research';
  if (pathname === '/research/measuring-before-claiming-open-practice-bank') return 'research-paper-1';
  if (pathname === '/research/third-party-software-assessment-controls-case-study') return 'research-paper-2';
  if (pathname === '/assignments') return 'assignments';
  // Blog/guide article inside /assignments/ — must win over the studio
  // slug check below (it is not a studio slug).
  if (pathname === '/assignments/assignment-2-fall-2026-guide') return 'assignment-2-guide';
  if (pathname.startsWith('/assignments/')) {
    // Validated against the studio slug set, like /courses/<code>:
    // an unknown slug is a genuine 404, never the hub under a wrong URL.
    return getAssignmentSlugFromPath() ? 'assignment-studio' : 'not-found';
  }
  if (
    pathname === '/vu-assignment-solution-2026' ||
    pathname === '/assignment-solutions-2026' ||
    pathname === '/assignment-guide' ||
    pathname === '/gdb'
  ) return 'assignment-guide';
  if (
    pathname === '/past-papers' ||
    pathname === '/pastpapers' ||
    pathname === '/reviews'
  ) return 'past-papers';
  if (pathname === '/vu-mcqs-bank') return 'mcq-bank';
  if (
    pathname === '/mcqs' ||
    pathname === '/mcq' ||
    pathname === '/quiz' ||
    pathname === '/quizzes' ||
    pathname === '/live-mids-mcqs'
  ) return 'mcqs';
  if (
    pathname.startsWith('/mcqs/') ||
    pathname.startsWith('/mcq/') ||
    pathname.startsWith('/quiz/') ||
    pathname.startsWith('/quizzes/')
  ) {
    // A slug that resolves to no known set is a genuine 404 — never
    // silently render the hub under a wrong URL (mistyped WhatsApp
    // links must say so, like unknown courses/docs already do).
    return getMcqSetIdFromPath() ? 'mcqs' : 'not-found';
  }
  if (
    pathname === '/subjective' ||
    pathname === '/fast-learning' ||
    pathname === '/vu-subjective-solved'
  ) return 'subjective';
  if (pathname.startsWith('/subjective/')) {
    return getSubjectiveSetIdFromPath() ? 'subjective' : 'not-found';
  }
  if (pathname === '/student-offers' || pathname === '/student-discounts' || pathname === '/offers') return 'student-offers';
  if (pathname === '/midterm-reviews' || pathname.startsWith('/midterm-reviews/') || pathname === '/finalterm-reviews' || pathname.startsWith('/finalterm-reviews/') || pathname === '/current-reviews' || pathname.startsWith('/current-reviews/')) return 'midterm-reviews';
  if (pathname === '/security' || pathname === '/privacy') return 'security';
  if (pathname === '/about' || pathname === '/mission') return 'about';
  if (pathname === '/sitemap') return 'sitemap';
  if (pathname === '/disclaimer') return 'disclaimer';
  if (pathname === '/privacy-policy') return 'privacy-policy';
  if (pathname === '/terms' || pathname === '/terms-of-use') return 'terms';
  if (pathname === '/dmca' || pathname === '/copyright') return 'dmca';
  if (pathname === '/search') return 'home';
  if (pathname === '/contact' || pathname === '/contact-us') return 'contact';
  if (pathname === '/api/dashboard') return 'api-dashboard';
  if (pathname === '/api' || pathname === '/api-docs' || pathname === '/developers') return 'api-docs';
  if (pathname === '/request' || pathname === '/complaint' || pathname === '/report') return 'request';

  // Backward compatibility with legacy hash
  const hash = window.location.hash.toLowerCase();
  if (hash === '#courses') return 'courses';
  if (hash === '#simulator' || hash === '#calculator') return 'simulator';
  if (hash === '#handbook' || hash === '#guide') return 'handbook';
  if (hash === '#gpa' || hash === '#gpa-calculator') return 'gpa-calculator';
  if (hash === '#datesheet' || hash === '#datesheet-guide') return 'datesheet-guide';
  if (hash === '#cs619' || hash === '#cs619-guide') return 'cs619-guide';
  if (hash === '#assignments') return 'assignments';
  if (hash === '#blog') return 'blog';
  if (hash === '#assignment-guide' || hash === '#assignment-2026') return 'assignment-guide';
  if (hash === '#past-papers' || hash === '#pastpapers') return 'past-papers';
  if (hash === '#mcqs' || hash === '#mcq' || hash === '#quiz') return 'mcqs';
  if (hash === '#subjective' || hash === '#subjective-prep') return 'subjective';
  if (hash === '#student-offers' || hash === '#offers') return 'student-offers';
  if (hash === '#midterm-reviews' || hash === '#reviews') return 'midterm-reviews';
  if (hash === '#security' || hash === '#relay') return 'security';
  if (hash === '#about' || hash === '#mission') return 'about';
  if (hash === '#sitemap') return 'sitemap';
  if (hash === '#disclaimer' || hash === '#terms') return 'disclaimer';

  // The homepage is the only bare path; anything else unmatched is a real 404.
  if (pathname === '/') return 'home';

  return 'not-found';
}

/** Valid catalog course code from /courses/<code>, else null. */
function getCourseCodeFromPath(): string | null {
  if (typeof window === 'undefined') return null;
  const parts = window.location.pathname.toLowerCase().split('/').filter(Boolean);
  if (parts.length !== 2 || parts[0] !== 'courses') return null;
  const code = parts[1].toUpperCase();
  return courses.some((c) => c.code === code) ? code : null;
}

function getMcqSetIdFromPath(): string | null {
  if (typeof window === 'undefined') return null;
  const pathname = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  if (!['mcqs', 'mcq', 'quiz', 'quizzes'].includes(parts[0])) return null;

  const slug = parts[1];
  const exact = mcqSets.find((s) => s.id === slug);
  if (exact) return exact.id;

  // Every demo-exam subject (435) gets /mcqs/<code>-midterm and
  // /mcqs/<code>-finalterm — YouTube descriptions can link straight to
  // the subject. Unknown codes still fall through to a genuine 404.
  const demoMatch = slug.match(/^([a-z]{2,4}[0-9]{3}[a-z]?)-(midterm|finalterm)$/);
  if (demoMatch && DEMO_EXAM_SUBJECT_CODES.has(demoMatch[1].toUpperCase())) {
    return slug;
  }

  const midAlias = mcqSets.find((s) => s.id === `${slug}-midterm`);
  if (midAlias) return midAlias.id;

  const finalAlias = mcqSets.find((s) => s.id === slug.replace(/-final$/, '-finalterm'));
  if (finalAlias) return finalAlias.id;

  const byCourse = mcqSets.find((s) => s.courseCode.toLowerCase() === slug);
  return byCourse ? byCourse.id : null;
}

function getSubjectiveSetIdFromPath(): string | null {
  if (typeof window === 'undefined') return null;
  const pathname = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  if (parts[0] !== 'subjective') return null;

  const slug = parts[1];
  const exact = subjectiveSets.find((s) => s.id === slug);
  if (exact) return exact.id;

  const subAlias = subjectiveSets.find((s) => s.id === `${slug}-subjective`);
  if (subAlias) return subAlias.id;

  const byCourse = subjectiveSets.find((s) => s.courseCode.toLowerCase() === slug);
  return byCourse ? byCourse.id : null;
}

function getStudyGuideCodeFromPath(): string | null {
  if (typeof window === 'undefined') return null;
  const pathname = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  if (parts[0] !== 'study-guide') return null;
  // Canonical guide URLs are UPPERCASE codes (the prerender emits
  // dist/study-guide/<CODE>/ and GitHub Pages is case-sensitive).
  return parts[1].toUpperCase();
}

/** Valid studio slug from /assignments/<slug>, else null. */
function getAssignmentSlugFromPath(): string | null {
  if (typeof window === 'undefined') return null;
  const pathname = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length !== 2 || parts[0] !== 'assignments') return null;
  return ASSIGNMENT_STUDIO_SLUGS.has(parts[1]) ? parts[1] : null;
}

export default function App() {
  const { total: reviewsTotal } = useReviewsCount();
  useScrollReveal();
  const [currentPage, setCurrentPage] = useState<AppPage>(getPageFromPath);
  const [currentPathname, setCurrentPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  // Recently-viewed (Retention Wave A): remember content pages so the
  // homepage Continue strip can resume them. Title settles after the
  // page's own SEO effect, hence the short delay.
  useEffect(() => {
    if (currentPage === 'home' || currentPage === 'mcqs') return;
    const t = window.setTimeout(() => {
      const kind =
        currentPage === 'midterm-reviews' ? 'review'
        : currentPage === 'study-guide' ? 'guide'
        : currentPage === 'doc' || currentPage === 'midterm-doc' ? 'doc'
        : currentPage === 'course' ? 'subject'
        : 'page';
      recordRecentView(window.location.pathname, document.title, kind);
    }, 600);
    return () => window.clearTimeout(t);
  }, [currentPage, currentPathname]);
  const [selectedMcqSetId, setSelectedMcqSetId] = useState<string | null>(getMcqSetIdFromPath);
  const [selectedSubjectiveSetId, setSelectedSubjectiveSetId] = useState<string | null>(
    getSubjectiveSetIdFromPath
  );
  const [selectedDocSlug, setSelectedDocSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? extractDocSlugFromPath(window.location.pathname) : null
  );
  const [selectedMidtermSlug, setSelectedMidtermSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? extractMidtermSlugFromPath(window.location.pathname) : null
  );
  const [selectedStudyGuideCode, setSelectedStudyGuideCode] = useState<string | null>(() =>
    typeof window !== 'undefined' ? getStudyGuideCodeFromPath() : null
  );
  const [selectedCourseCode, setSelectedCourseCode] = useState<string | null>(() =>
    typeof window !== 'undefined' ? getCourseCodeFromPath() : null
  );
  const [selectedAssignmentSlug, setSelectedAssignmentSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? getAssignmentSlugFromPath() : null
  );
  // Timestamp of the last client-side navigation — guide pages fire their
  // GA4 page_view only for SPA navigations (see studyGuideSeo.ts).
  const [lastSpaNavAt, setLastSpaNavAt] = useState<number>(0);
  const [examStudioTab, setExamStudioTab] = useState<'mcqs' | 'subjective'>('mcqs');
  // Exam-room screens (demo login/instructions/exam) hide the site
  // header/footer for a real-exam feel; shell screens keep them.
  // null = demo page not reported yet (lazy chunk still loading, or
  // unmounted): chrome stays hidden on the demo route so the header/
  // footer never flash before the login screen appears. Only an
  // explicit false (select/results/dashboard) brings chrome back.
  const [demoExamRoom, setDemoExamRoom] = useState<boolean | null>(null);
  const hideSiteChrome: boolean = (currentPage === 'mcqs' && demoExamRoom !== false) || currentPage === 'assignment-studio' || currentPage === 'assignments';
  const demoExamStats = {
    subjects: DEMO_EXAM_SUBJECT_COUNT,
    questions: DEMO_EXAM_QUESTION_COUNT_TOTAL,
  };
  const [pastPapersCourse, setPastPapersCourse] = useState<string>('CS101');

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    course: '',
    type: '',
    format: '',
    tags: [],
    solvedOnly: false,
    pastPapersOnly: false,
    currentOnly: false
  });
  const [limit, setLimit] = useState<number>(12);
  const [selectedRLHs, setSelectedRLHs] = useState<Set<string>>(new Set());

  // Library catalog — loaded as a separate chunk after mount (see the
  // TOTAL_RESOURCES_FALLBACK comment above). Empty until it arrives; the
  // library list shows a loading state meanwhile instead of "no results".
  const [resources, setResources] = useState<Resource[]>([]);
  const [catalogReady, setCatalogReady] = useState(false);
  const displayTotalResources = resources.length || TOTAL_RESOURCES_FALLBACK;

  // Download Session States
  const [downloadSession, setDownloadSession] = useState<DownloadSession | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);
  // Batch-download outcome: null = no error to show. Total failure gets a
  // retry; partial failure reports how many of N files actually started.
  const [zipError, setZipError] = useState<{ message: string; canRetry: boolean } | null>(null);
  // Connectivity: banner appears/disappears automatically with the
  // browser's online/offline events.
  const [isOffline, setIsOffline] = useState<boolean>(
    () => typeof navigator !== 'undefined' && !navigator.onLine
  );
  const [showAllCoursesFooter, setShowAllCoursesFooter] = useState(false);

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  const searchResultsRef = useRef<HTMLDivElement>(null);

  const resourceTypeCounts = useMemo(() => {
    // Catalog chunk loads only on home; on other routes (demo exam,
    // results, doc viewer) fall back to the build-generated counts so
    // the footer never shows 0. Same computed numbers everywhere.
    // Unique-file type counts (repeat catalog listings collapsed by
    // course + file name), matching the labels these counts sit under.
    const counts: Record<string, number> = resources.length
      ? {}
      : { ...UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK };
    const seenUnique = new Set<string>();
    for (const r of resources) {
      const key = `${(r.course || '').toUpperCase()}\0${(r.name || '').toLowerCase()}`;
      if (seenUnique.has(key)) continue;
      seenUnique.add(key);
      counts[r.type] = (counts[r.type] || 0) + 1;
    }
    return {
      finalterm: counts['FINALTERM'] || 0,
      quiz: counts['QUIZ'] || 0,
      midterm: counts['MIDTERM'] || 0,
      mcqfile: counts['MCQFILE'] || 0,
      handout: counts['HANDOUT'] || 0,
      assignment: counts['ASSIGNMENT'] || 0,
      interactiveMcqs: STARTER_MCQ_QUESTION_TOTAL,
      interactiveSubjective: STARTER_SUBJECTIVE_QUESTION_TOTAL
    };
  }, [resources]);

  // Listen to popstate changes for real browser back/forward and clean URLs
  useEffect(() => {
    const handleLocationChange = () => {
      const nextPath = window.location.pathname;
      const cleanPath = nextPath.toLowerCase().replace(/\/$/, '') || '/';
      setCurrentPathname(nextPath);
      // Old hub URL: the hub moved to /prep-hub — keep the address bar
      // honest when the user lands on (or goes back to) /midterm-prep.
      if (cleanPath === '/midterm-prep' || cleanPath === '/midterm-prep-2026') {
        window.history.replaceState(null, '', '/prep-hub/');
        setCurrentPathname('/prep-hub/');
      }
      setCurrentPage(getPageFromPath());
      setSelectedMcqSetId(getMcqSetIdFromPath());
      setSelectedSubjectiveSetId(getSubjectiveSetIdFromPath());
      setSelectedDocSlug(extractDocSlugFromPath(nextPath));
      setSelectedMidtermSlug(extractMidtermSlugFromPath(nextPath));
      setSelectedStudyGuideCode(getStudyGuideCodeFromPath());
      setSelectedAssignmentSlug(getAssignmentSlugFromPath());
      // Back/forward to /courses/<code> restores the dedicated course
      // page (never the filtered homepage). The prerendered canonical
      // is lowercase, so /courses/CS201/ is corrected in place.
      const courseCode = getCourseCodeFromPath();
      setSelectedCourseCode(courseCode);
      if (courseCode) {
        const canonicalPath = `/courses/${courseCode.toLowerCase()}`;
        if (nextPath !== canonicalPath) {
          window.history.replaceState(null, '', canonicalPath);
          setCurrentPathname(canonicalPath);
        }
      }
      if (cleanPath === '/vu-handouts-pdf') {
        setFilters((prev) => ({ ...prev, course: '', type: 'HANDOUT' }));
      }
      // Back/forward to the course-filtered library (/?course=CODE)
      // restores that filter; plain / clears it.
      if (cleanPath === '/') {
        const courseParam = new URLSearchParams(window.location.search).get('course');
        const upper = courseParam?.toUpperCase() || '';
        setFilters((prev) => ({
          ...prev,
          course: courses.some((c) => c.code === upper) ? upper : ''
        }));
      }
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Support deep links from sitemap or external bookmarks (e.g. /courses/cs101, /vu-handouts-pdf, ?course=CS101 or ?q=midterm)
  useEffect(() => {
    try {
      const pathname = window.location.pathname.toLowerCase().replace(/\/$/, '');
      // Old hub URL: same /prep-hub address-bar fix as the popstate
      // handler (the prerendered redirect page covers direct visits;
      // this covers the SPA shell).
      if (pathname === '/midterm-prep' || pathname === '/midterm-prep-2026') {
        window.history.replaceState(null, '', '/prep-hub/');
        setCurrentPathname('/prep-hub/');
      }
      if (pathname === '/vu-handouts-pdf') {
        setFilters((prev) => ({ ...prev, type: 'HANDOUT' }));
        setCurrentPage('home');
      } else if (pathname.startsWith('/courses/')) {
        // Dedicated course page. Unknown codes are already routed to
        // 'not-found' by getPageFromPath() — never override that with
        // a silent hop to the homepage. Valid codes keep the course
        // view; only the address-bar case is corrected to the
        // prerendered lowercase canonical (/courses/CS201/ ->
        // /courses/cs201), with no reload.
        const code = getCourseCodeFromPath();
        if (code) {
          setSelectedCourseCode(code);
          setCurrentPage('course');
          const canonicalPath = `/courses/${code.toLowerCase()}`;
          if (window.location.pathname !== canonicalPath) {
            window.history.replaceState(null, '', canonicalPath);
            setCurrentPathname(canonicalPath);
          }
        }
      }

      const params = new URLSearchParams(window.location.search);
      const courseParam = params.get('course');
      const qParam = params.get('q');
      // ?course=CODE is the course-filtered LIBRARY view (distinct
      // from the /courses/<code> course page). It only applies on /
      // and the legacy /courses?course=CODE prerender CTA, whose URL
      // is normalized to /?course=CODE.
      if (courseParam && (pathname === '' || pathname === '/' || pathname === '/courses')) {
        const upper = courseParam.toUpperCase();
        if (courses.some((c) => c.code === upper)) {
          setFilters((prev) => ({ ...prev, course: upper }));
          setCurrentPage('home');
          const libraryPath = `/?course=${upper}`;
          if (`${window.location.pathname}${window.location.search}` !== libraryPath) {
            window.history.replaceState(null, '', libraryPath);
            setCurrentPathname('/');
          }
        }
      }
      if (qParam) {
        setQuery(qParam);
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  // Shareable search (P1-10): keep ?q= in the address bar in sync with
  // the library search so a copied URL reproduces the same results.
  // replaceState (no history spam), debounced, home page only; the
  // ?course= filter param is preserved.
  useEffect(() => {
    if (currentPage !== 'home') return;
    const t = window.setTimeout(() => {
      try {
        const url = new URL(window.location.href);
        if (url.pathname !== '/' && url.pathname !== '/search' && url.pathname !== '/search/') return;
        const q = query.trim();
        if (q) url.searchParams.set('q', q);
        else url.searchParams.delete('q');
        const next = `${url.pathname}${url.search}${url.hash}`;
        if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
          window.history.replaceState(null, '', next);
        }
      } catch { /* URL sync is best-effort */ }
    }, 400);
    return () => window.clearTimeout(t);
  }, [query, currentPage]);

  // Load the 28,328-record library catalog as its own chunk — but only
  // on the home/library page, which is the only place that searches or
  // lists it. Other pages (doc viewer, courses, MCQs, simulator) never
  // need it, so they skip the download entirely. The hero, filters and
  // counts paint first; search results and the library grid fill in
  // when the chunk arrives.
  useEffect(() => {
    if (currentPage !== 'home') return;
    let active = true;
    import('./data/resources.json')
      .then((m) => {
        if (!active) return;
        setResources(m.default as Resource[]);
        setCatalogReady(true);
      })
      .catch(() => {
        // Catalog failed to load — library stays in its loading state;
        // the rest of the site (midterm pages, calculators) does not
        // depend on it.
      });
    return () => {
      active = false;
    };
  }, [currentPage]);

  const handleNavigate = (page: AppPage, customPath?: string) => {
    setCurrentPage(page);
    if (page === 'mcqs') {
      setSelectedMcqSetId(null);
    }
    if (page === 'subjective') {
      setSelectedSubjectiveSetId(null);
    }
    if (page !== 'course') {
      setSelectedCourseCode(null);
    }
    if (page !== 'assignment-studio') {
      setSelectedAssignmentSlug(null);
    }
    if (page === 'home' && !customPath) {
      // Plain home navigation drops any course-library filter, so the
      // view always matches the bare / URL it pushes.
      setFilters((prev) => (prev.course ? { ...prev, course: '' } : prev));
    }
    const targetPath = customPath || pagePathMap[page] || '/';
    setCurrentPathname(targetPath.split('?')[0]);
    setLastSpaNavAt(Date.now());
    if (`${window.location.pathname}${window.location.search}` !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    // Instant jump + focus the page heading: smooth-scrolling a whole
    // page change feels like lag, and keyboard/screen-reader users
    // must land at the top of the new page, not the old focus point.
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setTimeout(() => {
      const heading = document.querySelector<HTMLElement>('main h1, h1');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }, 60);
  };

  // Library search from any branded 404 (unknown routes, unknown /doc
  // slugs, unknown courses): run the query on the homepage and scroll
  // to the search box. Shared by the not-found render and the doc
  // viewer so both 404 paths behave identically.
  const handleLibrarySearch = (q: string) => {
    setQuery(q);
    handleNavigate('home');
    setTimeout(() => {
      scrollToSearch();
    }, 120);
  };

  const handleOpenCatalogFilter = (nextType: string, customPath = '/') => {
    setCurrentPage('home');
    setQuery('');
    setFilters({
      course: '',
      type: nextType,
      format: '',
      tags: [],
      solvedOnly: false,
      pastPapersOnly: false,
      currentOnly: false
    });
    setCurrentPathname(customPath);
    if (window.location.pathname !== customPath) {
      window.history.pushState(null, '', customPath);
    }
    setTimeout(() => {
      scrollToSearch();
    }, 80);
  };

  const handleSelectMcqSet = (setId: string | null) => {
    setCurrentPage('mcqs');
    setSelectedMcqSetId(setId);
    const targetPath = setId ? `/mcqs/${setId}` : '/mcqs';
    setCurrentPathname(targetPath);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSubjectiveSet = (setId: string | null) => {
    setCurrentPage('subjective');
    setSelectedSubjectiveSetId(setId);
    const targetPath = setId ? `/subjective/${setId}` : '/subjective';
    setCurrentPathname(targetPath);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Course identity: /courses/<code> is the dedicated course page
  // (title, packs, guide, demo exam, library link) — never the
  // filtered homepage. The filtered library lives at /?course=CODE
  // (handleOpenCourseLibrary below).
  const handleSelectCourse = (courseCode: string) => {
    const upper = courseCode.toUpperCase();
    if (!courses.some((c) => c.code === upper)) {
      // Codes outside the catalog (e.g. CS403P packs, EDU408+ guides)
      // have no prerendered course page, so /courses/<code> would 404
      // on refresh. Keep the legacy filtered-library landing for
      // those instead of inventing a course page for them.
      handleOpenCourseLibrary(upper);
      return;
    }
    setSelectedCourseCode(upper);
    setQuery('');
    setCurrentPage('course');
    const targetPath = `/courses/${upper.toLowerCase()}`;
    setCurrentPathname(targetPath);
    setLastSpaNavAt(Date.now());
    if (`${window.location.pathname}${window.location.search}` !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setTimeout(() => {
      const heading = document.querySelector<HTMLElement>('main h1, h1');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }, 60);
  };

  const handleOpenCourseLibrary = (courseCode: string) => {
    const upper = courseCode.toUpperCase();
    setFilters((prev) => ({ ...prev, course: upper }));
    setQuery('');
    setSelectedCourseCode(null);
    setCurrentPage('home');
    const targetPath = `/?course=${upper}`;
    setCurrentPathname('/');
    if (`${window.location.pathname}${window.location.search}` !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    setTimeout(() => {
      scrollToSearch();
    }, 80);
  };

  const handleOpenDocSlug = (slug: string) => {
    const cleanSlug = slug.replace(/^\/?doc\//i, '').replace(/\/+$/g, '');
    setSelectedDocSlug(cleanSlug);
    setCurrentPage('doc');
    const targetPath = `/doc/${cleanSlug}`;
    setCurrentPathname(targetPath);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMidtermDoc = async (filename: string) => {
    const cleanSlug = filename.replace(/^\/?midterm-prep\//i, '').replace(/\/+$/g, '');
    // Canonical filename needs the full index — lazy chunk, loaded here
    // on first midterm navigation. Failure keeps the old fallback: the
    // cleaned slug itself.
    let canonicalName = cleanSlug;
    try {
      const m = await import('./utils/midtermPrep');
      const matched = m.findMidtermEntryBySlug(cleanSlug);
      if (matched) canonicalName = matched.filename;
    } catch {
      // keep cleanSlug
    }
    setSelectedMidtermSlug(canonicalName);
    setCurrentPage('midterm-doc');
    const targetPath = `/midterm-prep/${canonicalName}`;
    setCurrentPathname(targetPath);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStudyGuide = (code: string) => {
    // Canonical guide URLs are UPPERCASE codes (the prerender emits
    // dist/study-guide/<CODE>/ and GitHub Pages is case-sensitive), so
    // SPA navigation must push the uppercase form — a lowercase URL
    // would 404 on refresh.
    const cleanCode = code.replace(/^\/?study-guide\//i, '').replace(/\/+$/g, '').toUpperCase();
    setSelectedStudyGuideCode(cleanCode);
    setCurrentPage('study-guide');
    const targetPath = `/study-guide/${cleanCode}/`;
    setCurrentPathname(targetPath);
    setLastSpaNavAt(Date.now());
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStudyGuidesHub = () => {
    setCurrentPage('study-guides');
    setCurrentPathname('/study-guides/');
    setLastSpaNavAt(Date.now());
    if (window.location.pathname !== '/study-guides/') {
      window.history.pushState(null, '', '/study-guides/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAssignment = (slug: string) => {
    const clean = slug.replace(/^\/?assignments\//i, '').replace(/\/+$/g, '').toLowerCase();
    if (!ASSIGNMENT_STUDIO_SLUGS.has(clean)) return;
    setSelectedAssignmentSlug(clean);
    setCurrentPage('assignment-studio');
    const targetPath = `/assignments/${clean}`;
    setCurrentPathname(targetPath);
    setLastSpaNavAt(Date.now());
    if (`${window.location.pathname}${window.location.search}` !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setTimeout(() => {
      const heading = document.querySelector<HTMLElement>('main h1, h1');
      if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
    }, 60);
  };

  const handleNavigateAssignmentsHub = () => handleNavigate('assignments');

  // The doc entry lookup needs the catalog chunk (docSlug imports it
  // statically), so it loads lazily and only for /doc/ routes — the
  // viewer itself is a lazy page, so the chunk arrives with it.
  const [activeDocEntry, setActiveDocEntry] = useState<DocSlugEntry | null>(null);
  useEffect(() => {
    if (!selectedDocSlug) {
      setActiveDocEntry(null);
      return;
    }
    let active = true;
    import('./utils/docSlug')
      .then((m) => {
        if (!active) return;
        setActiveDocEntry(m.findDocEntryBySlug(selectedDocSlug));
      })
      .catch(() => {
        if (active) setActiveDocEntry(null);
      });
    return () => {
      active = false;
    };
  }, [selectedDocSlug]);

  // Full midterm index loads only when a route needs it (course page,
  // course-filtered library, midterm doc) — same pattern as docSlug.
  const [midtermPrep, setMidtermPrep] = useState<
    typeof import('./utils/midtermPrep') | null
  >(null);
  useEffect(() => {
    if (midtermPrep) return;
    if (!selectedCourseCode && !filters.course && !selectedMidtermSlug) return;
    let active = true;
    import('./utils/midtermPrep')
      .then((m) => {
        if (active) setMidtermPrep(m);
      })
      .catch(() => {
        // Packs section simply stays empty; prerendered HTML already
        // carries the links for crawlers/no-JS.
      });
    return () => {
      active = false;
    };
  }, [selectedCourseCode, filters.course, selectedMidtermSlug, midtermPrep]);

  const activeMidtermEntry = useMemo(
    () =>
      selectedMidtermSlug && midtermPrep
        ? midtermPrep.findMidtermEntryBySlug(selectedMidtermSlug)
        : null,
    [selectedMidtermSlug, midtermPrep]
  );

  const activeCourseMidtermDocs = useMemo(
    () =>
      filters.course && midtermPrep
        ? midtermPrep.getMidtermDocsForCourse(filters.course)
        : [],
    [filters.course, midtermPrep]
  );

  // Dynamically synchronize document title, OpenGraph, canonical URL, and JSON-LD (SEO + AEO Speakable)
  // seoManager is loaded lazily: its static import used to pull the
  // whole catalog into the main bundle via docSlug. The prerendered
  // HTML already carries correct meta, so the runtime sync can wait
  // for the chunk.
  useEffect(() => {
    // Study-guide pages own their SEO (src/utils/studyGuideSeo.ts) —
    // syncRouteSeo has no branch for them and would overwrite the
    // prerendered meta with homepage defaults, and record guide views
    // as "/" in GA4. App.tsx only owns the guard; seoManager is untouched.
    if (currentPage === 'study-guide' || currentPage === 'study-guides') return;
    const activeMcqSet = selectedMcqSetId
      ? mcqSets.find((s) => s.id === selectedMcqSetId) || null
      : null;
    // seoManager's subjective FAQ schema needs real questions, so the
    // full subjective data loads with this sync on subjective routes
    // only (see Promise.all below); shell metadata is not enough there.
    const totalMcqQuestions = STARTER_MCQ_QUESTION_TOTAL;
    const totalSubjectiveQuestions = STARTER_SUBJECTIVE_QUESTION_TOTAL;

    let active = true;
    Promise.all([
      import('./utils/seoManager'),
      selectedSubjectiveSetId
        ? import('./data/subjective')
        : Promise.resolve(null)
    ])
      .then(([{ syncRouteSeo }, subjectiveData]) => {
        if (!active) return;
        const activeSubjectiveSet =
          subjectiveData && selectedSubjectiveSetId
            ? subjectiveData.subjectiveSets.find(
                (x) => x.id === selectedSubjectiveSetId
              ) || null
            : null;
        syncRouteSeo({
          // seoManager's course branch is keyed on
          // page==='home' + selectedCourseCode (the old filtered-
          // homepage identity). The dedicated course page must keep
          // that exact title/canonical/breadcrumb/JSON-LD, so map
          // 'course' onto it instead of falling through to the
          // homepage defaults (canonical '/').
          page: currentPage === 'course' ? 'home' : currentPage,
          // Metadata carries every field seoManager reads for MCQ sets
          // (id/courseCode/courseTitle/termLabel); questions unused.
          selectedMcqSet: activeMcqSet as never,
          selectedSubjectiveSet: activeSubjectiveSet,
          selectedDocSlug: activeDocEntry?.slug || selectedDocSlug,
          selectedDoc: activeDocEntry?.resource || null,
          selectedMidtermEntry: activeMidtermEntry,
          selectedCourseCode:
            currentPage === 'course' ? selectedCourseCode || '' : filters.course,
          selectedAssignmentSlug,
          activeFilterType: filters.type,
          pathnameOverride: currentPathname,
          courses,
          totalResources: UNIQUE_RESOURCES_FALLBACK,
          totalMcqQuestions,
          totalSubjectiveQuestions
        });
      })
      .catch(() => {
        // SEO sync is best-effort at runtime; prerendered meta stays.
      });
    return () => {
      active = false;
    };
  }, [
    currentPage,
    currentPathname,
    filters.course,
    filters.type,
    selectedMcqSetId,
    selectedSubjectiveSetId,
    selectedDocSlug,
    selectedCourseCode,
    selectedAssignmentSlug,
    activeDocEntry,
    activeMidtermEntry,
    resources
  ]);

  // Compute search results with ranking algorithm
  const {
    resources: filteredResources,
    totalCount: totalMatchingCount,
    suggestion: searchSuggestion
  } = useMemo(() => {
    return searchResources(resources, query, filters, limit);
  }, [query, filters, limit, resources]);

  // Zero/weak-result searches -> GA4, once per settled query, so real
  // student typos drive the synonym map.
  const lastNoResultQueryRef = useRef('');
  useEffect(() => {
    const term = query.trim();
    if (!term || !catalogReady || !searchSuggestion) return;
    if (lastNoResultQueryRef.current === term) return;
    const t = window.setTimeout(() => {
      lastNoResultQueryRef.current = term;
      trackSearchNoResults(term, searchSuggestion);
    }, 1200);
    return () => window.clearTimeout(t);
  }, [query, searchSuggestion, catalogReady]);

  // Unique-file counts per type/format for the filter dropdown labels, so
  // the numbers stay truthful now that repeat listings are collapsed.
  const dedupedCounts = useMemo(() => countDedupedResources(resources), [resources]);

  // Handle single resource download with Resilient Shard Fallback
  const handleDownload = async (resource: Resource) => {
    const guard = checkDownloadAllowed(1);
    if (!guard.allowed) { alert(guard.message); return; }
    trackDownloadClick(resource.course, resource.format);
    setDownloadSession({
      rlh: resource.rlh,
      name: resource.name,
      format: resource.format,
      course: resource.course,
      status: 'resolving'
    });

    try {
      let downloadUrl = '';
      let token: string | undefined = undefined;
      let expiresIn: number | undefined = undefined;

      // Stage 1A: Attempt Server-side Relay (Active in local dev or configured relay)
      try {
        const res = await fetch('/api/resolve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rlh: resource.rlh })
        });

        if (res.ok) {
          const data = await res.json();
          if (data.ok && data.downloadUrl) {
            downloadUrl = data.downloadUrl;
            token = data.token;
            expiresIn = data.expiresIn;
          }
        }
      } catch {
        // Fallback to client-side shard resolution
      }

      // Stage 1B: Resilient Static Fallback (for GitHub Pages static deployments)
      if (!downloadUrl) {
        const resolved = await resolveResourceLocally(resource.rlh);
        downloadUrl = resolved.directDownloadUrl;
      }

      if (!downloadUrl) {
        throw new Error('Resource not available.');
      }

      setDownloadSession((prev) =>
        prev
          ? {
              ...prev,
              status: 'ready',
              token,
              downloadUrl,
              expiresIn: expiresIn || 120
            }
          : null
      );

      // Automatically trigger stage 2 download
      triggerFileStream(downloadUrl);
    } catch (err: any) {
      console.error('Download resolution error:', err);
      setDownloadSession((prev) =>
        prev
          ? {
              ...prev,
              status: 'error',
              errorMessage: 'This resource is temporarily unavailable.'
            }
          : null
      );
    }
  };

  // Trigger file stream through hidden anchor or window navigation
  const triggerFileStream = (downloadUrl: string) => {
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) {
        document.body.removeChild(link);
      }
      setDownloadSession((prev) => (prev ? { ...prev, status: 'complete' } : null));
    }, 1000);
  };

  // Handle multi-download ZIP archive with static fallback
  const handleDownloadZip = async () => {
    if (selectedRLHs.size === 0) return;
    const guard = checkDownloadAllowed(selectedRLHs.size);
    if (!guard.allowed) { setZipError({ message: guard.message || 'Please wait before downloading more files.', canRetry: true }); return; }
    setIsDownloadingZip(true);
    setZipError(null);

    try {
      const rlhArray = Array.from(selectedRLHs);
      const courseLabel = filters.course || 'Mihora_Study';
      const zipName = `${courseLabel}_Selected_Resources`;

      let downloadUrl = '';

      try {
        const res = await fetch('/api/resolve-multi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rlhs: rlhArray, zipName })
        });

        if (res.ok) {
          const data = await res.json();
          if (data.ok && data.downloadUrl) {
            downloadUrl = data.downloadUrl;
          }
        }
      } catch {
        // Fallback
      }

      if (downloadUrl) {
        triggerFileStream(downloadUrl);
      } else {
        // Static GitHub Pages fallback: sequential trigger of selected downloads
        let started = 0;
        let failed = 0;
        for (const rlh of rlhArray) {
          try {
            const resolved = await resolveResourceLocally(rlh);
            triggerFileStream(resolved.directDownloadUrl);
            started += 1;
            await new Promise((r) => setTimeout(r, 600));
          } catch (e) {
            console.warn('Could not resolve item in batch:', rlh, e);
            failed += 1;
          }
        }
        if (started === 0) {
          setZipError({
            message: "Couldn't start the batch download — try again or download files one by one.",
            canRetry: true
          });
        } else if (failed > 0) {
          setZipError({
            message: `Started ${started} of ${rlhArray.length} files — ${failed} couldn't be resolved. Download the rest one by one.`,
            canRetry: false
          });
        }
      }
    } catch (err) {
      console.error('Batch download failed:', err);
      setZipError({
        message: "Couldn't start the batch download — try again or download files one by one.",
        canRetry: true
      });
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const handleToggleSelect = (rlh: string) => {
    setSelectedRLHs((prev) => {
      const next = new Set(prev);
      if (next.has(rlh)) {
        next.delete(rlh);
      } else {
        if (next.size >= 50) {
          return next;
        }
        next.add(rlh);
      }
      return next;
    });
  };

  const handleSelectAllVisible = () => {
    setSelectedRLHs((prev) => {
      const next = new Set(prev);
      const visibleRLHs = filteredResources.map((r) => r.rlh);
      const allSelected = visibleRLHs.every((id) => next.has(id));

      if (allSelected) {
        visibleRLHs.forEach((id) => next.delete(id));
      } else {
        visibleRLHs.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedRLHs(new Set());
  };

  const scrollToSearch = () => {
    searchResultsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const breadcrumbConfig = useMemo<{
    items: BreadcrumbItem[];
    actionLabel?: string;
    actionHref?: string;
    onAction?: () => void;
    actionVariant?: 'clear' | 'back';
  }>(() => {
    const homeCrumb: BreadcrumbItem = {
      label: 'Library',
      href: '/',
      onClick: () => {
        setFilters((prev) => ({ ...prev, course: '' }));
        setQuery('');
        handleNavigate('home');
      }
    };

    if (currentPage === 'home') {
      if (filters.course) {
        const match = courses.find((c) => c.code === filters.course);
        return {
          items: [
            homeCrumb,
            {
              label: `Courses (${courses.length})`,
              href: '/courses/',
              onClick: () => handleNavigate('courses')
            },
            {
              label: match ? `${filters.course} – ${match.title}` : filters.course,
              href: `/courses/${filters.course.toLowerCase()}`,
              onClick: () => handleSelectCourse(filters.course)
            }
          ],
          actionLabel: `Clear ${filters.course}`,
          onAction: () => {
            setFilters((prev) => ({ ...prev, course: '' }));
            if (`${window.location.pathname}${window.location.search}` !== '/') {
              window.history.pushState(null, '', '/');
              setCurrentPathname('/');
            }
          },
          actionVariant: 'clear'
        };
      }
      if (filters.type) {
        const typeLabels: Record<string, string> = {
          HANDOUT: 'Official Lecture Handouts PDF',
          QUIZ: 'Live Quiz & Midterm MCQ Files',
          MIDTERM: 'Midterm Solved Past Papers',
          FINALTERM: 'Final-Term Solved Past Papers',
          MCQFILE: 'Mega MCQ Document Bank',
          ASSIGNMENT: '2026 Assignments & GDB Files'
        };
        return {
          items: [
            homeCrumb,
            { label: typeLabels[filters.type] || filters.type }
          ],
          actionLabel: 'Clear Filter',
          onAction: () => {
            setFilters((prev) => ({ ...prev, type: '' }));
            if (`${window.location.pathname}${window.location.search}` !== '/') {
              window.history.pushState(null, '', '/');
              setCurrentPathname('/');
            }
          },
          actionVariant: 'clear'
        };
      }
      if (query.trim()) {
        return {
          items: [
            homeCrumb,
            { label: `Search: "${query.trim()}"` }
          ],
          actionLabel: 'Clear Search',
          onAction: () => setQuery(''),
          actionVariant: 'clear'
        };
      }
      return { items: [] };
    }

    if (currentPage === 'courses') {
      return {
        items: [homeCrumb, { label: `Courses (${courses.length})` }],
        actionLabel: 'Back to Library',
        actionHref: '/',
        onAction: () => handleNavigate('home')
      };
    }

    if (currentPage === 'course' && selectedCourseCode) {
      const match = courses.find((c) => c.code === selectedCourseCode);
      return {
        items: [
          homeCrumb,
          {
            label: `Courses (${courses.length})`,
            href: '/courses/',
            onClick: () => handleNavigate('courses')
          },
          {
            label: match
              ? `${selectedCourseCode} – ${match.title}`
              : selectedCourseCode
          }
        ],
        actionLabel: 'All Courses',
        actionHref: '/courses',
        onAction: () => handleNavigate('courses')
      };
    }

    if (currentPage === 'prep-hub') {
      return {
        items: [homeCrumb, { label: `Prep Hub (${MIDTERM_PREP_PACK_COUNT.toLocaleString()} Packs)` }],
        actionLabel: 'Study Guides',
        actionHref: '/study-guides',
        onAction: () => handleNavigate('study-guides')
      };
    }

    if (currentPage === 'midterm-doc') {
      if (activeMidtermEntry) {
        return {
          items: [
            homeCrumb,
            {
              label: 'Prep Hub',
              href: '/prep-hub/',
              onClick: () => handleNavigate('prep-hub')
            },
            {
              label: activeMidtermEntry.courseCode,
              href: `/courses/${activeMidtermEntry.courseCode.toLowerCase()}`,
              onClick: () => handleSelectCourse(activeMidtermEntry.courseCode)
            },
            { label: `${activeMidtermEntry.courseCode} ${activeMidtermEntry.term === 'finalterm' ? 'Finalterm' : 'Midterm'} ${activeMidtermEntry.kind === 'subjective' ? 'Subjective' : 'MCQs'}` }
          ],
          actionLabel: `All ${MIDTERM_PREP_PACK_COUNT.toLocaleString()} Prep Packs`,
          actionHref: '/prep-hub',
          onAction: () => handleNavigate('prep-hub')
        };
      }
      return {
        items: [
          homeCrumb,
          {
            label: 'Prep Hub',
            href: '/prep-hub/',
            onClick: () => handleNavigate('prep-hub')
          },
          { label: 'Document Preview' }
        ],
        actionLabel: 'Prep Hub',
        actionHref: '/prep-hub',
        onAction: () => handleNavigate('prep-hub')
      };
    }

    if (currentPage === 'doc') {
      const docRes = activeDocEntry?.resource;
      if (docRes) {
        return {
          items: [
            homeCrumb,
            {
              label: `Courses (${courses.length})`,
              href: '/courses/',
              onClick: () => handleNavigate('courses')
            },
            {
              label: docRes.course,
              href: `/courses/${docRes.course.toLowerCase()}`,
              onClick: () => handleSelectCourse(docRes.course)
            },
            { label: cleanDocumentDisplayTitle(docRes.name) }
          ],
          actionLabel: `${docRes.course} Course Page`,
          actionHref: `/courses/${docRes.course.toLowerCase()}`,
          onAction: () => handleSelectCourse(docRes.course)
        };
      }
      return {
        items: [homeCrumb, { label: 'Document Preview' }],
        actionLabel: 'Back to Library',
        actionHref: '/',
        onAction: () => handleNavigate('home')
      };
    }

    if (currentPage === 'past-papers') {
      return {
        items: [homeCrumb, { label: 'Solved Past Papers' }],
        actionLabel: 'All Courses',
        actionHref: '/courses',
        onAction: () => handleNavigate('courses')
      };
    }

    if (currentPage === 'student-offers') {
      return {
        items: [homeCrumb, { label: 'Student Offers' }],
        actionLabel: 'All Courses',
        actionHref: '/courses',
        onAction: () => handleNavigate('courses')
      };
    }

    if (currentPage === 'midterm-reviews') {
      return {
        items: [homeCrumb, { label: 'Current Reviews' }],
        actionLabel: 'Prep Hub',
        actionHref: '/prep-hub',
        onAction: () => handleNavigate('prep-hub')
      };
    }

    if (currentPage === 'mcq-bank') {
      return {
        items: [homeCrumb, { label: 'VU MCQs Bank' }],
        actionLabel: 'Demo Exam',
        actionHref: '/mcqs',
        onAction: () => handleNavigate('mcqs')
      };
    }

    if (currentPage === 'mcqs') {
      const cleanPath = currentPathname.toLowerCase().replace(/\/$/, '');
      const activeSet = selectedMcqSetId
        ? mcqSets.find((s) => s.id === selectedMcqSetId) || null
        : null;
      if (activeSet) {
        return {
          items: [
            homeCrumb,
            {
              label: 'Demo Exam',
              href: '/mcqs/',
              onClick: () => handleSelectMcqSet(null)
            },
            { label: `${activeSet.courseCode} ${activeSet.termLabel} (${activeSet.questionCount} Qs)` }
          ],
          actionLabel: 'Demo Exam',
          actionHref: '/mcqs',
          onAction: () => handleSelectMcqSet(null)
        };
      }
      return {
        items: [
          homeCrumb,
          { label: 'Demo Exam' }
        ],
        actionLabel: 'Subjective',
        actionHref: '/subjective',
        onAction: () => handleSelectSubjectiveSet(null)
      };
    }

    if (currentPage === 'subjective') {
      const cleanPath = currentPathname.toLowerCase().replace(/\/$/, '');
      const activeSub = selectedSubjectiveSetId
        ? subjectiveSets.find((s) => s.id === selectedSubjectiveSetId) || null
        : null;
      if (activeSub) {
        return {
          items: [
            homeCrumb,
            {
              label: 'Subjective',
              href: '/subjective/',
              onClick: () => handleSelectSubjectiveSet(null)
            },
            { label: `${activeSub.courseCode} – ${activeSub.courseTitle}` }
          ],
          actionLabel: 'All Subjective',
          actionHref: '/subjective',
          onAction: () => handleSelectSubjectiveSet(null)
        };
      }
      return {
        items: [
          homeCrumb,
          {
            label:
              cleanPath === '/vu-subjective-solved'
                ? 'Solved Subjective Questions (2/3/5 Marks)'
                : 'Subjective Fast-Learning'
          }
        ],
        actionLabel: 'Demo Exam',
        actionHref: '/mcqs',
        onAction: () => handleSelectMcqSet(null)
      };
    }

    if (currentPage === 'assignments') {
      return {
        items: [homeCrumb, { label: 'Assignment Studios' }],
        actionLabel: 'Back to Library',
        actionHref: '/',
        onAction: () => handleNavigate('home')
      };
    }

    if (currentPage === 'blog') {
      return {
        items: [homeCrumb, { label: 'Blog' }],
        actionLabel: 'Assignment Studios',
        actionHref: '/assignments/',
        onAction: () => handleNavigate('assignments')
      };
    }

    if (currentPage === 'assignment-2-guide') {
      return {
        items: [
          homeCrumb,
          { label: 'Blog', href: '/blog/', onClick: () => handleNavigate('blog') },
          { label: 'Assignment 2 Fall 2026 Guide' }
        ],
        actionLabel: 'All Assignment Studios',
        actionHref: '/assignments/',
        onAction: () => handleNavigate('assignments')
      };
    }

    if (currentPage === 'blog-vu-toolkit') {
      return {
        items: [
          homeCrumb,
          { label: 'Blog', href: '/blog/', onClick: () => handleNavigate('blog') },
          { label: 'Is VU Toolkit Safe, Legal and Ethical?' }
        ],
        actionLabel: 'All Blog Posts',
        actionHref: '/blog/',
        onAction: () => handleNavigate('blog')
      };
    }

    if (currentPage === 'blog-scholarships') {
      return {
        items: [
          homeCrumb,
          { label: 'Blog', href: '/blog/', onClick: () => handleNavigate('blog') },
          { label: 'Fully Funded Scholarships 2027' }
        ],
        actionLabel: 'All Blog Posts',
        actionHref: '/blog/',
        onAction: () => handleNavigate('blog')
      };
    }

    if (currentPage === 'blog-turkiye') {
      return {
        items: [
          homeCrumb,
          { label: 'Blog', href: '/blog/', onClick: () => handleNavigate('blog') },
          { label: 'Türkiye Bursları 2027 Guide' }
        ],
        actionLabel: 'All Blog Posts',
        actionHref: '/blog/',
        onAction: () => handleNavigate('blog')
      };
    }

    if (currentPage === 'blog-erasmus') {
      return {
        items: [
          homeCrumb,
          { label: 'Blog', href: '/blog/', onClick: () => handleNavigate('blog') },
          { label: 'Erasmus Mundus 2027 Guide' }
        ],
        actionLabel: 'All Blog Posts',
        actionHref: '/blog/',
        onAction: () => handleNavigate('blog')
      };
    }

    if (currentPage === 'blog-english-tests') {
      return {
        items: [
          homeCrumb,
          { label: 'Blog', href: '/blog/', onClick: () => handleNavigate('blog') },
          { label: 'IELTS vs PTE vs Duolingo 2027' }
        ],
        actionLabel: 'All Blog Posts',
        actionHref: '/blog/',
        onAction: () => handleNavigate('blog')
      };
    }

    if (currentPage === 'blog-csc') {
      return {
        items: [
          homeCrumb,
          { label: 'Blog', href: '/blog/', onClick: () => handleNavigate('blog') },
          { label: 'CSC Scholarship 2027-28 via HEC' }
        ],
        actionLabel: 'All Blog Posts',
        actionHref: '/blog/',
        onAction: () => handleNavigate('blog')
      };
    }

    if (currentPage === 'research') {
      return { items: [homeCrumb, { label: 'Research' }], actionLabel: 'Blog', actionHref: '/blog/', onAction: () => handleNavigate('blog') };
    }
    if (currentPage === 'research-paper-1' || currentPage === 'research-paper-2') {
      return { items: [homeCrumb, { label: 'Research', href: '/research/', onClick: () => handleNavigate('research') }, { label: currentPage === 'research-paper-1' ? 'Measuring Before Claiming' : 'Assessment Controls Case Study' }], actionLabel: 'All Research', actionHref: '/research/', onAction: () => handleNavigate('research') };
    }
    if (currentPage === 'assignment-studio' && selectedAssignmentSlug) {
      const studio = getAssignmentStudio(selectedAssignmentSlug);
      return {
        items: [
          homeCrumb,
          { label: 'Assignment Studios', href: '/assignments/', onClick: () => handleNavigate('assignments') },
          { label: studio ? `${studio.code} Assignment 2` : 'Assignment Studio' }
        ],
        actionLabel: 'All Assignment Studios',
        actionHref: '/assignments/',
        onAction: () => handleNavigate('assignments')
      };
    }

    if (currentPage === 'assignment-guide') {
      return {
        items: [
          homeCrumb,
          {
            label: 'VU Handbook',
            href: '/handbook/',
            onClick: () => handleNavigate('handbook')
          },
          { label: 'Assignments 2026 & Turnitin Guide' }
        ],
        actionLabel: 'Back to Library',
        actionHref: '/',
        onAction: () => handleNavigate('home')
      };
    }

    if (currentPage === 'handbook') {
      return {
        items: [homeCrumb, { label: 'VU Student Handbook & FAQs' }],
        actionLabel: 'Passing Simulator',
        actionHref: '/simulator',
        onAction: () => handleNavigate('simulator')
      };
    }

    if (currentPage === 'simulator') {
      return {
        items: [homeCrumb, { label: 'Passing Marks Simulator' }],
        actionLabel: 'GPA Calculator',
        actionHref: '/gpa-calculator',
        onAction: () => handleNavigate('gpa-calculator')
      };
    }

    if (currentPage === 'gpa-calculator') {
      return {
        items: [homeCrumb, { label: 'VU GPA & CGPA Calculator' }],
        actionLabel: 'Passing Simulator',
        actionHref: '/simulator',
        onAction: () => handleNavigate('simulator')
      };
    }

    if (currentPage === 'datesheet-guide') {
      return {
        items: [
          homeCrumb,
          {
            label: 'VU Handbook',
            href: '/handbook/',
            onClick: () => handleNavigate('handbook')
          },
          { label: 'Datesheet Seat Strategy Guide' }
        ],
        actionLabel: 'Back to Handbook',
        actionHref: '/handbook',
        onAction: () => handleNavigate('handbook')
      };
    }

    if (currentPage === 'cs619-guide') {
      return {
        items: [
          homeCrumb,
          {
            label: `Courses (${courses.length})`,
            href: '/courses/',
            onClick: () => handleNavigate('courses')
          },
          { label: 'CS619 FYP Capstone Roadmap' }
        ],
        actionLabel: 'Browse Courses',
        actionHref: '/courses',
        onAction: () => handleNavigate('courses')
      };
    }

    if (currentPage === 'security') {
      return {
        items: [
          homeCrumb,
          {
            label: 'About MIHORA',
            href: '/about/',
            onClick: () => handleNavigate('about')
          },
          { label: 'Privacy & Trust Guarantee' }
        ],
        actionLabel: 'Back to Library',
        actionHref: '/',
        onAction: () => handleNavigate('home')
      };
    }

    if (currentPage === 'about') {
      return {
        items: [homeCrumb, { label: 'About MIHORA VU Study' }],
        actionLabel: 'Explore Courses',
        actionHref: '/courses',
        onAction: () => handleNavigate('courses')
      };
    }

    if (currentPage === 'sitemap') {
      return {
        items: [homeCrumb, { label: 'Curriculum & Sitemap Directory' }],
        actionLabel: 'Back to Library',
        actionHref: '/',
        onAction: () => handleNavigate('home')
      };
    }

    if (currentPage === 'disclaimer') {
      return {
        items: [
          homeCrumb,
          {
            label: 'About MIHORA',
            href: '/about/',
            onClick: () => handleNavigate('about')
          },
          { label: 'Academic Disclaimer' }
        ],
        actionLabel: 'Back to Library',
        actionHref: '/',
        onAction: () => handleNavigate('home')
      };
    }

    if (currentPage === 'study-guides') {
      return {
        items: [homeCrumb, { label: 'Study Guides' }],
        actionLabel: 'Back to Library',
        actionHref: '/',
        onAction: () => handleNavigate('home')
      };
    }

    if (currentPage === 'study-guide') {
      return {
        items: [
          homeCrumb,
          { label: 'Study Guides', href: '/study-guides/', onClick: () => handleNavigate('study-guides') },
          { label: selectedStudyGuideCode || 'Study Guide' }
        ],
        actionLabel: 'Back to Study Guides',
        actionHref: '/study-guides',
        onAction: () => handleNavigate('study-guides')
      };
    }

    return { items: [] };
  }, [
    currentPage,
    currentPathname,
    filters.course,
    filters.type,
    query,
    selectedMcqSetId,
    selectedSubjectiveSetId,
    selectedStudyGuideCode,
    selectedCourseCode,
    selectedAssignmentSlug,
    activeDocEntry,
    activeMidtermEntry
  ]);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll enabled={!hideSiteChrome} />
      {!hideSiteChrome && <ScrollProgress />}
      <div className="relative min-h-screen flex flex-col bg-celestial-canvas bg-star-dust text-slate-900 font-sans">
        {/* Skip link (P1-11): first focusable element, visible on focus. */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-700 focus:text-white focus:font-bold focus:outline-none focus:ring-2 focus:ring-amber-300"
        >
          Skip to main content
        </a>
        {/* Subtle fixed ambient ivory-sky and warm brass washes across light sections */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-40 left-1/4 w-[520px] h-[360px] rounded-full bg-sky-400/[0.055] blur-[110px]" />
          <div className="absolute top-1/2 -right-32 w-[420px] h-[380px] rounded-full bg-blue-600/[0.045] blur-[120px]" />
          <div className="absolute -bottom-32 -left-24 w-[420px] h-[340px] rounded-full bg-amber-400/[0.045] blur-[110px]" />
        </div>
        {/* Top Bar Navigation — hidden inside the demo exam room */}
        {!hideSiteChrome && (
          <Navbar
            currentPage={currentPage}
            onNavigate={(p) => handleNavigate(p as AppPage)}
            selectedCount={selectedRLHs.size}
          />
        )}

        {/* Offline banner — appears/disappears automatically with connectivity */}
        {isOffline && (
          <div
            role="status"
            className="relative z-30 bg-amber-50 border-b border-amber-200 text-amber-900"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-center gap-2 text-xs font-semibold text-center">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>
                You&rsquo;re offline — check your connection. Downloads and previews
                will work again once you&rsquo;re back online.
              </span>
            </div>
          </div>
        )}

        {/* Contextual Accessible Breadcrumb Rail. On home it renders
            only when a search/filter is active (no reserved empty
            band above the hero) and merges into the dark hero stage. */}
        {!hideSiteChrome && breadcrumbConfig.items.length > 2 && (
        <BreadcrumbBar
          onDark={currentPage === 'home'}
          items={breadcrumbConfig.items}
          actionLabel={breadcrumbConfig.actionLabel}
          actionHref={breadcrumbConfig.actionHref}
          onAction={breadcrumbConfig.onAction}
          actionVariant={breadcrumbConfig.actionVariant}
        />
        )}

        <motion.div
          key={`${currentPage}-${selectedAssignmentSlug || selectedCourseCode || selectedDocSlug || selectedMidtermSlug || selectedMcqSetId || selectedSubjectiveSetId || 'hub'}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          className="relative z-10 flex-1 flex flex-col"
          id="main-content"
          tabIndex={-1}
        >
          {/* 1. Page: Home / Search Catalog */}
          {currentPage === 'home' && (
            <>
              {/* Hero Section */}
              <Hero
                query={query}
                onQueryChange={(val) => {
                  setQuery(val);
                }}
                onSearchSubmit={() => {
                  scrollToSearch();
                }}
                onCategoryClick={(cat) => {
                  setQuery(cat);
                  scrollToSearch();
                }}
                onCourseClick={(code) => handleSelectCourse(code)}
                totalUniqueFiles={UNIQUE_RESOURCES_FALLBACK}
                totalCourses={courses.length}
                courses={courses}
                onOpenMcqs={() => handleSelectMcqSet(null)}
                onOpenSubjective={() => handleSelectSubjectiveSet(null)}
                onOpenCurrentReviews={() => handleNavigate('midterm-reviews')}
                onSubmitReview={() => handleNavigate('midterm-reviews', '/midterm-reviews#submit-review')}
                onOpenSimulator={() => handleNavigate('simulator')}
              />

              {/* Recently viewed + saved pages (localStorage) — return
                  visitors resume instead of re-searching. Renders null
                  for first-time visitors. */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full">
                <ContinueStrip />
              </div>

              {/* Dual-Track Interactive Exam Studio Showcase (Objective MCQs + Subjective Fast-Learning) */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 lg:pt-14 pb-2 w-full">
                <ScrollReveal direction="up" distance={20} className="space-y-6">
                  {/* Editorial Section Header & Dual-Track Segmented Switcher */}
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-blue-700">
                        <Zap className="w-3.5 h-3.5" />
                        <span>Interactive Exam Preparation</span>
                      </div>
                      <h2 className="section-title">
                        Practice MCQs &amp; Subjective Questions
                      </h2>
                      <p className="section-lede">
                        Sit a timed 28-question VUTES-style demo exam sampled lecture-wise from the full MCQ bank — login, instructions, summary palette, Save and Flag — or switch to structured 2/3/5-mark subjective fast-learning decks designed for rapid exam recall.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
                      <div
                        className="grid grid-cols-1 min-[480px]:grid-cols-2 w-full sm:w-auto sm:inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/90 shadow-xs"
                        role="tablist"
                        aria-label="Exam preparation track"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={examStudioTab === 'mcqs'}
                          onClick={() => setExamStudioTab('mcqs')}
                          className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            examStudioTab === 'mcqs' ? 'text-white' : 'text-slate-600 hover:text-slate-950'
                          }`}
                        >
                          {examStudioTab === 'mcqs' && (
                            <motion.span
                              layoutId="home-exam-track"
                              transition={{ type: 'spring', stiffness: 430, damping: 32 }}
                              className="absolute inset-0 bg-blue-700 rounded-lg shadow-xs"
                            />
                          )}
                          <ListChecks className={`relative z-10 w-3.5 h-3.5 ${examStudioTab === 'mcqs' ? 'text-sky-200' : 'text-slate-400'}`} />
                          <span className="relative z-10 tabular-nums">Demo Exam ({demoExamStats.subjects.toLocaleString()})</span>
                        </button>

                        <button
                          type="button"
                          role="tab"
                          aria-selected={examStudioTab === 'subjective'}
                          onClick={() => setExamStudioTab('subjective')}
                          className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            examStudioTab === 'subjective' ? 'text-white' : 'text-slate-600 hover:text-slate-950'
                          }`}
                        >
                          {examStudioTab === 'subjective' && (
                            <motion.span
                              layoutId="home-exam-track"
                              transition={{ type: 'spring', stiffness: 430, damping: 32 }}
                              className="absolute inset-0 bg-amber-700 rounded-lg shadow-xs"
                            />
                          )}
                          <Flame className={`relative z-10 w-3.5 h-3.5 ${examStudioTab === 'subjective' ? 'text-amber-100' : 'text-slate-400'}`} />
                          <span className="relative z-10 tabular-nums">Subjective ({subjectiveSets.length})</span>
                        </button>
                      </div>

                      <motion.a
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.97 }}
                        href={examStudioTab === 'mcqs' ? '/mcqs' : '/subjective'}
                        onClick={(e) => {
                          e.preventDefault();
                          if (examStudioTab === 'mcqs') handleSelectMcqSet(null);
                          else handleSelectSubjectiveSet(null);
                        }}
                        className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-700 hover:text-blue-900 transition-colors sm:whitespace-nowrap"
                      >
                        <span>
                          {examStudioTab === 'mcqs'
                            ? 'Open Demo Exam — All Subjects'
                            : `Open All Subjective Questions`}
                        </span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </motion.a>
                    </div>
                  </div>

                  {/* Active Track Editorial Spotlight + Varied Grid */}
                  {examStudioTab === 'mcqs' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                      {/* Asymmetric Feature Lead Panel */}
                      <div className="lg:col-span-4 rounded-2xl bg-studio-stage text-white p-6 border border-slate-800 relative overflow-hidden flex flex-col justify-between gap-5 shadow-[0_18px_40px_-15px_rgba(2,6,23,0.55)]">
                        <div className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />
                        <div className="space-y-3 relative z-10">
                          <div className="text-xs font-mono uppercase tracking-wider text-sky-300 font-semibold tabular-nums">
                            {demoExamStats.questions.toLocaleString()} MCQs · {demoExamStats.subjects.toLocaleString()} Subjects
                          </div>
                          <h3 className="text-xl font-extrabold tracking-tight leading-snug">
                            VUTES-Style Screens, Timed 28-Question Papers
                          </h3>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            The same login, conduct instructions, summary palette and Save/Flag footer as the real VU exam software — 1 mark and 1 minute per question, results review and streak tracking, zero sign-up.
                          </p>
                        </div>

                        <div className="space-y-3 relative z-10">
                          <button
                            type="button"
                            onClick={() => handleSelectMcqSet(null)}
                            className="surface-inverse w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white hover:bg-sky-50 text-slate-950 text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <span>Start a Demo Exam</span>
                            <ArrowRight className="w-4 h-4 text-blue-700" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExamStudioTab('subjective')}
                            className="w-full min-h-[44px] py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-amber-300 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <span>Switch to Subjective ({STARTER_SUBJECTIVE_QUESTION_TOTAL} Q&amp;As)</span>
                            <Flame className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Subject MCQ Launch Matrix */}
                      <div className="lg:col-span-8">
                        <div className="flex items-center justify-between gap-3 pb-3">
                          <h3 className="text-sm font-bold text-slate-900">Popular subjects</h3>
                          <a href="/mcqs/" onClick={(e) => { e.preventDefault(); handleSelectMcqSet(null); }} className="inline-flex items-center gap-1 min-h-[44px] text-xs font-semibold text-blue-700 hover:text-blue-900">
                            All {demoExamStats.subjects.toLocaleString()} subjects <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                        {mcqSets.map((set, idx) => {
                          const badgeColors: Record<string, string> = {
                            CS201: 'bg-blue-700 text-white',
                            CS301: 'bg-slate-800 text-white',
                            CS304: 'bg-sky-700 text-white',
                            CS403: 'bg-teal-600 text-white',
                            CS504: 'bg-sky-600 text-white',
                            CS601: 'bg-amber-600 text-white',
                            ENG101: 'bg-emerald-600 text-white',
                            ENG201: 'bg-cyan-700 text-white',
                            MGT301: 'bg-rose-600 text-white',
                            MGT501: 'bg-orange-600 text-white',
                            PAK301: 'bg-green-700 text-white'
                          };
                          const badgeCls = badgeColors[set.courseCode] || 'bg-slate-900 text-white';

                          return (
                            <motion.a
                              key={set.id}
                              href={`/mcqs/${set.id}/`}
                              onClick={(e) => {
                                e.preventDefault();
                                handleSelectMcqSet(set.id);
                              }}
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.28,
                                delay: Math.min(idx * 0.03, 0.2),
                                ease: EASE_OUT_EXPO
                              }}
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.98 }}
                              className="celestial-top-glint group card-celestial rounded-2xl border p-3.5 flex items-center justify-between gap-2.5"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div
                                  className={`w-12 min-w-12 h-10 px-1 rounded-lg ${badgeCls} font-mono font-bold text-[11px] leading-none whitespace-nowrap flex items-center justify-center shrink-0 shadow-xs transition-transform duration-150 group-hover:scale-105`}
                                >
                                  {set.courseCode}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-mono text-slate-500 tabular-nums truncate">
                                    <span className={set.term === 'finalterm' ? 'text-amber-700 font-semibold' : ''}>
                                      {set.termLabel}
                                    </span>{' '}
                                    · {set.questionCount} Qs
                                  </div>
                                  <h3 className="text-xs sm:text-sm font-bold text-slate-950 group-hover:text-blue-700 transition-colors leading-snug">
                                    {set.courseTitle}
                                  </h3>
                                </div>
                              </div>

                              <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                            </motion.a>
                          );
                        })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                      {/* Asymmetric Subjective Lead Panel */}
                      <div className="lg:col-span-4 rounded-2xl bg-studio-stage text-white p-6 border border-slate-800 relative overflow-hidden flex flex-col justify-between gap-5 shadow-[0_18px_40px_-15px_rgba(2,6,23,0.55)]">
                        <div className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
                        <div className="space-y-3 relative z-10">
                          <div className="text-xs font-mono uppercase tracking-wider text-amber-300 font-semibold tabular-nums">
                            {subjectiveSets.length} Starter Studios · {STARTER_SUBJECTIVE_QUESTION_TOTAL} High-Yield Prompts
                          </div>
                          <h3 className="text-xl font-extrabold tracking-tight leading-snug">
                            10-Second Memory Hooks, Marking Keys &amp; Write-Compare Drills
                          </h3>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Built for 2-mark, 3-mark, and 5-mark VU subjective exam prompts. Flip recall cards, scan cram sheets with answers hidden, or draft answers side-by-side against examiner rubrics.
                          </p>
                        </div>

                        <div className="space-y-3 relative z-10">
                          <button
                            type="button"
                            onClick={() => handleSelectSubjectiveSet(null)}
                            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <span>Open All Subjective Questions</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExamStudioTab('mcqs')}
                            className="w-full min-h-[44px] py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sky-300 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <span>Switch to Demo Exam ({demoExamStats.questions.toLocaleString()} MCQs)</span>
                            <ListChecks className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Modular Subjective Studios Grid */}
                      <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {subjectiveSets.map((sub, idx) => {
                          const badgeColors: Record<string, string> = {
                            CS201: 'bg-blue-700 text-white',
                            CS301: 'bg-slate-800 text-white',
                            CS403: 'bg-teal-600 text-white',
                            ENG201: 'bg-cyan-700 text-white',
                            MGT301: 'bg-rose-600 text-white',
                            PAK301: 'bg-green-700 text-white'
                          };
                          const badgeCls = badgeColors[sub.courseCode] || 'bg-slate-900 text-white';

                          return (
                            <motion.a
                              key={sub.id}
                              href={`/subjective/${sub.id}/`}
                              onClick={(e) => {
                                e.preventDefault();
                                handleSelectSubjectiveSet(sub.id);
                              }}
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.28,
                                delay: Math.min(idx * 0.04, 0.2),
                                ease: EASE_OUT_EXPO
                              }}
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.98 }}
                              className="celestial-top-glint group card-celestial rounded-2xl border hover:border-amber-400 p-4 flex flex-col justify-between gap-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className={`w-12 min-w-12 h-11 px-1 rounded-lg ${badgeCls} font-mono font-bold text-[11px] leading-none whitespace-nowrap flex items-center justify-center shrink-0 shadow-xs transition-transform duration-150 group-hover:scale-105`}
                                  >
                                    {sub.courseCode}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-mono text-amber-700 font-semibold tabular-nums">
                                      2 / 3 / 5 Marks · {sub.questionCount} Q&amp;As
                                    </div>
                                    <h3 className="text-sm font-bold text-slate-950 group-hover:text-blue-700 transition-colors leading-snug">
                                      {sub.courseTitle}
                                    </h3>
                                  </div>
                                </div>

                                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                              </div>

                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {sub.description}
                              </p>
                            </motion.a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </ScrollReveal>
              </section>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-6">
                <CelestialDivider />
              </div>

              {/* Main Interactive Catalog */}
              <main
                ref={searchResultsRef}
                id="catalog"
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex-1 w-full scroll-mt-[136px] xl:scroll-mt-[84px]"
              >
                {/* Filter Control Surface */}
                <FilterBar
                  filters={filters}
                  onFilterChange={(next) => {
                    setFilters(next);
                    if (currentPathname.toLowerCase().replace(/\/$/, '') === '/vu-handouts-pdf' && next.type !== 'HANDOUT') {
                      window.history.pushState(null, '', '/');
                      setCurrentPathname('/');
                    } else if (next.course !== filters.course) {
                      // Keep the address bar honest: the filtered
                      // library is /?course=CODE, plain / when cleared.
                      const targetPath = next.course ? `/?course=${next.course}` : '/';
                      if (`${window.location.pathname}${window.location.search}` !== targetPath) {
                        window.history.pushState(null, '', targetPath);
                        setCurrentPathname('/');
                      }
                    }
                  }}
                  courses={courses}
                  limit={limit}
                  onLimitChange={setLimit}
                  totalFiltered={filteredResources.length}
                  totalMatching={totalMatchingCount}
                  totalCatalogRecords={displayTotalResources}
                  typeCounts={dedupedCounts.byType}
                  formatCounts={dedupedCounts.byFormat}
                />

                {/* Course-Specific Midterm Prep 2026 Special Packs Banner */}
                {filters.course && activeCourseMidtermDocs.length > 0 && (
                  <section
                    aria-label={`${filters.course} Midterm Prep 2026 Special Question Banks`}
                    className="mt-6 rounded-2xl bg-[#0B1526] text-white border border-slate-800 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-300">
                        Midterm Prep 2026 · Complete Online Question Banks
                      </div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-white">
                        {filters.course} Midterm Important MCQs &amp; Solved Subjective Q&amp;As
                      </h2>
                      <p className="text-xs text-slate-300 max-w-2xl">
                        Read all extracted {filters.course} midterm objective MCQs (with verified answer keys) and solved subjective transcripts directly online.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {activeCourseMidtermDocs.map((m) => (
                        <a
                          key={m.filename}
                          href={`/midterm-prep/${m.filename}/`}
                          onClick={(e) => {
                            e.preventDefault();
                            handleOpenMidtermDoc(m.filename);
                          }}
                          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                            m.kind === 'mcqs'
                              ? 'surface-inverse bg-white hover:bg-sky-50 text-slate-950'
                              : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          }`}
                        >
                          {m.kind === 'mcqs' ? (
                            <ListChecks className="w-4 h-4 text-blue-700" />
                          ) : (
                            <FileText className="w-4 h-4 text-amber-900" />
                          )}
                          <span>
                            {m.kind === 'mcqs'
                              ? `Important MCQs (${m.itemCount} Qs)`
                              : `Solved Subjective (${m.itemCount} Q&As)`}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      ))}
                    </div>
                  </section>
                )}

                {/* Did-you-mean chip: typo fallback, weak/zero results only */}
                {searchSuggestion && query.trim() && (
                  <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                    <span>Did you mean</span>
                    <button
                      type="button"
                      onClick={() => setQuery(searchSuggestion)}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-blue-50 border border-blue-200 px-4 font-bold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                    >
                      {searchSuggestion}
                    </button>
                    <span>?</span>
                  </div>
                )}

                {/* Resource Cards Grid */}
                <div className="mt-8">
                  {!catalogReady ? (
                    <div className="card-celestial rounded-3xl border p-6 sm:p-12 text-center space-y-3">
                      <Loader2 className="w-7 h-7 animate-spin text-blue-700 mx-auto" />
                      <p className="text-sm font-semibold text-slate-800">
                        Loading the {TOTAL_RESOURCES_FALLBACK.toLocaleString()}-record library…
                      </p>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        The search index is downloading now — filters and results appear as soon as it arrives.
                      </p>
                    </div>
                  ) : filteredResources.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="celestial-top-glint card-celestial rounded-3xl border p-6 sm:p-12 text-center space-y-4"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200/80 flex items-center justify-center mx-auto text-blue-600">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-slate-900">
                          No resources matched your criteria
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                          Try clearing active filters or searching with a broader keyword (e.g., &ldquo;midterm&rdquo;, &ldquo;handouts&rdquo;, or &ldquo;CS101&rdquo;).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          setFilters({
                            course: '',
                            type: '',
                            format: '',
                            tags: [],
                            solvedOnly: false,
                            pastPapersOnly: false,
                            currentOnly: false
                          });
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                      >
                        <span>Reset All Filters</span>
                      </button>
                    </motion.div>
                  ) : (
                    <Suspense
                      fallback={
                        <div className="card-celestial rounded-3xl border p-6 sm:p-12 text-center">
                          <Loader2 className="w-7 h-7 animate-spin text-blue-700 mx-auto" />
                          <p className="mt-3 text-sm font-semibold text-slate-800">Loading library cards…</p>
                        </div>
                      }
                    >
                    <div data-reveal-stagger className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 xl:gap-6">
                      {filteredResources.map((res, idx) => (
                        <ResourceCard
                          key={res.rlh}
                          resource={res}
                          index={idx}
                          isSelected={selectedRLHs.has(res.rlh)}
                          onToggleSelect={handleToggleSelect}
                          onDownload={handleDownload}
                          onPreview={setPreviewResource}
                          onOpenDocPage={handleOpenDocSlug}
                        />
                      ))}
                    </div>
                    </Suspense>
                  )}
                </div>

                {/* Pagination / Load More */}
                {filteredResources.length < totalMatchingCount && (
                  <ScrollReveal direction="up" distance={16} className="mt-12 text-center space-y-2">
                    <AnimatedButton
                      magnetic
                      shimmer
                      type="button"
                      onClick={() => setLimit((prev) => prev + 24)}
                      className="px-7 py-3 min-h-[48px] rounded-xl card-celestial border border-sky-300/70 hover:border-blue-500 text-slate-800 hover:text-blue-700 font-semibold text-sm cursor-pointer"
                    >
                      Load More Resources ({totalMatchingCount - filteredResources.length} remaining)
                    </AnimatedButton>
                    <p className="text-xs text-slate-400 tabular-nums">
                      Showing {filteredResources.length} of {totalMatchingCount.toLocaleString()} unique matching files
                    </p>
                  </ScrollReveal>
                )}

                <CelestialDivider className="mt-12" />

                {/* Scroll-Animated VU Student Toolkit Showcase */}
                <section data-reveal className="mt-12 sm:mt-16 space-y-6">
                  <ScrollReveal direction="up" distance={18} className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-700">
                        Academic Toolkit &amp; Exam Planning
                      </div>
                      <h2 className="section-title mt-0.5">
                        Essential Virtual University Tools
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-md">
                      Built specifically around VULMS rules, the 20% two-half passing threshold, and 2026 semester deadlines.
                    </p>
                  </ScrollReveal>

                  <div data-reveal-stagger className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    {[
                      {
                        page: 'assignment-guide' as AppPage,
                        title: 'Assignments 2026 Hub',
                        kicker: '24h Grace · Turnitin',
                        desc: 'Formatting templates, Dev-C++ boilerplate, and plagiarism-safe writing checklists.',
                        icon: <FileText className="w-5 h-5 text-emerald-700" />,
                        iconBg: 'bg-emerald-50 border-emerald-200/70',
                        glow: 'rgba(16, 185, 129, 0.10)'
                      },
                      {
                        page: 'simulator' as AppPage,
                        title: 'Passing Marks Simulator',
                        kicker: '20% Two-Half Rule',
                        desc: 'Simulate your midterms, quizzes, and assignments to see exact Final-Term marks needed.',
                        icon: <Calculator className="w-5 h-5 text-blue-700" />,
                        iconBg: 'bg-blue-50 border-blue-200/70',
                        glow: 'rgba(37, 99, 235, 0.10)'
                      },
                      {
                        page: 'gpa-calculator' as AppPage,
                        title: 'GPA & CGPA Forecaster',
                        kicker: 'HEC 4.0 Scale',
                        desc: 'Plan credit hours and predict your semester GPA and cumulative CGPA standing.',
                        icon: <Award className="w-5 h-5 text-sky-700" />,
                        iconBg: 'bg-sky-50 border-sky-200/70',
                        glow: 'rgba(14, 116, 144, 0.10)'
                      },
                      {
                        page: 'handbook' as AppPage,
                        title: 'Student Handbook & FAQs',
                        kicker: 'Rules · Datesheet',
                        desc: 'Clear answers on paper rescheduling, grace periods, and exam seat strategy.',
                        icon: <GraduationCap className="w-5 h-5 text-amber-700" />,
                        iconBg: 'bg-amber-50 border-amber-200/70',
                        glow: 'rgba(217, 119, 6, 0.10)'
                      }
                    ].map((tool, idx) => (
                      <motion.div
                        key={tool.page}
                        initial={{ opacity: 0, y: 20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          duration: 0.38,
                          delay: idx * 0.06,
                          ease: EASE_OUT_EXPO
                        }}
                      >
                        <SpotlightCard
                          onClick={() => handleNavigate(tool.page)}
                          spotlightColor={tool.glow}
                          className="group h-full card-celestial rounded-2xl border p-5 cursor-pointer"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${tool.iconBg}`}>
                                {tool.icon}
                              </div>
                              <span className="text-xs font-mono text-slate-500">
                                {tool.kicker}
                              </span>
                            </div>
                            <h3 className="text-base font-bold text-slate-950 group-hover:text-blue-700 transition-colors mt-4">
                              {tool.title}
                            </h3>
                            <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                              {tool.desc}
                            </p>
                          </div>
                          <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
                            <span>Open Tool</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1.5" />
                          </div>
                        </SpotlightCard>
                      </motion.div>
                    ))}
                  </div>
                </section>

                {/* Latest from the Blog — contextual links to new posts */}
                <section data-reveal aria-labelledby="latest-blog-heading" className="mt-12 sm:mt-16 space-y-5">
                  <ScrollReveal direction="up" distance={18} className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-700">
                        Student Guidance Blog
                      </div>
                      <h2 id="latest-blog-heading" className="section-title mt-0.5">
                        Latest from the Blog
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-md">
                      Clear, practical guides for Virtual University students — safety, rules and real opportunities.
                    </p>
                  </ScrollReveal>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    <a
                      href="/blog/chinese-government-scholarship-csc-2027-28-hec-guide/"
                      onClick={(e) => { e.preventDefault(); handleNavigate('blog-csc'); }}
                      className="group block rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:shadow-lg dark:border-white/10 dark:bg-white/5"
                    >
                      <p className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-700">Scholarships · 31 December 2026</p>
                      <h3 className="mt-2 text-base font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                        Chinese Government Scholarship (CSC) 2027-28 via HEC: 61 seats, 5 January deadline
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        25 Bachelor's, 21 Master's, 15 PhD seats — dono portals (Type A, agency 5861), USAT/HAT aur CSCA rules, documents table aur step-by-step guide.
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-blue-700">Read the guide <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
                    </a>
                    <a
                      href="/blog/ielts-vs-pte-vs-duolingo-pakistan-2027/"
                      onClick={(e) => { e.preventDefault(); handleNavigate('blog-english-tests'); }}
                      className="group block rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:shadow-lg dark:border-white/10 dark:bg-white/5"
                    >
                      <p className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-700">Study Abroad · 30 December 2026</p>
                      <h3 className="mt-2 text-base font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                        IELTS vs PTE vs Duolingo in Pakistan 2027: fees and which test to book
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        IELTS PKR 75,600–76,240 by city, PTE US$240, results, validity and Australia, UK and Canada acceptance rules — official sources only.
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-blue-700">Read the guide <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
                    </a>
                  </div>
                </section>

                {/* Direct Exam & Policy Quick Answers (AEO Briefing) */}
                <section data-reveal aria-labelledby="aeo-briefing-heading" className="mt-12 space-y-5">
                  <ScrollReveal direction="up" distance={18} className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-700">
                        Verified Exam &amp; Policy Reference
                      </div>
                      <h2 id="aeo-briefing-heading" className="text-2xl sm:text-3xl font-bold text-slate-950 mt-0.5">
                        Direct Exam &amp; Policy Quick Answers
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-md">
                      Authoritative Virtual University evaluation, submission, and preparation standards at a glance.
                    </p>
                  </ScrollReveal>

                  <div data-reveal-stagger className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      {
                        code: '01 · 20% TWO-HALF RULE',
                        question: 'How does the VU 20% Two-Half Passing Rule work?',
                        answer:
                          'Students must score at least 20% in the First Half (Quizzes, Assignments, GDBs, and Midterm combined) AND independently at least 20% in the Final Term Exam paper. Missing 20% in either half causes an F grade regardless of total percentage.',
                        cta: 'Simulate Marks',
                        page: 'simulator' as AppPage
                      },
                      {
                        code: '02 · 24H GRACE WINDOW',
                        question: 'Is there any penalty during the VU 24-hour assignment grace period?',
                        answer:
                          'Virtual University provides an automatic 24-hour grace period immediately after every regular assignment due date with zero marks deduction. Once the grace timer ends, VULMS closes submissions permanently.',
                        cta: 'Assignments 2026 Guide',
                        page: 'assignment-guide' as AppPage
                      },
                      {
                        code: '03 · TURNITIN < 19% LIMIT',
                        question: 'What is the safe Turnitin similarity ceiling for VU assignments?',
                        answer:
                          'Assignments and GDBs must stay strictly below 19% Turnitin similarity. Uploading verbatim WhatsApp or YouTube files triggers automated zero marks. Always rewrite variable names, code comments with Student ID, and explanations.',
                        cta: 'Read Full Handbook',
                        page: 'handbook' as AppPage
                      },
                      {
                        code: '04 · DUAL-TRACK PREP',
                        question: 'How should I prepare both Objective MCQs and Subjective 2/3/5-mark prompts?',
                        answer:
                          'Combine rapid MCQ pattern drills with 10-second memory hooks and examiner key points. Practicing both tracks cuts subjective writing hesitation while locking in repeat Midterm and Final-Term MCQs.',
                        cta: 'Open Subjective',
                        page: 'subjective' as AppPage
                      }
                    ].map((item) => (
                      <article
                        key={item.code}
                        data-speakable="true"
                        className="card-celestial rounded-2xl border border-slate-200/90 p-5 sm:p-6 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="text-xs font-mono font-semibold text-blue-700 tracking-wider">
                            {item.code}
                          </div>
                          <h3 className="text-base font-bold text-slate-950 leading-snug">
                            {item.question}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {item.answer}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleNavigate(item.page)}
                            className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors cursor-pointer"
                          >
                            <span>{item.cta}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Complete Exam Banks & Live Mids Directory (Non-Branded SEO/AEO Hub) */}
                <section data-reveal aria-labelledby="exam-banks-directory-heading" className="mt-12 space-y-5">
                  <ScrollReveal direction="up" distance={18} className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-700">
                        Verified Document Banks · {displayTotalResources.toLocaleString()} Catalog Records Indexed
                      </div>
                      <h2 id="exam-banks-directory-heading" className="text-2xl sm:text-3xl font-bold text-slate-950 mt-0.5">
                        Complete VU Exam Banks, Live Mids &amp; Handouts Index
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-md">
                      Direct one-click entry to Interactive MCQs Banks, Live Midterm Quizzes, Official Lecture Handouts PDF, and Solved Final-Term Archives.
                    </p>
                  </ScrollReveal>

                  <div data-reveal-stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      {
                        kicker: `PREP HUB 2026 · ${MIDTERM_PREP_PACK_COUNT.toLocaleString()} PACKS`,
                        title: 'Prep Hub — Midterm & Finalterm Complete',
                        stat: `${MIDTERM_PREP_COURSE_COUNT} Courses · Complete MCQs & Solved Subjective`,
                        desc: `Read complete extracted Objective Important MCQs (verified answer keys) and Solved Subjective Q&As directly online across ${MIDTERM_PREP_COURSE_COUNT} VU subjects — midterm and finalterm packs listed separately.`,
                        cta: 'Open Prep Hub',
                        href: '/prep-hub/',
                        icon: <GraduationCap className="w-5 h-5 text-blue-700" />,
                        iconBg: 'bg-blue-50 border-blue-200/70',
                        onClick: () => handleNavigate('prep-hub')
                      },
                      {
                        kicker: 'DEMO EXAM · VU MCQS BANK',
                        title: 'Demo Exam — All Subjects',
                        stat: `${demoExamStats.questions.toLocaleString()} MCQs · ${demoExamStats.subjects.toLocaleString()} Subjects`,
                        desc: 'Sit a timed 28-question VUTES-style paper, practise every MCQ of your subject, or tap for instant right/wrong feedback.',
                        cta: 'Open Demo Exam',
                        href: '/mcqs/',
                        icon: <ListChecks className="w-5 h-5 text-blue-700" />,
                        iconBg: 'bg-blue-50 border-blue-200/70',
                        onClick: () => handleNavigate('mcqs')
                      },
                      {
                        kicker: 'CURRENT MIDTERM & QUIZ',
                        title: 'Live Mids MCQs & Quiz Bank',
                        stat: `${resourceTypeCounts.quiz.toLocaleString()} Quiz Files · ${resourceTypeCounts.midterm.toLocaleString()} Midterm Papers`,
                        desc: 'Access current semester quiz screenshots, live midterm repeated MCQs, and recent student exam memory files across 455 subjects.',
                        cta: 'Filter Quiz & Midterm Files',
                        href: '/',
                        secondaryCta: 'Launch Demo Exam',
                        onSecondaryClick: () => handleNavigate('mcqs'),
                        icon: <Zap className="w-5 h-5 text-sky-700" />,
                        iconBg: 'bg-sky-50 border-sky-200/70',
                        onClick: () => handleOpenCatalogFilter('QUIZ')
                      },
                      {
                        kicker: 'CURRENT REVIEWS · MIDTERM + FINALTERM',
                        title: 'Current Reviews — Midterm & Finalterm Papers',
                        stat: `${reviewsTotal.toLocaleString()} Reviews · ${BASE_REVIEWS_SUBJECTS} Subjects`,
                        desc: 'What actually came in midterm and finalterm papers — MCQs, short and long questions, shared by students right after their paper.',
                        cta: 'Read Current Reviews',
                        secondaryCta: '✍️ Review Submit Karein',
                        onSecondaryClick: () => handleNavigate('midterm-reviews', '/midterm-reviews#submit-review'),
                        href: '/midterm-reviews/',
                        icon: <MessageSquareQuote className="w-5 h-5 text-sky-700" />,
                        iconBg: 'bg-sky-50 border-sky-200/70',
                        onClick: () => handleNavigate('midterm-reviews')
                      },
                      {
                        kicker: 'OFFICIAL PDF NOTES',
                        title: 'Official Lecture Handouts PDF',
                        stat: `${resourceTypeCounts.handout.toLocaleString()} Official Handouts & Highlighted PDFs`,
                        desc: 'Download complete Virtual University lecture handouts, updated highlighted short notes, and syllabus PDF books with zero wait.',
                        cta: 'Browse Handouts PDF',
                        href: '/vu-handouts-pdf/',
                        icon: <BookOpen className="w-5 h-5 text-emerald-700" />,
                        iconBg: 'bg-emerald-50 border-emerald-200/70',
                        onClick: () => handleOpenCatalogFilter('HANDOUT', '/vu-handouts-pdf')
                      },
                      {
                        kicker: 'SUBJECTIVE',
                        title: 'Subjective — 2, 3 & 5-Mark Solved',
                        stat: `${resourceTypeCounts.interactiveSubjective} High-Yield Q&As · ${subjectiveSets.length} Subject Studios`,
                        desc: 'Memorize long and short subjective answers using 10-second hooks, rapid cram sheets, and VU examiner marking rubrics.',
                        cta: 'Open Subjective',
                        href: '/subjective/',
                        icon: <Flame className="w-5 h-5 text-amber-700" />,
                        iconBg: 'bg-amber-50 border-amber-200/70',
                        onClick: () => handleNavigate('subjective')
                      },
                      {
                        kicker: 'ASSIGNMENTS & GDB 2026',
                        title: '2026 Assignments, GDBs & Turnitin Guides',
                        stat: `${resourceTypeCounts.assignment.toLocaleString()} Assignment/GDB Files · originality guidance`,
                        desc: 'Clean Dev-C++ code structure, MathType equation steps, 24-hour grace period calendar, and Turnitin originality defense.',
                        cta: 'Open 2026 Assignments Hub',
                        href: '/vu-assignment-solution-2026/',
                        icon: <FileText className="w-5 h-5 text-emerald-700" />,
                        iconBg: 'bg-emerald-50 border-emerald-200/70',
                        onClick: () => handleNavigate('assignment-guide')
                      },
                      {
                        kicker: 'STUDENT OFFERS · FREE TOOLS',
                        title: 'Student Offers & Discounts',
                        stat: '589 Offers · 15 Categories',
                        desc: 'Free software, AI tools, design apps, cloud hosting, shopping and travel discounts students can claim with a student email or ID.',
                        cta: 'Browse Student Offers',
                        href: '/student-offers/',
                        icon: <GraduationCap className="w-5 h-5 text-emerald-700" />,
                        iconBg: 'bg-emerald-50 border-emerald-200/70',
                        onClick: () => handleNavigate('student-offers')
                      }
                    ].map((bank) => (
                      <article
                        key={bank.title}
                        className="celestial-top-glint card-celestial rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${bank.iconBg}`}>
                              {bank.icon}
                            </div>
                            <span className="text-xs font-mono font-semibold text-slate-500 text-right tabular-nums">
                              {bank.kicker}
                            </span>
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-slate-950 leading-snug">
                              {bank.title}
                            </h3>
                            <div className="text-xs font-mono font-semibold text-blue-700 mt-1 tabular-nums">
                              {bank.stat}
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {bank.desc}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <a
                            href={bank.href}
                            onClick={(e) => {
                              e.preventDefault();
                              bank.onClick();
                            }}
                            className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors"
                          >
                            <span>{bank.cta}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                          </a>
                          {'secondaryCta' in bank && bank.secondaryCta && bank.onSecondaryClick && (
                            <button
                              type="button"
                              onClick={bank.onSecondaryClick}
                              className="inline-flex min-h-[44px] items-center rounded-full bg-blue-700 px-4 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-blue-800 cursor-pointer"
                            >
                              {bank.secondaryCta}
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Dark Architectural Observatory Curriculum Callout */}
                <ScrollReveal
                  direction="up"
                  distance={22}
                  className="mt-14 relative overflow-hidden bg-studio-stage text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-[0_24px_60px_-15px_rgba(4,8,20,0.65)] grid grid-cols-1 lg:grid-cols-12 items-center gap-8"
                >
                  <CelestialOrbitalRings compact />
                  <div className="absolute inset-0 bg-academic-grid opacity-30 pointer-events-none" aria-hidden="true" />
                  <div className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" aria-hidden="true" />

                  <div className="lg:col-span-7 relative z-10 space-y-4">
                    <div className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-300">
                      Curriculum Archive · {courses.length} Accredited Subjects
                    </div>
                    <h3
                      className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight"
                      style={{ textWrap: 'balance' }}
                    >
                      Every Virtual University Subject Organized Under One Clean Archive
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                      Browse all {courses.length} accredited VU courses organized across Computer Science, Software Engineering, Mathematics, Management, Economics, and Zoology with instant direct downloads.
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <AnimatedButton
                        magnetic
                        shimmer
                        type="button"
                        onClick={() => handleNavigate('courses')}
                        className="surface-inverse group px-6 py-3 rounded-xl bg-white hover:bg-sky-50 text-slate-950 font-bold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shadow-sm"
                      >
                        <span>Explore {courses.length} Courses</span>
                        <ChevronRight className="w-4 h-4 text-blue-700 transition-transform duration-150 group-hover:translate-x-1" />
                      </AnimatedButton>
                      <button
                        type="button"
                        onClick={() => handleNavigate('sitemap')}
                        className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 hover:text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Faculty Sitemap
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 relative z-10">
                    <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/15 bg-[#081226] shadow-2xl">
                      <img
                        src={observatoryArt}
                        alt="Architectural illustration of MIHORA Academic Study Observatory"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-3.5 py-2 bg-gradient-to-t from-[#050B18]/90 via-[#050B18]/50 to-transparent flex items-center justify-between text-xs font-mono text-slate-200">
                        <span>MIHORA VU ARCHIVE</span>
                        <span className="text-amber-300 tabular-nums">{displayTotalResources.toLocaleString()} RECORDS</span>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              </main>
            </>
          )}

        {/* Lazy routes (Phase 2): each page loads as its own chunk. */}
        <Suspense fallback={<PageFallback />}>
        {/* 2. Page: Course Directory */}
        {currentPage === 'courses' && (
          <CoursesPage courses={courses} onSelectCourse={handleSelectCourse} />
        )}

        {/* 2B. Page: Dedicated Course Page (/courses/<code>) */}
        {currentPage === 'course' && selectedCourseCode && (
          <CoursesPage
            courses={courses}
            courseCode={selectedCourseCode}
            onSelectCourse={handleSelectCourse}
            onOpenLibrary={handleOpenCourseLibrary}
            onOpenMidtermDoc={handleOpenMidtermDoc}
            onOpenStudyGuide={handleOpenStudyGuide}
            onOpenDemoExam={handleSelectMcqSet}
            onOpenSubjectiveSet={handleSelectSubjectiveSet}
            onOpenDocSlug={handleOpenDocSlug}
            onOpenAllCourses={() => handleNavigate('courses')}
            packs={midtermPrep ? midtermPrep.getMidtermDocsForCourse(selectedCourseCode) : []}
            pastPaperDocs={midtermPrep ? midtermPrep.getPastPaperDocLinks(selectedCourseCode) : []}
            demoPreselectSetId={
              DEMO_EXAM_SUBJECT_CODES.has(selectedCourseCode)
                ? `${selectedCourseCode.toLowerCase()}-midterm`
                : mcqSets.find((set) => set.courseCode === selectedCourseCode)?.id || null
            }
            subjectiveSet={(() => {
              const set = subjectiveSets.find(
                (item) => item.courseCode === selectedCourseCode
              );
              return set ? { id: set.id, questionCount: set.questionCount } : null;
            })()}
          />
        )}

        {/* 2A. Page: VU Prep Hub (/prep-hub) — replaces the old /midterm-prep hub */}
        {currentPage === 'prep-hub' && (
          <>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
              <a
                href="/study-guides/"
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); handleOpenStudyGuidesHub(); }}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white font-bold rounded-xl text-sm shadow-sm hover:bg-blue-800"
              >
                <BookOpen className="w-4 h-4" /> {STUDY_GUIDE_COUNT} Midterm Study Guides — one per subject →
              </a>
            </div>
            <PrepHubPage
              onOpenMidtermDoc={handleOpenMidtermDoc}
              onSelectCourse={handleSelectCourse}
            />
          </>
        )}

        {/* 2A-1. Page: Midterm Study Guide (/study-guide/<code>) */}
        {currentPage === 'study-guide' && selectedStudyGuideCode && (
          <StudyGuidePage
            code={selectedStudyGuideCode}
            courses={courses}
            spaNavAt={lastSpaNavAt}
            onOpenStudyGuide={handleOpenStudyGuide}
            onOpenStudyGuidesHub={handleOpenStudyGuidesHub}
            onOpenMidtermDoc={handleOpenMidtermDoc}
            onOpenDocSlug={handleOpenDocSlug}
            onSelectCourse={handleSelectCourse}
            onNavigate={(p) => handleNavigate(p as AppPage)}
            onSearch={(q) => {
              setQuery(q);
              handleNavigate('home');
              setTimeout(() => {
                scrollToSearch();
              }, 120);
            }}
          />
        )}

        {/* 2A-1b. Page: Study Guides Hub (/study-guides) */}
        {currentPage === 'study-guides' && (
          <StudyGuidesHubPage
            spaNavAt={lastSpaNavAt}
            onOpenStudyGuide={handleOpenStudyGuide}
            onOpenMidtermPrep={() => handleNavigate('prep-hub')}
          />
        )}

        {/* 2A-2. Page: Midterm Prep Individual Document (/midterm-prep/<filename>) */}
        {currentPage === 'midterm-doc' && selectedMidtermSlug && (
          <MidtermDocPage
            requestedSlug={selectedMidtermSlug}
            onOpenMidtermDoc={handleOpenMidtermDoc}
            onOpenMidtermHub={() => handleNavigate('prep-hub')}
            onSelectCourse={handleSelectCourse}
            onNavigate={(p) => handleNavigate(p as AppPage)}
            onSearch={(q) => {
              setQuery(q);
              handleNavigate('home');
              setTimeout(() => {
                scrollToSearch();
              }, 120);
            }}
          />
        )}

        {/* 2B. Page: Dedicated Individual Document Reader & SEO Page (/doc/<slug>) */}
        {currentPage === 'doc' && selectedDocSlug && (
          <DocumentViewerPage
            requestedSlug={selectedDocSlug}
            courses={courses}
            onDownloadResource={handleDownload}
            onOpenDocSlug={handleOpenDocSlug}
            onSelectCourse={handleSelectCourse}
            onOpenMcqSet={handleSelectMcqSet}
            onOpenSubjectiveSet={handleSelectSubjectiveSet}
            onNavigate={(p) => handleNavigate(p as AppPage)}
            onSearch={handleLibrarySearch}
          />
        )}

        {/* 3. Page: Exam Passing Marks Simulator */}
        {currentPage === 'simulator' && (
          <PassingSimulatorPage onSelectCourse={handleSelectCourse} />
        )}

        {/* 3B. Page: Student Handbook & Essential Rules */}
        {currentPage === 'handbook' && (
          <StudentHandbookPage
            onNavigateToSimulator={() => handleNavigate('simulator')}
            onNavigateToCourses={() => handleNavigate('courses')}
          />
        )}

        {/* Page: VU GPA & CGPA Calculator */}
        {currentPage === 'gpa-calculator' && (
          <VUGPACalculatorPage
            onNavigateHome={() => handleNavigate('home')}
            onSelectCourse={handleSelectCourse}
          />
        )}

        {/* Page: VU Datesheet Guide & Seat Strategy */}
        {currentPage === 'datesheet-guide' && (
          <VUDatesheetGuidePage
            onNavigateHome={() => handleNavigate('home')}
            onNavigateSimulator={() => handleNavigate('simulator')}
          />
        )}

        {/* Page: CS619 Final Year Project Hub */}
        {currentPage === 'cs619-guide' && (
          <VUCS619GuidePage
            onNavigateHome={() => handleNavigate('home')}
            onSelectCourse={handleSelectCourse}
          />
        )}

        {/* Page: Assignment & GDB Solutions Formatting Guide */}
        {currentPage === 'assignment-guide' && (
          <VUAssignmentGuidePage
            onNavigateHome={() => handleNavigate('home')}
            onNavigateHandbook={() => handleNavigate('handbook')}
            onSelectCourse={handleSelectCourse}
          />
        )}

        {/* Page: Assignment Studios hub (/assignments) */}
        {currentPage === 'assignments' && (
          <AssignmentsHubPage onOpenAssignment={handleOpenAssignment} />
        )}

        {/* Page: Assignment 2 Fall 2026 guide article */}
        {currentPage === 'assignment-2-guide' && (
          <Assignment2GuidePage
            onOpenAssignment={handleOpenAssignment}
            onNavigateHub={handleNavigateAssignmentsHub}
          />
        )}

        {/* Page: Blog hub (/blog/) */}
        {currentPage === 'blog' && (
          <BlogHubPage
            onOpenPost={(slug) =>
              handleNavigate(
                slug === 'is-vu-toolkit-safe-legal-ethical'
                  ? 'blog-vu-toolkit'
                  : slug === 'fully-funded-scholarships-2027-january-february-deadlines'
                    ? 'blog-scholarships'
                    : slug === 'turkiye-burslari-2027-complete-guide'
                      ? 'blog-turkiye'
                      : slug === 'erasmus-mundus-joint-masters-2027-complete-guide'
                        ? 'blog-erasmus'
                        : slug === 'ielts-vs-pte-vs-duolingo-pakistan-2027'
                          ? 'blog-english-tests'
                          : slug === 'chinese-government-scholarship-csc-2027-28-hec-guide'
                            ? 'blog-csc'
                      : 'assignment-2-guide'
              )
            }
            onNavigateAssignments={handleNavigateAssignmentsHub}
          />
        )}

        {/* Page: Blog post — Is VU Toolkit Safe, Legal and Ethical? */}
        {currentPage === 'blog-vu-toolkit' && (
          <VuToolkitBlogPage onNavigateBlog={() => handleNavigate('blog')} />
        )}

        {/* Page: Blog post — Fully Funded Scholarships 2027 calendar */}
        {currentPage === 'blog-scholarships' && (
          <ScholarshipsBlogPage onNavigateBlog={() => handleNavigate('blog')} />
        )}

        {/* Page: Blog post — Türkiye Bursları 2027 complete guide */}
        {currentPage === 'blog-turkiye' && (
          <TurkiyeBlogPage onNavigateBlog={() => handleNavigate('blog')} />
        )}

        {/* Page: Blog post — Erasmus Mundus Joint Masters 2027 complete guide */}
        {currentPage === 'blog-erasmus' && (
          <ErasmusBlogPage onNavigateBlog={() => handleNavigate('blog')} />
        )}

        {/* Page: Blog post — IELTS vs PTE vs Duolingo in Pakistan 2027 */}
        {currentPage === 'blog-english-tests' && (
          <EnglishTestsBlogPage onNavigateBlog={() => handleNavigate('blog')} />
        )}

        {/* Page: Blog post — Chinese Government Scholarship (CSC) 2027-28 via HEC */}
        {currentPage === 'blog-csc' && (
          <CscBlogPage onNavigateBlog={() => handleNavigate('blog')} />
        )}

        {currentPage === 'research' && (
          <ResearchHubPage onOpenPaper={(slug) => handleNavigate(slug === RESEARCH_PAPERS[0].slug ? 'research-paper-1' : 'research-paper-2')} />
        )}
        {currentPage === 'research-paper-1' && (
          <ResearchPaperPage paper={RESEARCH_PAPERS[0]} onNavigateResearch={() => handleNavigate('research')} />
        )}
        {currentPage === 'research-paper-2' && (
          <ResearchPaperPage paper={RESEARCH_PAPERS[1]} onNavigateResearch={() => handleNavigate('research')} />
        )}

        {/* Page: Assignment Studio (/assignments/<slug>) */}
        {currentPage === 'assignment-studio' && selectedAssignmentSlug && (
          <AssignmentStudioPage
            slug={selectedAssignmentSlug}
            onOpenAssignment={handleOpenAssignment}
            onNavigateHub={handleNavigateAssignmentsHub}
          />
        )}

        {/* Page: Solved Past Papers (Moaaz & Waqar Siddhu Archives) */}
        {currentPage === 'past-papers' && (
          <PastPapersPage
            key={pastPapersCourse}
            initialCourse={pastPapersCourse}
            onSelectCourseInLibrary={handleSelectCourse}
          />
        )}

        {/* Page: Student Offers (student discounts directory) */}
        {currentPage === 'student-offers' && (
          <StudentOffersPage />
        )}

        {/* Page: Current Midterm Reviews (Fall 2026 student paper reviews) */}
        {currentPage === 'midterm-reviews' && (
          <MidtermReviewsPage />
        )}

        {/* Page: VU MCQs Bank detailed article (15 Dec 2026) */}
        {currentPage === 'mcq-bank' && (
          <McqBankArticlePage />
        )}

        {/* Page: Demo Exam (replaces the old Interactive MCQs section) */}
        {currentPage === 'mcqs' && (
          <DemoExamPage preselectSetId={selectedMcqSetId} onExamRoomChange={setDemoExamRoom} />
        )}

        {/* Page: Subjective Fast-Learning Studio & 455 Course Hubs */}
        {currentPage === 'subjective' && (
          <SubjectivePage
            activeSetId={selectedSubjectiveSetId}
            onSelectSetId={handleSelectSubjectiveSet}
            onOpenMcqSet={handleSelectMcqSet}
            onSelectCourseInLibrary={handleSelectCourse}
            onOpenPastPapers={(code) => {
              setPastPapersCourse(code);
              handleNavigate('past-papers');
            }}
          />
        )}

        {/* 4. Page: Security & Relay Technical Architecture */}
        {currentPage === 'security' && (
          <SecurityPage onNavigateHome={() => handleNavigate('home')} />
        )}

        {/* 4. Page: About Mihora Tech & VU Initiative */}
        {currentPage === 'about' && (
          <AboutPage
            onNavigateHome={() => handleNavigate('home')}
            onNavigateCourses={() => handleNavigate('courses')}
          />
        )}

        {/* 5. Page: Interactive Sitemap */}
        {currentPage === 'sitemap' && (
          <SitemapPage
            courses={courses}
            onSelectCourse={handleSelectCourse}
            onNavigate={(p) => handleNavigate(p as AppPage)}
          />
        )}

        {/* 6. Page: Academic Disclaimer & Terms */}
        {currentPage === 'disclaimer' && (
          <DisclaimerPage
            onNavigateHome={() => handleNavigate('home')}
            onNavigateCourses={() => handleNavigate('courses')}
          />
        )}

        {currentPage === 'api-docs' && (
          <ApiDocsPage onNavigateHome={() => handleNavigate('home')} />
        )}
        {currentPage === 'api-dashboard' && (
          <ApiDashboardPage onNavigateHome={() => handleNavigate('home')} />
        )}
        {currentPage === 'privacy-policy' && (
          <LegalPage variant="privacy-policy" onNavigateHome={() => handleNavigate('home')} />
        )}
        {currentPage === 'terms' && (
          <LegalPage variant="terms" onNavigateHome={() => handleNavigate('home')} />
        )}
        {currentPage === 'dmca' && (
          <LegalPage variant="dmca" onNavigateHome={() => handleNavigate('home')} />
        )}
        {currentPage === 'contact' && (
          <LegalPage variant="contact" onNavigateHome={() => handleNavigate('home')} />
        )}
        {currentPage === 'request' && (
          <RequestPage onNavigateHome={() => handleNavigate('home')} />
        )}

        {/* 7. Page: Branded 404 — Page Not Found (unknown URLs land here) */}
        {currentPage === 'not-found' && (
          <NotFoundPage
            requestedPath={currentPathname}
            onNavigateHome={() => handleNavigate('home')}
            onOpenMidtermPrep={() => handleNavigate('prep-hub')}
            onNavigate={(p) => handleNavigate(p as AppPage)}
            onSelectCourse={handleSelectCourse}
            onSearch={handleLibrarySearch}
          />
        )}
        </Suspense>
        </motion.div>

        {/* Floating Multi-Download Action Bar — never over the exam room */}
        {!hideSiteChrome && selectedRLHs.size > 0 && (
        <Suspense fallback={null}>
        <MultiDownloadBar
          selectedCount={selectedRLHs.size}
          totalVisible={filteredResources.length}
          onClear={handleClearSelection}
          onSelectAllVisible={handleSelectAllVisible}
          onDownloadZip={handleDownloadZip}
          isDownloadingZip={isDownloadingZip}
          zipError={zipError}
          onRetryZip={handleDownloadZip}
          onDismissZipError={() => setZipError(null)}
        />
        </Suspense>
        )}

        {/* Two-Stage Download Status Dialog — never over the exam room */}
        {!hideSiteChrome && downloadSession && (
        <Suspense fallback={null}>
        <DownloadModal
          session={downloadSession}
          onClose={() => setDownloadSession(null)}
          onRetry={
            downloadSession
              ? () =>
                  handleDownload({
                    course: downloadSession.course,
                    name: downloadSession.name,
                    format: downloadSession.format,
                    // handleDownload only reads rlh/name/format/course;
                    // type/tags are unused there but required by the type.
                    type: 'OTHER',
                    tags: [],
                    rlh: downloadSession.rlh
                  })
              : undefined
          }
          onTriggerDownload={() => {
            if (downloadSession?.downloadUrl) {
              triggerFileStream(downloadSession.downloadUrl);
            }
          }}
        />
        </Suspense>
        )}

        {/* Online File Reading & Preview Modal — never over the exam room */}
        {!hideSiteChrome && previewResource && (
        <Suspense fallback={null}>
        <FilePreviewModal
          resource={previewResource}
          onClose={() => setPreviewResource(null)}
          onOpenDedicatedPage={handleOpenDocSlug}
          onDownloadResource={handleDownload}
        />
        </Suspense>
        )}

        {/* Clean Institutional Celestial Footer — hidden in exam room */}
        {!hideSiteChrome && (
        <footer className={`relative bg-studio-stage text-white border-t border-slate-800 mt-12 sm:mt-16 pt-10 sm:pt-14 ${selectedRLHs.size > 0 ? 'pb-36 sm:pb-28' : 'pb-8 sm:pb-12'} overflow-hidden`}>
          <CelestialStarfield density={0.45} interactive={false} />
          <div className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" aria-hidden="true" />
          <div className="absolute inset-0 bg-academic-grid opacity-30 pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10"
          >
            <div className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-8 lg:gap-12 pb-8 sm:pb-12 border-b border-slate-800">
              <div className="space-y-3">
                <MihoraLogo variant="white" size="md" />
                <p className="text-sm text-slate-300 max-w-sm leading-relaxed">
                  MIHORA STUDY LIBRARY is an independent, non-commercial educational CSR initiative engineered by <strong>MIHORA TECH</strong> for students of the Virtual University (VU). It is not affiliated with, endorsed by, or an official product of Virtual University.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  General: <a href={`mailto:${CONTACT_EMAILS.general}`} className="font-semibold text-white hover:underline">{CONTACT_EMAILS.general}</a>
                  <br />
                  Support: <a href={`mailto:${CONTACT_EMAILS.support}`} className="font-semibold text-white hover:underline">{CONTACT_EMAILS.support}</a>
                </p>
                <div className="pt-1">
                  <a
                    href="https://mihora.tech"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-slate-200 hover:text-white font-medium"
                  >
                    <span>MIHORA Tech</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://www.youtube.com/@StudywithMT29"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackYoutubeClick('footer')}
                    className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-extrabold text-white shadow-md transition hover:bg-red-500"
                  >
                    <span aria-hidden="true">▶️</span>
                    <span>Study with MT — YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="font-semibold text-white uppercase tracking-wider text-xs">
                  Academic Portal
                </div>
                <ul className="space-y-0.5 text-slate-300">
                  <li>
                    <a
                      href="/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('home');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Search {UNIQUE_RESOURCES_FALLBACK.toLocaleString()} Unique Files
                    </a>
                  </li>
                  <li>
                    <a
                      href="/courses/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('courses');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      All {courses.length} VU Courses
                    </a>
                  </li>
                  <li>
                    <a
                      href="/handbook/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('handbook');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      VU Student Handbook &amp; FAQs
                    </a>
                  </li>
                  <li>
                    <a
                      href="/simulator/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('simulator');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Exam Passing Marks Simulator
                    </a>
                  </li>
                  <li>
                    <a
                      href="/sitemap/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('sitemap');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Sitemap — All Subjects
                    </a>
                  </li>
                  <li>
                    <a
                      href="/api/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('api-docs');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors font-semibold text-emerald-300"
                    >
                      VU MCQ API — Get a Free API Key
                    </a>
                  </li>
                  <li>
                    <a
                      href="/api/dashboard/"
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      API Dashboard — Sign In / Manage Key
                    </a>
                  </li>
                  <li>
                    <a
                      href="/request/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('request');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors font-semibold text-violet-300"
                    >
                      Request / Report a Problem
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-3 text-xs">
                <div className="font-semibold text-white uppercase tracking-wider text-xs">
                  MCQs &amp; Study Tools
                </div>
                <ul className="space-y-0.5 text-slate-300">
                  <li>
                    <a
                      href="/prep-hub/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('prep-hub');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors font-semibold text-amber-300"
                    >
                      Prep Hub ({MIDTERM_PREP_PACK_COUNT.toLocaleString()} Packs)
                    </a>
                  </li>
                  <li>
                    <a
                      href="/study-guides/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleOpenStudyGuidesHub();
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors font-medium text-sky-300"
                    >
                      Study Guides
                    </a>
                  </li>
                  <li>
                    <a
                      href="/mcqs/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelectMcqSet(null);
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors font-medium text-sky-300"
                    >
                      Demo Exam ({demoExamStats.questions.toLocaleString()} MCQs)
                    </a>
                  </li>
                  <li>
                    <a
                      href="/vu-mcqs-bank/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('mcq-bank');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors font-medium text-sky-300"
                    >
                      VU MCQs Bank — Complete Guide
                    </a>
                  </li>
                  <li>
                    <a
                      href="/subjective/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelectSubjectiveSet(null);
                      }}
                      className="inline-flex min-h-[44px] items-center py-1.5 hover:text-white transition-colors font-medium text-amber-300"
                    >
                      Subjective — Solved Q&As
                    </a>
                  </li>
                  <li>
                    <a
                      href="/subjective-bank/"
                      className="inline-flex min-h-[44px] items-center py-1.5 hover:text-white transition-colors font-medium text-amber-300"
                    >
                      Subjective Bank — 48,724 Solved Questions
                    </a>
                  </li>
                  <li>
                    <a
                      href="/vu-assignment-solution-2026/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('assignment-guide');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      VU Assignment Solution 2026
                    </a>
                  </li>
                  <li>
                    <a
                      href="/assignments/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('assignments');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Assignment Studios — Fall 2026
                    </a>
                  </li>
                  <li>
                    <a
                      href="/blog/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('blog');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      VU Blog — Assignment Guides
                    </a>
                  </li>
                  <li>
                    <a href="/research/" onClick={(e) => { e.preventDefault(); handleNavigate('research'); }} className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors">
                      Research — Independent MIHORA Studies
                    </a>
                  </li>
                  <li>
                    <a
                      href="/past-papers/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('past-papers');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Solved Past Papers (Moaaz &amp; Waqar)
                    </a>
                  </li>
                  <li>
                    <a
                      href="/midterm-reviews/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('midterm-reviews');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Current Reviews — Midterm & Finalterm ({reviewsTotal.toLocaleString()})
                    </a>
                  </li>
                  <li>
                    <a
                      href="/student-offers/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('student-offers');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Student Offers — Free Tools &amp; Discounts
                    </a>
                  </li>
                  <li>
                    <a
                      href="/gpa-calculator/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('gpa-calculator');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      VU GPA &amp; CGPA Calculator (4.0)
                    </a>
                  </li>
                  <li>
                    <a
                      href="/datesheet-guide/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('datesheet-guide');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Datesheet Maker Guide &amp; Tips
                    </a>
                  </li>
                  <li>
                    <a
                      href="/cs619-guide/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('cs619-guide');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      CS619 FYP Roadmap &amp; Viva Voce
                    </a>
                  </li>
                  <li>
                    <a
                      href="/vu-handouts-pdf/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleOpenCatalogFilter('HANDOUT', '/vu-handouts-pdf');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Official VU Handouts PDF ({resourceTypeCounts.handout.toLocaleString()})
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-3 text-xs">
                <div className="font-semibold text-white uppercase tracking-wider text-xs">
                  Trust &amp; Governance
                </div>
                <ul className="space-y-0.5 text-slate-300">
                  <li>
                    <a
                      href="/security/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('security');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Trust &amp; Privacy Guarantee
                    </a>
                  </li>
                  <li>
                    <a
                      href="/about/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('about');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      About MIHORA VU Study
                    </a>
                  </li>
                  <li>
                    <a
                      href="/disclaimer/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('disclaimer');
                      }}
                      className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                    >
                      Academic Notice &amp; Disclaimer
                    </a>
                  </li>
                  {([
                    ['/privacy-policy', 'privacy-policy', 'Privacy Policy'],
                    ['/terms', 'terms', 'Terms of Use'],
                    ['/dmca', 'dmca', 'Copyright / DMCA'],
                    ['/contact', 'contact', 'Contact Us'],
                  ] as const).map(([href, page, label]) => (
                    <li key={href}>
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(page);
                        }}
                        className="inline-flex items-center min-h-[44px] py-1.5 hover:text-white transition-colors"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center hover:text-white transition-colors font-mono text-xs"
                    >
                      XML Sitemap
                    </a>
                  </li>
                  <li>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center hover:text-white transition-colors font-mono text-xs"
                    >
                      Robots.txt
                    </a>
                  </li>
                  <li>
                    <a
                      href="/llms.txt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center hover:text-white transition-colors font-mono text-xs text-amber-300"
                    >
                      LLMs.txt (GEO Index)
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-2 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-slate-300" />
                    <span>All {courses.length} Courses Quick Index</span>
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Jump directly to verified solved past papers, handouts, and assignment templates for any course code.
                  </div>
                </div>

                <motion.button
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setShowAllCoursesFooter(!showAllCoursesFooter)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 transition-colors cursor-pointer self-start sm:self-auto shrink-0"
                >
                  <span>{showAllCoursesFooter ? `Collapse ${courses.length} Courses` : `Browse All ${courses.length} Courses`}</span>
                  {showAllCoursesFooter ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </motion.button>
              </div>

              <AnimatePresence>
                {showAllCoursesFooter && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 max-h-96 overflow-y-auto text-xs">
                      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                        {courses.map((c) => (
                          <motion.a
                            key={c.code}
                            whileHover={{ y: -2 }}
                            href={`/courses/${c.code.toLowerCase()}/`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleSelectCourse(c.code);
                            }}
                            className="p-2 rounded-lg bg-[#0B1526] hover:bg-slate-800 border border-slate-800 hover:border-blue-500/40 text-slate-300 hover:text-white transition-colors block text-left"
                            title={`${c.code} - ${c.title}`}
                          >
                            <div className="font-mono font-semibold text-amber-300 text-xs">
                              {c.code}
                            </div>
                            <div className="text-xs text-slate-300 line-clamp-1">
                              {c.title}
                            </div>
                          </motion.a>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300 pt-4 border-t border-slate-800">
              <div>
                &copy; {new Date().getFullYear()} MIHORA TECH. Free Academic Resource Initiative.
              </div>
              <div className="text-xs text-slate-300 text-center sm:text-right">
                study.mihora.tech · <a href="https://mihora.tech" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-slate-300 hover:text-white hover:underline">MIHORA Tech</a>
              </div>
            </div>
            {/* Honeypot trap: decoy export path (robots-disallowed, fake data).
                Invisible + non-focusable so students never see or tab to it;
                only bulk scrapers enumerating links follow it. */}
            <a href="/api/export-all.json" aria-hidden="true" tabIndex={-1} rel="nofollow" className="sr-only" style={{ display: 'none' }}>Export</a>
          </motion.div>
        </footer>
        )}

        {/* Circular Scroll-Progress Back-to-Top Floating Button — hidden in exam room */}
        {!hideSiteChrome && (
          <FloatingScrollTop
            liftForBar={selectedRLHs.size > 0 || currentPage === 'assignment-studio' || currentPage === 'assignments'}
          />
        )}
        {/* Studio has a fixed download bar — the install pill would stack
            over it, so it is suppressed there (it re-arms its delay
            timer if the student navigates elsewhere). */}
        {!hideSiteChrome && currentPage !== 'assignment-studio' && <PwaInstallPill />}
      </div>
    </MotionConfig>
  );
}
