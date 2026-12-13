/**
 * Demo Exam configuration — the one place to flip behaviour.
 *
 * DEMO_EXAM_INSTANT_FEEDBACK: when true, clicking an option immediately
 * shows right/wrong colours (and the Summary palette turns green/red),
 * like the original practice program. When false (default, user decision
 * 13 Dec 2026) the Demo Exam and Full Practice modes stay silent like
 * real VUTES — correctness is only revealed in the Results review after
 * finishing. The separate Instant Feedback mode (user order 13 Dec 2026
 * 09:05 PKT) always reveals right/wrong on tap and locks the answer;
 * that is a per-mode behaviour and does not flip this global flag.
 */
export const DEMO_EXAM_INSTANT_FEEDBACK = false;

/** Questions sampled per attempt (real VUTES paper size in the replica). */
export const DEMO_EXAM_QUESTION_COUNT = 28;

/** Minimum usable questions for a paper; below this, "Coming Soon". */
export const DEMO_EXAM_MIN_QUESTIONS = 10;

/** Seconds allowed per question (1 mark, 1 minute each). */
export const DEMO_EXAM_SECONDS_PER_QUESTION = 60;

/** Toast warnings at these remaining-seconds marks. */
export const DEMO_EXAM_WARNING_SECONDS = [300, 60, 30] as const;

/** Auto-submit after this much inactivity during the exam. */
export const DEMO_EXAM_INACTIVITY_MS = 15 * 60 * 1000;

/** Auto-save progress to localStorage at this interval. */
export const DEMO_EXAM_AUTOSAVE_MS = 30 * 1000;

/** A saved attempt older than this is not offered for restore. */
export const DEMO_EXAM_RESTORE_MAX_AGE_MS = 2 * 60 * 60 * 1000;

/** localStorage keys (all client-side; nothing leaves the device). */
export const DEMO_EXAM_STORAGE_KEYS = {
  progress: 'mihora_demo_exam_progress',
  history: 'mihora_demo_exam_history',
  streak: 'mihora_demo_exam_streak',
} as const;

/** History entries kept on the dashboard. */
export const DEMO_EXAM_HISTORY_LIMIT = 100;

/** Grade scale (ANALYSIS.md §8). */
export function demoExamGrade(pct: number): { grade: string; label: string } {
  if (pct >= 90) return { grade: 'A+', label: 'Outstanding Performance' };
  if (pct >= 80) return { grade: 'A', label: 'Excellent Performance' };
  if (pct >= 70) return { grade: 'B+', label: 'Very Good Performance' };
  if (pct >= 60) return { grade: 'B', label: 'Good Performance' };
  if (pct >= 50) return { grade: 'C+', label: 'Satisfactory Performance' };
  if (pct >= 40) return { grade: 'C', label: 'Average Performance' };
  if (pct >= 30) return { grade: 'D', label: 'Below Average Performance' };
  return { grade: 'F', label: 'Needs Improvement' };
}
