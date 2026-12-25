import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, Compass, FileText, Info, ListChecks, Loader2, PlayCircle } from 'lucide-react';
import { Course } from '../types';
import { NotFoundPage } from './NotFoundPage';
import { NextSteps, ShareButtons } from '../components/Retention';
import { DemoExamBanner } from '../components/DemoExamBanner';
import { getMidtermDocsForCourse } from '../utils/midtermPrep';
import {
  StudyGuide,
  StudyGuideIndexEntry,
  GuideSectionKind,
  buildGuideH1,
  classifyGuideSection,
  guideAtAGlance,
  renderGuideTextHtml,
  syncStudyGuideSeo,
  visibleGuideSections
} from '../utils/studyGuideSeo';

// Visual treatment per section kind — standard utilities only, so the
// dark-theme shim in index.css maps them (never add dark: classes on
// shimmed properties). Eyebrow + card only PRESENT the guide's own
// structure; no guide words change.
// The 'gaps' entries below are classified but never rendered:
// visibleGuideSections() hides the "Honest gaps" section from display
// (9 Dec 2026, user order — show less), so these keys only satisfy the
// Record<GuideSectionKind, ...> type.
const KIND_CARD: Record<GuideSectionKind, string> = {
  intro: '',
  scope: 'border-blue-200 bg-blue-50',
  topics: 'border-slate-200 bg-white',
  docs: 'border-slate-200 bg-white',
  videos: 'border-slate-200 bg-sky-50',
  plans: 'border-amber-200 bg-amber-50',
  gaps: 'border-slate-200 bg-slate-50',
  other: 'border-slate-200 bg-white'
};

const KIND_EYEBROW_COLOR: Record<GuideSectionKind, string> = {
  intro: '',
  scope: 'text-blue-700',
  topics: 'text-slate-500',
  docs: 'text-slate-500',
  videos: 'text-sky-700',
  plans: 'text-amber-700',
  gaps: 'text-slate-500',
  other: ''
};

const KIND_ICON: Record<GuideSectionKind, React.ComponentType<{ className?: string }>> = {
  intro: BookOpen,
  scope: Compass,
  topics: ListChecks,
  docs: FileText,
  videos: PlayCircle,
  plans: CalendarCheck,
  gaps: Info,
  other: BookOpen
};

interface StudyGuidePageProps {
  /** Lowercase course slug from the URL, e.g. "acc311". */
  code: string;
  courses: Course[];
  /** Timestamp (ms) of App's last handleNavigate — GA4 page_view is only
   * fired for client-side navigations (see studyGuideSeo.ts). */
  spaNavAt: number;
  onOpenStudyGuide: (code: string) => void;
  onOpenStudyGuidesHub: () => void;
  onOpenMidtermDoc: (filename: string) => void;
  onOpenDocSlug: (slug: string) => void;
  onSelectCourse: (courseCode: string) => void;
  onNavigate: (page: string) => void;
  onSearch?: (query: string) => void;
}

