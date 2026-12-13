import React from 'react';
import { Award, RotateCcw, Target } from 'lucide-react';

/**
 * Quiz UI system — exam results. Score ring, verdict line, stat tiles,
 * per-topic breakdown, and a "Retry missed only" action. Replaces the
 * long stack of full review cards with no topic view and no retry path.
 * `topics` is derived from the questions the caller already has — no
 * data is altered, only aggregated for display.
 */
export interface QuizTopicBreakdown {
  name: string;
  correct: number;
  total: number;
}

export interface QuizResultsProps {
  correct: number;
  total: number;
  wrong: number;
  unanswered: number;
  /** Questions actually attempted — the score denominator. Defaults
   *  to correct + wrong. Not-attempted questions never lower the score. */
  attempted?: number;
  /** Questions not attempted, shown separately. Defaults to unanswered. */
  notAttempted?: number;
  /** Seconds used, shown as mm:ss. */
  usedSecs: number;
  topics: QuizTopicBreakdown[];
  onRetryMissed?: () => void;
  missedCount?: number;
  onRetake?: () => void;
  /** e.g. "CS101 Mock Result". */
  heading?: string;
  /** Label for the retake button. Defaults to "Retake Mock Exam". */
  retakeLabel?: string;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const QuizResults: React.FC<QuizResultsProps> = ({
  correct,
  total,
  wrong,
  unanswered,
  attempted,
  notAttempted,
  usedSecs,
  topics,
  onRetryMissed,
  missedCount,
  onRetake,
  retakeLabel = 'Retake Mock Exam',
  heading = 'Mock Result'
}) => {
  const attemptedCount = attempted ?? correct + wrong;
  const notAttemptedCount = notAttempted ?? unanswered;
  const pct =
    attemptedCount > 0 ? Math.round((correct / attemptedCount) * 100) : 0;
  // Retry covers attempted-and-wrong only, never not-attempted.
  const missed = missedCount ?? wrong;
  const verdict =
    pct >= 80
      ? 'Distinction readiness achieved.'
      : pct >= 50
        ? 'Passing performance — review missed questions below.'
        : 'Needs additional practice — study missed concepts below and retake.';

  return (
    <div className="qres">
      <div className="qres__hero">
        <div className="qres__hero-main">
          <div
            className="qres__ring"
            aria-label={`Score ${pct} percent of ${attemptedCount} attempted, ${total} scored questions in total`}
            style={{ '--qres-pct': pct } as React.CSSProperties}
          >
            <span className="qres__ring-pct">{pct}%</span>
            <span className="qres__ring-label">Score</span>
          </div>
          <div className="qres__hero-text">
            <div className="qres__eyebrow">
              <Award className="qres__eyebrow-icon" aria-hidden="true" />
              <span>{heading}</span>
            </div>
            <h3 className="qres__score">
              {correct} / {attemptedCount} attempted correct
            </h3>
            <p className="qres__verdict">
              {verdict}
              {notAttemptedCount > 0 &&
                ` ${notAttemptedCount} not attempted — not counted in your score.`}
            </p>
          </div>
        </div>

        <div className="qres__stats">
          <div className="qres__stat">
            <div className="qres__stat-value qres__stat-value--correct">{correct}</div>
            <div className="qres__stat-label">Correct</div>
          </div>
          <div className="qres__stat">
            <div className="qres__stat-value qres__stat-value--wrong">{wrong}</div>
            <div className="qres__stat-label">Wrong</div>
          </div>
          {notAttemptedCount > 0 && (
            <div className="qres__stat">
              <div className="qres__stat-value">{notAttemptedCount}</div>
              <div className="qres__stat-label">Not attempted</div>
            </div>
          )}
          <div className="qres__stat">
            <div className="qres__stat-value qres__stat-value--time">{formatTimer(usedSecs)}</div>
            <div className="qres__stat-label">Time</div>
          </div>
        </div>

        <div className="qres__actions">
          {onRetryMissed && missed > 0 && (
            <button type="button" onClick={onRetryMissed} className="qres__action qres__action--primary">
              <Target className="qres__action-icon" aria-hidden="true" />
              <span>Retry {missed} Missed Only</span>
            </button>
          )}
          {onRetake && (
            <button type="button" onClick={onRetake} className="qres__action qres__action--ghost">
              <RotateCcw className="qres__action-icon" aria-hidden="true" />
              <span>{retakeLabel}</span>
            </button>
          )}
        </div>
      </div>

      {topics.length > 0 && (
        <div className="qres__topics">
          <h4 className="qres__topics-title">Where you stand by topic</h4>
          <ul className="qres__topics-list">
            {topics.map((t) => {
              const tpct = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
              return (
                <li key={t.name} className="qres__topic">
                  <div className="qres__topic-head">
                    <span className="qres__topic-name">{t.name}</span>
                    <span className="qres__topic-count">
                      {t.correct}/{t.total} · {tpct}%
                    </span>
                  </div>
                  <div className="qres__topic-track">
                    <div
                      className={`qres__topic-fill ${tpct >= 70 ? 'qres__topic-fill--good' : tpct >= 50 ? 'qres__topic-fill--mid' : 'qres__topic-fill--low'}`}
                      style={{ width: `${tpct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};
