import {
  DEMO_EXAM_HISTORY_LIMIT,
  DEMO_EXAM_RESTORE_MAX_AGE_MS,
  DEMO_EXAM_STORAGE_KEYS,
} from './config';
import type { DemoExamMode, DemoExamQuestion, DemoExamTerm } from './data';

export interface DemoExamHistoryEntry {
  username: string;
  courseCode: string;
  courseTitle: string;
  term: DemoExamTerm;
  /** Absent on entries saved before Full Practice existed (= demo). 'instant' = Instant Feedback mode. */
  mode?: DemoExamMode;
  /** ISO timestamp of finishing. */
  date: string;
  earned: number;
  total: number;
  percentage: number;
  attempted: number;
  timeSeconds: number;
}

export interface DemoExamStreak {
  current: number;
  best: number;
  lastActiveDate: string; // YYYY-MM-DD local
}

export interface DemoExamProgress {
  username: string;
  courseCode: string;
  courseTitle: string;
  term: DemoExamTerm;
  /** Absent on progress saved before Full Practice existed (= demo). 'instant' = Instant Feedback mode. */
  mode?: DemoExamMode;
  questions: DemoExamQuestion[];
  currentIndex: number;
  savedAnswers: Record<number, number>;
  pendingAnswers: Record<number, number>;
  flagged: number[];
  /** Countdown seconds left (demo/full). In instant mode this stores ELAPSED seconds instead — there is no countdown. */
  remainingSeconds: number;
  startedAt: number;
  loginTime: string;
  questionTimes: Record<number, number>;
  questionVisits: Record<number, number>;
  savedAt: number;
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Storage full/blocked — the exam itself must never crash over this.
    return false;
  }
}

export function loadHistory(): DemoExamHistoryEntry[] {
  const h = readJson<DemoExamHistoryEntry[]>(DEMO_EXAM_STORAGE_KEYS.history);
  return Array.isArray(h) ? h : [];
}

export function appendHistory(entry: DemoExamHistoryEntry): DemoExamHistoryEntry[] {
  const next = [entry, ...loadHistory()].slice(0, DEMO_EXAM_HISTORY_LIMIT);
  writeJson(DEMO_EXAM_STORAGE_KEYS.history, next);
  return next;
}

function localDay(d: Date): string {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function loadStreak(): DemoExamStreak {
  return (
    readJson<DemoExamStreak>(DEMO_EXAM_STORAGE_KEYS.streak) || {
      current: 0,
      best: 0,
      lastActiveDate: '',
    }
  );
}

/** Same-day finishes don't increment; consecutive day +1; gap resets to 1. */
export function recordStreakFinish(now = new Date()): DemoExamStreak {
  const prev = loadStreak();
  const today = localDay(now);
  if (prev.lastActiveDate === today) return prev;
  const yesterday = localDay(new Date(now.getTime() - 24 * 60 * 60 * 1000));
  const current = prev.lastActiveDate === yesterday ? prev.current + 1 : 1;
  const next: DemoExamStreak = {
    current,
    best: Math.max(prev.best, current),
    lastActiveDate: today,
  };
  writeJson(DEMO_EXAM_STORAGE_KEYS.streak, next);
  return next;
}

export function saveProgress(progress: DemoExamProgress): boolean {
  return writeJson(DEMO_EXAM_STORAGE_KEYS.progress, progress);
}

/**
 * Remove saved progress and VERIFY it is gone. Returns false when the
 * key is still present afterwards (storage blocked/full), so callers
 * can tell the student instead of silently leaving a banner that
 * resurrects on the next visit. Only the progress key is touched —
 * history and streak are separate keys and must survive a discard.
 */
export function clearProgress(): boolean {
  try {
    window.localStorage.removeItem(DEMO_EXAM_STORAGE_KEYS.progress);
    return window.localStorage.getItem(DEMO_EXAM_STORAGE_KEYS.progress) === null;
  } catch {
    return false;
  }
}

/** Saved attempt worth offering to resume, or null. */
export function loadRestorableProgress(): DemoExamProgress | null {
  const p = readJson<DemoExamProgress>(DEMO_EXAM_STORAGE_KEYS.progress);
  if (!p || !Array.isArray(p.questions) || p.questions.length === 0) return null;
  if (Date.now() - p.savedAt > DEMO_EXAM_RESTORE_MAX_AGE_MS) return null;
  // Instant Feedback has no countdown: remainingSeconds is elapsed time
  // and may legitimately be 0 in a just-started saved session.
  if (p.mode !== 'instant' && (!p.remainingSeconds || p.remainingSeconds <= 0)) return null;
  return p;
}
