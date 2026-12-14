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

// ---- Retention Wave A events (14 Dec 2026) ----------------------------
// Bounce fixes are unmeasurable without click events. All guarded via
// getGtag() — silent no-op when Analytics is blocked/absent.

export function trackEvent(name: string, params: Record<string, string | number> = {}): void {
  getGtag()?.('event', name, params);
}

/** Practice MCQs / Demo Exam CTA clicks. source: nav | nav-drawer |
 *  nav-quick | mcq-banner | mcq-next-steps | review-next-steps |
 *  guide-next-steps | hero … */
export function trackPracticeMcqsClick(source: string): void {
  trackEvent('practice_mcqs_click', { source });
}

export function trackDownloadClick(course: string, format: string): void {
  trackEvent('download_click', { course, format });
}

export function trackExamStart(mode: string, subject: string): void {
  trackEvent('exam_start', { mode, subject });
}

export function trackExamFinish(mode: string, subject: string, attempted: number, total: number): void {
  trackEvent('exam_finish', { mode, subject, attempted, total });
}

export function trackReviewSubmit(subject: string): void {
  trackEvent('review_submit', { subject });
}

/** method: native | whatsapp | copy | native-fallback */
export function trackShareClick(method: string, pageType: string): void {
  trackEvent('share_click', { method, page_type: pageType });
}

/** YouTube channel (@StudywithMT29) clicks. source: hero | footer |
 *  <page>-next-steps … */
export function trackYoutubeClick(source: string): void {
  trackEvent('youtube_click', { source });
}

/** PWA install pill: shown | click | accepted | dismissed | ios-hint */
export function trackPwaInstall(action: string): void {
  trackEvent('pwa_install_click', { action });
}

/** Zero/weak-result searches, so real student typos drive synonyms. */
export function trackSearchNoResults(term: string, suggestion: string): void {
  trackEvent('search_no_results', { search_term: term, suggestion });
}
