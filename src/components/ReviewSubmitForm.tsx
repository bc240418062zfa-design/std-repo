import React, { useId, useState } from 'react';
import { CheckCircle2, Loader2, PenLine } from 'lucide-react';
import { ReviewTerm, submitReview } from '../utils/reviewsApi';
import { trackReviewSubmit } from '../utils/analytics';

// "Apna review likhein" — student submission form for midterm reviews.
// Posts to the reviews Worker (pending queue; nothing is public until
// admin approval). Used on the /midterm-reviews hub (subject selectable /
// searchable) and on subject pages (subject prefilled + locked).

export interface ReviewFormSubject {
  code: string;
  title: string;
}

interface ReviewSubmitFormProps {
  /** When set (subject page), the subject is prefilled and not editable. */
  fixedSubject?: string;
  /** Known subjects for the hub picker (searchable via datalist). */
  subjects?: ReviewFormSubject[];
  /** Exam term this review belongs to (midterm / finalterm). */
  term?: ReviewTerm;
}

const SUBJECT_RE = /^[A-Z]{2,5}\d{2,4}[A-Z]?(?:-[A-Z0-9]+)?$/;
const TEXT_MIN = 20;
const TEXT_MAX = 4000;

type FormState =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success' }
  | { kind: 'error'; message: string };

