import React from 'react';
import { motion } from 'motion/react';

/**
 * Deterministic plotted star chart (Celestial F4) — replaces the old
 * Math.random canvas. Sixty stars at fixed charted positions (golden-angle
 * plot, same sky every visit), vellum/brass only (no blue), opacity floor
 * 0.55, aria-hidden, no pointer constellation threads. Four named variable
 * stars carry compressed true periods preserving rank order: Algol 4.3s
 * with a sharp eclipse dip, delta Cephei 5.1s, eta Aquilae 5.6s,
 * zeta Geminorum 6.0s. Reduced motion / no-JS: chart prints statically.
 */
interface PlottedStar {
  x: number; y: number; r: number; period: number; phase: number;
  name?: string; variable?: 'algol' | 'cephei' | 'aquilae' | 'geminorum';
}

const NAMED_VARIABLES: PlottedStar[] = [
  { x: 128, y: 42, r: 2.4, period: 4.3, phase: 0, name: 'Algol', variable: 'algol' },
  { x: 842, y: 42, r: 2.1, period: 5.1, phase: 1.2, name: 'δ Cephei', variable: 'cephei' },
  { x: 690, y: 76, r: 2.0, period: 5.6, phase: 2.1, name: 'η Aquilae', variable: 'aquilae' },
  { x: 292, y: 82, r: 2.0, period: 6.0, phase: 0.6, name: 'ζ Geminorum', variable: 'geminorum' }
];

// Page-header labels live in a reserved top register instead of inside
// the slice-cropped SVG. Slice geometry changes with header height, so
// SVG labels could drift over stat cards or clip at the right edge.
// These four positions stay in the chart's top margin at every width.
const SAFE_LABEL_POSITIONS: React.CSSProperties[] = [
  { left: '5%', top: '0.65rem' },
  { right: '5%', top: '0.65rem' },
  { right: '19%', top: '0.65rem' },
  { left: '24%', top: '0.65rem' }
];

const PLOTTED_STARS: PlottedStar[] = [
  ...NAMED_VARIABLES,
  ...Array.from({ length: 56 }, (_, i) => {
    const a = i * 2.399963;
    const rad = Math.sqrt((i + 0.5) / 56);
    return {
      x: Math.round((500 + 472 * rad * Math.cos(a)) * 10) / 10,
      y: Math.round((160 + 148 * rad * Math.sin(a)) * 10) / 10,
      r: [0.9, 1.2, 1.6, 1.1][i % 4],
      period: 2.8 + (i % 7) * 0.55,
      phase: (i % 9) * 0.37
    };
  })
];

interface CelestialStarfieldProps {
  density?: number;
  className?: string;
  interactive?: boolean;
  /** Keep named-star labels in the reserved top register (page headers). */
  safeLabels?: boolean;
}

