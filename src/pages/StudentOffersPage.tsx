import React, { useMemo, useState } from 'react';
import { BadgePercent, ExternalLink, Search, GraduationCap, ShieldCheck, HelpCircle } from 'lucide-react';
import { NextSteps, youtubeNextStep } from '../components/Retention';
import { STUDENT_OFFERS, STUDENT_OFFER_CATEGORIES, STUDENT_OFFERS_SYNCED } from '../data/studentOffers';

const PAGE_SIZE = 60;

const FAQS: [string, string][] = [
  ['What are student discounts?', 'Many software, AI, design, shopping and travel companies give students free or heavily discounted plans. You usually verify with a student email address (such as your university .edu email) or a student ID, then claim the offer on the official website.'],
  ['Can Virtual University students claim these offers?', 'Yes, many of these offers accept students worldwide. Each offer has its own eligibility rules, so check the official claim page — some accept a university email, others ask for a student ID card or enrolment proof.'],
  ['Are these offers really free?', 'Some are completely free for students, others are discounts (for example 50% off). The offer text on each card says what you get. Always confirm the final price on the official website before paying anything.'],
  ['Do offers expire or change?', 'Yes. Companies change pricing and eligibility from time to time. Offer data on this page was last updated on ' + STUDENT_OFFERS_SYNCED + ' using the independent third-party directory studentoffers.co, which is not operated by MIHORA VU. If an offer looks different on the official site, the official site is correct.'],
  ['Is MIHORA VU selling anything here?', 'No. MIHORA VU is a free study library. These are external offers from their official providers; clicking Claim takes you to the provider\u2019s own website. We do not take payment or your password — never enter your VU LMS password on any offer site.']
];

