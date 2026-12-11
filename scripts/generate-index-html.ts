import fs from 'fs';
import path from 'path';
import { THEME_INIT_SCRIPT } from '../src/utils/theme';
import { subjectiveSets } from '../src/data/subjective/index';

interface Course {
  code: string;
  title: string;
  faculty: string;
  fileCount: number;
}

const coursesPath = path.resolve('src/data/courses.json');
const courses: Course[] = JSON.parse(fs.readFileSync(coursesPath, 'utf-8'));

// Hero counts (same data Hero.tsx renders client-side).
const totalSubjectiveQuestions = subjectiveSets.reduce((s, x) => s + x.questions.length, 0);
const TOTAL_RESOURCES = (JSON.parse(
  fs.readFileSync(path.resolve('src/data/resources.json'), 'utf-8')
) as unknown[]).length;
const TOTAL_GUIDES = (JSON.parse(
  fs.readFileSync(path.resolve('public/study-guides/_index.json'), 'utf-8')
) as unknown[]).length;

// Pack-bank MCQ total + pack count, computed from the same prep index the
// Prep Hub uses (never hardcoded): 161,090 MCQs across 975 packs.
// NEW_MCQS_ADDED is the verified PR #37 figure (11 Dec 2026): 111,667 new
// MCQs added, growing the bank from 49,423 to 161,090.
const midtermIndex: Array<{ kind: string; itemCount: number; term?: string; courseCode: string }> = JSON.parse(
  fs.readFileSync(path.resolve('src/data/midterm-prep-index.json'), 'utf-8')
);
const totalPackMcqs = midtermIndex.reduce(
  (s, e) => s + (e.kind === 'mcqs' ? e.itemCount : 0),
  0
);
const totalPacks = midtermIndex.length;
const midtermPacks = midtermIndex.filter((e) => e.term !== 'finalterm').length;
const finaltermPacks = midtermIndex.filter((e) => e.term === 'finalterm').length;
const prepCourses = new Set(midtermIndex.map((e) => e.courseCode)).size;
const NEW_MCQS_ADDED = 111667;

const TOP_FEATURED = [
  'CS101', 'CS201', 'CS301', 'CS302', 'CS401', 'CS402', 'CS403', 'CS501', 'CS502', 'CS504',
  'CS506', 'CS601', 'CS602', 'CS604', 'CS605', 'CS607', 'CS610', 'CS619', 'MTH101', 'MTH202',
  'MTH301', 'MTH302', 'MTH501', 'ENG101', 'ENG201', 'MGT101', 'MGT211', 'MGT301', 'MGT501',
  'ACC311', 'ACC501', 'STA301', 'ECO401', 'ISL202', 'PAK301', 'PHY101'
];

const PACKET_COURSES = ['CS101', 'MTH101', 'ENG101', 'PSY101', 'MGT101', 'CS201', 'MTH202', 'ENG201'];
const packetsHtml = PACKET_COURSES.map((code) => {
  const course = courses.find((c) => c.code === code);
  const mine = midtermIndex.filter((e) => e.courseCode === code);
  const mcqs = mine.reduce((sum, e) => sum + (e.kind === 'mcqs' ? e.itemCount : 0), 0);
  return `<a href="/courses/${code.toLowerCase()}" style="display:block;background:#FBF8EF;border:1.5px solid #C9B48A;border-radius:10px;padding:1.1rem;text-decoration:none;color:#1E2A30;">
    <span style="display:inline-block;border:1.5px solid #A97E2F;border-radius:4px;background:#F4EFE3;padding:0.25rem 0.7rem;font-family:'IBM Plex Mono',monospace;font-size:0.72rem;font-weight:700;letter-spacing:0.14em;color:#7D5E22;">${code}</span>
    <span style="display:block;font-family:'Cormorant Garamond',Georgia,serif;font-size:1.55rem;font-weight:600;margin-top:0.6rem;line-height:1.15;">${course?.title ?? code}</span>
    <span style="display:block;font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;color:#4A4238;margin-top:0.2rem;">${course?.faculty ?? ''}</span>
    <span style="display:block;font-family:'IBM Plex Mono',monospace;font-size:0.82rem;margin-top:0.8rem;line-height:1.9;">Prep packs <strong>${mine.length.toLocaleString()}</strong><br/>Pack MCQs <strong>${mcqs.toLocaleString()}</strong><br/>Library files <strong>${(course?.fileCount ?? 0).toLocaleString()}</strong></span>
    <span style="display:block;margin-top:0.7rem;font-weight:700;color:#38602E;">Sow this course →</span>
  </a>`;
}).join('');
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const seasonFor = (m: number) => ([0,1,6,7].includes(m) ? 'sow' : [2,8].includes(m) ? 'grow' : [3,4,9,10].includes(m) ? 'harvest' : 'rest');
const seasonMeta: Record<string, { label: string; count: number; bg: string }> = {
  sow: { label: 'Sow · midterm', count: midtermPacks, bg: 'rgba(76,122,63,0.35)' },
  grow: { label: 'Grow · practice', count: totalPackMcqs, bg: 'rgba(78,122,114,0.3)' },
  harvest: { label: 'Harvest · finalterm', count: finaltermPacks, bg: 'rgba(201,180,138,0.32)' },
  rest: { label: 'Rest · guides', count: TOTAL_GUIDES, bg: 'rgba(239,230,208,0.07)' }
};
const sowingHtml = MONTHS.map((month, i) => {
  const meta = seasonMeta[seasonFor(i)];
  return `<li style="list-style:none;border:1.5px solid rgba(201,180,138,0.5);border-radius:4px;background:${meta.bg};padding:0.55rem;min-height:76px;"><span style="display:block;font-family:'IBM Plex Mono',monospace;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;font-size:0.8rem;">${month}</span><span style="display:block;font-size:0.7rem;color:#E6DCC0;margin-top:0.2rem;">${meta.label}</span><span style="display:block;font-family:'IBM Plex Mono',monospace;font-weight:700;color:#C49A4A;margin-top:0.5rem;font-size:0.78rem;">${meta.count.toLocaleString()}</span></li>`;
}).join('');

