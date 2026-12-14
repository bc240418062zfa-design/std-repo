import { useEffect, useState } from 'react';

// Student-submitted midterm reviews — Cloudflare Worker API.
//
// SINGLE PLACE TO CHANGE: live Worker origin (deployed 14 Dec 2026).
// Everything else in the site reads the base from here. If a custom
// domain (api.mihora.tech) is attached later, change only this line.
//
// Graceful by design: every call fails soft (null / empty). If the Worker
// is down, the site behaves exactly as before and all displayed counts
// stay at the built-in base below.
export const REVIEWS_API_BASE = 'https://mihora-midterm-reviews.hr-5aa.workers.dev';

// Built-in Fall 2026 reviews shipped with the site (public/midterm-reviews-data).
// Displayed total = BASE + approved student submissions, fetched at runtime.
export const BASE_REVIEWS_TOTAL = 1842;
export const BASE_REVIEWS_SUBJECTS = 260;

export interface ApprovedReview {
  id: number;
  subject: string;
  text: string;
  name: string | null;
  date: string | null;
  source: string;
}

export type ApprovedCounts = Record<string, number>;

const FETCH_TIMEOUT_MS = 6000;

async function fetchJson(path: string, init?: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`${REVIEWS_API_BASE}${path}`, {
      ...init,
      signal: controller.signal,
    });
    const data: unknown = await res.json().catch(() => null);
    return { __status: res.status, __ok: res.ok, data };
  } finally {
    window.clearTimeout(timer);
  }
}

function sanitizeCounts(raw: unknown): ApprovedCounts {
  const out: ApprovedCounts = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [code, value] of Object.entries(raw as Record<string, unknown>)) {
    const n = typeof value === 'number' ? value : Number(value);
    if (/^[A-Z]{2,4}\d{3}[A-Z]?$/.test(code) && Number.isFinite(n) && n > 0) {
      out[code] = Math.floor(n);
    }
  }
  return out;
}

// --- Approved counts: one cached fetch shared by every component ---------
let countsCache: ApprovedCounts | null = null;
let countsPromise: Promise<ApprovedCounts> | null = null;
const countsListeners = new Set<(counts: ApprovedCounts) => void>();

export function loadApprovedCounts(): Promise<ApprovedCounts> {
  if (countsCache) return Promise.resolve(countsCache);
  if (!countsPromise) {
    countsPromise = (async () => {
      try {
        const wrapped = (await fetchJson('/reviews/counts')) as {
          __ok: boolean;
          data: { ok?: boolean; counts?: unknown } | null;
        };
        countsCache =
          wrapped.__ok && wrapped.data?.ok ? sanitizeCounts(wrapped.data.counts) : {};
      } catch {
        countsCache = {};
      }
      countsListeners.forEach((fn) => fn(countsCache as ApprovedCounts));
      return countsCache;
    })();
  }
  return countsPromise;
}

export interface ReviewsCountState {
  /** Approved student-submitted count per subject code. */
  counts: ApprovedCounts;
  /** Sum of all approved student submissions. */
  approvedTotal: number;
  /** BASE_REVIEWS_TOTAL + approvedTotal — the number to display. */
  total: number;
}

/**
 * Live reviews total. Starts at the built-in base (matches prerendered
 * HTML, no layout flash of a wrong number) and grows once the Worker
 * answers. Worker unreachable => stays at base forever. One network
 * request per page load no matter how many components use this.
 */
export function useReviewsCount(): ReviewsCountState {
  const [counts, setCounts] = useState<ApprovedCounts>(() => countsCache ?? {});

  useEffect(() => {
    let alive = true;
    const onCounts = (c: ApprovedCounts) => {
      if (alive) setCounts(c);
    };
    countsListeners.add(onCounts);
    void loadApprovedCounts().then(onCounts);
    return () => {
      alive = false;
      countsListeners.delete(onCounts);
    };
  }, []);

  const approvedTotal = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return { counts, approvedTotal, total: BASE_REVIEWS_TOTAL + approvedTotal };
}

// --- Approved reviews for one subject -------------------------------------
export async function fetchApprovedReviews(subject: string): Promise<ApprovedReview[]> {
  try {
    const wrapped = (await fetchJson(
      `/reviews?subject=${encodeURIComponent(subject.toUpperCase())}`,
    )) as { __ok: boolean; data: { ok?: boolean; reviews?: unknown } | null };
    if (!wrapped.__ok || !wrapped.data?.ok || !Array.isArray(wrapped.data.reviews)) return [];
    return wrapped.data.reviews
      .filter(
        (r): r is Record<string, unknown> =>
          !!r && typeof r === 'object' && typeof (r as Record<string, unknown>).text === 'string',
      )
      .map((r) => ({
        id: typeof r.id === 'number' ? r.id : 0,
        subject: typeof r.subject === 'string' ? r.subject : subject.toUpperCase(),
        text: r.text as string,
        name: typeof r.name === 'string' && r.name.trim() ? r.name : null,
        date: typeof r.date === 'string' && r.date ? r.date : null,
        source: typeof r.source === 'string' ? r.source : 'user-submitted',
      }));
  } catch {
    return [];
  }
}

// --- Submit ---------------------------------------------------------------
export type SubmitResult = { ok: true } | { ok: false; error: string };

export async function submitReview(payload: {
  subject: string;
  text: string;
  name?: string;
  website: string;
}): Promise<SubmitResult> {
  try {
    const wrapped = (await fetchJson('/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })) as { __ok: boolean; data: { ok?: boolean; error?: unknown } | null };
    if (wrapped.__ok && wrapped.data?.ok) return { ok: true };
    const serverError =
      typeof wrapped.data?.error === 'string' && wrapped.data.error
        ? wrapped.data.error
        : null;
    return {
      ok: false,
      error: serverError ?? 'Review submit nahi ho saka. Thodi dair baad dobara try karein.',
    };
  } catch {
    // Network failure / Worker not reachable — never pretend success.
    return {
      ok: false,
      error:
        'Review submit nahi ho saka — connection ka masla lag raha hai. Apna review copy kar ke rakhein aur thodi dair baad dobara try karein.',
    };
  }
}