export const StudentOffersPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STUDENT_OFFERS.filter((o) =>
      (category === 'All' || o.cat === category) &&
      (!q || o.name.toLowerCase().includes(q) || o.offer.toLowerCase().includes(q) || o.desc.toLowerCase().includes(q) || o.tags.join(' ').toLowerCase().includes(q) || o.sub.toLowerCase().includes(q))
    );
  }, [query, category]);

  const shown = filtered.slice(0, visible);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-9">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700"><BadgePercent className="w-4 h-4" /> Student Offers</p>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">Student Discounts &amp; Free Tools for VU Students</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">{STUDENT_OFFERS.length} student offers in one place — free software, AI tools, design apps, shopping and travel discounts you can claim with your student email. Offer data last updated {STUDENT_OFFERS_SYNCED} using the independent third-party directory studentoffers.co, which is not operated by MIHORA VU.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <GraduationCap className="w-6 h-6 text-blue-700" />
          <h2 className="mt-2 font-bold text-slate-900">How it works</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">Pick an offer, click Claim, and verify on the official website with your student email or ID. Most claims take a few minutes.</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <BadgePercent className="w-6 h-6 text-blue-700" />
          <h2 className="mt-2 font-bold text-slate-900">{STUDENT_OFFERS.length} offers, {STUDENT_OFFER_CATEGORIES.length} categories</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">AI tools, development software, design apps, cloud hosting, learning, media, shopping, travel and more — search or filter below.</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <ShieldCheck className="w-6 h-6 text-blue-700" />
          <h2 className="mt-2 font-bold text-slate-900">Stay safe</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">Offers change, so verify on the official site before paying. Never enter your VU LMS password on any offer website.</p>
        </div>
      </section>

      <section aria-label="Search student offers" className="relative z-10 space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 w-5 h-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setVisible(PAGE_SIZE); }}
            placeholder="Search offers — try GitHub, Spotify, AI, free domain…"
            aria-label="Search student offers"
            className="w-full min-h-[52px] rounded-2xl border border-slate-300 bg-white py-3 pl-12 pr-4 text-base text-slate-900 placeholder:text-slate-400"
          />
        </div>
        <div className="flex flex-nowrap gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1 max-sm:[mask-image:linear-gradient(to_right,#000_88%,transparent)] max-sm:[-webkit-mask-image:linear-gradient(to_right,#000_88%,transparent)] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {['All', ...STUDENT_OFFER_CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => { setCategory(c); setVisible(PAGE_SIZE); }}
              aria-pressed={category === c}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${category === c ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="text-sm text-slate-500" role="status">
          Showing {shown.length} of {filtered.length} offers{category !== 'All' ? ` in ${category}` : ''}{query.trim() ? ` matching “${query.trim()}”` : ''}.
        </p>
      </section>

      {shown.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-bold text-slate-900">No offers found</p>
          <p className="mt-1 text-sm text-slate-600">Try a different search word or category.</p>
        </div>
      ) : (
        <section aria-label="Student offers list" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((o, i) => (
            <article key={`${o.slug}-${i}`} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start gap-3">
                <div aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-base font-black text-blue-800">
                  {o.name.replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase() || 'S'}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold leading-snug text-slate-900">{o.name}</h3>
                  <p className="text-xs font-semibold text-slate-500">{o.cat}{o.sub ? ` · ${o.sub}` : ''}{o.loc ? ` · ${o.loc}` : ''}</p>
                </div>
              </div>
              <p className="mt-3 font-semibold leading-6 text-blue-800">{o.offer}</p>
              {o.desc && <p className="mt-1 text-sm leading-6 text-slate-600">{o.desc}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {o.verified && <span className={`rounded-lg px-2 py-0.5 text-xs font-bold ${o.verified === 'Verified' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>{o.verified === 'Verified' ? '✓ Verified' : o.verified}</span>}
                {o.github && <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">GitHub Student Pack</span>}
                {o.urgency && <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">{o.urgency}</span>}
                {o.tags.map((t) => <span key={t} className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">{t}</span>)}
              </div>
              {(o.notes.length > 0 || o.disclaimer) && (
                <details className="mt-3 text-sm text-slate-600">
                  <summary className="min-h-[44px] cursor-pointer py-2 font-semibold text-slate-700">Important notes</summary>
                  <ul className="list-disc space-y-1 pl-5 leading-6">
                    {o.notes.map((n, j) => <li key={j}>{n}</li>)}
                  </ul>
                  {o.disclaimer && <p className="mt-2 leading-6 text-slate-500">{o.disclaimer}</p>}
                </details>
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {o.claim ? (
                  <a href={o.claim} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-800">
                    Claim offer <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <span className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-amber-50 px-4 py-2 text-center text-sm font-bold text-amber-800">Claim link unavailable — check provider site</span>
                )}
                {o.slug && (
                  <a href={`https://www.studentoffers.co/offer/${o.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-200">
                    Details
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {visible < filtered.length && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="min-h-[48px] rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-700"
          >
            Show more offers ({filtered.length - visible} remaining)
          </button>
        </div>
      )}

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-slate-900">Also free on MIHORA VU</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          <a href="/mcqs/" className="inline-flex min-h-[44px] items-center px-1 -mx-1 font-semibold text-blue-700 hover:underline">Demo Exam — 269,224 MCQs</a> ·{' '}
          <a href="/prep-hub/" className="inline-flex min-h-[44px] items-center px-1 -mx-1 font-semibold text-blue-700 hover:underline">Prep Hub solved packs</a> ·{' '}
          <a href="/past-papers/" className="inline-flex min-h-[44px] items-center px-1 -mx-1 font-semibold text-blue-700 hover:underline">Solved Past Papers</a> ·{' '}
          <a href="/handbook/" className="inline-flex min-h-[44px] items-center px-1 -mx-1 font-semibold text-blue-700 hover:underline">VU Handbook &amp; FAQs</a> ·{' '}
          <a href="/courses/" className="inline-flex min-h-[44px] items-center px-1 -mx-1 font-semibold text-blue-700 hover:underline">All 455 Courses</a> ·{' '}
          <a href="/blog/fully-funded-scholarships-2027-january-february-deadlines/" className="inline-flex min-h-[44px] items-center px-1 -mx-1 font-semibold text-blue-700 hover:underline">Fully funded scholarships 2027 deadlines</a> ·{' '}
          <a href="/blog/turkiye-burslari-2027-complete-guide/" className="inline-flex min-h-[44px] items-center px-1 -mx-1 font-semibold text-blue-700 hover:underline">Türkiye Bursları 2027 complete guide</a>
        </p>
      </section>

      <section aria-label="Student offers frequently asked questions" className="space-y-4">
        <h2 className="flex items-center gap-2 text-2xl font-black text-slate-900">
          <HelpCircle className="w-6 h-6 text-blue-700" /> Student Offers — FAQs
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {FAQS.map(([q, a]) => (
            <div key={q} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">{q}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">{a}</p>
            </div>
          ))}
        </div>
        <p className="text-sm leading-6 text-slate-500">
          Offer data last updated {STUDENT_OFFERS_SYNCED} using the independent third-party directory <a href="https://www.studentoffers.co/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center px-1 -mx-1 font-semibold text-blue-700 hover:underline">studentoffers.co</a> (not operated by MIHORA VU). Offers change — always verify price and eligibility on the official provider website before claiming or paying.
        </p>
      </section>
      <NextSteps
            className="mt-2"
            links={[
              { label: '🎯 Practice All Subject MCQs', desc: 'Demo Exam · 269,224 questions · 435 subjects', href: '/mcqs/', highlight: true, practiceSource: 'offers-next-steps' },
              { label: '🎓 VU Handbook & FAQs', desc: 'Rules, grading aur policies — official jawab', href: '/handbook/' },
              { label: '🧭 Study Guides', desc: 'Har subject ki midterm tayyari guide', href: '/study-guides/' },
              youtubeNextStep('offers-next-steps'),
            ]}
          />
    </div>
  );
};
