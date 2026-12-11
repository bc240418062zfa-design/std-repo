import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Quiz UI system — the ONE reveal affordance for every question surface
 * (H-5 / M-5). Replaces the three different reveals that shipped before:
 * SubjectivePage's large dark button, MidtermDocPage's small blue Eye
 * text toggle, and MCQsPage revision's grey pill. One button, one label
 * pattern ("Reveal …" / "Hide …"), one 44px tap target, in the studio
 * navy with the amber Eye — the SubjectivePage treatment, now shared.
 * `revealLabel` / `hideLabel` adapt the wording to the context (answer,
 * rubric, hook & key points); the visual treatment never changes.
 * Question/answer text is rendered verbatim by the caller — this
 * component only presents the toggle.
 */
export interface QuizRevealProps {
  revealed: boolean;
  onToggle: () => void;
  /** e.g. "Reveal Answer" (default) / "Reveal Fast-Recall Answer". */
  revealLabel?: string;
  /** e.g. "Hide Answer" (default) / "Hide Rubric". */
  hideLabel?: string;
  /** Optional kbd hint, e.g. "Space" — shown on sm+ screens only. */
  hint?: string;
  ariaLabel?: string;
  className?: string;
}

export const QuizReveal: React.FC<QuizRevealProps> = ({
  revealed,
  onToggle,
  revealLabel = 'Reveal Answer',
  hideLabel = 'Hide Answer',
  hint,
  ariaLabel,
  className = ''
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={revealed}
      aria-label={ariaLabel ?? (revealed ? hideLabel : revealLabel)}
      className={`inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-[#0D1B2A] hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${className}`}
    >
      {revealed ? (
        <EyeOff className="w-4 h-4 text-amber-300" aria-hidden="true" />
      ) : (
        <Eye className="w-4 h-4 text-amber-300" aria-hidden="true" />
      )}
      <span>{revealed ? hideLabel : revealLabel}</span>
      {hint && !revealed && (
        <kbd className="hidden sm:inline font-mono text-xs text-slate-300">({hint})</kbd>
      )}
    </button>
  );
};
