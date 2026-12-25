import React, { useState } from 'react';
import { ArrowRight, GraduationCap, X } from 'lucide-react';
import { trackPracticeMcqsClick } from '../utils/analytics';

// Highlighted Demo Exam banner for the pages students actually land on
// (Prep Hub packs, midterm MCQ docs, Subjective, study guides — much of
// that traffic arrives directly from YouTube). Points them at the
// VUTES-style demo exam. Dismissible; dismissal persists in localStorage
// so it never nags. Never rendered inside the exam room.
export const DemoExamBanner: React.FC<{ courseCode?: string; source: string }> = ({
  courseCode,
  source
}) => {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem('demo-exam-banner-dismissed') === '1';
    } catch {
      return false;
    }
  });
  if (dismissed) return null;
  return (
    <section
      aria-label="Demo Exam"
      className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-800 to-[#0D1B2A] text-white shadow-lg shadow-blue-900/25 ring-2 ring-amber-300/70"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 px-3.5 py-3 sm:px-6 sm:py-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <span className="shrink-0 rounded-xl bg-amber-300 text-[#0D1B2A] p-1.5 sm:p-2">
            <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 pr-6 sm:pr-0">
            <p className="font-extrabold text-sm sm:text-base leading-snug">
              🎯 Demo Exam added — 269,224 MCQs, 435 subjects!
            </p>
            <p className="text-xs sm:text-sm text-blue-100 leading-snug mt-0.5">
              Real VUTES-style paper attend karna hai?{' '}
              {courseCode ? `${courseCode} samait har subject` : 'Har subject'} ka timed Demo
              Exam, Full Practice aur Instant Feedback — bilkul free.
            </p>
          </div>
        </div>
        <a
          href="/mcqs/"
          onClick={() => trackPracticeMcqsClick(source)}
          className="inline-flex min-h-[44px] sm:min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-300 px-5 font-extrabold text-sm text-[#0D1B2A] transition hover:bg-amber-200"
        >
          Demo Exam Attend Karein <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
      <button
        type="button"
        aria-label="Dismiss Demo Exam banner"
        onClick={() => {
          setDismissed(true);
          try {
            localStorage.setItem('demo-exam-banner-dismissed', '1');
          } catch {
            /* private mode */
          }
        }}
        className="absolute right-1.5 top-1.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-blue-100 hover:bg-white/15 hover:text-white cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </section>
  );
};
