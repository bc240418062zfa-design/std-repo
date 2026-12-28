import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { ASSIGNMENT_2_GUIDE } from '../data/assignment2Guide';

interface Assignment2GuidePageProps {
  onOpenAssignment?: (slug: string) => void;
  onNavigateHub?: () => void;
}

/**
 * Blog/guide article: VU Assignment 2 Fall 2026 Current Solution Guide
 * (/assignments/assignment-2-fall-2026-guide/). Content words come from
 * src/data/assignment2Guide.ts — the same module the prerenderer uses —
 * so the visible page, prerendered HTML and Article/FAQ schema agree.
 */
export const Assignment2GuidePage: React.FC<Assignment2GuidePageProps> = ({
  onOpenAssignment,
  onNavigateHub,
}) => {
  const guide = ASSIGNMENT_2_GUIDE;

  const studioClick = (slug: string) => (event: React.MouseEvent) => {
    if (onOpenAssignment) {
      event.preventDefault();
      onOpenAssignment(slug);
    }
  };

  const hubClick = (event: React.MouseEvent) => {
    if (onNavigateHub) {
      event.preventDefault();
      onNavigateHub();
    }
  };

  return (
    <article className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <header>
        <p className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-sm font-bold text-[#1D4ED8] dark:bg-blue-400/15 dark:text-blue-300">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Assignment Guide · Fall 2026
        </p>
        <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {guide.h1}
        </h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Deadlines: 28–31 December 2026
          </span>
          <span aria-hidden="true">·</span>
          <span>24 subjects</span>
          <span aria-hidden="true">·</span>
          <span>MIHORA VU Study</span>
        </p>
        {guide.intro.map((para) => (
          <p
            key={para.slice(0, 40)}
            className="mt-5 text-base leading-8 text-slate-700 dark:text-slate-200 sm:text-lg sm:leading-9"
          >
            {para}
          </p>
        ))}
        <p className="mt-6">
          <a
            href="/assignments/"
            onClick={hubClick}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Tamam studios ek hi jagah: Assignments Hub
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </p>
      </header>

      <section aria-labelledby="guide-how" className="mt-12">
        <h2
          id="guide-how"
          className="text-2xl font-extrabold leading-snug text-slate-900 dark:text-white"
        >
          {guide.how.heading}
        </h2>
        <p className="mt-4 text-base leading-8 text-slate-700 dark:text-slate-200">
          {guide.how.lead}
        </p>
        <ol className="mt-5 space-y-3">
          {guide.how.steps.map((step, index) => (
            <li
              key={step}
              className="flex items-start gap-3 rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-xs dark:border-white/10 dark:bg-white/5"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-sm font-black text-white dark:bg-blue-600">
                {index + 1}
              </span>
              <span className="pt-1 text-base leading-7 text-slate-800 dark:text-slate-100">
                {step}
              </span>
            </li>
          ))}
        </ol>
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
        >
          <AlertTriangle className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="text-base leading-8">{guide.how.warning}</p>
        </div>
      </section>

      {guide.groups.map((group) => (
        <section key={group.heading} aria-label={group.heading} className="mt-12">
          <h2 className="text-2xl font-extrabold leading-snug text-slate-900 dark:text-white">
            {group.heading}
          </h2>
          {group.intro ? (
            <p className="mt-4 text-base leading-8 text-slate-700 dark:text-slate-200">
              {group.intro}
            </p>
          ) : null}
          <ul className="mt-5 space-y-3">
            {group.subjects.map((subject) => (
              <li key={subject.slug}>
                <a
                  href={`/assignments/${subject.slug}/`}
                  onClick={studioClick(subject.slug)}
                  className="group block rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:shadow-lg dark:border-white/10 dark:bg-white/5 dark:hover:border-blue-400"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#1D4ED8]/10 px-2.5 py-1 text-sm font-bold text-[#1D4ED8] dark:bg-blue-400/15 dark:text-blue-300">
                      {subject.code}
                    </span>
                    {subject.marks ? (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                        {subject.marks} marks
                      </span>
                    ) : null}
                    <ArrowRight
                      className="ml-auto h-5 w-5 shrink-0 text-[#1D4ED8] transition-transform group-hover:translate-x-1 dark:text-blue-300"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-3 block text-lg font-bold leading-snug text-slate-900 dark:text-white">
                    {subject.code} {subject.fullName} — Assignment 2 Solution
                  </span>
                  <span className="mt-1.5 block text-base leading-7 text-slate-600 dark:text-slate-300">
                    {subject.description}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="guide-marks" className="mt-12">
        <h2
          id="guide-marks"
          className="text-2xl font-extrabold leading-snug text-slate-900 dark:text-white"
        >
          {guide.marks.heading}
        </h2>
        {guide.marks.paras.map((para) => (
          <p
            key={para.slice(0, 40)}
            className="mt-4 text-base leading-8 text-slate-700 dark:text-slate-200"
          >
            {para}
          </p>
        ))}
      </section>

      <section aria-labelledby="guide-faq" className="mt-12">
        <h2
          id="guide-faq"
          className="flex items-center gap-2 text-2xl font-extrabold leading-snug text-slate-900 dark:text-white"
        >
          <HelpCircle className="h-6 w-6 shrink-0 text-[#1D4ED8] dark:text-blue-300" aria-hidden="true" />
          {guide.faqHeading}
        </h2>
        <div className="mt-5 space-y-3">
          {guide.faqs.map((faq) => (
            <details
              open
              key={faq.question}
              className="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs dark:border-white/10 dark:bg-white/5"
            >
              <summary className="cursor-pointer text-base font-bold leading-7 text-slate-900 dark:text-white">
                {faq.question}
              </summary>
              <p className="mt-3 text-base leading-8 text-slate-700 dark:text-slate-200">
                {faq.answer.includes('Assignments Hub') ? (
                  <>
                    {faq.answer.split('Assignments Hub')[0]}
                    <a
                      href="/assignments/"
                      onClick={hubClick}
                      className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300"
                    >
                      Assignments Hub
                    </a>
                    {faq.answer.split('Assignments Hub')[1]}
                  </>
                ) : (
                  faq.answer
                )}
              </p>
            </details>
          ))}
        </div>
      </section>

      <footer className="mt-12 rounded-2xl border border-[#E5E0D5] bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
        <p className="flex items-start gap-3 text-base leading-8 text-slate-700 dark:text-slate-200">
          <CheckCircle2
            className="mt-1.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span>
            {guide.footer}{' '}
            <a
              href="/assignments/"
              onClick={hubClick}
              className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300"
            >
              Tamam studios: Assignments Hub
            </a>
            {' · '}
            <a
              href="/vu-assignment-solution-2026/"
              className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300"
            >
              Assignments 2026 &amp; Turnitin Guide
            </a>
            {' · '}
            <a
              href="/prep-hub/"
              className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300"
            >
              Prep Hub
            </a>
            {' · '}
            <a
              href="/blog/is-vu-toolkit-safe-legal-ethical/"
              className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300"
            >
              Quiz bypass tools aur academic integrity: VU Toolkit investigation
            </a>
          </span>
        </p>
      </footer>
    </article>
  );
};
