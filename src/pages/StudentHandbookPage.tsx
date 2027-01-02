import React, { useEffect, useMemo, useState } from 'react';
import { HANDBOOK_UNIVERSITIES, buildHandbookJsonLd } from '../data/handbook';
import type { HandbookSection, UniversityHandbook } from '../data/handbook';

interface StudentHandbookPageProps {
  onNavigateToSimulator: () => void;
  onNavigateToCourses: () => void;
}

function sectionMatches(section: HandbookSection, q: string): boolean {
  if (!q) return true;
  const haystack = [
    section.title,
    section.directAnswer,
    ...section.points,
    ...(section.table ? section.table.rows.flat() : [])
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

const SectionBlock: React.FC<{ section: HandbookSection }> = ({ section }) => (
  <section id={section.id} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
    <h3 className="text-xl font-black leading-snug text-slate-900 sm:text-2xl">{section.title}</h3>
    <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Direct jawab</p>
      <p className="mt-1 text-base leading-7 text-slate-900">{section.directAnswer}</p>
    </div>
    <ul className="mt-4 list-disc space-y-2.5 pl-5 text-base leading-7 text-slate-700">
      {section.points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
    {section.table && (
      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-slate-900 text-white">
              {section.table.head.map((h) => (
                <th key={h} className="px-4 py-3 font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {section.table.rows.map((row) => (
              <tr key={row.join('|')} className="bg-white">
                {row.map((cell, i) => (
                  <td key={`${cell}-${i}`} className="px-4 py-3 align-top leading-6 text-slate-700">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    {section.links.length > 0 && (
      <p className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {section.links.map((link) => (
          <a
            key={link.href + link.label}
            href={link.href}
            {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="inline-flex min-h-[44px] items-center font-bold text-blue-700 underline-offset-2 hover:underline"
          >
            {link.label}
          </a>
        ))}
      </p>
    )}
  </section>
);

const UniversityBlock: React.FC<{ university: UniversityHandbook; query: string }> = ({ university, query }) => {
  const sections = university.sections.filter((s) => sectionMatches(s, query));
  const faqs = university.faqs.filter(
    (f) => !query || `${f.question} ${f.answer}`.toLowerCase().includes(query)
  );
  if (query && sections.length === 0 && faqs.length === 0) return null;
  return (
    <div id={university.anchor} className="scroll-mt-24 space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
          {university.name} ({university.shortName}) Handbook
        </h2>
        <p className="mt-2 text-sm font-semibold text-slate-500">
          Last updated: {university.lastUpdated}
        </p>
        <p className="mt-3 max-w-none text-base leading-7 text-slate-700">{university.intro}</p>
        <nav aria-label={`${university.shortName} handbook contents`} className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Is handbook mein</p>
          <ol className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {university.sections.map((section, i) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="inline-flex min-h-[44px] items-center text-sm font-semibold text-blue-700 underline-offset-2 hover:underline"
                >
                  {i + 1}. {section.title}
                </a>
              </li>
            ))}
            <li>
              <a
                href={`#${university.anchor}-faqs`}
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-blue-700 underline-offset-2 hover:underline"
              >
                Aam sawalat (FAQs)
              </a>
            </li>
          </ol>
        </nav>
      </div>

      {sections.map((section) => (
        <SectionBlock key={section.id} section={section} />
      ))}

      {faqs.length > 0 && (
        <section id={`${university.anchor}-faqs`} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h3 className="text-xl font-black text-slate-900 sm:text-2xl">
            {university.shortName} Aam Sawalat — FAQs
          </h3>
          <div className="mt-4 divide-y divide-slate-200">
            {faqs.map((faq) => (
              <details key={faq.id} className="group py-1">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 py-2 text-base font-bold text-slate-900">
                  <span>{faq.question}</span>
                  <span aria-hidden="true" className="shrink-0 text-blue-700 transition-transform group-open:rotate-180">▾</span>
                </summary>
                <p className="pb-2 text-base leading-7 text-slate-700">{faq.answer}</p>
                <p className="pb-3">
                  <a href={`#${faq.sectionId}`} className="inline-flex min-h-[44px] items-center text-sm font-bold text-blue-700 underline-offset-2 hover:underline">
                    Tafseel is section mein parhein
                  </a>
                </p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export const StudentHandbookPage: React.FC<StudentHandbookPageProps> = ({
  onNavigateToSimulator,
  onNavigateToCourses
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const query = searchQuery.trim().toLowerCase();
  const anyMatch = useMemo(
    () =>
      !query ||
      HANDBOOK_UNIVERSITIES.some(
        (u) =>
          u.sections.some((s) => sectionMatches(s, query)) ||
          u.faqs.some((f) => `${f.question} ${f.answer}`.toLowerCase().includes(query))
      ),
    [query]
  );

  // Ensure Article + FAQPage + BreadcrumbList structured data from the same
  // registry is present on SPA navigation (direct loads carry it prerendered).
  useEffect(() => {
    const nodes = buildHandbookJsonLd() as Array<Record<string, unknown>>;
    let script = document.getElementById('mihora-route-jsonld') as HTMLScriptElement | null;
    let created = false;
    if (!script) {
      script = document.createElement('script');
      script.id = 'mihora-route-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
      created = true;
    }
    const ours = new Set(nodes.map((n) => n['@id']));
    try {
      const existing = JSON.parse(script.textContent || '{}') as { '@graph'?: Array<Record<string, unknown>> };
      const graph = (existing['@graph'] || []).filter((n) => !ours.has(n['@id'] as string));
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': [...graph, ...nodes] });
    } catch {
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes });
    }
    return () => {
      if (!script) return;
      if (created) {
        script.remove();
        return;
      }
      try {
        const current = JSON.parse(script.textContent || '{}') as { '@graph'?: Array<Record<string, unknown>> };
        const graph = (current['@graph'] || []).filter((n) => !ours.has(n['@id'] as string));
        script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
      } catch {
        // Block already rewritten by seoManager; nothing to clean.
      }
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-7xl bg-white px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Student Handbook</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          University Student Handbook — Admission Se Degree Tak
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-700">
          Har university ka handbook apne section mein hai. Apni university chunein, phir table of
          contents se seedha apne sawal par jayein. Dates, fee aur rules ki final tasdeeq hamesha
          official university website se karein.
        </p>
        <nav aria-label="Universities" className="mt-5 flex flex-wrap gap-2">
          {HANDBOOK_UNIVERSITIES.map((u) => (
            <a
              key={u.id}
              href={`#${u.anchor}`}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800"
            >
              {u.name}
            </a>
          ))}
        </nav>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onNavigateToSimulator}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-900 hover:bg-slate-50"
          >
            Passing Marks Simulator
          </button>
          <button
            type="button"
            onClick={onNavigateToCourses}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-900 hover:bg-slate-50"
          >
            All Courses
          </button>
        </div>
        <label className="mt-6 block">
          <span className="text-sm font-bold text-slate-900">Handbook mein dhoondein</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Masalan: fee, datesheet, freeze, scholarship"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-200"
          />
        </label>
      </header>

      <div className="mt-6 space-y-10">
        {HANDBOOK_UNIVERSITIES.map((university) => (
          <UniversityBlock key={university.id} university={university} query={query} />
        ))}
        {!anyMatch && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-base font-bold text-slate-900">Is lafz par kuch nahi mila.</p>
            <p className="mt-1 text-sm text-slate-600">Dusra lafz try karein, masalan fee, exam ya degree.</p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800"
            >
              Search saaf karein
            </button>
          </div>
        )}
      </div>

      <footer className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-6 text-slate-700 sm:p-7">
        <p>
          <strong>Note:</strong> Ye guide samajhne ke liye hai aur kisi university ki official website
          nahi hai. Apply, pay aur submit hamesha official website se karein, aur har date, fee aur
          rule current official source se confirm karein.
        </p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
          <a href="/mcqs/" className="font-bold text-blue-700 hover:underline">MCQ practice</a>
          <a href="/prep-hub/" className="font-bold text-blue-700 hover:underline">Prep Hub</a>
          <a href="/gpa-calculator/" className="font-bold text-blue-700 hover:underline">GPA calculator</a>
          <a href="/assignments/" className="font-bold text-blue-700 hover:underline">Assignments Studio</a>
          <a href="/subjective/" className="font-bold text-blue-700 hover:underline">Subjective bank</a>
          <a href="/blog/" className="font-bold text-blue-700 hover:underline">Blog</a>
        </p>
      </footer>
    </div>
  );
};