export const StudyGuidePage: React.FC<StudyGuidePageProps> = ({
  code,
  courses,
  spaNavAt,
  onOpenStudyGuide,
  onOpenStudyGuidesHub,
  onOpenMidtermDoc,
  onOpenDocSlug,
  onSelectCourse,
  onNavigate,
  onSearch
}) => {
  const [guide, setGuide] = useState<StudyGuide | null>(null);
  const [index, setIndex] = useState<StudyGuideIndexEntry[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setGuide(null);
    const upper = code.toUpperCase();
    fetch(`/study-guides/${encodeURIComponent(upper)}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<StudyGuide>;
      })
      .then((g) => {
        if (!active) return;
        setGuide(g);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
        setLoading(false);
      });
    // Index loads independently so guide counts stay computed from it
    // even on the not-found path.
    fetch('/study-guides/_index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<StudyGuideIndexEntry[]>;
      })
      .then((idx) => {
        if (active) setIndex(idx);
      })
      .catch(() => {
        // Count simply stays unknown; copy omits the number then.
      });
    return () => {
      active = false;
    };
  }, [code]);

  useEffect(() => {
    if (guide) syncStudyGuideSeo(guide, spaNavAt);
  }, [guide, spaNavAt]);

  const packs = useMemo(
    () => (guide ? getMidtermDocsForCourse(guide.code) : []),
    [guide]
  );
  const mcqsPack = packs.find((p) => p.kind === 'mcqs' && p.term !== 'finalterm');
  const subjPack = packs.find((p) => p.kind === 'subjective' && p.term !== 'finalterm');
  const finaltermPack = packs.find((p) => p.kind === 'mcqs' && p.term === 'finalterm');
  const guideCount = index?.length;
  const hasCoursePage = useMemo(
    () => (guide ? courses.some((c) => c.code === guide.code) : false),
    [guide, courses]
  );

  const { prev, next } = useMemo(() => {
    if (!index || !guide) return { prev: null, next: null };
    const sorted = [...index].sort((a, b) => a.code.localeCompare(b.code));
    const i = sorted.findIndex((e) => e.code.toUpperCase() === guide.code.toUpperCase());
    if (i < 0) return { prev: null, next: null };
    return {
      prev: i > 0 ? sorted[i - 1] : null,
      next: i < sorted.length - 1 ? sorted[i + 1] : null
    };
  }, [index, guide]);

  // Sections actually shown: "Honest gaps" hidden, empty sections
  // skipped (show less, 9 Dec 2026). Single source of truth shared
  // with the prerender script — both renders show the same sections.
  const visibleSections = useMemo(
    () => (guide ? visibleGuideSections(guide.sections) : []),
    [guide]
  );

  // "At a glance" jump targets — paper pattern, top topics, study plan,
  // videos — derived from the guide's own section headings (visible
  // sections only; gaps was never a jump target).
  const glance = useMemo(
    () => guideAtAGlance(visibleSections),
    [visibleSections]
  );

  // SPA navigation for in-guide links (plain <a href> inside the
  // verbatim guide text): route internally instead of a full reload.
  // Links the page has no handler for fall through to the browser.
  const handleContentClick = (e: React.MouseEvent<HTMLElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (!href.startsWith('/') || anchor.getAttribute('target') === '_blank') return;
    const path = href.split('?')[0].split('#')[0].replace(/\/$/, '') || '/';
    if (path === '/study-guides') {
      e.preventDefault();
      onOpenStudyGuidesHub();
      return;
    }
    if (path.startsWith('/study-guide/')) {
      e.preventDefault();
      onOpenStudyGuide(path.replace('/study-guide/', ''));
      return;
    }
    if (path.startsWith('/midterm-prep/')) {
      e.preventDefault();
      onOpenMidtermDoc(path.replace('/midterm-prep/', ''));
      return;
    }
    if (path.startsWith('/doc/')) {
      e.preventDefault();
      onOpenDocSlug(path.replace('/doc/', ''));
      return;
    }
    if (path.startsWith('/courses/')) {
      const courseCode = path.replace('/courses/', '').toUpperCase();
      if (courseCode && courses.some((c) => c.code === courseCode)) {
        e.preventDefault();
        onSelectCourse(courseCode);
      }
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-3">
        <Loader2 className="w-7 h-7 animate-spin text-blue-700 mx-auto" />
        <p className="text-sm font-semibold text-slate-700">Loading study guide…</p>
      </div>
    );
  }

  if (notFound || !guide) {
    return (
      <NotFoundPage
        title="Midterm Study Guide Not Found"
        message={`We couldn't find a midterm study guide for "${code.toUpperCase()}". Browse all ${guideCount ? `${guideCount} ` : ''}published study guides in the Study Guides hub.`}
        requestedPath={`/study-guide/${code.toUpperCase()}`}
        onNavigateHome={() => onNavigate('home')}
        onOpenMidtermPrep={() => onNavigate('prep-hub')}
        onNavigate={onNavigate}
        onSelectCourse={onSelectCourse}
        onSearch={(q) => (onSearch ? onSearch(q) : onNavigate('home'))}
      />
    );
  }

  let firstPara = true;

  return (
    <div
      id="top"
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14"
      onClick={handleContentClick}
    >
      <div className="mb-6"><DemoExamBanner courseCode={guide.code} source="guide-banner" /></div>
      <h1 data-speakable="true" className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
        {buildGuideH1(guide)}
      </h1>
      <p className="mt-3 text-slate-600 leading-relaxed">
        {guide.code}
        {guide.title ? ` – ${guide.title}` : ''} midterm study guide — scope, paper
        pattern, past-paper topics, videos and study plans, free on MIHORA VU.
      </p>

      {/* Cross-links strip: this guide (current), the subject's packs
          by term, the Demo Exam, and its Prep Hub deep link. */}
      <nav
        aria-label={`More ${guide.code} study options`}
        className="mt-5 flex flex-wrap items-center gap-2"
      >
        <span
          aria-current="page"
          className="inline-flex max-w-full items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full bg-[#0B1526] text-white text-xs font-bold"
        >
          <BookOpen className="w-3.5 h-3.5" />
          {guide.code} Study Guide · current
        </span>
        {mcqsPack && (
          <a
            href={`/midterm-prep/${mcqsPack.filename}/`}
            title={mcqsPack.filename}
            onClick={(e) => { e.preventDefault(); onOpenMidtermDoc(mcqsPack.filename); }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full border border-blue-300 bg-blue-50 max-w-full text-blue-800 text-xs font-bold hover:bg-blue-100 transition-colors"
          >
            <ListChecks className="w-3.5 h-3.5" />
            {guide.code} Midterm Important MCQs — {mcqsPack.itemCount.toLocaleString()} Qs
          </a>
        )}
        {subjPack && (
          <a
            href={`/midterm-prep/${subjPack.filename}/`}
            title={subjPack.filename}
            onClick={(e) => { e.preventDefault(); onOpenMidtermDoc(subjPack.filename); }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full border border-amber-300 bg-amber-50 max-w-full text-amber-900 text-xs font-bold hover:bg-amber-100 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            {guide.code} Midterm Subjective (Solved) — {subjPack.itemCount.toLocaleString()} Q&amp;As
          </a>
        )}
        {finaltermPack && (
          <a
            href={`/midterm-prep/${finaltermPack.filename}/`}
            title={finaltermPack.filename}
            onClick={(e) => { e.preventDefault(); onOpenMidtermDoc(finaltermPack.filename); }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full border border-emerald-300 bg-emerald-50 max-w-full text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition-colors"
          >
            <ListChecks className="w-3.5 h-3.5" />
            {guide.code} Finalterm Important MCQs — {finaltermPack.itemCount.toLocaleString()} Qs
          </a>
        )}
        <a
          href="/mcqs/"
          className="inline-flex max-w-full items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-50 transition-colors"
        >
          <ListChecks className="w-3.5 h-3.5 text-emerald-700" />
          Demo Exam
        </a>
        <a
          href={`/prep-hub?q=${encodeURIComponent(guide.code)}`}
          className="inline-flex max-w-full items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-50 transition-colors"
        >
          {guide.code} midterm packs
        </a>
      </nav>

      {glance.length > 0 && (
        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm font-bold text-slate-900">How to use this guide</p>
          <p className="mt-1 text-sm text-slate-600">Jump to what you need:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {glance.map((t) => {
              const JumpIcon = KIND_ICON[t.kind];
              return (
                <a
                  key={t.id}
                  href={`#${t.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                >
                  <JumpIcon className="w-4 h-4" />
                  {t.label}
                </a>
              );
            })}
          </div>
        </div>
      )}

      {visibleSections.map((sec) => {
        const meta = classifyGuideSection(sec.n, sec.heading);
        const SectionIcon = KIND_ICON[meta.kind];
        return (
        <section
          key={sec.n}
          id={sec.n !== 0 ? `guide-sec-${sec.n}` : undefined}
          className={sec.n !== 0 ? `mt-8 scroll-mt-[136px] xl:scroll-mt-24 rounded-3xl border p-5 sm:p-6 ${KIND_CARD[meta.kind]}` : 'mt-8'}
        >
          {sec.n !== 0 && meta.eyebrow && (
            <p className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${KIND_EYEBROW_COLOR[meta.kind]}`}>
              <SectionIcon className="w-4 h-4" />
              {meta.eyebrow}
            </p>
          )}
          {sec.n !== 0 && (
            <h2 className={`text-xl font-bold text-slate-900 ${meta.eyebrow ? 'mt-1.5' : ''}`}>
              {sec.n}. {sec.heading}
            </h2>
          )}
          {sec.blocks.map((block, bi) => {
            if (block.type === 'h3') {
              return (
                <h3 key={bi} className="text-base font-bold text-slate-900 mt-5 mb-1">
                  {block.text}
                </h3>
              );
            }
            if (block.type === 'table') {
              const rows = block.rows || [];
              if (rows.length === 0) return null;
              const [headerRow, ...bodyRows] = rows;
              return (
                <div key={bi} className="table-scroll overflow-x-auto my-4">
                  <table className="w-full min-w-[520px] border-collapse text-sm">
                    <thead>
                      <tr>
                        {headerRow.map((cell, ci) => (
                          <th key={ci} className="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-bold text-slate-900">
                            {cell}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {bodyRows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci} className="border border-slate-200 px-3 py-2 text-slate-700">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }
            const speakable = firstPara ? { 'data-speakable': 'true' } : {};
            firstPara = false;
            return (
              <p
                key={bi}
                {...speakable}
                className="mt-3 text-slate-700 leading-relaxed break-words"
                dangerouslySetInnerHTML={{ __html: renderGuideTextHtml(block.text || '') }}
              />
            );
          })}
        </section>
        );
      })}

      <section className="mt-10 p-5 bg-slate-50 border border-slate-200 rounded-3xl">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-700" />
          More {guide.code} exam prep
        </h2>
        {(mcqsPack || subjPack || finaltermPack) && (
          <div className="flex flex-wrap gap-3 mt-4">
            {mcqsPack && (
              <a
                href={`/midterm-prep/${mcqsPack.filename}/`}
                title={mcqsPack.filename}
                onClick={(e) => { e.preventDefault(); onOpenMidtermDoc(mcqsPack.filename); }}
                className="inline-flex items-center min-h-[44px] px-4 py-2.5 bg-blue-700 text-white font-bold rounded-lg text-sm break-words max-w-full"
              >
                {guide.code} Midterm Important MCQs — {mcqsPack.itemCount.toLocaleString()} Qs
              </a>
            )}
            {subjPack && (
              <a
                href={`/midterm-prep/${subjPack.filename}/`}
                title={subjPack.filename}
                onClick={(e) => { e.preventDefault(); onOpenMidtermDoc(subjPack.filename); }}
                className="inline-flex items-center min-h-[44px] px-4 py-2.5 bg-amber-700 text-white font-bold rounded-lg text-sm break-words max-w-full"
              >
                {guide.code} Midterm Subjective (Solved) — {subjPack.itemCount.toLocaleString()} Q&amp;As
              </a>
            )}
            {finaltermPack && (
              <a
                href={`/midterm-prep/${finaltermPack.filename}/`}
                title={finaltermPack.filename}
                onClick={(e) => { e.preventDefault(); onOpenMidtermDoc(finaltermPack.filename); }}
                className="inline-flex items-center min-h-[44px] px-4 py-2.5 bg-emerald-700 text-white font-bold rounded-lg text-sm break-words max-w-full"
              >
                {guide.code} Finalterm Important MCQs — {finaltermPack.itemCount.toLocaleString()} Qs
              </a>
            )}
          </div>
        )}
        <p className="mt-4 text-sm text-slate-600">
          {hasCoursePage && (
            <>
              <a
                href={`/courses/${guide.code.toLowerCase()}/`}
                onClick={(e) => { e.preventDefault(); onSelectCourse(guide.code); }}
                className="inline-flex items-center min-h-[44px] px-2 text-blue-700 font-semibold hover:underline"
              >
                {guide.code} course page &rarr;
              </a>
              {' · '}
            </>
          )}
          <a
            href={`/prep-hub?q=${encodeURIComponent(guide.code)}`}
            className="inline-flex items-center min-h-[44px] px-2 text-blue-700 font-semibold hover:underline"
          >
            {guide.code} midterm packs
          </a>
          {' · '}
          <a
            href="/study-guides/"
            onClick={(e) => { e.preventDefault(); onOpenStudyGuidesHub(); }}
            className="inline-flex items-center min-h-[44px] px-2 text-blue-700 font-semibold hover:underline"
          >
            All {guideCount ? `${guideCount} ` : ''}study guides
          </a>
        </p>
      </section>

      <div className="mt-8 space-y-4">
        <ShareButtons title={`${guide.code} Study Guide`} pageType="guide" />
        <NextSteps
          links={[
            { label: '🎯 Practice All Subject MCQs', desc: 'Demo Exam · 269,224 questions · 435 subjects', href: '/mcqs/', highlight: true, practiceSource: 'guide-next-steps' },
            { label: `${guide.code} Midterm Reviews`, desc: 'Paper mein asal mein kya aaya — students ke reviews', href: `/midterm-reviews/${guide.code.toLowerCase()}` },
            { label: `${guide.code} Solved Packs`, desc: 'Prep Hub — midterm MCQ + subjective packs', href: `/prep-hub?q=${encodeURIComponent(guide.code)}` },
            { label: 'All Study Guides', desc: 'Har subject ka guide ek jagah', href: '/study-guides/' },
          ]}
        />
      </div>

      <nav aria-label="More study guides" className="mt-8 flex flex-wrap justify-between gap-3 text-sm">
        {prev ? (
          <a
            href={`/study-guide/${prev.slug}/`}
            onClick={(e) => { e.preventDefault(); onOpenStudyGuide(prev.slug); }}
            className="text-blue-700 font-bold hover:underline inline-flex items-center gap-1 min-h-[44px] px-2"
          >
            <ArrowLeft className="w-4 h-4" /> {prev.code}
            {prev.title ? ` – ${prev.title}` : ''}
          </a>
        ) : (
          <span />
        )}
        {next && (
          <a
            href={`/study-guide/${next.slug}/`}
            onClick={(e) => { e.preventDefault(); onOpenStudyGuide(next.slug); }}
            className="text-blue-700 font-bold hover:underline inline-flex items-center gap-1 min-h-[44px] px-2"
          >
            {next.code}
            {next.title ? ` – ${next.title}` : ''} <ArrowRight className="w-4 h-4" />
          </a>
        )}
      </nav>

      <p className="mt-8 text-center text-sm">
        <a href="#top" className="inline-flex items-center min-h-[44px] px-3 text-blue-700 font-semibold hover:underline">
          ↑ Back to top
        </a>
      </p>
    </div>
  );
};
