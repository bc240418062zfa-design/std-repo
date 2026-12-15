import reviewsIndexData from '../data/reviews/index.json';
import { CourseReviewSummary, ReviewItem } from '../types';

// Single source of truth: public/midterm-reviews-data + public/
// finalterm-reviews-data (21,037 built-in reviews, lazy-fetched per
// subject). The bundled index only carries per-course counts for the
// picker; review text never bloats the app bundle.
export const reviewsIndex: CourseReviewSummary[] = reviewsIndexData as CourseReviewSummary[];

export interface ReviewsResponse {
  ok: boolean;
  course: string;
  page: number;
  limit: number;
  totalReviews: number;
  totalPages: number;
  watermark: string;
  reviews: ReviewItem[];
  error?: string;
}

// Client-side rate-limiting and anti-scraping guard
let clientRequestTimes: number[] = [];
const CLIENT_MAX_PER_MINUTE = 40;

function checkClientRateLimit(): boolean {
  const now = Date.now();
  clientRequestTimes = clientRequestTimes.filter((t) => now - t < 60000);
  if (clientRequestTimes.length >= CLIENT_MAX_PER_MINUTE) return false;
  clientRequestTimes.push(now);
  return true;
}

interface PublicReview { n: number; date: string; text: string }
interface PublicSubject { code: string; reviews: PublicReview[] }

async function fetchTermReviews(dir: string, code: string): Promise<PublicReview[]> {
  try {
    const res = await fetch(`/${dir}/${code}.json`);
    if (!res.ok) return [];
    const data = (await res.json()) as PublicSubject;
    return Array.isArray(data.reviews) ? data.reviews : [];
  } catch {
    return [];
  }
}

/**
 * Fetch reviews for a course (midterm + finalterm combined) from the
 * lazy public data files. Pagination max 15 per page.
 */
export async function fetchCourseReviews(
  courseCode: string,
  page = 1,
  limit = 10,
  searchQuery = ''
): Promise<ReviewsResponse> {
  const code = (courseCode || 'CS101').toUpperCase().trim();

  if (!checkClientRateLimit()) {
    return {
      ok: false, course: code, page, limit, totalReviews: 0, totalPages: 1,
      watermark: 'MIHORA TECH · Protected Student Archive', reviews: [],
      error: 'Anti-scraping defense: You have made multiple rapid requests. Please wait a moment.'
    };
  }

  const [midterm, finalterm] = await Promise.all([
    fetchTermReviews('midterm-reviews-data', code),
    fetchTermReviews('finalterm-reviews-data', code),
  ]);
  const rawList: ReviewItem[] = [
    ...midterm.map((r) => ({ id: `${code}-midterm-${r.n}`, reviewNum: r.n, sharedBy: 'VU Student · Midterm', date: r.date || '', time: '', message: r.text, keyPoints: [] as string[] })),
    ...finalterm.map((r) => ({ id: `${code}-finalterm-${r.n}`, reviewNum: r.n, sharedBy: 'VU Student · Finalterm', date: r.date || '', time: '', message: r.text, keyPoints: [] as string[] })),
  ];

  if (rawList.length === 0) {
    return {
      ok: false, course: code, page: 1, limit, totalReviews: 0, totalPages: 1,
      watermark: 'MIHORA TECH · Protected Student Archive', reviews: [],
      error: `No exam reviews found for course ${code}.`
    };
  }

  const q = searchQuery.toLowerCase().trim();
  const filtered = q ? rawList.filter((r) => r.message.toLowerCase().includes(q)) : rawList;
  const safeLimit = Math.min(15, Math.max(1, limit));
  const safePage = Math.max(1, page);
  const totalReviews = filtered.length;
  const totalPages = Math.ceil(totalReviews / safeLimit) || 1;
  const startIndex = (safePage - 1) * safeLimit;

  return {
    ok: true, course: code, page: safePage, limit: safeLimit,
    totalReviews, totalPages,
    watermark: 'MIHORA TECH © 2026 · Anti-Scrape Protected Archive',
    reviews: filtered.slice(startIndex, startIndex + safeLimit)
  };
}
