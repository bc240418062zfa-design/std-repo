import React from 'react';
import { ArrowRight, BookOpen, CalendarDays, FileText, PenLine } from 'lucide-react';
import { BLOG_INTRO, BLOG_POSTS } from '../data/blog';

interface BlogHubPageProps {
  onOpenPost?: (slug: string) => void;
  onNavigateAssignments?: () => void;
}

/**
 * Blog hub (/blog/) — lists every published MIHORA VU Study blog
 * post. Post data comes from src/data/blog.ts, the same module the
 * prerenderer uses, so the visible page, prerendered HTML and
 * Blog/ItemList schema always agree.
 */
export const BlogHubPage: React.FC<BlogHubPageProps> = ({
  onOpenPost,
  onNavigateAssignments,
}) => {
  const postClick = (slug: string) => (event: React.MouseEvent) => {
    if (onOpenPost) {
      event.preventDefault();
      onOpenPost(slug);
    }
  };

  const assignmentsClick = (event: React.MouseEvent) => {
    if (onNavigateAssignments) {
      event.preventDefault();
      onNavigateAssignments();
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      <header className="max-w-3xl">
        <p className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-sm font-bold text-[#1D4ED8] dark:bg-blue-400/15 dark:text-blue-300">
          <PenLine className="h-4 w-4" aria-hidden="true" />
          MIHORA VU Study Blog
        </p>
        <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          VU Blog — Current Assignment Guides &amp; Study Tips
        </h1>
        {BLOG_INTRO.map((para) => (
          <p
            key={para.slice(0, 40)}
            className="mt-5 text-base leading-8 text-slate-700 dark:text-slate-200 sm:text-lg sm:leading-9"
          >
            {para}
          </p>
        ))}
      </header>

      <section aria-labelledby="blog-latest" className="mt-12">
        <h2
          id="blog-latest"
          className="flex items-center gap-2 text-2xl font-extrabold leading-snug text-slate-900 dark:text-white"
        >
          <BookOpen className="h-6 w-6 shrink-0 text-[#1D4ED8] dark:text-blue-300" aria-hidden="true" />
          Latest Posts
        </h2>

        <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:gap-6">
          {BLOG_POSTS.map((post) => (
            <li key={post.slug}>
              <article className="flex h-full flex-col rounded-3xl border border-[#E5E0D5] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:shadow-lg dark:border-white/10 dark:bg-white/5 dark:hover:border-blue-400 sm:p-7">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  <span className="rounded-lg bg-[#1D4ED8]/10 px-2.5 py-1 text-sm font-bold text-[#1D4ED8] dark:bg-blue-400/15 dark:text-blue-300">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    <time dateTime={post.datePublished}>{post.datePublishedDisplay}</time>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{post.author}</span>
                </p>
                <h3 className="mt-4 text-xl font-extrabold leading-snug text-slate-900 dark:text-white sm:text-2xl">
                  <a
                    href={post.href}
                    onClick={postClick(post.slug)}
                    className="transition-colors hover:text-[#1D4ED8] dark:hover:text-blue-300"
                  >
                    {post.title}
                  </a>
                </h3>
                <p className="mt-3 text-base leading-8 text-slate-600 dark:text-slate-300">
                  {post.description}
                </p>
                <p className="mt-3 text-sm font-bold text-slate-500 dark:text-slate-400">
                  {post.readingNote}
                </p>
                <p className="mt-auto pt-5">
                  <a
                    href={post.href}
                    onClick={postClick(post.slug)}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    {post.cta}
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </a>
                </p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="blog-studios"
        className="mt-12 rounded-3xl border border-[#E5E0D5] bg-slate-50 p-6 dark:border-white/10 dark:bg-white/5 sm:p-8"
      >
        <h2
          id="blog-studios"
          className="flex items-center gap-2 text-xl font-extrabold leading-snug text-slate-900 dark:text-white sm:text-2xl"
        >
          <FileText className="h-6 w-6 shrink-0 text-[#1D4ED8] dark:text-blue-300" aria-hidden="true" />
          Current Assignment Studios
        </h2>
        <p className="mt-3 text-base leading-8 text-slate-700 dark:text-slate-200">
          Blog guide parhne ke baad apne subject ka studio kholen: exact question parhen,
          verified sample se concept samjhen, aur apna final answer apne alfaaz mein
          tayyar karen.
        </p>
        <p className="mt-5">
          <a
            href="/assignments/"
            onClick={assignmentsClick}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#1D4ED8] px-5 py-3 text-base font-bold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8] hover:text-white dark:border-blue-400 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white"
          >
            Tamam studios: Assignments Hub
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </p>
      </section>
    </div>
  );
};
