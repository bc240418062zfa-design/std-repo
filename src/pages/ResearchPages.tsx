import React from 'react';
import { ArrowRight, BookOpenCheck, CalendarDays, FlaskConical } from 'lucide-react';
import { RESEARCH_AUTHOR, RESEARCH_PAPERS, ResearchPaper } from '../data/researchPapers';
import { InlineToken, parseInline, parseMarkdownBlocks } from '../utils/markdown';

const slugify = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const renderInline = (text: string): React.ReactNode =>
  parseInline(text).map((token: InlineToken, index: number) => {
    if (token.type === 'link') {
      const external = !token.href.includes('study.mihora.tech');
      return (
        <a key={index} href={token.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="font-semibold text-[#1D4ED8] underline decoration-[#1D4ED8]/40 underline-offset-2 hover:text-[#1E40AF]">
          {token.text}
        </a>
      );
    }
    if (token.type === 'bold') return <strong key={index}>{token.text}</strong>;
    if (token.type === 'italic') return <em key={index}>{token.text}</em>;
    if (token.type === 'code')
      return <code key={index} className="break-all rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-slate-800">{token.text}</code>;
    return <React.Fragment key={index}>{token.text}</React.Fragment>;
  });

export const ResearchHubPage: React.FC<{ onOpenPaper?: (slug: string) => void }> = ({ onOpenPaper }) => (
  <div className="w-full bg-white text-slate-900">
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      <p className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-sm font-bold text-[#1D4ED8]">
        <FlaskConical className="h-4 w-4" aria-hidden="true" /> Independent research
      </p>
      <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">Research</h1>
      <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
        Detailed, evidence-first studies by {RESEARCH_AUTHOR.name}, {RESEARCH_AUTHOR.role}. These are
        independent research papers — not official Virtual University publications, and not peer reviewed.
        Every claim is tied to measured data, stated methods and named limitations.
      </p>
      <ul className="mt-10 divide-y divide-slate-200">
        {RESEARCH_PAPERS.map((paper) => (
          <li key={paper.slug} className="py-8 first:pt-2">
            <article>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  <time dateTime={paper.datePublished}>28 December 2026</time>
                </span>
                <span aria-hidden="true">·</span><span>Version {paper.version}</span>
                <span aria-hidden="true">·</span><span>{paper.wordCount.toLocaleString()} words</span>
              </p>
              <h2 className="mt-3 text-xl font-extrabold leading-snug sm:text-2xl">
                <a href={paper.canonicalPath}
                  onClick={(e) => { if (onOpenPaper) { e.preventDefault(); onOpenPaper(paper.slug); } }}
                  className="transition-colors hover:text-[#1D4ED8]">{paper.title}</a>
              </h2>
              <p className="mt-2 max-w-3xl text-base leading-8 text-slate-600">{paper.description}</p>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                {RESEARCH_AUTHOR.name} — independent researcher
              </p>
              <a href={paper.canonicalPath}
                onClick={(e) => { if (onOpenPaper) { e.preventDefault(); onOpenPaper(paper.slug); } }}
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-base font-bold text-[#1D4ED8] hover:text-[#1E40AF]">
                Read the full paper <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </article>
          </li>
        ))}
      </ul>
      <nav aria-label="Related reading" className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="text-lg font-extrabold">Related reading</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 leading-8 text-slate-700">
          <li><a className="font-bold text-[#1D4ED8]" href="/blog/is-vu-toolkit-safe-legal-ethical/">Is VU Toolkit safe, legal and ethical? — public summary</a></li>
          <li><a className="font-bold text-[#1D4ED8]" href="/mcqs/">Demo Exam — practise MCQs</a></li>
          <li><a className="font-bold text-[#1D4ED8]" href="/subjective/">Subjective Bank — solved questions</a></li>
          <li><a className="font-bold text-[#1D4ED8]" href="/blog/">MIHORA VU Study Blog</a></li>
        </ul>
      </nav>
    </div>
  </div>
);

export const ResearchPaperPage: React.FC<{ paper: ResearchPaper; onNavigateResearch?: () => void }> = ({ paper, onNavigateResearch }) => {
  const blocks = parseMarkdownBlocks(paper.markdown);
  const toc = blocks.filter((b) => b.type === 'heading' && b.level === 2) as Array<{ type: 'heading'; level: 2; text: string }>;
  const other = RESEARCH_PAPERS.find((p) => p.slug !== paper.slug);
  return (
    <div className="w-full bg-white text-slate-900">
      <article className="mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <div className="grid gap-10 xl:grid-cols-[minmax(0,820px)_300px] xl:justify-between">
          <div className="mx-auto w-full min-w-0 max-w-[820px] xl:mx-0">
            <p className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-sm font-bold text-[#1D4ED8]">
              <BookOpenCheck className="h-4 w-4" aria-hidden="true" /> Scholarly article · not peer reviewed
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-slate-500">
              <span>{RESEARCH_AUTHOR.name} — independent researcher</span>
              <span aria-hidden="true">·</span>
              <time dateTime={paper.datePublished}>28 December 2026</time>
              <span aria-hidden="true">·</span><span>Version {paper.version}</span>
              <span aria-hidden="true">·</span><span>{paper.wordCount.toLocaleString()} words</span>
            </p>
            {blocks.map((block, index) => {
              if (block.type === 'heading') {
                if (block.level === 1)
                  return <h1 key={index} className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{renderInline(block.text)}</h1>;
                if (block.level === 2)
                  return <h2 key={index} id={slugify(block.text)} className="mt-10 scroll-mt-24 text-2xl font-extrabold leading-snug">{renderInline(block.text)}</h2>;
                return <h3 key={index} id={slugify(block.text)} className="mt-8 scroll-mt-24 text-xl font-extrabold leading-snug">{renderInline(block.text)}</h3>;
              }
              if (block.type === 'list')
                return <ul key={index} className="mt-3 list-disc space-y-2 pl-6 text-base leading-8 text-slate-700">{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ul>;
              if (block.type === 'ordered-list')
                return <ol key={index} className="mt-3 list-decimal space-y-2 pl-6 text-base leading-8 text-slate-700">{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ol>;
              if (block.type === 'blockquote')
                return <blockquote key={index} className="mt-4 overflow-x-auto border-l-4 border-[#1D4ED8] bg-slate-50 px-4 py-3 text-base leading-8 text-slate-700">{renderInline(block.text)}</blockquote>;
              if (block.type === 'table')
                return (
                  <div key={index} className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full min-w-[560px] border-collapse text-left text-[0.95rem]">
                      <thead><tr className="bg-slate-50">{block.header.map((cell, i) => <th key={i} scope="col" className="border-b border-slate-200 px-4 py-3 font-extrabold">{renderInline(cell)}</th>)}</tr></thead>
                      <tbody>{block.rows.map((row, r) => <tr key={r}>{row.map((cell, c) => <td key={c} className="border-b border-slate-200 px-4 py-3 align-top leading-7 text-slate-700">{renderInline(cell)}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                );
              if (block.type === 'image')
                return <figure key={index} className="mt-6"><img src={block.src} alt={block.alt} loading="lazy" className="h-auto max-w-full rounded-2xl border border-slate-200" /></figure>;
              return <p key={index} className="mt-4 text-base leading-8 text-slate-700 sm:text-[1.05rem]">{renderInline(block.text)}</p>;
            })}
            <nav aria-label="Related research" className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h2 className="text-lg font-extrabold">Related research</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 leading-8 text-slate-700">
                <li><a className="font-bold text-[#1D4ED8]" href="/research/" onClick={(e) => { if (onNavigateResearch) { e.preventDefault(); onNavigateResearch(); } }}>All MIHORA research papers</a></li>
                {other && <li><a className="font-bold text-[#1D4ED8]" href={other.canonicalPath}>{other.title}</a></li>}
                <li><a className="font-bold text-[#1D4ED8]" href="/blog/is-vu-toolkit-safe-legal-ethical/">Is VU Toolkit safe, legal and ethical?</a></li>
                <li><a className="font-bold text-[#1D4ED8]" href="/prep-hub/">Prep Hub</a> · <a className="font-bold text-[#1D4ED8]" href="/mcqs/">Demo Exam</a></li>
              </ul>
            </nav>
          </div>
          <aside className="hidden xl:block">
            <nav aria-label="Table of contents" className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-base font-extrabold">Contents</h2>
              <ol className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                {toc.map((h) => (
                  <li key={h.text}><a className="font-semibold hover:text-[#1D4ED8]" href={`#${slugify(h.text)}`}>{h.text}</a></li>
                ))}
              </ol>
            </nav>
          </aside>
        </div>
      </article>
    </div>
  );
};
