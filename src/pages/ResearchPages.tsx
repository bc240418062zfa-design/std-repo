import React from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, FlaskConical } from 'lucide-react';
import {
  RESEARCH_FAQS,
  RESEARCH_PAPERS,
  ResearchPaper,
} from '../data/research';
import { InlineToken, parseInline, parseMarkdownBlocks } from '../utils/markdown';

const slugify = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const renderInline = (text: string): React.ReactNode =>
  parseInline(text).map((token: InlineToken, index: number) => {
    if (token.type === 'link') {
      const internal = token.href.startsWith('https://study.mihora.tech');
      return (
        <a
          key={index}
          href={token.href}
          {...(internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
          className="font-semibold text-[#1D4ED8] underline decoration-[#1D4ED8]/40 underline-offset-2 transition-colors hover:text-[#1E40AF] dark:text-blue-300 dark:hover:text-blue-200"
        >
          {token.text}
        </a>
      );
    }
    if (token.type === 'bold') return <strong key={index}>{token.text}</strong>;
    if (token.type === 'italic') return <em key={index}>{token.text}</em>;
    if (token.type === 'code') {
      return (
        <code key={index} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-800 dark:bg-white/10 dark:text-slate-100">
          {token.text}
        </code>
      );
    }
    return <React.Fragment key={index}>{token.text}</React.Fragment>;
  });

/**
 * Research hub (/research/) — canonical home of MIHORA research papers
 * (28 Dec 2026). White, simple list matching the blog hub; paper data
 * from src/data/research.ts, the same module the prerenderer uses.
 */
export const ResearchHubPage: React.FC<{ onOpenPaper?: (slug: string) => void }> = ({ onOpenPaper }) => {
  const paperClick = (slug: string) => (event: React.MouseEvent) => {
    if (onOpenPaper) {
      event.preventDefault();
      onOpenPaper(slug);
    }
  };
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <p className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-sm font-bold text-[#1D4ED8] dark:bg-blue-400/15 dark:text-blue-300">
        <FlaskConical className="h-4 w-4" aria-hidden="true" />
        MIHORA Research
      </p>
      <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        Research, measured before claimed
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
        Detailed research papers by Muhammad Matti Ul Hasnain, independent researcher and
        founder-engineer of MIHORA. Every number is measured from primary data, every method is
        stated in full, and limitations are named plainly. Nothing here is presented as peer
        reviewed unless it is.
      </p>

      <ul className="mt-10 divide-y divide-[#E5E0D5] dark:divide-white/10">
        {RESEARCH_PAPERS.map((paper) => (
          <li key={paper.slug} className="py-7 first:pt-0">
            <article>
              <p className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {paper.category} · <time dateTime={paper.datePublished}>28 December 2026</time> ·
                Version {paper.version} · {paper.wordCount.toLocaleString()} words · Not peer reviewed
              </p>
              <h2 className="mt-2 text-xl font-extrabold leading-snug text-slate-900 dark:text-white sm:text-2xl">
                <a href={paper.canonicalPath} onClick={paperClick(paper.slug)} className="transition-colors hover:text-[#1D4ED8] dark:hover:text-blue-300">
                  {paper.h1}
                </a>
              </h2>
              <p className="mt-2 max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300">
                {paper.description}
              </p>
              <p className="mt-3">
                <a href={paper.canonicalPath} onClick={paperClick(paper.slug)} className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-bold text-[#1D4ED8] transition-colors hover:text-[#1E40AF] dark:text-blue-300 dark:hover:text-blue-200">
                  Read the paper
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </a>
              </p>
            </article>
          </li>
        ))}
      </ul>

      <section aria-labelledby="research-faq" className="mt-12 max-w-3xl">
        <h2 id="research-faq" className="text-2xl font-extrabold text-slate-900 dark:text-white">
          About this research
        </h2>
        {RESEARCH_FAQS.map((faq) => (
          <div key={faq.question} className="mt-6">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{faq.question}</h3>
            <p className="mt-1 text-base leading-8 text-slate-600 dark:text-slate-300">{faq.answer}</p>
          </div>
        ))}
      </section>

      <p className="mt-10 max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300">
        <strong className="text-slate-900 dark:text-white">AI-assistance disclosure:</strong> these
        papers were drafted with AI assistance under the author&rsquo;s direction, from primary
        data and evidence stated in each paper. Related reading:{' '}
        <a href="/blog/is-vu-toolkit-safe-legal-ethical/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">
          Is VU Toolkit safe, legal and ethical?
        </a>{' '}
        ·{' '}
        <a href="/blog/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">
          MIHORA VU Study Blog
        </a>{' '}
        ·{' '}
        <a href="/mcqs/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">
          Demo Exam
        </a>
      </p>
    </div>
  );
};

/**
 * One research paper (/research/<slug>/). Words verbatim from
 * src/data/research.ts — the same markdown the prerenderer renders —
 * so visible page, prerendered HTML and ScholarlyArticle schema agree.
 */
export const ResearchPaperPage: React.FC<{
  paper: ResearchPaper;
  markdown: string;
  onNavigateResearch?: () => void;
}> = ({ paper, markdown, onNavigateResearch }) => {
  const blocks = parseMarkdownBlocks(markdown);
  const other = RESEARCH_PAPERS.find((p) => p.slug !== paper.slug);
  const hubClick = (event: React.MouseEvent) => {
    if (onNavigateResearch) {
      event.preventDefault();
      onNavigateResearch();
    }
  };

  return (
    <article className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      <div className="grid gap-10 xl:grid-cols-[minmax(0,780px)_300px] xl:justify-between">
        <div className="mx-auto w-full min-w-0 max-w-[780px] xl:mx-0">
          <header>
            <p className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-sm font-bold text-[#1D4ED8] dark:bg-blue-400/15 dark:text-blue-300">
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              MIHORA Research · {paper.category} · Not peer reviewed
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                <time dateTime={paper.datePublished}>28 December 2026</time>
              </span>
              <span aria-hidden="true">·</span>
              <span>{paper.author}, independent researcher and founder-engineer of MIHORA</span>
              <span aria-hidden="true">·</span>
              <span>Version {paper.version}</span>
            </p>
            <p className="mt-4 rounded-2xl border border-[#E5E0D5] bg-slate-50 p-4 text-sm leading-7 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">AI-assistance disclosure:</strong>{' '}
              This paper was drafted with AI assistance under the author&rsquo;s direction, from
              the primary data and evidence stated in it. The author is responsible for the
              content; no AI-generated results, statistics, or references are presented as real.
            </p>
          </header>

          {blocks.map((block, index) => {
            if (block.type === 'image') {
              return (
                <figure key={index} className="mt-6">
                  <img src={block.src} alt={block.alt} loading="lazy" className="mx-auto h-auto max-w-full rounded-2xl border border-[#E5E0D5] dark:border-white/10" />
                </figure>
              );
            }
            if (block.type === 'heading') {
              if (block.level === 1) {
                return (
                  <h1 key={index} className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    {renderInline(block.text)}
                  </h1>
                );
              }
              if (block.level === 2) {
                return (
                  <h2 key={index} id={slugify(block.text)} className="mt-9 scroll-mt-24 text-[22px] font-extrabold leading-snug text-slate-900 dark:text-white sm:mt-12 sm:text-2xl">
                    {renderInline(block.text)}
                  </h2>
                );
              }
              return (
                <h3 key={index} id={slugify(block.text)} className="mt-8 scroll-mt-24 text-xl font-extrabold leading-snug text-slate-900 dark:text-white">
                  {renderInline(block.text)}
                </h3>
              );
            }
            if (block.type === 'list') {
              return (
                <ul key={index} className="mt-4 list-disc space-y-2 pl-6 marker:text-[#1D4ED8]">
                  {block.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="text-base leading-8 text-slate-700 dark:text-slate-200">
                      {renderInline(item)}
                    </li>
                  ))}
                </ul>
              );
            }
            if (block.type === 'table') {
              return (
                <div key={index} className="mt-5 overflow-x-auto rounded-2xl border border-[#E5E0D5] bg-white dark:border-white/10 dark:bg-transparent">
                  <table className="w-full min-w-[520px] border-collapse text-left text-base">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-white/5">
                        {block.header.map((cell, cellIndex) => (
                          <th key={cellIndex} scope="col" className="border-b border-[#E5E0D5] px-4 py-3 font-extrabold text-slate-900 dark:border-white/10 dark:text-white">
                            {renderInline(cell)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rowIndex) => (
                        <tr key={rowIndex} className="bg-white dark:bg-transparent">
                          {row.map((cell, cellIndex) => (
                            <td key={cellIndex} className="border-b border-[#E5E0D5] px-4 py-3 align-top leading-7 text-slate-700 last:border-b-0 dark:border-white/10 dark:text-slate-200">
                              {renderInline(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }
            return (
              <p key={index} className="mt-4 text-base leading-7 text-slate-700 dark:text-slate-200 sm:mt-5 sm:text-lg sm:leading-8">
                {renderInline(block.text)}
              </p>
            );
          })}

          <nav aria-label="Related reading" className="mt-12 rounded-2xl border border-[#E5E0D5] bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Related reading</h2>
            <ul className="mt-3 space-y-2 text-base leading-7">
              {other && (
                <li>
                  <a href={other.canonicalPath} className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">
                    {other.h1}
                  </a>
                </li>
              )}
              <li><a href="/research/" onClick={hubClick} className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">All MIHORA research papers</a></li>
              <li><a href="/blog/is-vu-toolkit-safe-legal-ethical/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">Is VU Toolkit safe, legal and ethical? (public summary)</a></li>
              <li><a href="/blog/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">MIHORA VU Study Blog</a></li>
              <li><a href="/mcqs/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">Demo Exam — practise MCQs</a></li>
            </ul>
          </nav>
          <p className="mt-8">
            <a href="/research/" onClick={hubClick} className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#1D4ED8] px-5 py-3 text-base font-bold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8] hover:text-white dark:border-blue-400 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              All research papers
            </a>
          </p>
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-28 space-y-5">
            <nav aria-label="Paper contents" className="max-h-[70vh] overflow-y-auto rounded-3xl border border-[#E5E0D5] bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
              <p className="text-sm font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">In this paper</p>
              <ul className="mt-3 space-y-2">
                {blocks.flatMap((b) => (b.type === 'heading' && b.level === 2 ? [b] : [])).map((b) => (
                  <li key={b.text}>
                    <a href={`#${slugify(b.text)}`} className="text-sm font-semibold leading-6 text-slate-700 underline-offset-2 hover:text-[#1D4ED8] hover:underline dark:text-slate-200 dark:hover:text-blue-300">
                      {b.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="rounded-3xl border border-[#E5E0D5] p-5 dark:border-white/10">
              <p className="text-base font-extrabold text-slate-900 dark:text-white">MIHORA Research</p>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Detailed papers, measured before claimed — canonical versions live here on
                study.mihora.tech.
              </p>
              <a href="/research/" onClick={hubClick} className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500">
                All research papers
              </a>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
};
