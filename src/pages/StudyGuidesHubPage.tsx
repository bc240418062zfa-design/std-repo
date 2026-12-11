import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CalendarCheck, Compass, GraduationCap, Search } from 'lucide-react';
import {
  StudyGuideIndexEntry,
  guideDeptPrefix,
  syncStudyGuidesHubSeo
} from '../utils/studyGuideSeo';
import { CelestialPageHeader } from '../components/CelestialBackdrop';
import { HybridMotion } from '../components/hybrid/HybridMotion';

interface StudyGuidesHubPageProps {
  /** Timestamp (ms) of App's last handleNavigate — GA4 page_view is only
   * fired for client-side navigations (see studyGuideSeo.ts). */
  spaNavAt: number;
  onOpenStudyGuide: (code: string) => void;
  onOpenMidtermPrep: () => void;
}

export const StudyGuidesHubPage: React.FC<StudyGuidesHubPageProps> = ({
  spaNavAt,
  onOpenStudyGuide,
  onOpenMidtermPrep
}) => {
  const [index, setIndex] = useState<StudyGuideIndexEntry[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [dept, setDept] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/study-guides/_index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<StudyGuideIndexEntry[]>;
      })
      .then((idx) => {
        if (!active) return;
        setIndex(idx);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError(true);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (index) syncStudyGuidesHubSeo(index, spaNavAt);
  }, [index, spaNavAt]);

  // Department chips — prefixes with 5+ guides, biggest first. Derived
  // from the index codes, never invented.
  const depts = useMemo(() => {
    if (!index) return [] as Array<[string, number]>;
    const counts = new Map<string, number>();
    for (const e of index) {
      const p = guideDeptPrefix(e.code);
      if (p) counts.set(p, (counts.get(p) || 0) + 1);
    }
    return [...counts.entries()]
      .filter(([, c]) => c >= 5)
      .sort((a, b) => b[1] - a[1]);
  }, [index]);

  const filtered = useMemo(() => {
    if (!index) return [];
    const q = query.trim().toLowerCase();
    return index.filter(
      (e) =>
        (!dept || guideDeptPrefix(e.code) === dept) &&
        (!q ||
          e.code.toLowerCase().includes(q) ||
          (e.title || '').toLowerCase().includes(q))
    );
  }, [index, query, dept]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4" aria-busy="true">
        <div className="hybrid-skeleton h-40 w-full" aria-hidden="true" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-hidden="true">
          <div className="hybrid-skeleton h-32" />
          <div className="hybrid-skeleton h-32" />
          <div className="hybrid-skeleton h-32" />
        </div>
        <p className="text-sm font-semibold text-[var(--ink-soft)] dark:text-[#b9c5d8] text-center">Loading study guides…</p>
      </div>
    );
  }

  if (error || !index) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="hybrid-empty-drawer space-y-3">
          <div className="hybrid-drawer-pull mx-auto" aria-hidden="true" />
          <p className="hybrid-display text-2xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">Study guides could not be loaded</p>
          <p>
            Please reload the page, or open the{' '}
            <button type="button" onClick={onOpenMidtermPrep} className="guide-text-link cursor-pointer">
              Prep Hub
            </button>{' '}
            instead.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="hybrid-page max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <HybridMotion />
      <CelestialPageHeader
        kickerIcon={<GraduationCap className="w-4 h-4" />}
        kickerText="MIHORA VU · Prep Hub"
        title={<span data-speakable="true">VU Midterm Study Guides – {index.length} Subjects</span>}
        description={
          <>
            One midterm study guide per subject: scope, paper pattern, past-paper topics,
            videos and 1-day + 3-day study plans — free on MIHORA VU. Pick your course
            below, or start from the{' '}
            <button
              type="button"
              onClick={onOpenMidtermPrep}
              className="text-[var(--brass-bright)] font-semibold underline underline-offset-2 cursor-pointer"
            >
              Prep Hub
            </button>{' '}
            for solved MCQ &amp; subjective question banks.
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          <span className="hybrid-mono inline-flex items-center px-3 py-1.5 rounded border border-[rgba(196,154,74,0.5)] bg-white/5 text-[13px] font-semibold text-[#e6dcc0] tabular-nums">
            {index.length} subjects
          </span>
          <span className="hybrid-mono inline-flex items-center px-3 py-1.5 rounded border border-[rgba(196,154,74,0.5)] bg-white/5 text-[13px] font-semibold text-[#e6dcc0] tabular-nums">
            1 guide per subject
          </span>
          <span className="hybrid-mono inline-flex items-center px-3 py-1.5 rounded border border-[rgba(196,154,74,0.5)] bg-white/5 text-[13px] font-semibold text-[#e6dcc0] tabular-nums">
            Free on MIHORA VU
          </span>
        </div>
      </CelestialPageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        {[
          { n: 1, icon: Search, title: 'Pick your course', body: 'Search or browse below and open your guide.' },
          { n: 2, icon: Compass, title: 'Read the paper pattern', body: 'Start with the scope and paper pattern section — know the exam before you study.' },
          { n: 3, icon: CalendarCheck, title: 'Follow the study plan', body: 'Use the 1-day and 3-day plans inside each guide to finish on time.' }
        ].map((step, i) => (
          <div
            key={step.n}
            className="hybrid-packet hybrid-sight"
            data-reveal="packet"
            style={{ '--reveal-delay': `${i * 80}ms` } as React.CSSProperties}
          >
            <p className="flex items-center gap-2.5 text-sm font-bold text-[var(--ink)] dark:text-[#f0e7d3]">
              <span className="guide-step-n">{step.n}</span>
              <step.icon className="w-4 h-4 text-[var(--germ-deep)] dark:text-[#9fc48d] shrink-0" />
              {step.title}
            </p>
            <p className="mt-2.5 text-sm text-[var(--ink-soft)] dark:text-[#b9c5d8] leading-relaxed">
              {step.body}
            </p>
          </div>
        ))}
      </div>

      <div className="guide-filter-slip mt-6 p-4 sm:p-5" data-reveal="waypoint">
        <span className="hybrid-label-holder hybrid-section-holder">Find your guide</span>
        <div className="mt-3 max-w-xl relative">
          <Search className="w-5 h-5 text-[var(--brass-deep)] dark:text-[var(--brass-bright)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by course code or subject — e.g. CS101, Auditing…"
            aria-label="Search study guides"
            className="hybrid-search-input w-full pl-10 pr-4 py-3 min-h-[48px] text-base bg-transparent text-[var(--ink)] dark:text-[#f0e7d3] placeholder:text-[var(--ink-soft)] dark:placeholder:text-[#8b9ab2]"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by subject area">
          <button
            type="button"
            onClick={() => setDept('')}
            aria-pressed={dept === ''}
            className={`guide-chip cursor-pointer ${dept === '' ? 'is-active' : ''}`}
          >
            All
          </button>
          {depts.map(([prefix, count]) => (
            <button
              key={prefix}
              type="button"
              onClick={() => setDept(dept === prefix ? '' : prefix)}
              aria-pressed={dept === prefix}
              className={`guide-chip cursor-pointer ${dept === prefix ? 'is-active' : ''}`}
            >
              {prefix} · {count}
            </button>
          ))}
        </div>
      </div>
      <p className="guide-register-strip mt-4 px-4 py-3 tabular-nums" aria-live="polite">
        Showing <strong className="font-mono text-[var(--ink)] dark:text-[#f0e7d3]">{filtered.length}</strong> of{' '}
        <strong className="font-mono text-[var(--ink)] dark:text-[#f0e7d3]">{index.length}</strong> study guides
        {query.trim() ? ` for “${query.trim()}”` : ''}
        {dept ? ` in ${dept}` : ''}.
      </p>

      {filtered.length === 0 ? (
        <div className="hybrid-empty-drawer mt-8 space-y-4">
          <div className="hybrid-drawer-pull mx-auto" aria-hidden="true" />
          <p className="hybrid-display text-xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">
            No study guide matches that search.
          </p>
          <p>Try a course code like CS101 or ACC311.</p>
          <button
            type="button"
            onClick={() => { setQuery(''); setDept(''); }}
            className="hybrid-start min-h-[44px] cursor-pointer"
          >
            Reset search &amp; filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8" data-reveal="waypoint">
            <span className="hybrid-label-holder hybrid-section-holder">Catalogue of guides</span>
            <div className="hybrid-twine-rule" style={{ marginTop: '0.6rem' }} aria-hidden="true" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
            {filtered.map((e, i) => (
              <article
                key={e.code}
                className="hybrid-packet hybrid-sight guide-packet-in"
                style={{ animationDelay: `${Math.min(i, 11) * 45}ms` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="hybrid-label-holder" style={{ fontSize: '13px' }}>{e.code}</span>
                  <span className="hybrid-mono text-[12px] text-[var(--ink-soft)] dark:text-[#b9c5d8] pt-1">
                    {guideDeptPrefix(e.code)}
                  </span>
                </div>
                <h2 className="hybrid-display mt-3 text-xl font-bold leading-snug">
                  <a
                    href={`/study-guide/${e.slug}`}
                    onClick={(ev) => {
                      ev.preventDefault();
                      onOpenStudyGuide(e.slug);
                    }}
                    className="text-[var(--ink)] dark:text-[#f0e7d3] hover:text-[var(--germ-deep)] dark:hover:text-[#9fc48d] flex items-start gap-2"
                  >
                    <BookOpen className="w-5 h-5 shrink-0 mt-1 text-[var(--germ-deep)] dark:text-[#9fc48d]" />
                    <span>
                      {e.code}
                      {e.title ? ` – ${e.title}` : ''}
                    </span>
                  </a>
                </h2>
                <div className="mt-auto pt-3">
                  <div className="hybrid-twine-rule mb-1" style={{ marginTop: 0 }} aria-hidden="true" />
                  <div className="hybrid-sowing-row">
                    <span>Sections</span>
                    <span className="tabular-nums">{e.sections} sections</span>
                  </div>
                  <div className="hybrid-sowing-row">
                    <span>Guide</span>
                    <span>Midterm Study Guide</span>
                  </div>
                  <a
                    href={`/study-guide/${e.slug}`}
                    onClick={(ev) => {
                      ev.preventDefault();
                      onOpenStudyGuide(e.slug);
                    }}
                    className="group hybrid-sowing-row min-h-[44px] items-center rounded-md px-2 -mx-2 transition-colors hover:bg-[rgba(78,122,114,0.10)]"
                    aria-label={`Open the ${e.code} midterm study guide`}
                  >
                    <span className="text-xs font-bold text-[var(--ink)] dark:text-[#f0e7d3]">Open guide</span>
                    <ArrowRight className="w-4 h-4 text-[var(--teal-deep)] dark:text-[#7fb069] transition-transform duration-150 group-hover:translate-x-0.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
