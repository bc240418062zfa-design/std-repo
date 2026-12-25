import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Loader2, MessageSquareQuote, PenLine, Search } from 'lucide-react';
import { CelestialPageHeader } from '../components/CelestialBackdrop';
import { ReviewSubmitForm } from '../components/ReviewSubmitForm';
import { NextSteps, ShareButtons, youtubeNextStep } from '../components/Retention';
import {
  ApprovedReview,
  BASE_FINALTERM_SUBJECTS,
  BASE_FINALTERM_TOTAL,
  BASE_MIDTERM_SUBJECTS,
  BASE_MIDTERM_TOTAL,
  ReviewTerm,
  fetchApprovedReviews,
  useReviewsCount,
} from '../utils/reviewsApi';

// Midterm + finalterm paper reviews, shared by VU students after their
// papers (21,037 built-in reviews merged 15 Dec 2026). Data lives in
// public/midterm-reviews-data/ and public/finalterm-reviews-data/
// (index.json + one JSON per subject, lazy-fetched) so reviews never
// bloat the app bundle. Review words are verbatim. The same data is
// prerendered by scripts/prerender-routes.ts for crawlers.

interface SubjectIndexItem { code: string; title: string; count: number }
interface ReviewsIndex { total: number; subjects: number; term: string; items: SubjectIndexItem[] }
interface Review { n: number; date: string; text: string }
interface Overview { basedOn: number; difficulty: string; pattern: string; topics: string[]; tips: string[]; sourceSummary?: boolean }
interface SubjectData { code: string; title: string; count: number; reviews: Review[]; overview?: Overview }

const TERM_META: Record<ReviewTerm, { label: string; path: string; dataDir: string; total: number; subjects: number }> = {
  midterm: { label: 'Midterm', path: '/midterm-reviews', dataDir: '/midterm-reviews-data', total: BASE_MIDTERM_TOTAL, subjects: BASE_MIDTERM_SUBJECTS },
  finalterm: { label: 'Finalterm', path: '/finalterm-reviews', dataDir: '/finalterm-reviews-data', total: BASE_FINALTERM_TOTAL, subjects: BASE_FINALTERM_SUBJECTS },
};

function termFromPath(): ReviewTerm {
  if (typeof window === 'undefined') return 'midterm';
  return window.location.pathname.toLowerCase().startsWith('/finalterm-reviews') ? 'finalterm' : 'midterm';
}

// Built-in reviews and approved student submissions render through one
// list; student submissions carry their name/date and a visible label.
interface DisplayReview {
  key: string;
  label: string;
  date: string;
  text: string;
  studentSubmitted: boolean;
}

function codeFromPath(): string | null {
  if (typeof window === 'undefined') return null;
  const parts = window.location.pathname.toLowerCase().split('/').filter(Boolean);
  if (parts.length === 2 && ['midterm-reviews', 'finalterm-reviews', 'current-reviews'].includes(parts[0])) return parts[1].toUpperCase();
  return null;
}


// Floating "Apna Review Likhein" CTA — awam form tak scroll nahi karti,
// is liye button hamesha nazar aata hai; form screen par ho to chhup jata hai.
const SubmitReviewFab: React.FC = () => {
  const [formVisible, setFormVisible] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    let io: IntersectionObserver | null = null;
    // Subject pages render the form after data loads — keep looking.
    const timer = setInterval(() => {
      const el = document.getElementById('submit-review');
      if (el && !io) {
        io = new IntersectionObserver(([e]) => setFormVisible(e.isIntersecting), { threshold: 0.01 });
        io.observe(el);
        clearInterval(timer);
      }
    }, 400);
    return () => { clearInterval(timer); io?.disconnect(); };
  }, []);
  if (formVisible) return null;
  return (
    <a
      href="#submit-review"
      onClick={(e) => {
        e.preventDefault();
        document.getElementById('submit-review')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }}
      className="fixed bottom-[76px] right-4 z-40 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-blue-700 px-5 font-extrabold text-white shadow-xl shadow-blue-900/30 transition hover:bg-blue-800 sm:bottom-[88px] sm:right-6"
    >
      <PenLine className="h-5 w-5" aria-hidden="true" /> Apna Review Likhein
    </a>
  );
};

