// Recently-viewed + bookmarks, localStorage only (no account, no server).
// Retention Wave A (14 Dec 2026): a student who found CS201 today should
// not have to re-search tomorrow. Everything is guarded — private mode /
// quota errors silently no-op.

export interface SavedPage {
  path: string;
  title: string;
  kind: string;
  at: number;
}

const RECENT_KEY = 'mihora_recent_v1';
const BOOKMARK_KEY = 'mihora_bookmarks_v1';
export const RECENT_MAX = 8;
export const BOOKMARK_MAX = 24;

function read(key: string): SavedPage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is SavedPage =>
        p && typeof p.path === 'string' && typeof p.title === 'string',
    );
  } catch {
    return [];
  }
}

function write(key: string, pages: SavedPage[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(pages));
  } catch {
    // quota / private mode — retention nicety, never break the page
  }
}

export function getRecentlyViewed(): SavedPage[] {
  return read(RECENT_KEY);
}

export function recordRecentView(path: string, title: string, kind: string): void {
  const cleanPath = path.split('#')[0].split('?')[0];
  if (!cleanPath || cleanPath === '/') return;
  const cleanTitle = title.replace(/\s*\|\s*MIHORA.*$/i, '').trim() || cleanPath;
  const rest = read(RECENT_KEY).filter((p) => p.path !== cleanPath);
  write(RECENT_KEY, [{ path: cleanPath, title: cleanTitle, kind, at: Date.now() }, ...rest].slice(0, RECENT_MAX));
}

export function clearRecentlyViewed(): void {
  write(RECENT_KEY, []);
}

export function getBookmarks(): SavedPage[] {
  return read(BOOKMARK_KEY);
}

export function isBookmarked(path: string): boolean {
  const cleanPath = path.split('#')[0].split('?')[0];
  return read(BOOKMARK_KEY).some((p) => p.path === cleanPath);
}

/** Returns the new bookmarked state. */
export function toggleBookmark(path: string, title: string, kind: string): boolean {
  const cleanPath = path.split('#')[0].split('?')[0];
  const current = read(BOOKMARK_KEY);
  if (current.some((p) => p.path === cleanPath)) {
    write(BOOKMARK_KEY, current.filter((p) => p.path !== cleanPath));
    return false;
  }
  const cleanTitle = title.replace(/\s*\|\s*MIHORA.*$/i, '').trim() || cleanPath;
  write(BOOKMARK_KEY, [{ path: cleanPath, title: cleanTitle, kind, at: Date.now() }, ...current].slice(0, BOOKMARK_MAX));
  return true;
}
