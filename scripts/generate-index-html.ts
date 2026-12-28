import fs from 'fs';
import path from 'path';
import { THEME_INIT_SCRIPT } from '../src/utils/theme';
import { mcqSets } from '../src/data/mcqs/index';
import { subjectiveSets } from '../src/data/subjective/index';
import {
  DEMO_EXAM_QUESTION_COUNT_TOTAL,
  DEMO_EXAM_SUBJECT_COUNT,
} from '../src/components/demo-exam/stats';

interface Course {
  code: string;
  title: string;
  faculty: string;
  fileCount: number;
}

const coursesPath = path.resolve('src/data/courses.json');
const courses: Course[] = JSON.parse(fs.readFileSync(coursesPath, 'utf-8'));

// Hero counts (same data Hero.tsx renders client-side).
const totalMcqQuestions = mcqSets.reduce((s, x) => s + x.questions.length, 0);
const totalSubjectiveQuestions = subjectiveSets.reduce((s, x) => s + x.questions.length, 0);
// Two-number system (13 Dec 2026): catalog records (= /doc/ document
// pages) vs unique files (repeat listings collapsed by course + file
// name). Derived from resources.json, never hardcoded.
const catalogResources: Array<{ course?: string; name?: string }> = JSON.parse(
  fs.readFileSync(path.resolve('src/data/resources.json'), 'utf-8')
);
const TOTAL_RESOURCES = catalogResources.length;
const UNIQUE_RESOURCES = new Set(
  catalogResources.map(
    (r) => `${(r.course || '').toUpperCase()}\0${(r.name || '').toLowerCase()}`
  )
).size;

// Homepage banner counts: generated demo-exam stats (never hardcoded),
// identical to the runtime banner in src/components/Hero.tsx.

const TOP_FEATURED = [
  'CS101', 'CS201', 'CS301', 'CS302', 'CS401', 'CS402', 'CS403', 'CS501', 'CS502', 'CS504',
  'CS506', 'CS601', 'CS602', 'CS604', 'CS605', 'CS607', 'CS610', 'CS619', 'MTH101', 'MTH202',
  'MTH301', 'MTH302', 'MTH501', 'ENG101', 'ENG201', 'MGT101', 'MGT211', 'MGT301', 'MGT501',
  'ACC311', 'ACC501', 'STA301', 'ECO401', 'ISL202', 'PAK301', 'PHY101'
];

const featuredHtml = TOP_FEATURED.map(code => {
  const match = courses.find(c => c.code === code);
  const title = match ? match.title : code;
  return `
    <a href="/courses/${code.toLowerCase()}/" style="padding: 0.6rem 1rem; background: #ffffff; border: 1px solid #93c5fd; border-radius: 8px; color: #1d4ed8; text-decoration: none; font-weight: 700; font-size: 0.95rem; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
      ${code} – ${title}
    </a>
  `;
}).join('');

