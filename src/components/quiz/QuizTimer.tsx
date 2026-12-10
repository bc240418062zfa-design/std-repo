import React from 'react';
import { Clock } from 'lucide-react';

/**
 * Quiz UI system — prominent exam countdown. Large tabular numerals,
 * danger state at 60 seconds or less. Meant to sit in a sticky exam
 * header so the remaining time is visible without scrolling.
 */
export interface QuizTimerProps {
  secondsLeft: number;
  dangerAtSeconds?: number;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const QuizTimer: React.FC<QuizTimerProps> = ({
  secondsLeft,
  dangerAtSeconds = 60
}) => {
  const danger = secondsLeft <= dangerAtSeconds;
  return (
    <span
      className={`qtimer ${danger ? 'qtimer--danger' : ''}`}
      role="timer"
      aria-label={`${formatTimer(secondsLeft)} remaining`}
    >
      <Clock className="qtimer__icon" aria-hidden="true" />
      <span className="qtimer__digits">{formatTimer(secondsLeft)}</span>
    </span>
  );
};
