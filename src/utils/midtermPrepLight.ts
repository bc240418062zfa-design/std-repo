// Shell-safe midterm-prep helpers with NO data imports. The full index
// (src/utils/midtermPrep.ts, ~820 KB of JSON) loads only with the lazy
// prep/course/midterm routes — importing it from the app shell put the
// whole index into the homepage bundle (audit 25 Dec 2026). Pack/course
// counts live in generated src/utils/libraryStats.ts.
export function extractMidtermSlugFromPath(pathname: string): string | null {
  const clean = (pathname || '').split('?')[0].split('#')[0];
  const match = clean.match(/^\/midterm-prep\/(.+?)\/?$/i);
  if (!match || !match[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}