const fullHtml = `<!doctype html>
<html lang="en-US">
  <head>
    <!-- Canonical FIRST: the gtag config below reads it, so the initial
         page_view is recorded at the canonical path (see note there). -->
    <link rel="canonical" href="https://study.mihora.tech/" />
    <!-- Google tag (gtag.js) — GA4, Measurement ID G-87JTN1PLDL -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-87JTN1PLDL"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      // Record the first page_view at this page's prerendered canonical
      // path, not at the raw served URL. GitHub Pages serves directory
      // pages at the slashed URL (/prep-hub/) while the SPA's manual
      // page_view (seoManager) uses the canonical (/prep-hub) — the
      // same content was splitting across two Analytics rows (same for
      // ?_rsc= and case variants, which the canonical also strips). The
      // 404 shell's canonical is '/' while its real URL is the missing
      // page, so the override is skipped there — bad URLs must stay
      // visible in Analytics.
      (function () {
        var canon = document.querySelector('link[rel="canonical"]');
        var canonPath = null;
        try { canonPath = canon ? new URL(canon.href).pathname : null; } catch (e) { canonPath = null; }
        var locPath = window.location.pathname;
        var cfg = {};
        if (canonPath && !(canonPath === '/' && locPath !== '/')) cfg.page_path = canonPath;
        gtag('config', 'G-87JTN1PLDL', cfg);
      })();
    </script>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    
    <!-- Primary High-Ranking Search Engine Title & Description (Targeting 'mihora vu' & 'vu assignment solution 2026') -->
    <title>MIHORA VU – VU Assignment Solution 2026 &amp; Past Papers</title>
    <meta name="description" content="MIHORA VU Study Library: VU Assignment Solution 2026, ${UNIQUE_RESOURCES.toLocaleString()} unique study files — past papers, handouts &amp; quizzes for ${courses.length} Virtual University courses." />
    <meta name="author" content="MIHORA VU Study" />
    <meta name="publisher" content="MIHORA" />
    
    <meta name="target" content="all" />
    <meta name="audience" content="all" />
    <meta name="geo.region" content="US" />
    <meta name="geo.placename" content="United States" />
    <meta name="coverage" content="United States, Worldwide" />
    <meta name="distribution" content="Global" />
    <meta name="rating" content="General" />
    <link rel="alternate" href="https://study.mihora.tech/" hreflang="en-US" />
    <link rel="alternate" href="https://study.mihora.tech/" hreflang="x-default" />

    <!-- OpenGraph Social Sharing Card (Facebook, WhatsApp, LinkedIn, Discord) -->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="MIHORA VU Study" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:title" content="MIHORA VU – VU Assignment Solution 2026 &amp; Past Papers" />
    <meta property="og:description" content="${UNIQUE_RESOURCES.toLocaleString()} unique VU study files — midterms, finals, handouts, MCQs &amp; assignment guides for ${courses.length} courses." />
    <meta property="og:url" content="https://study.mihora.tech/" />
    <meta property="og:image" content="https://study.mihora.tech/og-cover.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="MIHORA VU Study Library — Virtual University past papers and midterm prep" />

    <!-- Twitter / X Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="MIHORA VU – VU Assignment Solution 2026 &amp; Past Papers" />
    <meta name="twitter:description" content="${UNIQUE_RESOURCES.toLocaleString()} unique VU study files — midterms, finals, handouts, MCQs &amp; assignment guides for ${courses.length} courses." />
    <meta name="twitter:image" content="https://study.mihora.tech/og-cover.jpg" />

    <!-- Technical Webmaster & Indexing Directives -->
    <meta name="theme-color" content="#001738" />
    <!-- Theme init (dark mode): applies the saved/system theme before first
         paint so there is no flash of the wrong theme. -->
    <script>${THEME_INIT_SCRIPT}</script>
    <style>
      @media (max-width: 760px){.shell-nav-links{display:none !important;}}
      /* Dark theme for the static shell (pre-hydration / no-JS). The shell
         uses inline styles, so overrides need !important. The React tree
         is themed by src/index.css; these rules only paint the shell. */
      html.dark #root > header.shell-header{background:#0A1328 !important;border-color:#1E293B !important;}
      html.dark .shell-header .shell-nav-links a{color:#9AA8BF !important;}
      html.dark .shell-header .shell-nav-links a:first-child{color:#7AA7F0 !important;}
      html.dark .shell-header nav > a > span > span:first-child{color:#F1F5F9 !important;}
      html.dark .shell-header nav > a > span > span:first-child > span{color:#7AA7F0 !important;}
      html.dark .shell-header nav > a > span > span:last-child{color:#8B9AB2 !important;}
      html.dark .shell-header nav > span:last-child{background:#0F1B2E !important;border-color:#24344D !important;color:#D5DEEB !important;}
      html.dark .shell-header nav > span:last-child svg *{stroke:#D5DEEB !important;}
      html.dark #root > main > p:first-of-type{color:#7AA7F0 !important;}
      html.dark #root > main > h1{color:#F1F5F9 !important;}
      html.dark #root > main p[style*="color: #475569"]{color:#9AA8BF !important;}
      html.dark #root > main a{color:#7AA7F0 !important;}
      html.dark #root > main h2 a{color:#F1F5F9 !important;}
      html.dark #root > main h3{color:#60A5FA !important;}
      html.dark #root > main p strong{color:#E8EEF7 !important;}
      html.dark #root > main [style*="background: #ffffff"]{background:#0F1B2E !important;border-color:#1E293B !important;}
      html.dark #root > main section[style*="background: #f0fdf4"]{background:#0F1B2E !important;border-color:rgba(16,185,129,0.35) !important;}
      html.dark #root > main section[style*="background: #f0fdf4"] h2{color:#6EE7B7 !important;}
      html.dark #root > main section[style*="background: #f0fdf4"] p{color:#B9C5D8 !important;}
      html.dark #root > main section[style*="background: #f0fdf4"] div[style*="background: #dcfce7"]{background:rgba(16,185,129,0.16) !important;color:#6EE7B7 !important;}
      html.dark #root > main section[style*="background: #f0fdf4"] a[style*="background: #16a34a"]{color:#FFFFFF !important;}
      html.dark #root > main section[style*="background: #eff6ff"]{background:#0F1B2E !important;border-color:rgba(59,130,246,0.35) !important;}
      html.dark #root > main section[style*="background: #eff6ff"] h2{color:#93C5FD !important;}
      html.dark #root > main section[style*="background: #eff6ff"] ul{color:#B9C5D8 !important;}
      html.dark #root > main section h2{color:#F1F5F9 !important;}
      html.dark #root > footer p:last-child{color:#8B9AB2 !important;}
    </style>
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
    <meta name="tdm-reservation" content="1" />
    <meta name="tdm-policy" content="https://study.mihora.tech/humans.txt" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta name="google-site-verification" content="googlefb6d7fd888a3a4a2" />
    <link rel="icon" type="image/svg+xml" href="/logo.svg" />
    <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <!-- Google Fonts, loaded non-blocking: the shell renders in system fonts
         first, then swaps in the brand families (display=swap). The preload
         keeps the request early without blocking first paint. -->
    <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'" />
    <noscript><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" /></noscript>

    <!-- Comprehensive Schema.org Structured Data (JSON-LD) with FAQPage & Sitelinks Searchbox -->
    <script type="application/ld+json" id="mihora-site-jsonld">
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": "https://study.mihora.tech/#organization",
          "name": "MIHORA VU Study",
          "alternateName": [
            "MIHORA VU",
            "MIHORA VU Study Library"
          ],
          "url": "https://study.mihora.tech/",
          "logo": "https://study.mihora.tech/logo.svg",
          "description": "MIHORA VU Study is the Virtual University study platform by MIHORA, offering VU past papers, handouts, MCQs and assignment solution guides.",
          "address": { "@type": "PostalAddress", "addressCountry": "US" },
          "parentOrganization": {
            "@type": "Organization",
            "name": "MIHORA",
            "url": "https://mihora.tech/"
          },
          "founder": {
            "@type": "Person",
            "name": "Muhammad Matti Ul Hasnain"
          },
          "sameAs": [
            "https://mihora.tech/",
            "https://www.youtube.com/@StudywithMT29",
            "https://www.npmjs.com/package/mihora-mcq",
            "https://huggingface.co/datasets/mtmuna/mihora-vu-study-files"
          ]
        },
        {
          "@type": "WebSite",
          "@id": "https://study.mihora.tech/#website",
          "url": "https://study.mihora.tech/",
          "name": "MIHORA VU Study",
          "alternateName": [
            "MIHORA VU Study Library",
            "MIHORA VU",
            "VU Study Library",
            "Virtual University Past Papers Library",
            "VU Assignment Solution 2026 Portal"
          ],
          "description": "Comprehensive academic library for Virtual University containing ${UNIQUE_RESOURCES.toLocaleString()} unique study files — past papers, lecture handouts and assignment guides — for ${courses.length} courses (${TOTAL_RESOURCES.toLocaleString()} catalog records).",
          "publisher": {
            "@id": "https://study.mihora.tech/#organization"
          },
          "inLanguage": "en-US",
          "potentialAction": {
            "@type": "SearchAction",
            "target": {
              "@type": "EntryPoint",
              "urlTemplate": "https://study.mihora.tech/?q={search_term_string}"
            },
            "query-input": "required name=search_term_string"
          }
        },
        {
          "@type": "FAQPage",
          "@id": "https://study.mihora.tech/#faqs",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "Where can I download VU Assignment Solution 2026 for CS101, CS201, MTH101, and all subjects?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "MIHORA VU (https://study.mihora.tech/assignments/) offers guided Fall 2026 Assignment 2 sample solutions for the subjects listed there, plus archived assignment files in the library. Coverage is per subject — check your course page for what is available. Downloads are free with no sign-up."
              }
            },
            {
              "@type": "Question",
              "name": "What is the 24-hour assignment grace period in Virtual University?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Virtual University gives students an automatic 24-hour grace period after the official assignment deadline. Submissions during this grace window are awarded full credit with 0 marks deduction."
              }
            },
            {
              "@type": "Question",
              "name": "How to avoid zero marks in VU assignments due to Turnitin plagiarism?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Write your assignment in your own words and submit your own work. Similarity limits and penalties are set by Virtual University and can vary by course; there is no universal safe percentage, so confirm the current rule for your course on VULMS."
              }
            },
            {
              "@type": "Question",
              "name": "Where can I get Moaaz and Waqar Siddhu solved midterm and final past papers?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "MIHORA VU hosts ${UNIQUE_RESOURCES.toLocaleString()} unique study files (${TOTAL_RESOURCES.toLocaleString()} catalog records) including Moaaz and Waqar Siddhu solved past papers where available, free to download without registration."
              }
            },
            {
              "@type": "Question",
              "name": "What is the 20% Two-Half passing rule in Virtual University?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Students must score at least 20% in the First Half (Quizzes, Assignments, GDBs, and Midterms) AND independently at least 20% in the Final Term exam paper to pass any course."
              }
            }
          ]
        },
        {
          "@type": "BreadcrumbList",
          "@id": "https://study.mihora.tech/#breadcrumb",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "https://study.mihora.tech/"
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": "VU Assignment Solution 2026",
              "item": "https://study.mihora.tech/vu-assignment-solution-2026"
            },
            {
              "@type": "ListItem",
              "position": 3,
              "name": "Courses (${courses.length})",
              "item": "https://study.mihora.tech/courses"
            },
            {
              "@type": "ListItem",
              "position": 4,
              "name": "Past Papers",
              "item": "https://study.mihora.tech/past-papers"
            }
          ]
        }
      ]
    }
    </script>
  </head>
  <body class="bg-slate-50 text-slate-900 antialiased selection:bg-blue-600 selection:text-white min-h-screen">
    <noscript>
    <div style="max-width: 620px; margin: 48px auto; padding: 32px 24px; text-align: center; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a;">
      <p style="margin: 0 0 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.18em; color: #d97706;">MIHORA VU &middot; STUDY LIBRARY</p>
      <p style="margin: 16px 0 8px; font-size: 24px; font-weight: 800; color: #0b1526;">JavaScript is turned off</p>
      <p style="margin: 0 auto 20px; font-size: 14px; line-height: 1.6; color: #475569; max-width: 480px;">This page needs JavaScript to load the MIHORA VU study library, and JavaScript is turned off in your browser. Turn it on and reload, or use one of the links below.</p>
      <p style="margin: 0; font-size: 14px; line-height: 2;">
        <a href="/" style="color: #1d4ed8; font-weight: 700;">MIHORA VU Homepage</a>
        &nbsp;&middot;&nbsp;
        <a href="/prep-hub/" style="color: #1d4ed8; font-weight: 700;">Prep Hub</a>
        &nbsp;&middot;&nbsp;
        <a href="/mcqs/" style="color: #1d4ed8; font-weight: 700;">MCQ Bank</a>
        &nbsp;&middot;&nbsp;
        <a href="/courses/" style="color: #1d4ed8; font-weight: 700;">All Courses</a>
      </p>
    </div>
    </noscript>
    <!-- Static pre-rendered semantic fallback for search engines (hydrated by React) -->
    <div id="root">
      <header class="shell-header" style="position: sticky; top: 0; z-index: 40; background: #ffffff; border-bottom: 1px solid #e2e8f0; height: 66px;">
        <nav style="max-width: 1200px; margin: 0 auto; height: 64px; padding: 0 1rem; display: flex; justify-content: space-between; align-items: center; font-family: sans-serif;">
          <a href="/" style="display: inline-flex; align-items: center; gap: 10px; text-decoration: none; white-space: nowrap;">
            <svg width="32" height="32" viewBox="0 0 1024 1024" aria-hidden="true"><rect x="32" y="32" width="960" height="960" rx="224" fill="#0A357F"/><ellipse cx="512" cy="512" rx="448" ry="178" fill="none" stroke="#3FB6F7" stroke-width="26" transform="rotate(-16 512 512)"/><path fill="#FFFFFF" d="M260 716 L260 308 L368 308 L512 468 L656 308 L764 308 L764 716 L656 716 L656 472 L512 612 L368 472 L368 716 Z"/><path fill="#3FB6F7" opacity="0.25" d="M368 308 L512 468 L512 612 L368 472 Z"/><circle cx="512" cy="512" r="34" fill="#0A5FE0"/><circle cx="512" cy="512" r="15" fill="#FFFFFF"/></svg>
            <span style="line-height: 1;"><span style="display: block; font-weight: 800; font-size: 17px; letter-spacing: -0.02em; color: #0f172a;">MIHORA <span style="color: #1d4ed8;">VU</span></span><span style="display: block; font-size: 9.5px; font-weight: 600; letter-spacing: 0.16em; color: #64748b; margin-top: 2px;">STUDY LIBRARY</span></span>
          </a>
          <span class="shell-nav-links" style="display: inline-flex; align-items: center; gap: 1.1rem; font-size: 13px; font-weight: 600;">
            <a href="/prep-hub/" style="color: #1d4ed8; text-decoration: none; white-space: nowrap;">Prep Hub</a>
            <a href="/mcqs/" style="color: #475569; text-decoration: none; white-space: nowrap;">Demo Exam</a>
            <a href="/subjective/" style="color: #475569; text-decoration: none; white-space: nowrap;">Subjective</a>
            <a href="/subjective-bank/" style="color: #b45309; text-decoration: none; white-space: nowrap;">Subjective Bank</a>
            <a href="/past-papers/" style="color: #475569; text-decoration: none; white-space: nowrap;">Past Papers</a>
            <a href="/courses/" style="color: #475569; text-decoration: none; white-space: nowrap;">Courses</a>
            <a href="/assignments/" style="color: #475569; text-decoration: none; white-space: nowrap;">Assignments</a>
            <a href="/blog/" style="color: #475569; text-decoration: none; white-space: nowrap;">Blog</a>
            <a href="/handbook/" style="color: #475569; text-decoration: none; white-space: nowrap;">Handbook</a>
          </span>
          <a href="/courses/" style="display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; min-height: 44px; border: 1px solid #e2e8f0; border-radius: 8px; background: #ffffff; color: #1e293b; font-size: 12px; font-weight: 600; text-decoration: none;"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="5" x2="17" y2="5"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="3" y1="15" x2="17" y2="15"/></svg>Menu</a>
        </nav>
        <div style="height: 2px; background: linear-gradient(to right, #1d4ed8, #0ea5e9, #f59e0b);"></div>
      </header>

      <main style="max-width: 1200px; margin: 2rem auto; padding: 0 1rem; font-family: sans-serif;">
        <!-- New-content announcement — ONE slim pill (MCQs only;
             Current Reviews is featured in nav + dock). Identical
             content to the runtime pill in Hero.tsx. -->
        <div style="text-align: center; margin-bottom: 1rem;">
          <a href="/mcqs/" style="display: inline-block; max-width: 48rem; box-sizing: border-box; min-height: 44px; padding: 0.65rem 1rem; background: #0B1526; border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 9999px; color: #e2e8f0; font-size: 0.95rem; font-weight: 600; text-decoration: none; line-height: 1.5; text-align: center;">
            <span style="display: inline-block; width: 8px; height: 8px; border-radius: 9999px; background: #fbbf24; margin-right: 0.45rem;"></span><strong style="color: #ffffff;">${DEMO_EXAM_QUESTION_COUNT_TOTAL.toLocaleString()}</strong> MCQs &middot; <strong style="color: #ffffff;">${DEMO_EXAM_SUBJECT_COUNT.toLocaleString()}</strong> subjects — three ways to practise <span style="color: #fcd34d; white-space: nowrap;">Demo Exam &rarr;</span>
          </a>
        </div>
        <p style="font-size: 0.85rem; font-weight: 700; letter-spacing: 0.12em; color: #1d4ed8; margin-bottom: 0.5rem;">
          VIRTUAL UNIVERSITY ACADEMIC STUDIO &middot; ${courses.length} COURSES &middot; ${UNIQUE_RESOURCES.toLocaleString()} UNIQUE STUDY FILES
        </p>
        <h1 style="font-size: 2.35rem; font-weight: 900; color: #0f172a; margin-bottom: 0.75rem; line-height: 1.2;">
          VU Solved Past Papers, Handouts &amp; Interactive Exam Practice
        </h1>
        <p style="font-size: 1.15rem; color: #475569; max-width: 850px; line-height: 1.6;">
          MIHORA VU Study — the Virtual University study platform by MIHORA (mihora.tech), offering ${UNIQUE_RESOURCES.toLocaleString()} unique study files for ${courses.length} Virtual University courses. Access <strong>VU Assignment Solution 2026 (Latest Session)</strong>, Moaaz &amp; Waqar Siddhu solved midterm &amp; final papers, lecture handouts, and quizzes — free direct downloads, no sign-up.
        </p>
        <p style="font-size: 1rem; color: #475569; max-width: 850px; line-height: 1.6; margin-top: 0.75rem;">
          Instant downloads for Virtual University solved papers (Moaaz &amp; Waqar Siddhu), official handouts, 2026 assignment guides, and interactive subject MCQ quizzes.
        </p>

        <!-- Hero quick collections (prerendered from Hero.tsx — real links for crawlers) -->
        <div style="margin-top: 1.5rem; display: flex; flex-wrap: wrap; gap: 0.65rem;">
          <a href="/assignments/" style="padding: 0.6rem 1rem; background: #ffffff; border: 1px solid #93c5fd; border-radius: 8px; color: #1d4ed8; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Assignments</a>
          <a href="/past-papers/" style="padding: 0.6rem 1rem; background: #ffffff; border: 1px solid #93c5fd; border-radius: 8px; color: #1d4ed8; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Moaaz Papers</a>
          <a href="/past-papers/" style="padding: 0.6rem 1rem; background: #ffffff; border: 1px solid #93c5fd; border-radius: 8px; color: #1d4ed8; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Waqar Siddhu</a>
          <a href="/prep-hub/" style="padding: 0.6rem 1rem; background: #ffffff; border: 1px solid #93c5fd; border-radius: 8px; color: #1d4ed8; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Midterms</a>
          <a href="/past-papers/" style="padding: 0.6rem 1rem; background: #ffffff; border: 1px solid #93c5fd; border-radius: 8px; color: #1d4ed8; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Final Term</a>
          <a href="/vu-handouts-pdf/" style="padding: 0.6rem 1rem; background: #ffffff; border: 1px solid #93c5fd; border-radius: 8px; color: #1d4ed8; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Handouts</a>
          <a href="/student-offers/" style="padding: 0.6rem 1rem; background: #ffffff; border: 1px solid #93c5fd; border-radius: 8px; color: #1d4ed8; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Student Offers — 589 Free Tools &amp; Discounts</a>
        </div>

        <!-- Hero studio dock (prerendered from Hero.tsx) -->
        <div style="margin-top: 1.5rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem;">
          <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
            <p style="font-size: 0.8rem; font-weight: 700; color: #0284c7;">${DEMO_EXAM_QUESTION_COUNT_TOTAL.toLocaleString()} MCQs · ${DEMO_EXAM_SUBJECT_COUNT.toLocaleString()} Subjects</p>
            <h2 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.35rem;"><a href="/mcqs/" style="color: #0f172a; text-decoration: none;">VU Demo Exam</a></h2>
            <p style="color: #475569; line-height: 1.6; font-size: 0.95rem; margin-top: 0.35rem;">Sit a timed 28-question paper in VUTES-style screens (unofficial demo), practise every MCQ, or tap for instant feedback.</p>
          </div>
          <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
            <p style="font-size: 0.8rem; font-weight: 700; color: #b45309;">${totalSubjectiveQuestions.toLocaleString()} Q&amp;As</p>
            <h2 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.35rem;"><a href="/subjective/" style="color: #0f172a; text-decoration: none;">Subjective</a></h2>
            <p style="color: #475569; line-height: 1.6; font-size: 0.95rem; margin-top: 0.35rem;">Master 2, 3 &amp; 5-mark prompts via 10-second memory hooks, cram sheets, and marking keys.</p>
          </div>
          <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
            <p style="font-size: 0.8rem; font-weight: 700; color: #0284c7;">Midterm + Finalterm &middot; 21,037 Reviews &middot; 563 Subjects</p>
            <h2 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.35rem;"><a href="/midterm-reviews/" style="color: #0f172a; text-decoration: none;">Current Reviews</a></h2>
            <p style="color: #475569; line-height: 1.6; font-size: 0.95rem; margin-top: 0.35rem;">What actually came in midterm and finalterm papers, subject by subject.</p>
          </div>
          <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
            <p style="font-size: 0.8rem; font-weight: 700; color: #0d9488;">20% Two-Half Rule</p>
            <h2 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.35rem;"><a href="/simulator/" style="color: #0f172a; text-decoration: none;">Passing Marks Simulator</a></h2>
            <p style="color: #475569; line-height: 1.6; font-size: 0.95rem; margin-top: 0.35rem;">Compute exact Final-Term scores required to pass or hit target GPA.</p>
          </div>
        </div>

        <!-- Latest from the Blog (prerendered from App.tsx home section) -->
        <section style="margin-top: 2rem;">
          <h2 style="font-size: 1.4rem; font-weight: 800; color: #0f172a;">Latest from the Blog</h2>
          <p style="color: #475569; line-height: 1.7; margin-top: 0.5rem;">Clear, practical guides for Virtual University students — safety, rules and real opportunities. Start with our investigation: <a href="/blog/is-vu-toolkit-safe-legal-ethical/" style="color: #1d4ed8; font-weight: 700;">is VU Toolkit safe, legal and ethical? Extension and App 2.0 explained</a>, or plan ahead with the <a href="/blog/fully-funded-scholarships-2027-january-february-deadlines/" style="color: #1d4ed8; font-weight: 700;">fully funded scholarships 2027 January–February deadline calendar</a>. More guides on the <a href="/blog/" style="color: #1d4ed8; font-weight: 700;">MIHORA VU Study blog</a>.</p>
        </section>

        <!-- Hero course strip (prerendered marquee from Hero.tsx) -->
        <p style="margin-top: 1.5rem; font-size: 0.95rem; color: #475569; line-height: 2;">
          <strong style="color: #0f172a;">Top courses:</strong>
          <a href="/courses/cs101/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS101 – Intro to Computing</a> &middot;
          <a href="/courses/cs201/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS201 – Intro to Programming</a> &middot;
          <a href="/courses/cs301/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS301 – Data Structures</a> &middot;
          <a href="/courses/cs304/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS304 – Object Oriented Prog</a> &middot;
          <a href="/courses/cs403/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS403 – Database Systems</a> &middot;
          <a href="/courses/cs504/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS504 – Software Engineering</a> &middot;
          <a href="/courses/cs601/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS601 – Data Communication</a> &middot;
          <a href="/courses/mth101/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">MTH101 – Calculus &amp; Geometry</a> &middot;
          <a href="/courses/mth202/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">MTH202 – Discrete Mathematics</a> &middot;
          <a href="/courses/eng201/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">ENG201 – Technical Writing</a> &middot;
          <a href="/courses/mgt101/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">MGT101 – Financial Accounting</a> &middot;
          <a href="/courses/pak301/" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">PAK301 – Pakistan Studies</a>
        </p>

        <!-- Dedicated Section 1: VU Assignment Solution 2026 -->
        <section style="margin-top: 2rem; padding: 1.5rem; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 16px;">
          <div style="display: inline-block; padding: 0.25rem 0.75rem; background: #dcfce7; color: #166534; font-size: 0.8rem; font-weight: 800; border-radius: 9999px; margin-bottom: 0.5rem;">
            SPRING 2026 / FALL 2026 ACTIVE SESSION
          </div>
          <h2 style="font-size: 1.5rem; font-weight: 800; color: #14532d; margin-top: 0.25rem;">
            VU Assignment Solution 2026 (Latest Solved Assignments, GDBs &amp; Quizzes)
          </h2>
          <p style="color: #166534; font-size: 1rem; line-height: 1.6; margin-top: 0.5rem;">
            Get high-scoring solutions for Assignment 1, Assignment 2, and Graded Discussion Boards across Computer Science, Mathematics, Management, English, and Economics. Compliant with Turnitin similarity limits (&lt; 19%) and official 24-hour grace periods.
          </p>
          <div style="margin-top: 1rem;">
            <a href="/vu-assignment-solution-2026/" style="display: inline-block; padding: 0.75rem 1.5rem; background: #16a34a; color: #ffffff; font-weight: 700; text-decoration: none; border-radius: 8px;">
              Open VU Assignment Solution 2026 Hub &rarr;
            </a>
          </div>
        </section>

        <!-- Dedicated Section 2: Popular Courses Quick Links -->
        <section style="margin-top: 2.5rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; color: #1e293b; margin-bottom: 1rem;">
            Popular Virtual University Courses (2026 Solved Papers &amp; Solutions):
          </h2>
          <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
            ${featuredHtml}
          </div>
          <p style="margin-top: 1rem;">
            <a href="/courses/" style="color: #1d4ed8; font-weight: 700; text-decoration: none;">See the complete directory of all ${courses.length} Virtual University courses &amp; codes &rarr;</a>
          </p>
        </section>

        <!-- Dedicated Section 4: Academic Policies & Simulator -->
        <section style="margin-top: 3rem; padding: 1.5rem; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 16px;">
          <h2 style="font-size: 1.4rem; font-weight: 800; color: #1e40af; margin-bottom: 0.5rem;">
            Core Student Calculators &amp; Rules Handbooks
          </h2>
          <ul style="color: #1e3a8a; line-height: 1.8; margin-top: 0.5rem;">
            <li><strong>20% Two-Half Passing Rule Simulator:</strong> Calculate required final exam marks under official VU grading criteria.</li>
            <li><strong>VU GPA &amp; CGPA Calculator 4.0:</strong> Semester grade forecaster and repeat policy probation checker.</li>
            <li><strong>Datesheet Booking Strategy:</strong> First-hour booking guide for morning and afternoon lab terminals.</li>
            <li><strong>CS619 FYP Roadmap:</strong> IEEE 830 SRS, ERD diagram design, and external viva voce defense questions.</li>
          </ul>
        </section>

        <!-- Dedicated Section 5: High-Frequency Student Questions (FAQ) -->
        <section style="margin-top: 3rem; margin-bottom: 3rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; color: #0f172a; margin-bottom: 1rem;">
            Frequently Asked Questions – MIHORA VU Study Library
          </h2>
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h3 style="font-size: 1.1rem; font-weight: 700; color: #0066ff; margin-bottom: 0.25rem;">
                Where can I download VU Assignment Solution 2026 for CS101, CS201, MTH101, and all subjects?
              </h3>
              <p style="color: #475569; line-height: 1.6; font-size: 0.95rem;">
                MIHORA VU (<a href="/vu-assignment-solution-2026/" style="color: #0066ff;">https://study.mihora.tech/vu-assignment-solution-2026</a>) offers verified 2026 assignment solutions, GDB answers, quiz files, and Dev-C++ code templates for all ${courses.length} Virtual University courses with 100% free direct downloads.
              </p>
            </div>
            <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h3 style="font-size: 1.1rem; font-weight: 700; color: #0066ff; margin-bottom: 0.25rem;">
                What is the 24-hour assignment grace period in Virtual University?
              </h3>
              <p style="color: #475569; line-height: 1.6; font-size: 0.95rem;">
                Virtual University gives students an automatic 24-hour grace period after the official assignment deadline. Submissions during this grace window are awarded full credit with 0 marks deduction.
              </p>
            </div>
            <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h3 style="font-size: 1.1rem; font-weight: 700; color: #0066ff; margin-bottom: 0.25rem;">
                How to avoid zero marks in VU assignments due to Turnitin plagiarism?
              </h3>
              <p style="color: #475569; line-height: 1.6; font-size: 0.95rem;">
                Never copy-paste solutions directly from YouTube or public groups. Keep Turnitin similarity under 19% by renaming code variables, rearranging logical statements, and writing custom explanations.
              </p>
            </div>
            <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h3 style="font-size: 1.1rem; font-weight: 700; color: #0066ff; margin-bottom: 0.25rem;">
                Where can I get Moaaz and Waqar Siddhu solved midterm and final past papers?
              </h3>
              <p style="color: #475569; line-height: 1.6; font-size: 0.95rem;">
                MIHORA VU hosts ${UNIQUE_RESOURCES.toLocaleString()} unique study files (${TOTAL_RESOURCES.toLocaleString()} catalog records) including Moaaz and Waqar Siddhu solved past papers where available, free to download without registration.
              </p>
            </div>
            <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h3 style="font-size: 1.1rem; font-weight: 700; color: #0066ff; margin-bottom: 0.25rem;">
                What is the 20% Two-Half passing rule in Virtual University?
              </h3>
              <p style="color: #475569; line-height: 1.6; font-size: 0.95rem;">
                Students must score at least 20% in the First Half (Quizzes, Assignments, GDBs, and Midterms) AND independently at least 20% in the Final Term exam paper to pass any course.
              </p>
            </div>
          </div>
        </section>
        <section style="max-width: 1100px; margin: 2rem auto; padding: 0 1rem;">
          <h2 style="font-size: 1.5rem; font-weight: 800; color: #0f172a;">VU Study Hubs — Assignments, Study Guides, Reviews &amp; Calculators</h2>
          <p style="color: #475569; line-height: 1.8;">
            <a href="/assignments/" style="color: #1d4ed8; font-weight: 700;">VU Assignment Studios — Fall 2026 Assignment 2</a> ·
            <a href="/study-guides/" style="color: #1d4ed8; font-weight: 700;">VU Midterm Study Guides for Every Subject</a> ·
            <a href="/prep-hub/" style="color: #1d4ed8; font-weight: 700;">Midterm &amp; Finalterm Prep Packs — Solved MCQs and Subjective</a> ·
            <a href="/midterm-reviews/" style="color: #1d4ed8; font-weight: 700;">VU Current Midterm Reviews by Subject</a> ·
            <a href="/finalterm-reviews/" style="color: #1d4ed8; font-weight: 700;">VU Current Finalterm Reviews by Subject</a> ·
            <a href="/vu-mcqs-bank/" style="color: #1d4ed8; font-weight: 700;">VU MCQs Bank — Timed Demo Exam</a> ·
            <a href="/live-mids-mcqs/" style="color: #1d4ed8; font-weight: 700;">Live Mids MCQs Practice</a> ·
            <a href="/vu-handouts-pdf/" style="color: #1d4ed8; font-weight: 700;">VU Lecture Handouts PDF</a> ·
            <a href="/subjective-bank/" style="color: #1d4ed8; font-weight: 700;">Subjective Bank — 48,724 Solved Questions, 435 Subjects</a> ·
            <a href="/vu-subjective-solved/" style="color: #1d4ed8; font-weight: 700;">Solved VU Subjective Questions (2, 3 &amp; 5 Marks)</a> ·
            <a href="/gpa-calculator/" style="color: #1d4ed8; font-weight: 700;">VU GPA &amp; CGPA Calculator</a> ·
            <a href="/datesheet-guide/" style="color: #1d4ed8; font-weight: 700;">VU Datesheet &amp; Seat Booking Guide</a> ·
            <a href="/cs619-guide/" style="color: #1d4ed8; font-weight: 700;">CS619 Final Year Project Guide</a> ·
            <a href="/handbook/" style="color: #1d4ed8; font-weight: 700;">VU Student Handbook &amp; FAQs</a> ·
            <a href="/api/" style="color: #1d4ed8; font-weight: 700;">Free VU MCQ API for Developers</a>
          </p>
        </section>
      </main>

      <footer style="padding: 2rem 1rem; border-top: 1px solid #e2e8f0; background: #001738; color: #ffffff; font-family: sans-serif; text-align: center;">
        <p style="font-size: 0.9rem; color: #cbd5e1;">
          <a href="/about/" style="color: #cbd5e1; text-decoration: none;">About MIHORA VU Study</a> ·
          <a href="/prep-hub/" style="color: #cbd5e1; text-decoration: none;">Prep Hub</a> ·
          <a href="/blog/" style="color: #cbd5e1; text-decoration: none;">Blog</a> ·
          <a href="/mcqs/" style="color: #cbd5e1; text-decoration: none;">Demo Exam</a> ·
          <a href="/subjective/" style="color: #cbd5e1; text-decoration: none;">Subjective</a> ·
          <a href="/subjective-bank/" style="color: #cbd5e1; text-decoration: none;">Subjective Bank</a> ·
          <a href="/sitemap/" style="color: #cbd5e1; text-decoration: none;">Sitemap</a> ·
          <a href="/security/" style="color: #cbd5e1; text-decoration: none;">Privacy &amp; Safety</a> ·
          <a href="/disclaimer/" style="color: #cbd5e1; text-decoration: none;">Disclaimer</a> ·
          <a href="/student-offers/" style="color: #cbd5e1; text-decoration: none;">Student Offers</a> ·
          <a href="/api/" style="color: #cbd5e1; text-decoration: none;">VU MCQ API — Free Key</a>
        </p>
        <p style="font-size: 0.9rem; color: #94a3b8; margin-top: 0.75rem;">
          &copy; ${new Date().getFullYear()} MIHORA VU Study. Educational Welfare &amp; CSR Initiative.
        </p>
        <p style="font-size: 0.8rem; color: #64748b; margin-top: 0.5rem;">
          MIHORA VU STUDY LIBRARY – Comprehensive academic index for Virtual University.
        </p>
            <a href="/api/export-all.json" rel="nofollow" aria-hidden="true" tabindex="-1" style="display:none">Archive</a>
      </footer>
    </div>

    <!-- Client-side SPA Application Mount -->
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

fs.writeFileSync(path.resolve('index.html'), fullHtml, 'utf-8');
console.log(`✅ Generated comprehensive index.html with all ${courses.length} courses & 2026 assignment solutions!`);

