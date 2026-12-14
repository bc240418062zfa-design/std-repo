import React, { useEffect, useState } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Check, Copy, History, Share2, Trash2 } from 'lucide-react';
import { trackPracticeMcqsClick, trackShareClick, trackYoutubeClick } from '../utils/analytics';
import {
  SavedPage,
  clearRecentlyViewed,
  getBookmarks,
  getRecentlyViewed,
  isBookmarked,
  toggleBookmark,
} from '../utils/recentlyViewed';

// Retention Wave A (14 Dec 2026, missed-audit P0s): share buttons,
// bookmarks, recently-viewed "Continue" strip, next-step blocks.
// Compact + phone-friendly (44px targets), no data words altered.

// ---------------------------------------------------------------- share
interface ShareButtonsProps {
  /** Human title used in the share text, e.g. "CS201 Midterm Reviews". */
  title: string;
  /** Analytics page type: mcq | review | guide | subject | doc. */
  pageType: string;
  /** Defaults to the current URL. */
  url?: string;
  className?: string;
}

export const ShareButtons: React.FC<ShareButtonsProps> = ({ title, pageType, url, className = '' }) => {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const shareUrl = url ?? (typeof window !== 'undefined' ? window.location.href.split('#')[0] : '');
  const path = typeof window !== 'undefined' ? window.location.pathname : '';

  useEffect(() => { setSaved(isBookmarked(path)); }, [path]);

  const shareText = `${title} — MIHORA VU Study (free)`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;

  const copyLink = async (method: 'copy' | 'native-fallback') => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked — button simply does nothing */ }
    trackShareClick(method, pageType);
  };

  const nativeShare = async () => {
    const nav = navigator as Navigator & { share?: (d: { title: string; text: string; url: string }) => Promise<void> };
    if (typeof nav.share === 'function') {
      try {
        await nav.share({ title, text: shareText, url: shareUrl });
        trackShareClick('native', pageType);
        return;
      } catch { return; /* user dismissed the sheet */ }
    }
    await copyLink('native-fallback');
  };

  const btn =
    'inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-bold text-slate-800 shadow-sm transition hover:border-blue-300 hover:text-blue-800 cursor-pointer';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} aria-label="Share this page">
      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Share</span>
      <button type="button" onClick={nativeShare} className={btn}>
        <Share2 className="h-4 w-4 text-blue-700" aria-hidden="true" /> Share
      </button>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackShareClick('whatsapp', pageType)}
        className={`${btn} border-emerald-200 text-emerald-800 hover:border-emerald-400 hover:text-emerald-900`}
      >
        {/* WhatsApp glyph drawn inline — lucide has no brand icons */}
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-emerald-600" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.9-4.45 9.9-9.91C21.94 6.45 17.5 2 12.04 2zm0 18.13a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-2-1.23-.73-.66-1.23-1.47-1.37-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28z"/></svg>
        WhatsApp
      </a>
      <button type="button" onClick={() => copyLink('copy')} className={btn} aria-live="polite">
        {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4 text-blue-700" aria-hidden="true" />}
        {copied ? 'Copied!' : 'Copy link'}
      </button>
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => setSaved(toggleBookmark(path, title, pageType))}
        className={`${btn} ${saved ? 'border-amber-300 bg-amber-50 text-amber-900' : ''}`}
      >
        {saved ? <BookmarkCheck className="h-4 w-4 text-amber-600" aria-hidden="true" /> : <Bookmark className="h-4 w-4 text-blue-700" aria-hidden="true" />}
        {saved ? 'Saved' : 'Save'}
      </button>
    </div>
  );
};

// ------------------------------------------------------------ next steps
export interface NextStepLink {
  label: string;
  desc?: string;
  href: string;
  onClick?: (e: React.MouseEvent) => void;
  highlight?: boolean;
  /** Fire practice_mcqs_click with this source when clicked. */
  practiceSource?: string;
  /** Open in a new tab (external destinations like YouTube). */
  external?: boolean;
  /** Fire youtube_click with this source when clicked. */
  youtubeSource?: string;
}

