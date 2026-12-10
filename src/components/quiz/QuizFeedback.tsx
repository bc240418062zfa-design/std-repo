import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

/**
 * Quiz UI system — compact answer feedback banner.
 * One short line only ("Correct — Option B" / "Not quite — the answer is
 * B"). The full correct option text is NEVER repeated here: it is already
 * visible on the green option row directly above.
 */
export interface QuizFeedbackProps {
  tone: 'correct' | 'wrong';
  /** e.g. "B" — the correct option letter. */
  correctLetter: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export const QuizFeedback: React.FC<QuizFeedbackProps> = ({
  tone,
  correctLetter,
  onRetry,
  retryLabel = 'Clear & Retry'
}) => {
  const isCorrect = tone === 'correct';
  return (
    <div className={`qfb ${isCorrect ? 'qfb--correct' : 'qfb--wrong'}`} aria-live="polite">
      <span className="qfb__line">
        {isCorrect ? (
          <CheckCircle2 className="qfb__icon" aria-hidden="true" />
        ) : (
          <XCircle className="qfb__icon" aria-hidden="true" />
        )}
        <span>
          {isCorrect ? (
            <>
              Spot on — <strong>Option {correctLetter}</strong> is correct.
            </>
          ) : (
            <>
              Not quite — the answer is <strong>Option {correctLetter}</strong>.
            </>
          )}
        </span>
      </span>
      {!isCorrect && onRetry && (
        <button type="button" onClick={onRetry} className="qfb__retry">
          {retryLabel}
        </button>
      )}
    </div>
  );
};
