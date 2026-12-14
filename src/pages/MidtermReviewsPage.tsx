import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Loader2, MessageSquareQuote, Search } from 'lucide-react';
import { CelestialPageHeader } from '../components/CelestialBackdrop';

// Current midterm paper reviews (Fall 2026), shared by VU students after
// their papers. Data lives in public/midterm-reviews-data/ (index.json +
// one JSON per subject, lazy-fetched) so the 1,842 reviews never bloat
// the app bundle. Review words are verbatim; only WhatsApp contact /
// channel links were stripped at import time. The same data is fully
// prerendered by scripts/prerender-routes.ts for crawlers.

interface SubjectIndexItem { code: string; title: string; count: number }
interface ReviewsIndex { total: number; subjects: number; term: string; items: SubjectIndexItem[] }
interface Review { n: number; date: string; text: string }
interface Overview { basedOn: number; difficulty: string; pattern: string; topics: string[]; tips: string[] }
interface SubjectData { code: string; title: string; count: number; reviews: Review[]; overview?: Overview }

const TOTAL_FALLBACK = 1842;
const SUBJECTS_FALLBACK = 260;

function codeFromPath(): string | null {
  if (typeof window === 'undefined') return null;
  const parts = window.location.pathname.toLowerCase().split('/').filter(Boolean);
  if (parts.length === 2 && parts[0] === 'midterm-reviews') return parts[1].toUpperCase();
  return null;
}

