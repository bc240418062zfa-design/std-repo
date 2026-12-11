import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, Compass, FileText, Info, ListChecks, PlayCircle } from 'lucide-react';
import { Course } from '../types';
import { NotFoundPage } from './NotFoundPage';
import { getMidtermDocsForCourse } from '../utils/midtermPrep';
import { CelestialOrbitalRings, CelestialStarfield } from '../components/CelestialBackdrop';
import { HybridMotion } from '../components/hybrid/HybridMotion';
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

// Visual treatment per section kind — hybrid sheet accents (Stage 4).
// Eyebrow + card only PRESENT the guide's own
// structure; no guide words change.
// The 'gaps' entries below are classified but never rendered:
// visibleGuideSections() hides the "Honest gaps" section from display
// (9 Dec 2026, user order — show less), so these keys only satisfy the
// Record<GuideSectionKind, ...> type.
const KIND_CARD: Record<GuideSectionKind, string> = {
  intro: '',
  scope: 'guide-sheet-scope',
  topics: 'guide-sheet-topics',
  docs: '',
  videos: 'guide-sheet-videos',
  plans: 'guide-sheet-plans',
  gaps: '',
  other: ''
};

const KIND_EYEBROW_COLOR: Record<GuideSectionKind, string> = {
  intro: '',
  scope: 'text-[var(--teal-deep)] dark:text-[#7fb069]',
  topics: 'text-[var(--brass-deep)] dark:text-[var(--brass-bright)]',
  docs: 'text-[var(--ink-soft)] dark:text-[#b9c5d8]',
  videos: 'text-[var(--teal-deep)] dark:text-[#7fb069]',
  plans: 'text-[var(--germ-deep)] dark:text-[#9fc48d]',
  gaps: 'text-[var(--ink-soft)] dark:text-[#b9c5d8]',
  other: 'text-[var(--ink-soft)] dark:text-[#b9c5d8]'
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
    Promise.all([
      fetch(`/study-guides/${encodeURIComponent(upper)}.json`).then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<StudyGuide>;
      }),
      fetch('/study-guides/_index.json').then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<StudyGuideIndexEntry[]>;
      })
    ])
      .then(([g, idx]) => {
        if (!active) return;
        setGuide(g);
        setIndex(idx);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
        setLoading(false);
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
  const mcqsPack = packs.find((p) => p.kind === 'mcqs');
  const subjPack = packs.find((p) => p.kind === 'subjective');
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4" aria-busy="true">
        <div className="hybrid-skeleton h-44 w-full" aria-hidden="true" />
        <div className="hybrid-skeleton h-64 w-full" aria-hidden="true" />
        <p className="text-sm font-semibold text-[var(--ink-soft)] dark:text-[#b9c5d8] text-center">Loading study guide…</p>
      </div>
    );
  }

  if (notFound || !guide) {
    return (
      <NotFoundPage
        title="Midterm Study Guide Not Found"
        message={`We couldn't find a midterm study guide for "${code.toUpperCase()}". Browse all 391 published study guides in the Study Guides hub.`}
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
      className="hybrid-page guide-main max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10"
      onClick={handleContentClick}
    >
      <HybridMotion />
      <header className="hybrid-chart-frame relative overflow-hidden bg-studio-stage p-6 pt-11 text-white sm:p-9 sm:pt-14">
        <CelestialStarfield density={0.45} safeLabels />
        <CelestialOrbitalRings compact />
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="hybrid-label-holder" style={{ fontSize: '13px' }}>{guide.code}</span>
            <span className="hybrid-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brass-bright)]">
              Midterm Study Guide
            </span>
          </div>
          <h1 data-speakable="true" className="hybrid-display text-3xl sm:text-5xl leading-tight text-[#f7efdb]">
            {buildGuideH1(guide)}
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-[#e6dcc0] leading-relaxed">
            {guide.code}
            {guide.title ? ` – ${guide.title}` : ''} midterm study guide — scope, paper
            pattern, past-paper topics, videos and study plans, free on MIHORA VU.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="hybrid-mono inline-flex items-center px-3 py-1.5 rounded border border-[rgba(196,154,74,0.5)] bg-white/5 text-[13px] font-semibold text-[#e6dcc0] tabular-nums">
              {visibleSections.filter((sec) => sec.n !== 0).length} sections
            </span>
            {packs.length > 0 && (
              <span className="hybrid-mono inline-flex items-center px-3 py-1.5 rounded border border-[rgba(196,154,74,0.5)] bg-white/5 text-[13px] font-semibold text-[#e6dcc0] tabular-nums">
                {packs.length} linked {packs.length === 1 ? 'pack' : 'packs'}
              </span>
            )}
          </div>
        </div>
      </header>

      {glance.length > 0 && (
        <div className="hybrid-borrow-slip mt-6 p-5 sm:p-6" data-reveal="waypoint">
          <span className="hybrid-label-holder hybrid-section-holder">How to use this guide</span>
          <p className="mt-2.5 text-sm text-[var(--ink-soft)] dark:text-[#b9c5d8]">Jump to what you need:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {glance.map((t) => {
              const JumpIcon = KIND_ICON[t.kind];
              return (
                <a
                  key={t.id}
                  href={`#${t.id}`}
                  className="guide-chip"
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
          className={sec.n !== 0 ? `guide-sheet guide-body mt-8 scroll-mt-24 p-5 sm:p-7 ${KIND_CARD[meta.kind]}` : 'guide-body mt-8'}
        >
          {sec.n !== 0 && (
            <div className="flex items-start justify-between gap-3">
              {meta.eyebrow ? (
                <p className={`flex items-center gap-1.5 hybrid-mono text-xs font-bold uppercase tracking-[0.14em] ${KIND_EYEBROW_COLOR[meta.kind]}`}>
                  <SectionIcon className="w-4 h-4" />
                  {meta.eyebrow}
                </p>
              ) : (
                <span />
              )}
              <span className="guide-sheet-readout" aria-hidden="true">§{sec.n}</span>
            </div>
          )}
          {sec.n !== 0 && (
            <h2 className={`guide-h2 ${meta.eyebrow ? 'mt-2' : ''}`}>
              {sec.n}. {sec.heading}
            </h2>
          )}
          {sec.blocks.map((block, bi) => {
            if (block.type === 'h3') {
              return (
                <h3 key={bi} className="guide-h3 mt-5 mb-1">
                  {block.text}
                </h3>
              );
            }
            if (block.type === 'table') {
              const rows = block.rows || [];
              if (rows.length === 0) return null;
              const [headerRow, ...bodyRows] = rows;
              return (
                <div key={bi} className="my-4">
                  <table className="guide-table">
                    <thead>
                      <tr>
                        {headerRow.map((cell, ci) => (
                          <th key={ci} scope="col">
                            {cell}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {bodyRows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci}>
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
                className="mt-3 break-words"
                dangerouslySetInnerHTML={{ __html: renderGuideTextHtml(block.text || '') }}
              />
            );
          })}
        </section>
        );
      })}

      <section className="guide-sheet mt-10 p-5 sm:p-6" data-reveal="waypoint">
        <div className="hybrid-drawer-pull mx-auto mb-4" aria-hidden="true" />
        <h2 className="guide-h2 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--germ-deep)] dark:text-[#9fc48d]" />
          More {guide.code} midterm prep
        </h2>
        {(mcqsPack || subjPack) && (
          <div className="flex flex-wrap gap-3 mt-4">
            {mcqsPack && (
              <a
                href={`/midterm-prep/${mcqsPack.filename}`}
                onClick={(e) => { e.preventDefault(); onOpenMidtermDoc(mcqsPack.filename); }}
                className="guide-pack-btn guide-pack-btn--mcq"
              >
                {mcqsPack.filename} ({mcqsPack.itemCount} MCQs)
              </a>
            )}
            {subjPack && (
              <a
                href={`/midterm-prep/${subjPack.filename}`}
                onClick={(e) => { e.preventDefault(); onOpenMidtermDoc(subjPack.filename); }}
                className="guide-pack-btn guide-pack-btn--subj"
              >
                {subjPack.filename} ({subjPack.itemCount} Q&amp;As)
              </a>
            )}
          </div>
        )}
        <p className="mt-4 text-sm text-[var(--ink-soft)] dark:text-[#b9c5d8]">
          {hasCoursePage && (
            <>
              <a
                href={`/courses/${guide.code.toLowerCase()}`}
                onClick={(e) => { e.preventDefault(); onSelectCourse(guide.code); }}
                className="guide-text-link"
              >
                {guide.code} course page &rarr;
              </a>
              {' · '}
            </>
          )}
          <a
            href="/prep-hub"
            onClick={(e) => { e.preventDefault(); onNavigate('prep-hub'); }}
            className="guide-text-link"
          >
            {guide.code} midterm packs
          </a>
          {' · '}
          <a
            href="/study-guides"
            onClick={(e) => { e.preventDefault(); onOpenStudyGuidesHub(); }}
            className="guide-text-link"
          >
            All 391 study guides
          </a>
        </p>
      </section>

      <nav aria-label="More study guides" className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4" data-reveal="waypoint">
        {prev ? (
          <a
            href={`/study-guide/${prev.slug}`}
            onClick={(e) => { e.preventDefault(); onOpenStudyGuide(prev.slug); }}
            className="hybrid-packet hybrid-sight min-h-[44px]"
          >
            <span className="hybrid-label-holder self-start">Previous guide</span>
            <span className="hybrid-display mt-3 text-lg font-bold leading-snug text-[var(--ink)] dark:text-[#f0e7d3] inline-flex items-start gap-1.5">
              <ArrowLeft className="w-4 h-4 mt-1.5 shrink-0 text-[var(--teal-deep)] dark:text-[#7fb069]" />
              <span>{prev.code}{prev.title ? ` – ${prev.title}` : ''}</span>
            </span>
          </a>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <a
            href={`/study-guide/${next.slug}`}
            onClick={(e) => { e.preventDefault(); onOpenStudyGuide(next.slug); }}
            className="hybrid-packet hybrid-sight min-h-[44px]"
          >
            <span className="hybrid-label-holder self-start">Next guide</span>
            <span className="hybrid-display mt-3 text-lg font-bold leading-snug text-[var(--ink)] dark:text-[#f0e7d3] inline-flex items-start gap-1.5">
              <span>{next.code}{next.title ? ` – ${next.title}` : ''}</span>
              <ArrowRight className="w-4 h-4 mt-1.5 shrink-0 text-[var(--teal-deep)] dark:text-[#7fb069]" />
            </span>
          </a>
        )}
      </nav>

      <p className="mt-8 text-center text-sm">
        <a href="#top" className="guide-chip">
          ↑ Back to top
        </a>
      </p>
    </div>
  );
};
