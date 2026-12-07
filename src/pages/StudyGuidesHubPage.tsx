import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Loader2, Search } from 'lucide-react';
import {
  StudyGuideIndexEntry,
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

  const filtered = useMemo(() => {
    if (!index) return [];
    const q = query.trim().toLowerCase();
    if (!q) return index;
    return index.filter(
      (e) =>
        e.code.toLowerCase().includes(q) ||
        (e.title || '').toLowerCase().includes(q)
    );
  }, [index, query]);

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
      <h1 data-speakable="true" className="text-2xl sm:text-3xl font-extrabold text-slate-900">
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
      <p className="mt-3 text-sm text-slate-500" aria-live="polite">
        Showing {filtered.length} of {index.length} study guides
        {query.trim() ? ` for “${query.trim()}”` : ''}.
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
              <div className="text-slate-500 text-xs mt-1.5 ml-7">Midterm Study Guide</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
