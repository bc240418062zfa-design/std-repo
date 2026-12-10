import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

/**
 * Quiz UI system (Dec 2026 remake) — the ONE option row for every quiz
 * surface on the site (MCQsPage practice / exam / review / revision and
 * MidtermDocPage study / self-test). All colour comes from semantic
 * `.qopt*` classes in src/index.css (explicit light + dark values), so
 * the row never depends on the Tailwind dark shim. Question/answer text
 * is rendered verbatim — this component only presents it.
 */
export type QuizOptionState =
  | 'idle'
  | 'selected'
  | 'correct'
  | 'wrong'
  | 'dimmed'
  | 'revealed';

export interface QuizOptionProps {
  /** Letter badge: "A" | "B" | "C" | "D" */
  letter: string;
  /** Option text — verbatim question data, never reworded. */
  text: string;
  state: QuizOptionState;
  /** Interactive button (default) or read-only div. */
  interactive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  /** Short status label shown on the right, e.g. "Correct" / "Your pick". */
  statusLabel?: string;
  showStatusIcon?: boolean;
  ariaLabel?: string;
}

const STATE_CLASS: Record<QuizOptionState, string> = {
  idle: '',
  selected: 'qopt--selected',
  correct: 'qopt--correct',
  wrong: 'qopt--wrong',
  dimmed: 'qopt--dimmed',
  revealed: 'qopt--revealed'
};

const BADGE_CLASS: Record<QuizOptionState, string> = {
  idle: '',
  selected: 'qopt__badge--selected',
  correct: 'qopt__badge--correct',
  wrong: 'qopt__badge--wrong',
  dimmed: '',
  revealed: 'qopt__badge--correct'
};

export const QuizOption: React.FC<QuizOptionProps> = ({
  letter,
  text,
  state,
  interactive = true,
  disabled = false,
  onSelect,
  statusLabel,
  showStatusIcon = true,
  ariaLabel
}) => {
  const isCorrect = state === 'correct' || state === 'revealed';
  const isWrong = state === 'wrong';
  const showStatus = (isCorrect || isWrong) && showStatusIcon;

  const inner = (
    <>
      <span className={`qopt__badge ${BADGE_CLASS[state]}`} aria-hidden="true">
        {letter}
      </span>
      <span className="qopt__text">{text}</span>
      {(showStatus || statusLabel) && (
        <span className={`qopt__status ${isCorrect ? 'qopt__status--correct' : 'qopt__status--wrong'}`}>
          {showStatus &&
            (isCorrect ? (
              <CheckCircle2 className="qopt__status-icon" aria-hidden="true" />
            ) : (
              <XCircle className="qopt__status-icon" aria-hidden="true" />
            ))}
          {statusLabel && <span className="qopt__status-label">{statusLabel}</span>}
        </span>
      )}
    </>
  );

  if (!interactive) {
    return (
      <div className={`qopt ${STATE_CLASS[state]}`} role="listitem">
        {inner}
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      aria-label={ariaLabel}
      aria-pressed={state === 'selected'}
      className={`qopt ${STATE_CLASS[state]}`}
    >
      {inner}
    </button>
  );
};