export const MidtermReviewsPage: React.FC = () => {
  const [index, setIndex] = useState<ReviewsIndex | null>(null);
  const [code, setCode] = useState<string | null>(() => codeFromPath());
  const [subject, setSubject] = useState<SubjectData | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'most' | 'az'>('most');
  const [visible, setVisible] = useState(30);

  useEffect(() => {
    let alive = true;
    fetch('/midterm-reviews-data/index.json')
      .then((r) => { if (!r.ok) throw new Error('index'); return r.json(); })
      .then((d: ReviewsIndex) => { if (alive) setIndex(d); })
      .catch(() => { if (alive) setError('Reviews could not be loaded. Please refresh the page.'); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!code) { setSubject(null); return; }
    let alive = true;
    setSubject(null);
    setVisible(30);
    setQuery('');
    fetch(`/midterm-reviews-data/${code}.json`)
      .then((r) => { if (!r.ok) throw new Error('subject'); return r.json(); })
      .then((d: SubjectData) => { if (alive) setSubject(d); })
      .catch(() => { if (alive) setError(`No reviews found for ${code}.`); });
    window.scrollTo({ top: 0 });
    return () => { alive = false; };
  }, [code]);

  useEffect(() => {
    const onPop = () => setCode(codeFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const openSubject = (c: string) => {
    window.history.pushState(null, '', `/midterm-reviews/${c.toLowerCase()}`);
    setCode(c);
  };
  const openHub = () => {
    window.history.pushState(null, '', '/midterm-reviews');
    setCode(null);
    setQuery('');
    window.scrollTo({ top: 0 });
  };

  const total = index?.total ?? TOTAL_FALLBACK;
  const subjectCount = index?.subjects ?? SUBJECTS_FALLBACK;

  const filteredSubjects = useMemo(() => {
    const items = index?.items ?? [];
    const q = query.trim().toLowerCase();
    const list = items.filter((s) => !q || s.code.toLowerCase().includes(q) || s.title.toLowerCase().includes(q));
    return [...list].sort((a, b) => (sort === 'most' ? b.count - a.count || a.code.localeCompare(b.code) : a.code.localeCompare(b.code)));
  }, [index, query, sort]);

  const filteredReviews = useMemo(() => {
    const revs = subject?.reviews ?? [];
    const q = query.trim().toLowerCase();
    return q ? revs.filter((r) => r.text.toLowerCase().includes(q)) : revs;
  }, [subject, query]);

  const searchBox = (placeholder: string, label: string) => (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setVisible(30); }}
        placeholder={placeholder}
        aria-label={label}
        className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white py-3 pl-12 pr-4 text-base text-slate-900 placeholder:text-slate-400"
      />
    </div>
  );

  if (code) {
    return (
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <button type="button" onClick={openHub} className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-900">
          <ArrowLeft className="h-4 w-4" /> All midterm reviews
        </button>
        <CelestialPageHeader
          kickerIcon={<MessageSquareQuote className="h-4 w-4" />}
          kickerText="Fall 2026 Midterm Reviews"
          title={`${code}${subject?.title ? ` — ${subject.title}` : ''} Midterm Reviews`}
          description={subject
            ? `${subject.count} current midterm paper ${subject.count === 1 ? 'review' : 'reviews'} for ${code}, shared by VU students right after their Fall 2026 midterm paper — what came in the MCQs, short and long questions, in their own words.`
            : `Current midterm paper reviews for ${code}, shared by VU students after their Fall 2026 midterm paper.`}
        />
        {error && <p className="rounded-2xl border border-red-200 bg-red-50 p-4 font-semibold text-red-800" role="alert">{error}</p>}
        {!subject && !error && (
          <p className="flex items-center gap-2 py-10 font-semibold text-slate-600"><Loader2 className="h-5 w-5 animate-spin" /> Loading {code} reviews…</p>
        )}
        {subject && (
          <>
            {subject.overview && (
              <section aria-label={`AI overview of ${code} midterm reviews`} className="rounded-3xl border border-blue-100 bg-blue-50/60 p-5 sm:p-6">
                <p className="text-xs font-extrabold uppercase tracking-wider text-blue-700">✨ AI Overview · based on {subject.overview.basedOn} student reviews</p>
                <p className="mt-2 leading-7 text-slate-800">{subject.overview.difficulty}</p>
                <p className="mt-1 leading-7 text-slate-800">{subject.overview.pattern}</p>
                {subject.overview.topics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {subject.overview.topics.map((t) => (
                      <span key={t} className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold capitalize text-blue-800 ring-1 ring-blue-100">{t}</span>
                    ))}
                  </div>
                )}
                <ul className="mt-3 list-disc space-y-1 pl-5 leading-7 text-slate-700">
                  {subject.overview.tips.map((t) => <li key={t}>{t}</li>)}
                </ul>
                <p className="mt-3 text-xs text-slate-500">AI summary of the student reviews below — always read the reviews themselves before your paper.</p>
              </section>
            )}
            {searchBox(`Search inside ${code} reviews — try a topic name…`, `Search ${code} reviews`)}
            <p className="text-sm text-slate-500" role="status">
              Showing {Math.min(visible, filteredReviews.length)} of {filteredReviews.length} reviews{query.trim() ? ` matching “${query.trim()}”` : ''}.
            </p>
            <section aria-label={`${code} midterm reviews`} className="space-y-4">
              {filteredReviews.slice(0, visible).map((r) => (
                <article key={r.n} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <header className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-extrabold text-blue-800">{code} Review {r.n}</span>
                    {r.date && <span className="text-xs font-semibold text-slate-500">{r.date}</span>}
                  </header>
                  <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-7 text-slate-800">{r.text}</p>
                </article>
              ))}
              {filteredReviews.length === 0 && (
                <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center font-semibold text-slate-700">No reviews match your search.</p>
              )}
            </section>
            {visible < filteredReviews.length && (
              <button type="button" onClick={() => setVisible((v) => v + 30)} className="up-btn min-h-[52px] w-full rounded-2xl bg-blue-700 px-6 font-bold text-white hover:bg-blue-800">
                Show more reviews ({filteredReviews.length - visible} remaining)
              </button>
            )}
            <p className="text-sm leading-6 text-slate-500">
              Reviews are student-shared experiences of the current Fall 2026 midterm — papers differ by slot, so use them to spot important topics, then prepare from the{' '}
              <a href="/prep-hub" className="font-bold text-blue-700 hover:underline">Prep Hub packs</a> and{' '}
              <a href="/mcqs" className="font-bold text-blue-700 hover:underline">Demo Exam</a>.
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <CelestialPageHeader
        kickerIcon={<MessageSquareQuote className="h-4 w-4" />}
        kickerText="Current Midterm Reviews · Fall 2026"
        title="VU Midterm Paper Reviews 2026 — What Actually Came in the Paper"
        description={`${total.toLocaleString()} current midterm reviews across ${subjectCount} subjects, shared by Virtual University students right after their Fall 2026 midterm papers. Pick your subject to see which topics, MCQs, short and long questions actually came — before your own paper.`}
      />

      <section aria-label="Search subjects" className="space-y-4">
        {searchBox('Search your subject — try CS101, ENG101, STA301…', 'Search midterm review subjects')}
        <div className="flex flex-wrap items-center gap-2">
          {([['most', 'Most reviews first'], ['az', 'A to Z']] as const).map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => setSort(v)}
              aria-pressed={sort === v}
              className={`min-h-[44px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${sort === v ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {label}
            </button>
          ))}
          <p className="text-sm text-slate-500" role="status">
            {filteredSubjects.length} of {subjectCount} subjects · {total.toLocaleString()} reviews
          </p>
        </div>
      </section>

      {error && <p className="rounded-2xl border border-red-200 bg-red-50 p-4 font-semibold text-red-800" role="alert">{error}</p>}
      {!index && !error && (
        <p className="flex items-center gap-2 py-10 font-semibold text-slate-600"><Loader2 className="h-5 w-5 animate-spin" /> Loading subjects…</p>
      )}

      <section aria-label="Midterm reviews by subject" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredSubjects.map((s) => (
          <a
            key={s.code}
            href={`/midterm-reviews/${s.code.toLowerCase()}`}
            onClick={(e) => { e.preventDefault(); openSubject(s.code); }}
            className="group flex min-h-[76px] items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-11 shrink-0 items-center rounded-xl bg-blue-50 px-2.5 text-sm font-black text-blue-800">{s.code}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold text-slate-900">{s.title || `${s.code} Midterm Reviews`}</span>
              <span className="block text-xs font-semibold text-slate-500">{s.count} {s.count === 1 ? 'review' : 'reviews'}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700" />
          </a>
        ))}
      </section>
      {index && filteredSubjects.length === 0 && (
        <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center font-semibold text-slate-700">No subject matches your search. Try the course code, e.g. CS201.</p>
      )}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-extrabold text-slate-900">How to use these reviews</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-slate-600">
          <li>Reviews are from the <strong>current Fall 2026 midterm</strong> only — students shared them right after leaving the exam hall.</li>
          <li>Papers differ by date and slot, so treat repeated topics across reviews as the strongest signal.</li>
          <li>Then prepare those topics from the <a href="/prep-hub" className="font-bold text-blue-700 hover:underline">Prep Hub solved packs</a>, practise in the <a href="/mcqs" className="font-bold text-blue-700 hover:underline">Demo Exam</a>, and check <a href="/past-papers" className="font-bold text-blue-700 hover:underline">solved past papers</a>.</li>
        </ul>
      </section>
    </div>
  );
};
