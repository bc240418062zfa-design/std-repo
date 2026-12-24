import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, BookOpen, CalendarDays, Layers, Search } from 'lucide-react';
import { ASSIGNMENT_STUDIOS } from '../data/assignments/meta';
import type { AssignmentMeta } from '../data/assignments/meta';

interface AssignmentsHubPageProps {
  onOpenAssignment: (slug: string) => void;
}

const DUE_FILTERS: Array<{ id: string; label: string; iso: string | null }> = [
  { id: 'all', label: 'All due dates', iso: null },
  { id: '2026-12-28', label: '28 Dec', iso: '2026-12-28' },
  { id: '2026-12-29', label: '29 Dec', iso: '2026-12-29' },
  { id: '2026-12-31', label: '31 Dec', iso: '2026-12-31' },
];

function isPlainLeftClick(event: React.MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export const AssignmentsHubPage: React.FC<AssignmentsHubPageProps> = ({ onOpenAssignment }) => {
  const [query, setQuery] = useState('');
  const [dueFilter, setDueFilter] = useState<string>('all');

  const visible = useMemo<AssignmentMeta[]>(() => {
    const needle = query.trim().toLowerCase();
    return ASSIGNMENT_STUDIOS.filter((subject) => {
      if (dueFilter !== 'all' && subject.dueDateIso !== dueFilter) return false;
      if (!needle) return true;
      const haystack = `${subject.code} ${subject.fullName} ${subject.subtitle}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [query, dueFilter]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#1D4ED8]">
          Fall 2026 · Assignment No. 2
        </p>
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">Assignments Studio</h1>
        <p className="max-w-3xl text-base text-slate-600">
Choose your subject. Add your name and VU ID, pick a style, and download your own file.
        </p>
      </header>

      <div
        role="alert"
        className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="text-sm leading-relaxed">
<strong>Sample for learning only.</strong> Rewrite it in your own words — identical submissions can receive zero marks.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Search subjects</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search code or subject, e.g. CS614"
            className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 text-base text-slate-900 shadow-xs outline-none placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm"
          />
        </label>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by due date">
          {DUE_FILTERS.map((filter) => {
            const active = dueFilter === filter.id;
            const count =
              filter.iso === null
                ? ASSIGNMENT_STUDIOS.length
                : ASSIGNMENT_STUDIOS.filter((subject) => subject.dueDateIso === filter.iso).length;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDueFilter(filter.id)}
                className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                    : 'border-[#E5E0D5] bg-white text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                }`}
              >
                {filter.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#E5E0D5] bg-white p-8 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-900">No subject matches your search.</p>
          <p className="mt-1 text-sm text-slate-600">
            Try a subject code such as CS301, or clear the due-date filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDueFilter('all');
            }}
            className="mt-4 min-h-[44px] rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-[#1D4ED8] hover:border-[#1D4ED8]"
          >
            Show all {ASSIGNMENT_STUDIOS.length} subjects
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((subject) => {
            const slug = subject.slug;
            return (
              <article
                key={subject.code}
                className="flex flex-col rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-lg bg-[#1D4ED8]/10 px-2.5 py-1 text-sm font-bold text-[#1D4ED8]">
                    {subject.code}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-700">
                    {subject.marks} marks
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                  {subject.code} {subject.fullName}
                </h2>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">{subject.subtitle}</p>
                <dl className="mt-4 space-y-1.5 text-sm text-slate-700">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <dt className="sr-only">Due date</dt>
                    <dd>
                      Due <strong>{subject.dueDateDisplay}</strong> · Assignment {subject.assignmentNo},{' '}
                      {subject.semester}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <dt className="sr-only">Variants</dt>
                    <dd>{subject.variantCount} presentation variants</dd>
                  </div>
                </dl>
                <a
                  href={subject.route}
                  onClick={(event) => {
                    if (isPlainLeftClick(event)) {
                      event.preventDefault();
                      onOpenAssignment(slug);
                    }
                  }}
                  className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  Open {subject.code} studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-10 rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3">
          <BookOpen className="mt-0.5 h-6 w-6 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">Before you submit, read the guide</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Formatting, file naming, Turnitin and the mistakes that earn zero marks — covered in
              the complete VU assignment guide.
            </p>
            <a
              href="/vu-assignment-solution-2026"
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-[#1D4ED8] hover:border-[#1D4ED8]"
            >
              VU Assignment Solution 2026 guide
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
