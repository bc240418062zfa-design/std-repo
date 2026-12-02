// Tiny guarded wrappers around the global gtag() function so tracking
// calls never throw when Analytics is blocked or not yet loaded.

type GtagFn = (...args: unknown[]) => void;

function getGtag(): GtagFn | null {
  if (typeof window === 'undefined') return null;
  const fn = (window as unknown as { gtag?: unknown }).gtag;
  return typeof fn === 'function' ? (fn as GtagFn) : null;
}

// GA4 enhanced measurement never fires form_submit for the site's forms:
// both are handled in JavaScript (preventDefault + in-page search), and
// Analytics recorded 96 form_start with 0 form_submit in 28 days
// (Nov 4 – Dec 1, 2026). Send it explicitly so the metric is truthful.
export function trackFormSubmit(formName: string): void {
  getGtag()?.('event', 'form_submit', { form_name: formName });
}

// GA4's recommended on-site search event. Enhanced measurement's
// view_search_results never fires here either — the search filters live
// and never puts ?q= in the URL — so search behaviour was invisible in
// Analytics. Fired on form submit only (suggestion clicks navigate
// directly and are already tracked as page_views).
export function trackSearch(searchTerm: string): void {
  const term = searchTerm.trim();
  if (!term) return;
  getGtag()?.('event', 'search', { search_term: term });
}
