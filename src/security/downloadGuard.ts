/**
 * Client-side anti-bulk-download friction (15 Dec 2026).
 *
 * Crawling / AI bots are welcome on study.mihora.tech — this guard only
 * slows RAPID-FIRE file downloading from one browser session, the pattern
 * a bulk scraper uses. A genuine student clicking downloads one by one
 * (even several in a row) never notices it.
 *
 * Limits: 12 downloads per rolling minute, 50 per rolling hour.
 * Over the limit: cooldown message with retry-after seconds.
 * State lives in sessionStorage so a page reload does not reset it,
 * but closing the tab does (no persistent tracking, no fingerprinting).
 */

const MINUTE_LIMIT = 12;
const HOUR_LIMIT = 50;
const KEY = 'mihora-download-times';

export interface DownloadGuardResult {
  allowed: boolean;
  retryAfterSec: number;
  message?: string;
}

function readTimes(): number[] {
  try {
    const raw = sessionStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((t) => typeof t === 'number') : [];
  } catch {
    return [];
  }
}

function writeTimes(times: number[]): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(times.slice(-HOUR_LIMIT)));
  } catch {
    /* storage unavailable — guard degrades to in-memory only */
  }
}

/**
 * Call BEFORE starting a file download. Records the attempt when allowed.
 * `count` lets a batch/ZIP download count as its file count.
 */
export function checkDownloadAllowed(count = 1): DownloadGuardResult {
  const now = Date.now();
  const times = readTimes().filter((t) => now - t < 3_600_000);
  const lastMinute = times.filter((t) => now - t < 60_000);

  if (lastMinute.length + count > MINUTE_LIMIT) {
    const retryAfterSec = Math.max(1, Math.ceil((60_000 - (now - lastMinute[0])) / 1000));
    return {
      allowed: false,
      retryAfterSec,
      message: `Downloads are coming very fast. Please wait ${retryAfterSec} seconds and try again — single downloads always work.`,
    };
  }
  if (times.length + count > HOUR_LIMIT) {
    const retryAfterSec = Math.max(1, Math.ceil((3_600_000 - (now - times[0])) / 1000));
    return {
      allowed: false,
      retryAfterSec,
      message: `You have downloaded many files this hour. Please wait ${Math.ceil(retryAfterSec / 60)} minutes and try again.`,
    };
  }

  for (let i = 0; i < count; i++) times.push(now);
  writeTimes(times);
  return { allowed: true, retryAfterSec: 0 };
}
