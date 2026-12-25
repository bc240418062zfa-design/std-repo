import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock3, ListChecks, Zap } from 'lucide-react';
import {
  MCQ_BANK_FAQS,
  MCQ_BANK_POPULAR_SUBJECTS,
  MCQ_BANK_SECTIONS,
} from '../data/mcqBankArticle';

/**
 * /vu-mcqs-bank — detailed SEO article about the MCQ Bank (15 Dec 2026).
 * Content comes from src/data/mcqBankArticle.ts, shared with the
 * prerender script so crawlers and no-JS visitors see the same article.
 */
export function McqBankArticlePage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-700">
        Virtual University · MCQ Practice
      </p>
      <h1 className="mt-3 text-3xl font-black leading-tight text-slate-950 sm:text-5xl">
        VU MCQs Bank — 269,224 Solved MCQs, Demo Exam &amp; 7-Day Plan
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
        Every Virtual University subject, one bank: 269,224 MCQs across 435 subjects, a timed
        VUTES-style Demo Exam, Full Practice for complete coverage and Instant Feedback for fast
        correction. Free, no sign-up, built for phone and laptop.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href="/mcqs/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-3.5 text-base font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110"
        >
          <ListChecks className="h-5 w-5" /> Start the Demo Exam
          <ArrowRight className="h-5 w-5" />
        </a>
        <a
          href="/prep-hub/"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-extrabold text-slate-800 transition hover:border-blue-400 hover:text-blue-700"
        >
          <BookOpen className="h-5 w-5" /> Solved Packs — Prep Hub
        </a>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { icon: Clock3, title: 'Demo Exam', text: '28 MCQs · 28 minutes · real VUTES-style screens' },
          { icon: ListChecks, title: 'Full Practice', text: 'Every MCQ for your subject and term, untimed' },
          { icon: Zap, title: 'Instant Feedback', text: 'Tap an answer, see right or wrong immediately' },
        ].map((m) => (
          <div key={m.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <m.icon className="h-6 w-6 text-blue-700" />
            <p className="mt-2 font-extrabold text-slate-950">{m.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{m.text}</p>
          </div>
        ))}
      </div>

      {MCQ_BANK_SECTIONS.map((section) => (
        <section key={section.id} id={section.id} className="mt-10">
          <h2 className="text-2xl font-black text-slate-950 sm:text-3xl">{section.heading}</h2>
          {section.paragraphs.map((p, i) => (
            <p key={i} className="mt-3 leading-relaxed text-slate-700">
              {p}
            </p>
          ))}
          {section.bullets && (
            <ul className="mt-4 space-y-3">
              {section.bullets.map((b, i) => (
                <li key={i} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span className="leading-relaxed text-slate-700">{b}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <section className="mt-12">
        <h2 className="text-2xl font-black text-slate-950 sm:text-3xl">
          Popular subjects — direct Demo Exam links
        </h2>
        <p className="mt-3 leading-relaxed text-slate-700">
          Tap your subject to land straight in its midterm demo exam. Every one of the 435 subjects
          follows the same pattern: <strong>/mcqs/&lt;code&gt;-midterm</strong>.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MCQ_BANK_POPULAR_SUBJECTS.map((s) => (
            <a
              key={s.code}
              href={`/mcqs/${s.code}-midterm`}
              className="rounded-xl border border-slate-200 bg-white p-4 font-bold text-blue-800 shadow-sm transition hover:border-blue-400 hover:shadow"
            >
              {s.label}
              <span className="mt-1 block text-sm font-semibold text-slate-500">
                Midterm Demo Exam · Full Practice · Instant Feedback
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6">
        <h2 className="text-xl font-black text-slate-950">Keep going — the rest of your preparation</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { href: '/mcqs/', label: 'Demo Exam — all 435 subjects' },
            { href: '/prep-hub/', label: 'Prep Hub — 975 solved packs' },
            { href: '/midterm-reviews/', label: 'Current Midterm Reviews' },
            { href: '/handbook/', label: 'VU Student Handbook' },
            { href: '/student-offers/', label: 'Student Offers & Discounts' },
            { href: '/subjective/', label: 'Subjective Fast-Learning' },
          ].map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full border border-blue-300 bg-white px-4 py-2 text-sm font-extrabold text-blue-800 transition hover:bg-blue-700 hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-black text-slate-950 sm:text-3xl">
          VU MCQs Bank — frequently asked questions
        </h2>
        <div className="mt-5 space-y-3">
          {MCQ_BANK_FAQS.map((f) => (
            <details key={f.question} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <summary className="cursor-pointer font-extrabold text-slate-950">{f.question}</summary>
              <p className="mt-2 leading-relaxed text-slate-700">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-12 text-center">
        <a
          href="/mcqs/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-600 px-8 py-4 text-lg font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110"
        >
          Practice MCQs Now — Free <ArrowRight className="h-5 w-5" />
        </a>
      </div>
    </main>
  );
}
