import React from 'react';
import { motion } from 'motion/react';

/**
 * Quiz UI system — the ONE mastery/accuracy ring for every quiz surface
 * (MCQsPage hub + studio rail, SubjectivePage hub + studio rail).
 * Extracted from the two verbatim local copies (H-3): this keeps the
 * SubjectivePage variant — `aria-hidden` on the decorative SVG (the
 * percent is rendered as visible text) and the 0.55s sweep.
 */
export interface MasteryRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  strokeColor?: string;
  labelColor?: string;
  sublabel?: string;
}

export const MasteryRing: React.FC<MasteryRingProps> = ({
  percent,
  size = 76,
  strokeWidth = 6,
  trackColor = 'rgba(148,163,184,0.22)',
  strokeColor = '#38BDF8',
  labelColor = 'text-white',
  sublabel
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;
  // Sublabel must fit INSIDE the ring interior (diameter size - 2*stroke):
  // "MASTERY"/"ACCURACY" at a fixed 12px + tracking-wider is ~64px wide and
  // touches the ring edge at the sizes in use (72/76/84). Scale the label
  // with the ring and tighten tracking so it always clears the stroke.
  const sublabelSize = Math.max(8, Math.min(11, Math.round(size * 0.125)));

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={`font-mono font-bold text-sm tabular-nums ${labelColor}`}>{clamped}%</span>
        {sublabel && (
          <span
            className="uppercase text-slate-500 mt-0.5 whitespace-nowrap"
            style={{ fontSize: sublabelSize, letterSpacing: '0.04em', lineHeight: 1.1 }}
          >
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};