export const ReviewSubmitForm: React.FC<ReviewSubmitFormProps> = ({ fixedSubject, subjects, term = 'midterm' }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [subjectInput, setSubjectInput] = useState('');
  const [text, setText] = useState('');
  const [name, setName] = useState('');
  const [website, setWebsite] = useState(''); // honeypot — humans never see/fill this
  const [state, setState] = useState<FormState>({ kind: 'idle' });

  // Hub input accepts "CS101" or a datalist pick like "CS101 — Intro to Computing".
  const subject = (fixedSubject ?? subjectInput.trim().split(/[\s—-]/)[0] ?? '').toUpperCase();
  const textLength = text.trim().length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state.kind === 'submitting') return;
    if (!SUBJECT_RE.test(subject)) {
      setState({ kind: 'error', message: 'Pehle apna subject choose karein — maslan CS101, ENG101, STA301.' });
      return;
    }
    if (textLength < TEXT_MIN) {
      setState({
        kind: 'error',
        message: `Review thoda aur tafseel se likhein — kam az kam ${TEXT_MIN} characters (abhi ${textLength} hain).`,
      });
      return;
    }
    if (textLength > TEXT_MAX) {
      setState({ kind: 'error', message: `Review zyada lamba hai — zyada se zyada ${TEXT_MAX} characters.` });
      return;
    }
    setState({ kind: 'submitting' });
    const result = await submitReview({
      subject,
      term,
      text: text.trim(),
      name: name.trim() || undefined,
      website,
    });
    if (result.ok) {
      trackReviewSubmit(subject);
      setState({ kind: 'success' });
      setText('');
      setName('');
    } else {
      setState({ kind: 'error', message: result.error });
    }
  };

  if (state.kind === 'success') {
    return (
      <section
        id="submit-review"
        aria-label="Review submitted"
        className="scroll-mt-28 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-center shadow-sm sm:p-8"
        role="status"
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
        <p className="mt-3 text-lg font-extrabold text-emerald-900">
          Shukriya! Aap ka review approval ke baad website par nazar aayega.
        </p>
        <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-emerald-800">
          Har review pehle check hota hai taake sirf asal paper experiences publish hon — aam tor par jald hi approve ho jata hai.
        </p>
        <button
          type="button"
          onClick={() => setState({ kind: 'idle' })}
          className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-emerald-700 px-5 font-bold text-white hover:bg-emerald-800"
        >
          Ek aur review likhein
        </button>
      </section>
    );
  }

  const inputClass =
    'min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none';

  return (
    <section
      id="submit-review"
      aria-label={`Submit your ${term} review`}
      className="scroll-mt-28 rounded-3xl border-2 border-blue-600/60 bg-gradient-to-b from-blue-50/80 to-white p-5 shadow-lg shadow-blue-700/10 ring-4 ring-blue-600/10 sm:p-8"
    >
      <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-blue-700 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white">
        <PenLine className="h-3.5 w-3.5" aria-hidden="true" /> Paper de diya? 1 minute mein review likhein
      </p>
      <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
        Apna Paper Kaisa Hua? Review Likhein
      </h2>
      <p className="mt-1.5 text-sm leading-6 text-slate-600">
        Paper de kar aaye hain? Bataein MCQs, short aur long questions mein kya aaya — aap ka review
        un students ki madad karega jinka paper abhi baqi hai. Approval ke baad review website par nazar aayega.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
        {fixedSubject ? (
          <p className="text-sm font-semibold text-slate-700">
            Subject:{' '}
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-sm font-black text-blue-800">{fixedSubject}</span>{' '}
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-bold capitalize text-slate-700">{term}</span>
          </p>
        ) : (
          <div>
            <label htmlFor={`review-subject-${uid}`} className="mb-1.5 block text-sm font-bold text-slate-800">
              Subject code
            </label>
            <input
              id={`review-subject-${uid}`}
              type="text"
              value={subjectInput}
              onChange={(e) => setSubjectInput(e.target.value)}
              placeholder="Search / type karein — CS101, ENG101, STA301…"
              list={subjects?.length ? `review-subjects-${uid}` : undefined}
              autoComplete="off"
              className={inputClass}
            />
            {subjects && subjects.length > 0 && (
              <datalist id={`review-subjects-${uid}`}>
                {subjects.map((s) => (
                  <option key={s.code} value={s.title ? `${s.code} — ${s.title}` : s.code} />
                ))}
              </datalist>
            )}
          </div>
        )}

        <div className="sm:col-span-2">
          <label htmlFor={`review-text-${uid}`} className="mb-1.5 block text-sm font-bold text-slate-800">
            Aap ka review
          </label>
          <textarea
            id={`review-text-${uid}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={TEXT_MAX}
            placeholder="Maslan: MCQs zyada tar Lecture 5–12 se aaye, short questions mein definitions theen, long question mein program likhna tha…"
            className={`${inputClass} leading-7`}
          />
          <p className="mt-1 text-right text-xs font-semibold tabular-nums text-slate-500" aria-live="polite">
            {textLength} / {TEXT_MAX} characters{textLength > 0 && textLength < TEXT_MIN ? ` · kam az kam ${TEXT_MIN}` : ''}
          </p>
        </div>

        <div>
          <label htmlFor={`review-name-${uid}`} className="mb-1.5 block text-sm font-bold text-slate-800">
            Naam <span className="font-semibold text-slate-500">(optional — khali chhodein to review baghair naam ke publish hoga)</span>
          </label>
          <input
            id={`review-name-${uid}`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            placeholder="Aap ka naam (optional)"
            autoComplete="name"
            className={inputClass}
          />
        </div>

        {/* Honeypot: hidden from humans, bots fill it and get silently dropped. */}
        <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
          <label htmlFor={`review-website-${uid}`}>Website</label>
          <input
            id={`review-website-${uid}`}
            type="text"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {state.kind === 'error' && (
          <p className="rounded-2xl border border-red-200 bg-red-50 p-4 font-semibold text-red-800 sm:col-span-2" role="alert">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={state.kind === 'submitting'}
          className="up-btn inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 px-8 text-base font-extrabold text-white shadow-md shadow-blue-700/25 hover:bg-blue-800 disabled:cursor-wait disabled:opacity-70 sm:col-span-2 sm:w-auto sm:justify-self-start"
        >
          {state.kind === 'submitting' ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Submit ho raha hai…
            </>
          ) : (
            'Review Submit Karein'
          )}
        </button>
      </form>
    </section>
  );
};
