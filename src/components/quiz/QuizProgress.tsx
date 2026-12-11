import React from 'react';

/**
 * Quiz UI system — progress: an 8px track plus a readable counts line.
 * Replaces the 2px hairline bars that were easy to miss.
 */
export interface QuizProgressProps {
  current: number;
  total: number;
  correct?: number;
  missed?: number;
  /** Accessible label for the bar. */
  label?: string;
  /**
   * Override the counts line (e.g. hub set-list bars and the recall bar
   * show "n/N mastered" / "n/N revealed" instead of "Q n of N").
   * When omitted, the default "Q n of N · n right · n missed" line renders.
   */
  countText?: React.ReactNode;
}

export const QuizProgress: React.FC<QuizProgressProps> = ({
  current,
  total,
  correct,
  missed,
  label,
  countText
}) => {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div className="qprog">
      <div
        className="qprog__track"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={label ?? `Question ${current} of ${total}`}
      >
        <div className="qprog__fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="qprog__text">
        {countText ?? (
          <>
            Q {current} of {total}
            {correct !== undefined && (
              <>
                {' · '}
                <span className="qprog__text--correct">{correct} right</span>
              </>
            )}
            {missed !== undefined && missed > 0 && (
              <>
                {' · '}
                <span className="qprog__text--wrong">{missed} missed</span>
              </>
            )}
          </>
        )}
      </span>
    </div>
  );
};
