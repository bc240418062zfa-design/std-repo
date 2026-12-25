import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CalendarCheck, Compass, GraduationCap, Loader2, Search, X } from 'lucide-react';
import {
  StudyGuideIndexEntry,
  guideDeptPrefix,
  syncStudyGuidesHubSeo
} from '../utils/studyGuideSeo';
import { CelestialPageHeader } from '../components/CelestialBackdrop';
import { NextSteps, youtubeNextStep } from '../components/Retention';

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
    // "CS 101" / "cs-101" must match CS101.
    const normalize = (v: string) => v.toLowerCase().replace(/[\s-]+/g, '');
    const q = normalize(query.trim());
    return index.filter(
      (e) =>
        (!dept || guideDeptPrefix(e.code) === dept) &&
        (!q ||
          normalize(e.code).includes(q) ||
          normalize(e.title || '').includes(q))
    );
  }, [index, query, dept]);

  const resetFilters = () => {
    setQuery('');
    setDept('');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-3">
        <Loader2 className="w-7 h-7 animate-spin text-blue-700 mx-auto" />
        <p className="text-sm font-semibold text-slate-700">Loading study guides…</p>
      </div>
    );
  }

  if (error || !index) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-3">
        <p className="text-lg font-bold text-slate-900">Study guides could not be loaded</p>
        <p className="text-slate-600">
          Please reload the page, or open the{' '}
          <button type="button" onClick={onOpenMidtermPrep} className="inline-flex items-center min-h-[44px] px-1 -mx-1 text-blue-700 font-semibold hover:underline">
            Prep Hub
          </button>{' '}
          instead.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10">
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
              className="inline-flex items-center min-h-[44px] px-1 -mx-1 text-sky-300 font-semibold hover:underline"
            >
              Prep Hub
            </button>{' '}
            for solved MCQ &amp; subjective question banks.
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-white/15 bg-white/5 text-sm font-semibold text-slate-200">
            {index.length} subjects
          </span>
          <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-white/15 bg-white/5 text-sm font-semibold text-slate-200">
            1 guide per subject
          </span>
          <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-white/15 bg-white/5 text-sm font-semibold text-slate-200">
            Free on MIHORA VU
          </span>
        </div>
      </CelestialPageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 border border-slate-200 rounded-xl bg-white">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-700 text-white text-xs font-bold shrink-0">1</span>
            <Search className="w-4 h-4 text-blue-700 shrink-0" />
            Pick your course
          </p>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Search or browse below and open your guide.
          </p>
        </div>
        <div className="p-4 border border-slate-200 rounded-xl bg-white">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-700 text-white text-xs font-bold shrink-0">2</span>
            <Compass className="w-4 h-4 text-blue-700 shrink-0" />
            Read the paper pattern
          </p>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Start with the scope and paper pattern section — know the exam before you study.
          </p>
        </div>
        <div className="p-4 border border-slate-200 rounded-xl bg-white">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-700 text-white text-xs font-bold shrink-0">3</span>
            <CalendarCheck className="w-4 h-4 text-blue-700 shrink-0" />
            Follow the study plan
          </p>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Use the 1-day and 3-day plans inside each guide to finish on time.
          </p>
        </div>
      </div>

      <div className="max-w-xl relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by course code or subject — e.g. CS101, Auditing…"
          aria-label="Search study guides"
          className="w-full pl-10 pr-12 py-3 min-h-[44px] border border-slate-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="flex flex-nowrap gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1 max-sm:[mask-image:linear-gradient(to_right,#000_88%,transparent)] max-sm:[-webkit-mask-image:linear-gradient(to_right,#000_88%,transparent)] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="Filter by subject area">
        <button
          type="button"
          onClick={() => setDept('')}
          className={
            dept === ''
              ? 'inline-flex shrink-0 whitespace-nowrap items-center min-h-[44px] px-3.5 py-2 rounded-full bg-blue-700 text-white text-sm font-semibold cursor-pointer'
              : 'inline-flex shrink-0 whitespace-nowrap items-center min-h-[44px] px-3.5 py-2 rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-blue-50 cursor-pointer'
          }
        >
          All
        </button>
        {depts.map(([prefix, count]) => (
          <button
            key={prefix}
            type="button"
            onClick={() => setDept(dept === prefix ? '' : prefix)}
            className={
              dept === prefix
                ? 'inline-flex shrink-0 whitespace-nowrap items-center min-h-[44px] px-3.5 py-2 rounded-full bg-blue-700 text-white text-sm font-semibold cursor-pointer'
                : 'inline-flex shrink-0 whitespace-nowrap items-center min-h-[44px] px-3.5 py-2 rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-blue-50 cursor-pointer'
            }
          >
            {prefix} · {count}
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-500" aria-live="polite">
        Showing {filtered.length} of {index.length} study guides
        {query.trim() ? ` for “${query.trim()}”` : ''}
        {dept ? ` in ${dept}` : ''}.
      </p>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-10 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-base font-bold text-slate-900">
            No study guide matches that search
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try a course code like CS101 or ACC311, or clear the search to browse all{' '}
            {index.length} study guides.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0B1526] hover:bg-blue-700 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Clear search &amp; filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filtered.map((e) => (
            <a
              key={e.code}
              href={`/study-guide/${e.slug}/`}
              onClick={(ev) => {
                ev.preventDefault();
                onOpenStudyGuide(e.slug);
              }}
              className="block p-5 sm:p-6 border border-slate-200 rounded-3xl bg-white shadow-xs hover:border-blue-300 hover:shadow-sm hover:-translate-y-0.5 transition"
            >
              <span className="text-blue-700 font-bold flex items-start gap-2 min-h-[44px] py-1">
                <BookOpen className="w-5 h-5 shrink-0 mt-0.5 text-blue-700" />
                <span>
                  {e.code}
                  {e.title ? ` – ${e.title}` : ''}
                </span>
              </span>
              <div className="text-slate-500 text-xs mt-1.5 ml-7">
                {guideDeptPrefix(e.code)} · {e.sections} sections · Midterm Study Guide
              </div>
            </a>
          ))}
        </div>
      )}
      <NextSteps
            className="mt-8"
            links={[
              { label: '🎯 Practice All Subject MCQs', desc: 'Demo Exam · 269,224 questions · 435 subjects', href: '/mcqs/', highlight: true, practiceSource: 'guides-hub-next-steps' },
              { label: '📚 Prep Hub', desc: '975 solved MCQ + subjective packs', href: '/prep-hub/' },
              { label: '🗣️ Current Reviews', desc: 'Fall 2026 midterm reviews — paper kaisa aaya tha', href: '/midterm-reviews/' },
              youtubeNextStep('guides-hub-next-steps'),
            ]}
          />
    </div>
  );
};
