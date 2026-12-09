import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CalendarCheck, Compass, GraduationCap, Loader2, Search } from 'lucide-react';
import {
  StudyGuideIndexEntry,
  guideDeptPrefix,
  syncStudyGuidesHubSeo
} from '../utils/studyGuideSeo';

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
          <button type="button" onClick={onOpenMidtermPrep} className="text-blue-700 font-semibold hover:underline">
            Midterm Prep 2026 hub
          </button>{' '}
          instead.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-50 via-indigo-50 to-sky-50 px-5 py-7 sm:px-8 sm:py-9">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
          <GraduationCap className="w-4 h-4" />
          MIHORA VU · Midterm Prep
        </p>
        <h1 data-speakable="true" className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
          VU Midterm Study Guides – {index.length} Subjects
        </h1>
        <p className="mt-3 text-slate-600 leading-relaxed max-w-3xl">
          One midterm study guide per subject: scope, paper pattern, past-paper topics,
          videos and 1-day + 3-day study plans — free on MIHORA VU. Pick your course
          below, or start from the{' '}
          <button
            type="button"
            onClick={onOpenMidtermPrep}
            className="text-blue-700 font-semibold hover:underline"
          >
            Midterm Prep 2026 hub
          </button>{' '}
          for solved MCQ &amp; subjective question banks.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700">
            {index.length} subjects
          </span>
          <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700">
            1 guide per subject
          </span>
          <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700">
            Free on MIHORA VU
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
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

      <div className="mt-6 max-w-xl relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by course code or subject — e.g. CS101, Auditing…"
          aria-label="Search study guides"
          className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by subject area">
        <button
          type="button"
          onClick={() => setDept('')}
          className={
            dept === ''
              ? 'px-3 py-1.5 rounded-full bg-blue-700 text-white text-sm font-semibold'
              : 'px-3 py-1.5 rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-blue-50'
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
                ? 'px-3 py-1.5 rounded-full bg-blue-700 text-white text-sm font-semibold'
                : 'px-3 py-1.5 rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-blue-50'
            }
          >
            {prefix} · {count}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-500" aria-live="polite">
        Showing {filtered.length} of {index.length} study guides
        {query.trim() ? ` for “${query.trim()}”` : ''}
        {dept ? ` in ${dept}` : ''}.
      </p>

      {filtered.length === 0 ? (
        <p className="mt-8 text-slate-600">
          No study guide matches that search. Try a course code like CS101 or ACC311.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {filtered.map((e) => (
            <div
              key={e.code}
              className="p-4 border border-slate-200 rounded-xl bg-white hover:border-blue-300 hover:shadow-sm transition-shadow"
            >
              <a
                href={`/study-guide/${e.slug}`}
                onClick={(ev) => {
                  ev.preventDefault();
                  onOpenStudyGuide(e.slug);
                }}
                className="text-blue-700 font-bold hover:underline flex items-start gap-2"
              >
                <BookOpen className="w-5 h-5 shrink-0 mt-0.5 text-blue-700" />
                <span>
                  {e.code}
                  {e.title ? ` – ${e.title}` : ''}
                </span>
              </a>
              <div className="text-slate-500 text-xs mt-1.5 ml-7">
                {guideDeptPrefix(e.code)} · {e.sections} sections · Midterm Study Guide
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