export const MidtermReviewsPage: React.FC = () => {
  const [term, setTerm] = useState<ReviewTerm>(() => termFromPath());
  const meta = TERM_META[term];
  const [index, setIndex] = useState<ReviewsIndex | null>(null);
  const [code, setCode] = useState<string | null>(() => codeFromPath());
  const [subject, setSubject] = useState<SubjectData | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'most' | 'az'>('most');
  const [visible, setVisible] = useState(30);
  const [approved, setApproved] = useState<ApprovedReview[]>([]);
  const [baseMissing, setBaseMissing] = useState(false);
  const { countsByTerm } = useReviewsCount();
  const approvedCounts = countsByTerm[term];
  const approvedTotal = Object.values(approvedCounts).reduce((s, n) => s + n, 0);

  useEffect(() => {
    let alive = true;
    setIndex(null);
    setError('');
    fetch(`${meta.dataDir}/index.json`)
      .then((r) => { if (!r.ok) throw new Error('index'); return r.json(); })
      .then((d: ReviewsIndex) => { if (alive) setIndex(d); })
      .catch(() => { if (alive) setError('Reviews could not be loaded. Please refresh the page.'); });
    return () => { alive = false; };
  }, [term]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!code) { setSubject(null); return; }
    let alive = true;
    setSubject(null);
    setApproved([]);
    setBaseMissing(false);
    setVisible(30);
    setQuery('');
    fetch(`${meta.dataDir}/${code}.json`)
      .then((r) => { if (!r.ok) throw new Error('subject'); return r.json(); })
      .then((d: SubjectData) => { if (alive) setSubject(d); })
      .catch(() => {
        // No built-in file: the subject may still have approved student
        // submissions, so only error once those are known to be empty too.
        if (alive) {
          setBaseMissing(true);
          setSubject({ code, title: '', count: 0, reviews: [] });
        }
      });
    // Approved student submissions, merged at runtime. Worker unreachable
    // => empty list, page behaves exactly as the built-in-only version.
    fetchApprovedReviews(code, term).then((list) => { if (alive) setApproved(list); });
    window.scrollTo({ top: 0 });
    return () => { alive = false; };
  }, [code, term]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (window.location.hash === '#submit-review') {
      const t = setTimeout(() => {
        document.getElementById('submit-review')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 350);
      return () => clearTimeout(t);
    }
  }, [code]);

  useEffect(() => {
    const onPop = () => { setTerm(termFromPath()); setCode(codeFromPath()); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const openSubject = (c: string) => {
    window.history.pushState(null, '', `${meta.path}/${c.toLowerCase()}`);
    setCode(c);
  };
  const openHub = () => {
    window.history.pushState(null, '', meta.path);
    setCode(null);
    setQuery('');
    window.scrollTo({ top: 0 });
  };
  const switchTerm = (next: ReviewTerm) => {
    if (next === term) return;
    window.history.pushState(null, '', TERM_META[next].path);
    setTerm(next);
    setCode(null);
    setQuery('');
    window.scrollTo({ top: 0 });
  };

  // Live total = built-in base + approved student submissions (runtime).
  const total = (index?.total ?? meta.total) + approvedTotal;
  const newSubjectCodes = useMemo(() => {
    const known = new Set((index?.items ?? []).map((s) => s.code));
    return Object.keys(approvedCounts).filter((c) => index && !known.has(c));
  }, [index, approvedCounts]);
  const subjectCount = (index?.subjects ?? meta.subjects) + newSubjectCodes.length;

  const filteredSubjects = useMemo(() => {
    const base = index?.items ?? [];
    // Subjects that exist only through approved submissions still get a card.
    const items = [
      ...base,
      ...newSubjectCodes.map((c) => ({ code: c, title: '', count: 0 })),
    ].map((s) => ({ ...s, count: s.count + (approvedCounts[s.code] ?? 0) }));
    const q = query.trim().toLowerCase();
    const list = items.filter((s) => !q || s.code.toLowerCase().includes(q) || s.title.toLowerCase().includes(q));
    return [...list].sort((a, b) => (sort === 'most' ? b.count - a.count || a.code.localeCompare(b.code) : a.code.localeCompare(b.code)));
  }, [index, query, sort, approvedCounts, newSubjectCodes]);

  const subjectTotal = (subject?.count ?? 0) + Math.max(approved.length, code ? approvedCounts[code] ?? 0 : 0);

  const filteredReviews = useMemo<DisplayReview[]>(() => {
    const student: DisplayReview[] = approved.map((r) => ({
      key: `student-${r.id}`,
      label: r.name ? `Student submitted · ${r.name}` : 'Student submitted',
      date: r.date ? r.date.slice(0, 10) : '',
      text: r.text,
      studentSubmitted: true,
    }));
    const builtIn: DisplayReview[] = (subject?.reviews ?? []).map((r) => ({
      key: `builtin-${r.n}`,
      label: `${code} Review ${r.n}`,
      date: r.date,
      text: r.text,
      studentSubmitted: false,
    }));
    const all = [...student, ...builtIn];
    const q = query.trim().toLowerCase();
    return q ? all.filter((r) => r.text.toLowerCase().includes(q)) : all;
  }, [subject, approved, code, query]);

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
          <ArrowLeft className="h-4 w-4" /> All {meta.label.toLowerCase()} reviews
        </button>
        <CelestialPageHeader
          kickerIcon={<MessageSquareQuote className="h-4 w-4" />}
          kickerText={`${meta.label} Paper Reviews`}
          title={`${code}${subject?.title ? ` — ${subject.title}` : ''} ${meta.label} Reviews`}
          description={subject
            ? `${subjectTotal} ${meta.label.toLowerCase()} paper ${subjectTotal === 1 ? 'review' : 'reviews'} for ${code}, shared by VU students after their paper — what came in the MCQs, short and long questions, in their own words.`
            : `${meta.label} paper reviews for ${code}, shared by VU students after their paper.`}
        />
        <ShareButtons title={`${code} ${meta.label} Reviews`} pageType="review" />
        {error && <p className="rounded-2xl border border-red-200 bg-red-50 p-4 font-semibold text-red-800" role="alert">{error}</p>}
        {baseMissing && approved.length === 0 && subject && (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 font-semibold text-amber-900" role="status">
            Abhi {code} ka koi review nahi hai — pehla review aap likhein — form upar hai.
          </p>
        )}
        {!subject && !error && (
          <p className="flex items-center gap-2 py-10 font-semibold text-slate-600"><Loader2 className="h-5 w-5 animate-spin" /> Loading {code} reviews…</p>
        )}
        {subject && (
          <>
            {subject.overview && (
              <section aria-label={`Overview of ${code} ${meta.label.toLowerCase()} reviews`} className="rounded-3xl border border-blue-100 bg-blue-50/60 p-5 sm:p-6">
                <p className="text-xs font-extrabold uppercase tracking-wider text-blue-700">✨ {subject.overview.sourceSummary ? 'Review Summary' : 'AI Overview'} · based on {subject.overview.basedOn} student reviews</p>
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
            <ReviewSubmitForm fixedSubject={code} term={term} />
            {searchBox(`Search inside ${code} reviews — try a topic name…`, `Search ${code} reviews`)}
            <p className="text-sm text-slate-500" role="status">
              Showing {Math.min(visible, filteredReviews.length)} of {filteredReviews.length} reviews{query.trim() ? ` matching “${query.trim()}”` : ''}.
            </p>
            <section aria-label={`${code} ${meta.label.toLowerCase()} reviews`} className="space-y-4">
              {filteredReviews.slice(0, visible).map((r) => (
                <article key={r.key} className={`rounded-3xl border bg-white p-5 shadow-sm sm:p-6 ${r.studentSubmitted ? 'border-emerald-200' : 'border-slate-200'}`}>
                  <header className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ${r.studentSubmitted ? 'bg-emerald-50 text-emerald-800' : 'bg-blue-50 text-blue-800'}`}>{r.label}</span>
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
            <NextSteps
              links={[
                { label: '🎯 Practice All Subject MCQs', desc: 'Demo Exam · 269,224 questions · 435 subjects', href: '/mcqs/', highlight: true, practiceSource: 'review-next-steps' },
                { label: `${code} Solved Packs`, desc: 'Prep Hub — midterm MCQ + subjective packs', href: `/prep-hub?q=${encodeURIComponent(code)}` },
                { label: `${code} Study Guide`, desc: 'Topics, plan aur important areas ek jagah', href: `/study-guide/${code.toUpperCase()}/` },
                ...(index?.items ?? [])
                  .filter((s) => s.code !== code && s.code.replace(/\d.*$/, '') === code.replace(/\d.*$/, ''))
                  .slice(0, 3)
                  .map((s) => ({
                    label: `${s.code} ${meta.label} Reviews`,
                    desc: `${s.count} ${s.count === 1 ? 'review' : 'reviews'}${s.title ? ` · ${s.title}` : ''}`,
                    href: `${meta.path}/${s.code.toLowerCase()}`,
                  })),
              ]}
            />
            <p className="text-sm leading-6 text-slate-500">
              Reviews are student-shared paper experiences — papers differ by slot, so use them to spot important topics, then prepare from the{' '}
              <a href="/prep-hub/" className="font-bold text-blue-700 hover:underline">Prep Hub packs</a> and{' '}
              <a href="/mcqs/" className="font-bold text-blue-700 hover:underline">Demo Exam</a>.
            </p>
          </>
        )}
        <SubmitReviewFab />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <CelestialPageHeader
        kickerIcon={<MessageSquareQuote className="h-4 w-4" />}
        kickerText={`${meta.label} Paper Reviews`}
        title={`VU ${meta.label} Paper Reviews — What Actually Came in the Paper`}
        description={`${total.toLocaleString()} ${meta.label.toLowerCase()} reviews across ${subjectCount} subjects, shared by Virtual University students after their papers. Pick your subject to see which topics, MCQs, short and long questions actually came — before your own paper.`}
      />

      {/* Submission form FIRST — buried below hundreds of subject cards, nobody
          reached it. Awam paper de kar aati hai, form pehli screen par. */}
      <ReviewSubmitForm subjects={index?.items ?? []} term={term} />

      <div className="flex items-center gap-2" role="tablist" aria-label="Review term">
        {(['midterm', 'finalterm'] as ReviewTerm[]).map((t) => (
          <a
            key={t}
            href={TERM_META[t].path}
            role="tab"
            aria-selected={term === t}
            onClick={(e) => { e.preventDefault(); switchTerm(t); }}
            className={`inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center whitespace-nowrap rounded-full px-2 sm:px-4 text-[13px] sm:text-sm font-bold ${term === t ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
          >
            {TERM_META[t].label} Reviews · {TERM_META[t].total.toLocaleString()}
          </a>
        ))}
      </div>

      <section aria-label="Search subjects" className="space-y-4">
        {searchBox('Search subject — CS101…', `Search ${meta.label.toLowerCase()} review subjects`)}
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

      <section aria-label={`${meta.label} reviews by subject`} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredSubjects.map((s) => (
          <a
            key={s.code}
            href={`${meta.path}/${s.code.toLowerCase()}`}
            onClick={(e) => { e.preventDefault(); openSubject(s.code); }}
            className="group flex min-h-[76px] items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-11 shrink-0 items-center rounded-xl bg-blue-50 px-2.5 text-sm font-black text-blue-800">{s.code}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold text-slate-900">{s.title || `${s.code} ${meta.label} Reviews`}</span>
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
          <li>Reviews are <strong>student-shared {meta.label.toLowerCase()} paper experiences</strong> — use the Midterm / Finalterm tabs above to switch term.</li>
          <li>Papers differ by date and slot, so treat repeated topics across reviews as the strongest signal.</li>
          <li>Then prepare those topics from the <a href="/prep-hub/" className="font-bold text-blue-700 hover:underline">Prep Hub solved packs</a>, practise in the <a href="/mcqs/" className="font-bold text-blue-700 hover:underline">Demo Exam</a>, and check <a href="/past-papers/" className="font-bold text-blue-700 hover:underline">solved past papers</a>.</li>
        </ul>
      </section>
      <NextSteps
            className="mt-2"
            links={[
              { label: '🎯 Practice All Subject MCQs', desc: 'Demo Exam · 269,224 questions · 435 subjects', href: '/mcqs/', highlight: true, practiceSource: 'reviews-hub-next-steps' },
              { label: '📚 Prep Hub', desc: '975 solved MCQ + subjective packs', href: '/prep-hub/' },
              { label: '🗂️ Solved Past Papers', desc: 'Moaaz & Waqar midterm + finalterm archives', href: '/past-papers/' },
              youtubeNextStep('reviews-hub-next-steps'),
            ]}
          />
      <SubmitReviewFab />
    </div>
  );
};
