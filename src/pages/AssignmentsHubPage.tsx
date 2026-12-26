import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Layers,
  Search,
  Share2,
} from 'lucide-react';
import { ASSIGNMENT_STUDIOS } from '../data/assignments/meta';
import type { AssignmentMeta } from '../data/assignments/meta';

interface AssignmentsHubPageProps {
  onOpenAssignment: (slug: string) => void;
}

/** Case/diacritic-insensitive normalisation for search matching. */
function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Every whitespace/punctuation-separated token must appear in the haystack,
 *  so "cs 614 warehousing" and "CS614 Data" both match CS614. */
function matchesQuery(subject: AssignmentMeta, query: string): boolean {
  const tokens = normalize(query).split(/[^a-z0-9]+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = normalize(`${subject.code} ${subject.fullName} ${subject.subtitle}`);
  return tokens.every((token) => haystack.includes(token));
}

interface DueUrgency {
  label: string;
  className: string;
}

/** Shared due-urgency logic: whole local days from today to the due date.
 *  VU gives a 24-hour grace period after the due date, so the day after
 *  due is "past due, in grace" rather than closed. */
function dueUrgency(dueDateIso: string): DueUrgency {
  const [year, month, day] = dueDateIso.split('-').map(Number);
  const due = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((due.getTime() - today.getTime()) / 86_400_000);

  if (days > 3) {
    return {
      label: `Due in ${days} days`,
      className:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    };
  }
  if (days >= 2) {
    return {
      label: `Due in ${days} days`,
      className: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    };
  }
  if (days === 1) {
    return {
      label: 'Due tomorrow',
      className: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
    };
  }
  if (days === 0) {
    return {
      label: 'Due today',
      className: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
    };
  }
  if (days === -1) {
    return {
      label: 'Past due · 24h grace period',
      className: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
    };
  }
  return {
    label: 'Past due',
    className: 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
  };
}

function isPlainLeftClick(event: React.MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export const AssignmentsHubPage: React.FC<AssignmentsHubPageProps> = ({ onOpenAssignment }) => {
  const [query, setQuery] = useState('');
  const [dueFilter, setDueFilter] = useState<string>('all');
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'failed'>('idle');

  /** Due-date filter chips derived from the data: unique due dates, sorted,
   *  each with its subject count. New subjects/dates appear automatically. */
  const dueFilters = useMemo(() => {
    const byIso = new Map<string, { label: string; count: number }>();
    for (const subject of ASSIGNMENT_STUDIOS) {
      const entry = byIso.get(subject.dueDateIso);
      if (entry) {
        entry.count += 1;
      } else {
        byIso.set(subject.dueDateIso, {
          // "28 Dec 2026" -> "28 Dec"
          label: subject.dueDateDisplay.replace(/\s+\d{4}$/, ''),
          count: 1,
        });
      }
    }
    return [
      { id: 'all', label: 'All due dates', count: ASSIGNMENT_STUDIOS.length },
      ...[...byIso.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([iso, { label, count }]) => ({ id: iso, label, count })),
    ];
  }, []);

  const visible = useMemo<AssignmentMeta[]>(
    () =>
      ASSIGNMENT_STUDIOS.filter((subject) => {
        if (dueFilter !== 'all' && subject.dueDateIso !== dueFilter) return false;
        return matchesQuery(subject, query);
      }),
    [query, dueFilter],
  );

  const requestedSubject = query.trim().toUpperCase();
  const requestHref = requestedSubject
    ? `/request/?subject=${encodeURIComponent(requestedSubject)}`
    : '/request/';

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareState('copied');
    } catch (error) {
      // User dismissed the share sheet — not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareState('failed');
    }
    window.setTimeout(() => setShareState('idle'), 3000);
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <header className="space-y-3 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#1D4ED8] dark:text-blue-300">
          <a href="/" className="hover:underline">← MIHORA home</a> · Assignments · Virtual University
        </p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="font-serif text-4xl font-black leading-tight text-slate-900 dark:text-white sm:text-6xl">
            Which assignment do you need?
          </h1>
          <button
            type="button"
            onClick={handleShare}
            aria-live="polite"
            className="hidden border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-[#1D4ED8] transition-colors hover:border-[#1D4ED8] dark:border-white/15 dark:bg-white/5 dark:text-blue-300 dark:hover:border-blue-300"
          >
            {shareState === 'copied' ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Link copied
              </>
            ) : shareState === 'failed' ? (
              'Copy the address bar link'
            ) : (
              <>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Share
              </>
            )}
          </button>
        </div>
        <p className="mx-auto max-w-xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
          Tap your subject. Then we ask your name, student ID and design — one step at a time.
        </p>
      </header>

      <div
        role="alert"
        className="hidden bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="text-sm leading-relaxed">
          <strong>Sample for learning only.</strong> Rewrite it in your own words — identical
          submissions can receive zero marks.
        </p>
      </div>

      <a
        href="/assignments/assignment-2-fall-2026-guide/"
        className="group mt-8 flex items-center gap-4 rounded-3xl border border-[#1D4ED8]/30 bg-[#1D4ED8]/5 p-5 text-left shadow-xs transition hover:border-[#1D4ED8] hover:shadow-lg dark:border-blue-400/30 dark:bg-blue-400/10 dark:hover:border-blue-400"
      >
        <BookOpen className="h-8 w-8 shrink-0 text-[#1D4ED8] dark:text-blue-300" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-lg font-extrabold leading-snug text-slate-900 dark:text-white">
            VU Assignment 2 Fall 2026 Current Solution Guide
          </span>
          <span className="mt-1 block text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            All 23 subjects by deadline (28–31 Dec 2026) — kaun sa studio kab due hai, aur
            Assignment 2 solution ka sahi approach, ek hi guide mein.
          </span>
        </span>
        <ArrowRight
          className="ml-auto h-6 w-6 shrink-0 text-[#1D4ED8] transition-transform group-hover:translate-x-1 dark:text-blue-300"
          aria-hidden="true"
        />
      </a>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full">
          <span className="sr-only">Search subjects</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your subject, e.g. CS614"
            className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 text-base text-slate-900 shadow-xs outline-none placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-300 dark:focus:ring-blue-300/30 sm:text-sm"
          />
        </label>

        <div className="hidden" role="group" aria-label="Filter by due date">
          {dueFilters.map((filter) => {
            const active = dueFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDueFilter(filter.id)}
                className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white dark:border-blue-400 dark:bg-blue-600'
                    : 'border-[#E5E0D5] bg-white text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-blue-300 dark:hover:text-blue-300'
                }`}
              >
                {filter.label} ({filter.count})
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#E5E0D5] bg-white p-8 text-center shadow-xs dark:border-white/10 dark:bg-white/5">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No subject matches your search.
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Try a subject code such as CS301.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <a
              href={requestHref}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Request your subject{requestedSubject ? `: ${requestedSubject}` : ''}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDueFilter('all');
              }}
              className="min-h-[44px] rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-[#1D4ED8] hover:border-[#1D4ED8] dark:border-white/15 dark:bg-white/5 dark:text-blue-300 dark:hover:border-blue-300"
            >
              Show all {ASSIGNMENT_STUDIOS.length} subjects
            </button>
          </div>
        </div>
      ) : (
        <div className="mx-auto mt-6 flex max-w-3xl flex-col gap-3">
          {visible.map((subject) => {
            const slug = subject.slug;
            const urgency = dueUrgency(subject.dueDateIso);
            return (
              <article
                key={subject.code}
                className="relative flex flex-col rounded-3xl border border-[#E5E0D5] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:shadow-lg dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-[#1D4ED8]/10 px-2.5 py-1 text-sm font-bold text-[#1D4ED8] dark:bg-blue-400/15 dark:text-blue-300">
                    {subject.code}
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-sm font-semibold ${urgency.className}`}
                  >
                    {urgency.label}
                  </span>
                  <span className="ml-auto rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    {subject.marks} marks
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold leading-snug tracking-normal [word-spacing:0.08em] text-slate-900 dark:text-white">
                  {`${subject.code} ${subject.fullName}`}
                </h2>
                <p className="hidden">
                  {subject.subtitle}
                </p>
                <dl className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-200">
                  <div className="flex items-center gap-2">
                    <CalendarDays
                      className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
                      aria-hidden="true"
                    />
                    <dt className="sr-only">Due date</dt>
                    <dd>
                      Due <strong>{subject.dueDateDisplay}</strong> · Assignment{' '}
                      {subject.assignmentNo}, {subject.semester}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers
                      className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
                      aria-hidden="true"
                    />
                    <dt className="sr-only">Variants</dt>
                    <dd>many variants to learn from — write your final answer in your own words</dd>
                  </div>
                </dl>
                <a
                  href={subject.route}
                  aria-label={`Open ${subject.code} ${subject.fullName} studio`}
                  onClick={(event) => {
                    if (isPlainLeftClick(event)) {
                      event.preventDefault();
                      onOpenAssignment(slug);
                    }
                  }}
                  className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors after:absolute after:inset-0 after:rounded-2xl after:content-[''] hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[#1D4ED8] focus-visible:after:ring-offset-2 dark:bg-blue-600 dark:hover:bg-blue-500 dark:focus-visible:after:ring-blue-300 dark:focus-visible:after:ring-offset-slate-900"
                >
                  Open {subject.code} studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
        Your subject is not here?{' '}
        <a
          href={requestHref}
          className="inline-flex min-h-[44px] items-center font-semibold text-[#1D4ED8] underline-offset-2 hover:underline dark:text-blue-300"
        >
          Request your subject
        </a>{' '}
        and we will add its studio.
      </p>

      <div className="mt-6 rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs dark:border-white/10 dark:bg-white/5 sm:p-6">
        <div className="flex items-start gap-3">
          <BookOpen
            className="mt-0.5 h-6 w-6 shrink-0 text-[#1D4ED8] dark:text-blue-300"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Before you submit, read the guide
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Formatting, file naming, Turnitin and the mistakes that earn zero marks — covered in
              the complete VU assignment guide.
            </p>
            <a
              href="/vu-assignment-solution-2026/"
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-[#1D4ED8] hover:border-[#1D4ED8] dark:border-white/15 dark:bg-white/5 dark:text-blue-300 dark:hover:border-blue-300"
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