/** The user's YouTube channel — single source for every placement. */
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@StudywithMT29';

export const youtubeNextStep = (source: string): NextStepLink => ({
  label: '▶️ Study with MT — YouTube',
  desc: 'Video lectures & paper guidance — @StudywithMT29',
  href: YOUTUBE_CHANNEL_URL,
  external: true,
  youtubeSource: source,
});

export const NextSteps: React.FC<{ heading?: string; links: NextStepLink[]; className?: string }> = ({
  heading = 'Agla step — yahan se aage barhein',
  links,
  className = '',
}) => {
  if (links.length === 0) return null;
  return (
    <section aria-label={heading} className={`rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">{heading}</h2>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {links.map((link) => (
          <a
            key={`${link.href}-${link.label}`}
            href={link.href}
            {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            onClick={(e) => {
              if (link.practiceSource) trackPracticeMcqsClick(link.practiceSource);
              if (link.youtubeSource) trackYoutubeClick(link.youtubeSource);
              link.onClick?.(e);
            }}
            className={
              link.highlight
                ? 'group flex min-h-[56px] items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-600 to-amber-500 px-4 py-3 text-white shadow-md ring-2 ring-amber-300/70 transition hover:brightness-110'
                : 'group flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 transition hover:border-blue-300 hover:bg-blue-50'
            }
          >
            <span className="min-w-0">
              <span className={`block truncate text-sm font-extrabold ${link.highlight ? 'text-white' : 'text-slate-900'}`}>{link.label}</span>
              {link.desc && (
                <span className={`block truncate text-xs font-semibold ${link.highlight ? 'text-blue-100' : 'text-slate-500'}`}>{link.desc}</span>
              )}
            </span>
            <ArrowRight className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${link.highlight ? 'text-amber-200' : 'text-blue-700'}`} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
};

// ------------------------------------------------------- continue strip
const KIND_LABEL: Record<string, string> = {
  mcq: 'MCQs', review: 'Reviews', guide: 'Study Guide', subject: 'Subject',
  doc: 'Notes', 'prep-hub': 'Prep Hub', course: 'Course', page: 'Page',
};

export const ContinueStrip: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [recent, setRecent] = useState<SavedPage[]>([]);
  const [bookmarks, setBookmarks] = useState<SavedPage[]>([]);

  useEffect(() => {
    setRecent(getRecentlyViewed());
    setBookmarks(getBookmarks());
  }, []);

  if (recent.length === 0 && bookmarks.length === 0) return null;

  const chip = (p: SavedPage, saved: boolean) => (
    <a
      key={`${saved ? 'b' : 'r'}-${p.path}`}
      href={p.path}
      className="group flex min-h-[52px] shrink-0 items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 shadow-sm transition hover:border-blue-300 hover:shadow"
    >
      {saved
        ? <BookmarkCheck className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        : <History className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />}
      <span className="min-w-0">
        <span className="block max-w-[220px] truncate text-[13px] font-extrabold text-slate-900">{p.title}</span>
        <span className="block text-[11px] font-semibold text-slate-500">{KIND_LABEL[p.kind] ?? 'Page'}{saved ? ' · Saved' : ''}</span>
      </span>
    </a>
  );

  return (
    <section aria-label="Continue where you left off" className={className}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 sm:text-lg">
          <History className="h-5 w-5 text-blue-700" aria-hidden="true" />
          Continue — jahan chhoda tha
        </h2>
        {recent.length > 0 && (
          <button
            type="button"
            onClick={() => { clearRecentlyViewed(); setRecent([]); }}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2 text-xs font-bold text-slate-500 transition hover:text-red-700 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear
          </button>
        )}
      </div>
      <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch]">
        {bookmarks.map((p) => chip(p, true))}
        {recent.filter((p) => !bookmarks.some((b) => b.path === p.path)).map((p) => chip(p, false))}
      </div>
    </section>
  );
};