const featuredHtml = TOP_FEATURED.map(code => {
  const match = courses.find(c => c.code === code);
  const title = match ? match.title : code;
  return `
    <a href="/courses/${code.toLowerCase()}" style="padding: 0.6rem 1rem; background: #FBF8EF; border: 1.5px solid #C9B48A; border-radius: 4px; color: #7D5E22; text-decoration: none; font-weight: 700; font-size: 0.95rem; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
      ${code} – ${title}
    </a>
  `;
}).join('');

const fullHtml = `<!doctype html>
<html lang="en-PK">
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
    <meta name="description" content="MIHORA VU Study Library: VU Assignment Solution 2026, ${TOTAL_RESOURCES.toLocaleString()}+ solved past papers, handouts &amp; quizzes for all ${courses.length}+ Virtual University courses." />
    <meta name="keywords" content="mihora vu, mihora tech vu, mihora study library, study mihora tech, mihora vu portal, vu assignment solution 2026, vu assignment solution latest, vu assignment 1 solution 2026, vu assignment 2 solution 2026, vu gdb solution 2026, vu quiz solution 2026, vu solved assignments 2026, vu assignment spring 2026, vu assignment fall 2026, vu past papers 2026, vu solved past papers, moaaz past papers, waqar siddhu past papers, vu midterm solved papers 2026, vu final term solved papers 2026, vu handouts, cs101 assignment solution 2026, cs201 assignment solution 2026, mth101 assignment solution 2026, cs301 assignment solution 2026, cs504, mgt101, eng101, pak301, isl202, cs619 fyp, virtual university of pakistan, vulms, vu datesheet, vu 20 percent rule" />
    <meta name="author" content="MIHORA TECH" />
    <meta name="publisher" content="MIHORA TECH" />
    
    <!-- Geographic & Regional Targeting (Pakistan Nationwide & Overseas VU Campuses) -->
    <meta name="geo.region" content="PK" />
    <meta name="geo.placename" content="Pakistan" />
    <meta name="geo.position" content="31.5204;74.3587" />
    <meta name="ICBM" content="31.5204, 74.3587" />
    <meta name="target" content="all" />
    <meta name="audience" content="all" />
    <meta name="coverage" content="Pakistan, Worldwide" />
    <meta name="distribution" content="Global" />
    <meta name="rating" content="General" />
    <link rel="alternate" href="https://study.mihora.tech/" hreflang="en-PK" />
    <link rel="alternate" href="https://study.mihora.tech/" hreflang="x-default" />

    <!-- OpenGraph Social Sharing Card (Facebook, WhatsApp, LinkedIn, Discord) -->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="MIHORA VU STUDY LIBRARY" />
    <meta property="og:locale" content="en_PK" />
    <meta property="og:title" content="MIHORA VU – VU Assignment Solution 2026 &amp; Past Papers" />
    <meta property="og:description" content="${TOTAL_RESOURCES.toLocaleString()}+ VU solved past papers, midterms, finals, handouts, MCQs &amp; 2026 assignment solution guides for all ${courses.length} courses." />
    <meta property="og:url" content="https://study.mihora.tech/" />
    <meta property="og:image" content="https://study.mihora.tech/og-cover.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="MIHORA VU Study Library — Virtual University past papers and midterm prep" />

    <!-- Twitter / X Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="MIHORA VU – VU Assignment Solution 2026 &amp; Past Papers" />
    <meta name="twitter:description" content="${TOTAL_RESOURCES.toLocaleString()}+ VU solved past papers, midterms, finals, handouts, MCQs &amp; 2026 assignment solution guides for all ${courses.length} courses." />
    <meta name="twitter:image" content="https://study.mihora.tech/og-cover.jpg" />

    <!-- Technical Webmaster & Indexing Directives -->
    <meta name="theme-color" content="#14202A" />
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
    <meta name="google-site-verification" content="googlefb6d7fd888a3a4a2" />
    <link rel="icon" type="image/svg+xml" href="/logo.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <!-- Google Fonts, loaded non-blocking: the shell renders in system fonts
         first, then swaps in the brand families (display=swap). The preload
         keeps the request early without blocking first paint. -->
    <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Archivo:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap" />
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Archivo:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'" />
    <noscript><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Archivo:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" /></noscript>

    <!-- Comprehensive Schema.org Structured Data (JSON-LD) with FAQPage & Sitelinks Searchbox -->
    <script type="application/ld+json" id="mihora-site-jsonld">
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": "https://www.mihora.tech/#organization",
          "name": "MIHORA TECH",
          "url": "https://www.mihora.tech",
          "logo": "https://study.mihora.tech/logo.svg",
          "description": "Enterprise software engineering, cloud systems, and educational technology initiatives.",
          "sameAs": [
            "https://study.mihora.tech"
          ]
        },
        {
          "@type": "WebSite",
          "@id": "https://study.mihora.tech/#website",
          "url": "https://study.mihora.tech/",
          "name": "MIHORA VU STUDY LIBRARY",
          "alternateName": [
            "MIHORA VU",
            "VU Study Library",
            "Virtual University Past Papers Library",
            "VU Assignment Solution 2026 Portal"
          ],
          "description": "Comprehensive academic library for Virtual University of Pakistan containing ${TOTAL_RESOURCES.toLocaleString()}+ past papers, lecture handouts, and 2026 assignment solutions for all ${courses.length}+ courses.",
          "publisher": {
            "@id": "https://www.mihora.tech/#organization"
          },
          "inLanguage": "en-PK",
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
                "text": "MIHORA VU (https://study.mihora.tech/vu-assignment-solution-2026) offers verified 2026 assignment solutions, GDB answers, quiz files, and Dev-C++ code templates for all ${courses.length} Virtual University courses with 100% free direct downloads."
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
                "text": "Never copy-paste solutions directly from YouTube or public groups. Keep Turnitin similarity under 19% by renaming code variables, rearranging logical statements, and writing custom explanations."
              }
            },
            {
              "@type": "Question",
              "name": "Where can I get Moaaz and Waqar Siddhu solved midterm and final past papers?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "MIHORA VU hosts over ${TOTAL_RESOURCES.toLocaleString()} verified documents including complete Moaaz and Waqar Siddhu past paper collections for all ${courses.length} VU subjects, available via direct download without registration."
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
      <p style="margin: 16px 0 8px; font-size: 24px; font-weight: 800; color: #0b1526;">JavaScript is turned off — the library below still works</p>
      <p style="margin: 0 auto 20px; font-size: 14px; line-height: 1.6; color: #475569; max-width: 480px;">The full catalogue, packets, route and guides are printed on this page without JavaScript. Interactive search and quizzes need it turned on; every link below works as it is.</p>
      <p style="margin: 0; font-size: 14px; line-height: 2;">
        <a href="/" style="color: #38602E; font-weight: 700;">MIHORA VU Homepage</a>
        &nbsp;&middot;&nbsp;
        <a href="/prep-hub" style="color: #38602E; font-weight: 700;">Prep Hub</a>
        &nbsp;&middot;&nbsp;
        <a href="/mcqs" style="color: #38602E; font-weight: 700;">MCQ Bank</a>
        &nbsp;&middot;&nbsp;
        <a href="/courses" style="color: #38602E; font-weight: 700;">All Courses</a>
      </p>
    </div>
    </noscript>
    <!-- Static pre-rendered semantic fallback for search engines (hydrated by React) -->
    <div id="root">
      <a href="#main-content" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;">Skip to main content</a>
      <header class="shell-header" style="position: sticky; top: 0; z-index: 40; background: #FBF8EF; border-bottom: 1px solid #C9B48A;">
        <div style="background: #14202A; color: #F3EAD2; text-align: center; padding: 8px 16px; font-family: Archivo, sans-serif; font-size: 15px; line-height: 1.45;">
          <span style="display: inline-block; padding: 1px 7px; background: #C49A4A; color: #241A05; font-size: 12px; font-weight: 800; border-radius: 4px; letter-spacing: 0.08em; margin-right: 8px;">NEW</span>
          <strong>${totalPackMcqs.toLocaleString()} MCQs</strong> now live — including <strong>${NEW_MCQS_ADDED.toLocaleString()}</strong> newly added across <strong>${totalPacks.toLocaleString()}</strong> midterm &amp; finalterm packs
          <a href="/prep-hub" style="display: inline-block; margin-left: 10px; padding: 6px 14px; background: #C49A4A; color: #241A05; font-weight: 700; border-radius: 999px; text-decoration: none;">Browse packs →</a>
        </div>
        <nav style="max-width: 1200px; margin: 0 auto; height: 64px; padding: 0 1rem; display: flex; justify-content: space-between; align-items: center; font-family: sans-serif;">
          <a href="/" style="display: inline-flex; align-items: center; gap: 10px; text-decoration: none; white-space: nowrap;">
            <svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="16" fill="#14202A"/><circle cx="32" cy="32" r="26" fill="none" stroke="#A97E2F" stroke-width="2" stroke-dasharray="3 5"/><path d="M17 44V22L32 34L47 22V44" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="32" cy="19" r="3.5" fill="#C8451B"/></svg>
            <span style="line-height: 1;"><span style="display: block; font-weight: 800; font-size: 17px; letter-spacing: -0.02em; color: #0f172a;">MIHORA <span style="color: #A97E2F;">VU</span></span><span style="display: block; font-size: 9.5px; font-weight: 600; letter-spacing: 0.16em; color: #64748b; margin-top: 2px;">STUDY LIBRARY</span></span>
          </a>
          <span class="shell-nav-links" style="display: inline-flex; align-items: center; gap: 1.1rem; font-size: 15px; font-weight: 550;">
            <a href="/" aria-current="page" style="color: #1E2A30; text-decoration: none; white-space: nowrap; border:1.5px solid #A97E2F;border-radius:4px;background:#F4EFE3;padding:0.35rem 0.7rem;">✦ Library</a>
            <a href="/prep-hub" style="color: #46545C; text-decoration: none; white-space: nowrap;">Prep Hub</a>
            <a href="/courses" style="color: #46545C; text-decoration: none; white-space: nowrap;">Courses</a>
            <a href="/mcqs" style="color: #46545C; text-decoration: none; white-space: nowrap;">MCQs</a>
            <a href="/study-guides" style="color: #46545C; text-decoration: none; white-space: nowrap;">Study Guides</a>
            <a href="/handbook" style="color: #46545C; text-decoration: none; white-space: nowrap;">Handbook</a>
            <a href="/prep-hub" style="background: #4C7A3F; color: #FFFFFF; padding: 10px 16px; border-radius: 10px; font-weight: 700; text-decoration: none; white-space: nowrap;">Start studying →</a>
          </span>
          <span style="display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; min-height: 44px; border: 1px solid #e2e8f0; border-radius: 8px; background: #ffffff; color: #1e293b; font-size: 12px; font-weight: 600;"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="5" x2="17" y2="5"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="3" y1="15" x2="17" y2="15"/></svg>Menu</span>
        </nav>
        <div style="height: 5px; background: repeating-linear-gradient(90deg, #4C7A3F 0 46px, #A97E2F 46px 92px, #4E7A72 92px 138px, #C9B48A 138px 184px);"></div>
      </header>

      <main id="main-content" style="max-width: 1200px; margin: 1.25rem auto 2rem; padding: 0 1rem; font-family: Archivo, sans-serif;">
        <section style="background: #14202A; color: #F7EFDB; border: 1.5px solid #A97E2F; border-radius: 14px; padding: 2.2rem 1.4rem; text-align: center; box-shadow: inset 0 0 0 5px rgba(169,126,47,0.14);">
          <p style="font-family: 'IBM Plex Mono', monospace; font-size: 0.8rem; font-weight: 600; letter-spacing: 0.18em; color: #C49A4A; margin: 0 0 0.7rem;">
            MIHORA STUDY LIBRARY &middot; VIRTUAL UNIVERSITY &middot; ${courses.length} COURSES &middot; ${TOTAL_RESOURCES.toLocaleString()} VERIFIED DOCUMENTS
          </p>
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 2.9rem; font-weight: 600; color: #F7EFDB; margin: 0 auto 0.8rem; line-height: 1.08; max-width: 820px;">
            Solved Past Papers, Handouts &amp; <em style="color: #C49A4A;">Interactive Exam Practice</em>
          </h1>
          <p style="font-size: 1.08rem; color: #E6DCC0; max-width: 760px; margin: 0 auto; line-height: 1.65;">
            Instant downloads for Virtual University solved papers (Moaaz &amp; Waqar Siddhu), official handouts, 2026 assignment guides, and interactive subject MCQ quizzes.
          </p>
          <p style="margin: 1.2rem 0 0; font-size: 0.95rem; line-height: 2.4;">
            <span style="font-family: 'IBM Plex Mono', monospace; color: #C9B48A;">Quick courses:</span>
            <a href="/courses/cs101" style="color: #F3EAD2; border: 1px solid rgba(169,126,47,0.8); border-radius: 999px; padding: 7px 14px; margin: 0 3px; text-decoration: none; font-family: 'IBM Plex Mono', monospace;">CS101</a>
            <a href="/courses/mth101" style="color: #F3EAD2; border: 1px solid rgba(169,126,47,0.8); border-radius: 999px; padding: 7px 14px; margin: 0 3px; text-decoration: none; font-family: 'IBM Plex Mono', monospace;">MTH101</a>
            <a href="/courses/eng101" style="color: #F3EAD2; border: 1px solid rgba(169,126,47,0.8); border-radius: 999px; padding: 7px 14px; margin: 0 3px; text-decoration: none; font-family: 'IBM Plex Mono', monospace;">ENG101</a>
            <a href="/courses/psy101" style="color: #F3EAD2; border: 1px solid rgba(169,126,47,0.8); border-radius: 999px; padding: 7px 14px; margin: 0 3px; text-decoration: none; font-family: 'IBM Plex Mono', monospace;">PSY101</a>
            <a href="/courses/mgt101" style="color: #F3EAD2; border: 1px solid rgba(169,126,47,0.8); border-radius: 999px; padding: 7px 14px; margin: 0 3px; text-decoration: none; font-family: 'IBM Plex Mono', monospace;">MGT101</a>
          </p>
          <p style="font-family: 'IBM Plex Mono', monospace; font-size: 0.85rem; color: #C9B48A; margin: 1rem 0 0;">Search → Packet → Practice → Revision</p>
        </section>
        <section aria-label="Library register" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; margin-top: 1.4rem; background: #FBF8EF; border: 1.5px solid #C9B48A; border-radius: 14px; overflow: hidden;">
          <div style="padding: 1.1rem 1.2rem;"><div style="font-family: 'IBM Plex Mono', monospace; font-size: 1.7rem; font-weight: 600; color: #1E2A30;">${totalPackMcqs.toLocaleString()}</div><div style="font-weight: 600; color: #1E2A30;">MCQs in packs</div><div style="font-size: 0.85rem; color: #46545C;">${NEW_MCQS_ADDED.toLocaleString()} newly added</div></div>
          <div style="padding: 1.1rem 1.2rem;"><div style="font-family: 'IBM Plex Mono', monospace; font-size: 1.7rem; font-weight: 600; color: #1E2A30;">${totalPacks.toLocaleString()}</div><div style="font-weight: 600; color: #1E2A30;">Prep packs</div><div style="font-size: 0.85rem; color: #46545C;">${midtermPacks.toLocaleString()} midterm · ${finaltermPacks.toLocaleString()} finalterm</div></div>
          <div style="padding: 1.1rem 1.2rem;"><div style="font-family: 'IBM Plex Mono', monospace; font-size: 1.7rem; font-weight: 600; color: #1E2A30;">${courses.length.toLocaleString()}</div><div style="font-weight: 600; color: #1E2A30;">VU courses</div><div style="font-size: 0.85rem; color: #46545C;">${prepCourses.toLocaleString()} with prep packs</div></div>
          <div style="padding: 1.1rem 1.2rem;"><div style="font-family: 'IBM Plex Mono', monospace; font-size: 1.7rem; font-weight: 600; color: #1E2A30;">${TOTAL_RESOURCES.toLocaleString()}</div><div style="font-weight: 600; color: #1E2A30;">Study documents</div><div style="font-size: 0.85rem; color: #46545C;">papers · handouts · solutions</div></div>
          <div style="padding: 1.1rem 1.2rem;"><div style="font-family: 'IBM Plex Mono', monospace; font-size: 1.7rem; font-weight: 600; color: #1E2A30;">${TOTAL_GUIDES.toLocaleString()}</div><div style="font-weight: 600; color: #1E2A30;">Study guides</div><div style="font-size: 0.85rem; color: #46545C;">one per subject</div></div>
        </section>
        <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.2rem; margin-top: 1.4rem;">
          <a href="/prep-hub" style="display: block; background: linear-gradient(165deg, #7D5A36, #6E4F30 55%, #5B3F24); border: 1.5px solid #6E4F30; border-radius: 12px; padding: 1.6rem; text-decoration: none; text-align: center;">
            <span style="display: block; background: #F4EFE3; border: 1.5px solid #A97E2F; border-radius: 6px; padding: 1rem; color: #1E2A30;"><span style="display: block; font-family: 'IBM Plex Mono', monospace; font-size: 0.78rem; letter-spacing: 0.16em; color: #7D5E22;">MIDTERM DRAWER</span><span style="display: block; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 2.6rem; line-height: 1.1;">${midtermPacks.toLocaleString()} packs</span></span>
            <span style="display: block; margin-top: 1rem; color: #F7EFDB;">Open the drawer →</span>
          </a>
          <a href="/prep-hub" style="display: block; background: linear-gradient(165deg, #7D5A36, #6E4F30 55%, #5B3F24); border: 1.5px solid #6E4F30; border-radius: 12px; padding: 1.6rem; text-decoration: none; text-align: center;">
            <span style="display: block; background: #F4EFE3; border: 1.5px solid #A97E2F; border-radius: 6px; padding: 1rem; color: #1E2A30;"><span style="display: block; font-family: 'IBM Plex Mono', monospace; font-size: 0.78rem; letter-spacing: 0.16em; color: #7D5E22;">FINALTERM DRAWER</span><span style="display: block; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 2.6rem; line-height: 1.1;">${finaltermPacks.toLocaleString()} packs</span></span>
            <span style="display: block; margin-top: 1rem; color: #F7EFDB;">Open the drawer →</span>
          </a>
        </section>
        <section aria-labelledby="shell-packets" style="margin-top:2.2rem;">
          <span style="display:inline-block;border:1.5px solid #A97E2F;border-radius:4px;background:#F4EFE3;padding:0.3rem 0.8rem;font-family:'IBM Plex Mono',monospace;font-size:0.7rem;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:#7D5E22;">Seed Packets · Most Sown Courses</span>
          <h2 id="shell-packets" style="font-family:'Cormorant Garamond',Georgia,serif;font-size:2.4rem;font-weight:600;color:#1E2A30;margin:0.6rem 0 1rem;">Pick a packet, plant the semester</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:1.2rem;">${packetsHtml}</div>
        </section>
        <section aria-labelledby="shell-route" style="margin-top:2.2rem;text-align:center;">
          <span style="display:inline-block;border:1.5px solid #A97E2F;border-radius:4px;background:#F4EFE3;padding:0.3rem 0.8rem;font-family:'IBM Plex Mono',monospace;font-size:0.7rem;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:#7D5E22;">The Study Route · Seed → Landfall</span>
          <h2 id="shell-route" style="font-family:'Cormorant Garamond',Georgia,serif;font-size:2.4rem;font-weight:600;color:#1E2A30;margin:0.6rem 0 1rem;">Search → Packet → Practice → Revision</h2>
          <p style="font-family:'IBM Plex Mono',monospace;color:#7D5E22;letter-spacing:0.1em;">GERMINATION · DAY 14 / 14 · SEED → ROOT → SHOOT</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1.2rem;text-align:center;">
            <article style="background:#FBF8EF;border:1.5px solid #C9B48A;border-radius:14px;padding:1.2rem;"><p style="font-family:'IBM Plex Mono',monospace;font-size:0.75rem;letter-spacing:0.16em;color:#7D5E22;">SEED · WAYPOINT 1 · DAY 0</p><h3 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:1.8rem;margin:0.3rem 0;">Search</h3><p style="color:#46545C;line-height:1.6;">Find your course code — the packet is already catalogued.</p></article>
            <article style="background:#FBF8EF;border:1.5px solid #C9B48A;border-radius:14px;padding:1.2rem;"><p style="font-family:'IBM Plex Mono',monospace;font-size:0.75rem;letter-spacing:0.16em;color:#7D5E22;">GERMINATION · WAYPOINT 2 · DAY 3</p><h3 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:1.8rem;margin:0.3rem 0;">Packet</h3><p style="color:#46545C;line-height:1.6;">Open the midterm or finalterm drawer for that course.</p></article>
            <article style="background:#FBF8EF;border:1.5px solid #C9B48A;border-radius:14px;padding:1.2rem;"><p style="font-family:'IBM Plex Mono',monospace;font-size:0.75rem;letter-spacing:0.16em;color:#7D5E22;">SHOOT · WAYPOINT 3 · DAY 7</p><h3 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:1.8rem;margin:0.3rem 0;">Practice</h3><p style="color:#46545C;line-height:1.6;">Work the MCQs and subjective questions with instant checks.</p></article>
            <article style="background:#FBF8EF;border:1.5px solid #C9B48A;border-radius:14px;padding:1.2rem;"><p style="font-family:'IBM Plex Mono',monospace;font-size:0.75rem;letter-spacing:0.16em;color:#7D5E22;">LANDFALL · WAYPOINT 4 · DAY 14</p><h3 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:1.8rem;margin:0.3rem 0;">Revision</h3><p style="color:#46545C;line-height:1.6;">Retry only what you missed, then sit the paper calm.</p></article>
          </div>
        </section>
        <section aria-labelledby="shell-guides" style="margin-top:2.2rem;background:#14202A;border:1.5px solid #A97E2F;border-radius:14px;padding:1.8rem;color:#F3EAD2;">
          <span style="display:inline-block;border:1.5px solid #A97E2F;border-radius:4px;background:#F4EFE3;padding:0.3rem 0.8rem;font-family:'IBM Plex Mono',monospace;font-size:0.7rem;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:#7D5E22;">Study Guides · Sowing Calendar</span>
          <h2 id="shell-guides" style="font-family:'Cormorant Garamond',Georgia,serif;font-size:2.4rem;font-weight:600;margin:0.7rem 0;">${TOTAL_GUIDES.toLocaleString()} midterm study guides, one per subject</h2>
          <p style="color:#E6DCC0;line-height:1.65;max-width:68ch;">Short, calm guides that tell you what to study first — open yours before the paper, not the night before. <a href="/study-guides" style="color:#C49A4A;font-weight:700;">Open study guides →</a></p>
          <ol style="display:grid;grid-template-columns:repeat(auto-fit,minmax(82px,1fr));gap:0.5rem;margin:1.4rem 0 0;padding:0;">${sowingHtml}</ol>
          <p style="color:#E6DCC0;font-size:0.88rem;line-height:1.65;max-width:68ch;">Sowing calendar — a study rhythm, not VU dates: sow windows carry the ${midtermPacks.toLocaleString()} midterm packs, harvest windows the ${finaltermPacks.toLocaleString()} finalterm packs, rest months the ${TOTAL_GUIDES.toLocaleString()} guides.</p>
        </section>
        <footer style="margin-top:2.4rem;background:#14202A;border-radius:14px;padding:2rem 1.4rem;text-align:center;color:#F3EAD2;">
          <span style="display:inline-block;border:1.5px solid #A97E2F;border-radius:4px;background:#F4EFE3;padding:0.3rem 0.8rem;font-family:'IBM Plex Mono',monospace;font-size:0.7rem;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:#7D5E22;">Drawer · MIHORA Study Library</span>
          <div style="height:3px;max-width:560px;margin:1.2rem auto;background:linear-gradient(90deg,transparent,#A97E2F 18%,#C49A4A 50%,#A97E2F 82%,transparent);"></div>
          <p style="font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-size:1.7rem;margin:0;">Plotted, sighted and corrected by hand — sail well, and sit the paper calm.</p>
          <p style="font-family:'IBM Plex Mono',monospace;font-size:0.82rem;letter-spacing:0.1em;color:#CFC3A8;">${totalPackMcqs.toLocaleString()} MCQs · ${totalPacks.toLocaleString()} packs · ${courses.length.toLocaleString()} courses · ${TOTAL_GUIDES.toLocaleString()} guides · ${TOTAL_RESOURCES.toLocaleString()} documents</p>
        </footer>
        <p style="margin-top: 1.4rem; font-size: 1rem; color: #46545C; line-height: 1.7;">
          Official MIHORA TECH academic repository offering ${TOTAL_RESOURCES.toLocaleString()}+ verified study documents for all ${courses.length}+ Virtual University of Pakistan courses. Access <strong>VU Assignment Solution 2026 (Latest Session)</strong>, Moaaz &amp; Waqar Siddhu solved midterm &amp; final papers, lecture handouts, and quizzes with 100% direct high-speed links. <a href="/study-guides" style="color: #38602E; font-weight: 700;">${TOTAL_GUIDES.toLocaleString()} midterm study guides</a> — one per subject.
        </p>

        <!-- Hero quick collections (prerendered from Hero.tsx — real links for crawlers) -->
        <div style="margin-top: 1.5rem; display: flex; flex-wrap: wrap; gap: 0.65rem;">
          <a href="/vu-assignment-solution-2026" style="padding: 0.6rem 1rem; background: #FBF8EF; border: 1.5px solid #C9B48A; border-radius: 4px; color: #7D5E22; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Assignments 2026</a>
          <a href="/past-papers" style="padding: 0.6rem 1rem; background: #FBF8EF; border: 1.5px solid #C9B48A; border-radius: 4px; color: #7D5E22; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Moaaz Papers</a>
          <a href="/past-papers" style="padding: 0.6rem 1rem; background: #FBF8EF; border: 1.5px solid #C9B48A; border-radius: 4px; color: #7D5E22; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Waqar Siddhu</a>
          <a href="/prep-hub" style="padding: 0.6rem 1rem; background: #FBF8EF; border: 1.5px solid #C9B48A; border-radius: 4px; color: #7D5E22; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Midterms</a>
          <a href="/past-papers" style="padding: 0.6rem 1rem; background: #FBF8EF; border: 1.5px solid #C9B48A; border-radius: 4px; color: #7D5E22; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Final Term</a>
          <a href="/vu-handouts-pdf" style="padding: 0.6rem 1rem; background: #FBF8EF; border: 1.5px solid #C9B48A; border-radius: 4px; color: #7D5E22; text-decoration: none; font-weight: 700; font-size: 0.95rem;">Handouts</a>
        </div>

        <!-- Hero studio dock (prerendered from Hero.tsx) -->
        <div style="margin-top: 1.5rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem;">
          <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
            <p style="font-size: 0.8rem; font-weight: 700; color: #0284c7;">${totalPackMcqs.toLocaleString()} pack MCQs</p>
            <h2 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.35rem;"><a href="/mcqs" style="color: #0f172a; text-decoration: none;">Interactive MCQ Studio</a></h2>
            <p style="color: #475569; line-height: 1.6; font-size: 0.95rem; margin-top: 0.35rem;">Practice ${totalPacks.toLocaleString()} verified prep packs with 45s timed mock exams and rapid flash-sheets.</p>
          </div>
          <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
            <p style="font-size: 0.8rem; font-weight: 700; color: #b45309;">${totalSubjectiveQuestions.toLocaleString()} Q&amp;As</p>
            <h2 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.35rem;"><a href="/subjective" style="color: #0f172a; text-decoration: none;">Subjective Fast-Learning</a></h2>
            <p style="color: #475569; line-height: 1.6; font-size: 0.95rem; margin-top: 0.35rem;">Master 2, 3 &amp; 5-mark prompts via 10-second memory hooks, cram sheets, and marking keys.</p>
          </div>
          <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
            <p style="font-size: 0.8rem; font-weight: 700; color: #059669;">Moaaz &amp; Waqar &middot; ${courses.length} Courses</p>
            <h2 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.35rem;"><a href="/past-papers" style="color: #0f172a; text-decoration: none;">Solved Past Paper Bank</a></h2>
            <p style="color: #475569; line-height: 1.6; font-size: 0.95rem; margin-top: 0.35rem;">Verified student exam memories, repeat MCQs &amp; subjective solutions.</p>
          </div>
          <div style="padding: 1.25rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
            <p style="font-size: 0.8rem; font-weight: 700; color: #0d9488;">20% Two-Half Rule</p>
            <h2 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.35rem;"><a href="/simulator" style="color: #0f172a; text-decoration: none;">Passing Marks Simulator</a></h2>
            <p style="color: #475569; line-height: 1.6; font-size: 0.95rem; margin-top: 0.35rem;">Compute exact Final-Term scores required to pass or hit target GPA.</p>
          </div>
        </div>

        <!-- Hero course strip (prerendered marquee from Hero.tsx) -->
        <p style="margin-top: 1.5rem; font-size: 0.95rem; color: #475569; line-height: 2;">
          <strong style="color: #0f172a;">Top courses:</strong>
          <a href="/courses/cs101" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS101 – Intro to Computing</a> &middot;
          <a href="/courses/cs201" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS201 – Intro to Programming</a> &middot;
          <a href="/courses/cs301" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS301 – Data Structures</a> &middot;
          <a href="/courses/cs304" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS304 – Object Oriented Prog</a> &middot;
          <a href="/courses/cs403" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS403 – Database Systems</a> &middot;
          <a href="/courses/cs504" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS504 – Software Engineering</a> &middot;
          <a href="/courses/cs601" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">CS601 – Data Communication</a> &middot;
          <a href="/courses/mth101" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">MTH101 – Calculus &amp; Geometry</a> &middot;
          <a href="/courses/mth202" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">MTH202 – Discrete Mathematics</a> &middot;
          <a href="/courses/eng201" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">ENG201 – Technical Writing</a> &middot;
          <a href="/courses/mgt101" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">MGT101 – Financial Accounting</a> &middot;
          <a href="/courses/pak301" style="color: #1d4ed8; font-weight: 600; text-decoration: none;">PAK301 – Pakistan Studies</a>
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
            <a href="/vu-assignment-solution-2026" style="display: inline-block; padding: 0.75rem 1.5rem; background: #16a34a; color: #ffffff; font-weight: 700; text-decoration: none; border-radius: 8px;">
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
            <a href="/courses" style="color: #1d4ed8; font-weight: 700; text-decoration: none;">See the complete directory of all ${courses.length} Virtual University courses &amp; codes &rarr;</a>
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
                MIHORA VU (<a href="/vu-assignment-solution-2026" style="color: #0066ff;">https://study.mihora.tech/vu-assignment-solution-2026</a>) offers verified 2026 assignment solutions, GDB answers, quiz files, and Dev-C++ code templates for all ${courses.length} Virtual University courses with 100% free direct downloads.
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
                MIHORA VU hosts over ${TOTAL_RESOURCES.toLocaleString()} verified documents including complete Moaaz and Waqar Siddhu past paper collections for all ${courses.length} VU subjects, available via direct download without registration.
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
      </main>

      <footer style="padding: 2rem 1rem; border-top: 1px solid #e2e8f0; background: #001738; color: #ffffff; font-family: sans-serif; text-align: center;">
        <p style="font-size: 0.9rem; color: #cbd5e1;">
          <a href="/about" style="color: #cbd5e1; text-decoration: none;">About MIHORA TECH</a> ·
          <a href="/prep-hub" style="color: #cbd5e1; text-decoration: none;">Prep Hub</a> ·
          <a href="/mcqs" style="color: #cbd5e1; text-decoration: none;">MCQs</a> ·
          <a href="/subjective" style="color: #cbd5e1; text-decoration: none;">Subjective</a> ·
          <a href="/sitemap" style="color: #cbd5e1; text-decoration: none;">Sitemap</a> ·
          <a href="/security" style="color: #cbd5e1; text-decoration: none;">Privacy &amp; Safety</a> ·
          <a href="/disclaimer" style="color: #cbd5e1; text-decoration: none;">Disclaimer</a>
        </p>
        <p style="font-size: 0.9rem; color: #94a3b8; margin-top: 0.75rem;">
          &copy; ${new Date().getFullYear()} MIHORA TECH. Educational Welfare &amp; CSR Initiative.
        </p>
        <p style="font-size: 0.8rem; color: #64748b; margin-top: 0.5rem;">
          MIHORA VU STUDY LIBRARY – Comprehensive academic index for Virtual University of Pakistan.
        </p>
      </footer>
    </div>

    <!-- Client-side SPA Application Mount -->
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

fs.writeFileSync(path.resolve('index.html'), fullHtml, 'utf-8');
console.log(`✅ Generated comprehensive index.html with all ${courses.length} courses & 2026 assignment solutions!`);
