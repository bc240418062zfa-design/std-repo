import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '../data/blog';

interface BlogHubPageProps {
  onOpenPost?: (slug: string) => void;
  onNavigateAssignments?: () => void;
}

/**
 * Blog hub (/blog/) — simplest clean list: heading, one intro line,
 * then each post as a plain row. Post data comes from
 * src/data/blog.ts, the same module the prerenderer uses.
 */
export const BlogHubPage: React.FC<BlogHubPageProps> = ({ onOpenPost }) => {
  const postClick = (slug: string) => (event: React.MouseEvent) => {
    if (onOpenPost) {
      event.preventDefault();
      onOpenPost(slug);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        Blog
      </h1>
      <p className="mt-3 text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
        Virtual University students ke liye clear, practical guides — har post apni type ki,
        asaan alfaaz mein.
      </p>

      <p className="mt-5 text-base leading-8 text-slate-600 dark:text-slate-300">
        Start here: pehle{' '}
        <a href="/blog/is-vu-toolkit-safe-legal-ethical/" onClick={postClick('is-vu-toolkit-safe-legal-ethical')} className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">
          VU Toolkit safety, legality and ethics investigation
        </a>{' '}
        parhen, phir{' '}
        <a href="/blog/fully-funded-scholarships-2027-january-february-deadlines/" onClick={postClick('fully-funded-scholarships-2027-january-february-deadlines')} className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">
          fully funded scholarships 2027 deadline calendar
        </a>{' '}
        se apni applications plan karen.
      </p>

      <p className="mt-4 text-base leading-8 text-slate-600 dark:text-slate-300">
        Detailed studies alag section mein hain:{' '}
        <a href="/research/" className="font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">MIHORA Research — independent papers</a>.
      </p>
      <ul className="mt-10 divide-y divide-[#E5E0D5] dark:divide-white/10">
        {BLOG_POSTS.map((post) => (
          <li key={post.slug} className="py-7 first:pt-0">
            <article>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                <time dateTime={post.datePublished}>{post.datePublishedDisplay}</time>
                {' · '}
                {post.category}
              </p>
              <h2 className="mt-2 text-xl font-extrabold leading-snug text-slate-900 dark:text-white sm:text-2xl">
                <a
                  href={post.href}
                  onClick={postClick(post.slug)}
                  className="transition-colors hover:text-[#1D4ED8] dark:hover:text-blue-300"
                >
                  {post.title}
                </a>
              </h2>
              <p className="mt-2 text-base leading-8 text-slate-600 dark:text-slate-300">
                {post.description}
              </p>
              <p className="mt-3">
                <a
                  href={post.href}
                  onClick={postClick(post.slug)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-bold text-[#1D4ED8] transition-colors hover:text-[#1E40AF] dark:text-blue-300 dark:hover:text-blue-200"
                >
                  {post.cta}
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </a>
              </p>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
};
