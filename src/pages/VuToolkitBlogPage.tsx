import React from 'react';
import { ArrowLeft, CalendarDays, ShieldCheck } from 'lucide-react';
import { VU_TOOLKIT_BLOG, VU_TOOLKIT_BLOG_MARKDOWN } from '../data/vuToolkitBlog';
import { InlineToken, parseInline, parseMarkdownBlocks } from '../utils/markdown';

interface VuToolkitBlogPageProps {
  onNavigateBlog?: () => void;
}

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const renderInline = (text: string): React.ReactNode =>
  parseInline(text).map((token: InlineToken, index: number) => {
    if (token.type === 'link') {
      return (
        <a
          key={index}
          href={token.href}
          target="_blank"
          rel="noopener noreferrer"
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
        <code
          key={index}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-800 dark:bg-white/10 dark:text-slate-100"
        >
          {token.text}
        </code>
      );
    }
    return <React.Fragment key={index}>{token.text}</React.Fragment>;
  });

/**
 * Blog post 2: Is VU Toolkit Safe, Legal and Ethical?
 * (/blog/is-vu-toolkit-safe-legal-ethical/). Article words come verbatim
 * from src/data/vuToolkitBlog.ts — the same markdown the prerenderer
 * renders — so the visible page, prerendered HTML and
 * BlogPosting/FAQPage schema always agree.
 */
export const VuToolkitBlogPage: React.FC<VuToolkitBlogPageProps> = ({ onNavigateBlog }) => {
  const blocks = parseMarkdownBlocks(VU_TOOLKIT_BLOG_MARKDOWN);

  const blogClick = (event: React.MouseEvent) => {
    if (onNavigateBlog) {
      event.preventDefault();
      onNavigateBlog();
    }
  };

  return (
    <article className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      <div className="grid gap-10 xl:grid-cols-[minmax(0,780px)_300px] xl:justify-between">
      <div className="mx-auto w-full min-w-0 max-w-[780px] xl:mx-0">
      <header>
        <p className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-sm font-bold text-[#1D4ED8] dark:bg-blue-400/15 dark:text-blue-300">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {VU_TOOLKIT_BLOG.category}
        </p>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <time dateTime={VU_TOOLKIT_BLOG.datePublished}>27 December 2026</time>
          </span>
          <span aria-hidden="true">·</span>
          <span>{VU_TOOLKIT_BLOG.author}</span>
        </p>
      </header>

      {blocks.map((block, index) => {
        if (block.type === 'image') {
          return (
            <figure key={index} className="mt-6">
              <img
                src={block.src}
                alt={block.alt}
                loading="lazy"
                className="mx-auto h-auto max-w-full rounded-2xl border border-[#E5E0D5] dark:border-white/10"
              />
            </figure>
          );
        }
        if (block.type === 'heading') {
          if (block.level === 1) {
            return (
              <h1
                key={index}
                className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl"
              >
                {renderInline(block.text)}
              </h1>
            );
          }
          if (block.level === 2) {
            return (
              <h2
                key={index}
                id={slugify(block.text)}
                className="mt-9 scroll-mt-24 text-[22px] sm:mt-12 sm:text-2xl font-extrabold leading-snug text-slate-900 dark:text-white"
              >
                {renderInline(block.text)}
              </h2>
            );
          }
          return (
            <h3
              key={index}
              id={slugify(block.text)}
              className="mt-8 scroll-mt-24 text-xl font-extrabold leading-snug text-slate-900 dark:text-white"
            >
              {renderInline(block.text)}
            </h3>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={index} className="mt-4 list-disc space-y-2 pl-6 marker:text-[#1D4ED8]">
              {block.items.map((item) => (
                <li
                  key={item.slice(0, 60)}
                  className="text-base leading-8 text-slate-700 dark:text-slate-200"
                >
                  {renderInline(item)}
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === 'ordered-list') {
          return (<ol key={index} className="mt-3 list-decimal space-y-2 pl-6 text-base leading-8 text-slate-700 dark:text-slate-200">{block.items.map((item, i) => (<li key={i}>{renderInline(item)}</li>))}</ol>);
        }
        if (block.type === 'blockquote') {
          return (<blockquote key={index} className="mt-4 border-l-4 border-[#1D4ED8] bg-slate-50 px-4 py-3 text-base leading-8 text-slate-700 dark:bg-white/5 dark:text-slate-200">{renderInline(block.text)}</blockquote>);
        }
        if (block.type === 'table') {
          return (
            <div
              key={index}
              className="mt-5 overflow-x-auto rounded-2xl border border-[#E5E0D5] dark:border-white/10"
            >
              <table className="w-full min-w-[520px] border-collapse text-left text-base">
                <thead>
                  <tr className="bg-slate-50 dark:bg-white/5">
                    {block.header.map((cell) => (
                      <th
                        key={cell}
                        scope="col"
                        className="border-b border-[#E5E0D5] px-4 py-3 font-extrabold text-slate-900 dark:border-white/10 dark:text-white"
                      >
                        {renderInline(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="bg-white dark:bg-transparent">
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className="border-b border-[#E5E0D5] px-4 py-3 align-top leading-7 text-slate-700 last:border-b-0 dark:border-white/10 dark:text-slate-200"
                        >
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
          <p
            key={index}
            className="mt-4 text-base leading-7 text-slate-700 dark:text-slate-200 sm:mt-5 sm:text-lg sm:leading-8"
          >
            {renderInline(block.text)}
          </p>
        );
      })}

      <nav aria-label="Related reading" className="mt-12 rounded-2xl border border-[#E5E0D5] bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Related reading</h2>
        <ul className="mt-3 space-y-2 text-base leading-7">
          <li><a href="/assignments/assignment-2-fall-2026-guide/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">VU Assignment 2 Fall 2026 guide — apna kaam apne alfaaz mein</a></li>
          <li><a href="/security/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">Privacy, security and resource safety for VU students</a></li>
          <li><a href="/prep-hub/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">Prep Hub — exam preparation packs</a></li>
          <li><a href="/mcqs/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">Demo Exam — practise MCQs the honest way</a></li>
          <li><a href="/blog/fully-funded-scholarships-2027-january-february-deadlines/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">Fully funded scholarships 2027 deadline calendar</a></li>
        </ul>
      </nav>
      <p className="mt-8">
        <a
          href="/blog/"
          onClick={blogClick}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#1D4ED8] px-5 py-3 text-base font-bold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8] hover:text-white dark:border-blue-400 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Tamam blog posts
        </a>
      </p>
      </div>
      <aside className="hidden xl:block">
        <div className="sticky top-28 space-y-5">
          <nav aria-label="Article contents" className="rounded-3xl border border-[#E5E0D5] bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
            <p className="text-sm font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">In this article</p>
            <ul className="mt-3 space-y-2">
              {blocks.flatMap((b) => (b.type === 'heading' && b.level === 2 ? [b] : [])).map((b) => (
                <li key={b.text}>
                  <a href={`#${slugify(b.text)}`} className="text-sm font-semibold leading-6 text-slate-700 underline-offset-2 hover:text-[#1D4ED8] hover:underline dark:text-slate-200 dark:hover:text-blue-300">{b.text}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="rounded-3xl border border-[#E5E0D5] p-5 dark:border-white/10">
            <p className="text-base font-extrabold text-slate-900 dark:text-white">More from the blog</p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Current assignment guides and study tips for Virtual University students.</p>
            <a href="/blog/" onClick={blogClick} className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500">Tamam blog posts</a>
          </div>
        </div>
      </aside>
      </div>
    </article>
  );
};