export const CelestialStarfield: React.FC<CelestialStarfieldProps> = ({ density = 1, className = '', safeLabels = false }) => {
  const count = density >= 1 ? 60 : density >= 0.6 ? 48 : 36;
  return (
    <>
    <svg
      aria-hidden="true"
      role="presentation"
      data-star-chart="deterministic plotted Algol Cephei Aquilae Geminorum"
      viewBox="0 0 1000 320"
      preserveAspectRatio="xMidYMid slice"
      className={`star-chart pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      {PLOTTED_STARS.slice(0, count).map((s, i) => (
        <g key={s.name ?? i}>
          <circle
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={i % 9 === 0 ? '#c49a4a' : '#f3ead2'}
            className={s.variable ? `star-variable star-${s.variable}` : 'star-plotted'}
            style={{ '--star-period': `${s.period}s`, animationDelay: `${-s.phase}s` } as React.CSSProperties}
          />
          {s.name && !safeLabels && (
            <text
              x={s.x > 620 ? s.x - 7 : s.x + 7}
              y={s.y - 6}
              textAnchor={s.x > 620 ? 'end' : 'start'}
              className="star-chart-name"
            >
              {s.name}
            </text>
          )}
        </g>
      ))}
    </svg>
    {safeLabels && NAMED_VARIABLES.map((s, i) => (
      <span
        key={s.name}
        aria-hidden="true"
        className="star-chart-safe-label"
        style={SAFE_LABEL_POSITIONS[i]}
      >
        ✦ {s.name}
      </span>
    ))}
    </>
  );
};

interface CelestialOrbitalRingsProps {
  compact?: boolean;
  className?: string;
}

/** Static brass chart arcs — rotating orbital/aurora loops are refused
 *  material (F11); the plate furniture stays, motionless, with
 *  registration crosses at the corners (F9). */
export const CelestialOrbitalRings: React.FC<CelestialOrbitalRingsProps> = ({ compact = false, className = '' }) => (
  <div aria-hidden="true" className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden ${className}`}>
    <svg
      viewBox="0 0 900 900"
      fill="none"
      className={compact ? 'absolute -right-24 -top-24 h-[500px] w-[500px] opacity-30' : 'h-[960px] w-[960px] opacity-[0.28] sm:h-[1120px] sm:w-[1120px]'}
    >
      <circle cx="450" cy="450" r="410" stroke="rgba(196,154,74,0.35)" strokeWidth="1" strokeDasharray="4 10" />
      <circle cx="450" cy="450" r="315" stroke="rgba(239,230,208,0.16)" strokeWidth="1" />
      <path d="M 450 135 A 315 315 0 0 1 735 320" stroke="rgba(196,154,74,0.45)" strokeWidth="1.25" strokeLinecap="round" />
      <path d="M 450 765 A 315 315 0 0 1 165 580" stroke="rgba(78,122,114,0.4)" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="450" cy="450" r="210" stroke="rgba(239,230,208,0.12)" strokeWidth="1" strokeDasharray="2 8" />
      {([[60, 60], [840, 60], [60, 840], [840, 840]] as const).map(([cx, cy]) => (
        <g key={`${cx}-${cy}`} stroke="rgba(196,154,74,0.6)" strokeWidth="1.5">
          <line x1={cx - 9} y1={cy} x2={cx + 9} y2={cy} />
          <line x1={cx} y1={cy - 9} x2={cx} y2={cy + 9} />
        </g>
      ))}
    </svg>
  </div>
);

interface CelestialPageHeaderProps {
  kickerIcon?: React.ReactNode;
  kickerText: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode;
  badgeText?: string;
}

export const CelestialPageHeader: React.FC<CelestialPageHeaderProps> = ({
  kickerIcon, kickerText, title, description, rightSlot, children, badgeText
}) => (
  <motion.section
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    className="hybrid-chart-frame relative overflow-hidden bg-studio-stage p-6 pt-11 text-white sm:p-9 sm:pt-14 lg:p-10 lg:pt-14"
  >
    <CelestialStarfield density={0.45} safeLabels />
    <CelestialOrbitalRings compact />
    <div className="relative z-10 space-y-6">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-3xl space-y-3">
          <div className="hybrid-mono flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brass-bright)]">
            <span className="inline-flex items-center gap-2">{kickerIcon}<span>{kickerText}</span></span>
            {badgeText && (
              <>
                <span aria-hidden="true" className="text-[#8a7a55]">·</span>
                <span className="text-[#e6dcc0]">{badgeText}</span>
              </>
            )}
          </div>
          <h1 className="hybrid-display text-3xl leading-tight text-[#f7efdb] sm:text-5xl">{title}</h1>
          {description && <p className="max-w-2xl text-sm leading-relaxed text-[#e6dcc0] sm:text-base">{description}</p>}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      {children}
    </div>
  </motion.section>
);

export const CelestialDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`relative flex items-center justify-center py-2 ${className}`}>
    <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--twine)] to-transparent" />
    <div className="absolute flex h-5 w-5 items-center justify-center rounded-full border border-[var(--twine)] bg-[var(--packet-bright)]">
      <div className="h-1.5 w-1.5 rounded-full bg-[var(--brass)]" />
    </div>
  </div>
);
