import React, { useEffect, useState } from 'react';

/**
 * Sextant sighting ceremony (Celestial Navigation signature, F1).
 * A brass sextant arc sweeps ~40° across the hero chart; Vega, Deneb and
 * Altair (the Summer Triangle) brighten in sequence; triangulation lines
 * draw from each star to the small cocked-hat triangle of the fix; a
 * brass-rimmed circular mask opens over the headline, which settles 2px.
 * The H1 itself stays real DOM text (SEO untouched) — this layer is
 * decorative instrumentation around it. Session flag: the full ceremony
 * plays once per session, later visits print the fixed state. A 3000ms
 * watchdog forces the fixed state whatever happens; reduced motion and
 * no-JS get the drawn triangulation/fix statically (CSS default state).
 */
export const SextantSighting: React.FC = () => {
  const [phase, setPhase] = useState<'fixed' | 'sighting'>('fixed');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem('mihora-sextant-sighted') === '1';
      window.sessionStorage.setItem('mihora-sextant-sighted', '1');
    } catch {
      seen = false;
    }
    if (seen) return;
    setPhase('sighting');
    // Watchdog: the fix is always taken within 3000ms.
    const watchdog = window.setTimeout(() => setPhase('fixed'), 3000);
    return () => window.clearTimeout(watchdog);
  }, []);

  const stars = [
    { name: 'Vega', x: 150, y: 62, delay: '0.15s' },
    { name: 'Deneb', x: 850, y: 48, delay: '0.55s' },
    { name: 'Altair', x: 520, y: 128, delay: '0.95s' }
  ];
  // Cocked hat: the small triangle of error at the fix, above the H1.
  const hat = '492,196 516,190 504,212';

  return (
    <div
      className={`sextant-sighting ${phase === 'sighting' ? 'is-sighting' : 'is-fixed'}`}
      aria-hidden="true"
      role="presentation"
      data-sextant="Vega Deneb Altair cocked-hat fix"
    >
      <svg viewBox="0 0 1000 260" preserveAspectRatio="xMidYMin slice" className="sextant-svg">
        {/* Sextant arc sweeping 40 degrees */}
        <g className="sextant-arc">
          <path d="M 250 250 A 300 300 0 0 1 750 250" fill="none" stroke="var(--brass)" strokeWidth="2" />
          <path d="M 290 250 A 258 258 0 0 1 710 250" fill="none" stroke="var(--brass-bright)" strokeWidth="1" strokeDasharray="2 6" />
          {Array.from({ length: 17 }, (_, i) => {
            const a = Math.PI * (1 - i / 16);
            const x1 = 500 + 300 * Math.cos(a);
            const y1 = 250 - 300 * Math.sin(a);
            const x2 = 500 + (i % 4 === 0 ? 282 : 290) * Math.cos(a);
            const y2 = 250 - (i % 4 === 0 ? 282 : 290) * Math.sin(a);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--brass-bright)" strokeWidth="1.5" />;
          })}
          <line x1="500" y1="250" x2="500" y2="196" stroke="var(--brass)" strokeWidth="1.5" />
          <circle cx="500" cy="250" r="5" fill="var(--ink-deep)" stroke="var(--brass-bright)" strokeWidth="2" />
        </g>
        {/* Triangulation lines to the cocked hat */}
        {stars.map((s, i) => (
          <line
            key={s.name}
            className="sextant-triangulation"
            style={{ animationDelay: `${0.9 + i * 0.4}s` }}
            x1={s.x}
            y1={s.y}
            x2={504}
            y2={199}
            stroke="var(--brass-bright)"
            strokeWidth="1"
            strokeDasharray="4 5"
          />
        ))}
        <polygon points={hat} fill="rgba(200,69,27,0.18)" stroke="var(--vermilion)" strokeWidth="1.5" className="sextant-cocked-hat" />
        {/* The three sighting stars, brightening in sequence */}
        {stars.map((s) => (
          <g key={s.name} className="sextant-star" style={{ animationDelay: s.delay }}>
            <circle cx={s.x} cy={s.y} r="14" fill="rgba(196,154,74,0.16)" />
            <path
              d={`M ${s.x} ${s.y - 11} L ${s.x + 2.6} ${s.y - 2.6} L ${s.x + 11} ${s.y} L ${s.x + 2.6} ${s.y + 2.6} L ${s.x} ${s.y + 11} L ${s.x - 2.6} ${s.y + 2.6} L ${s.x - 11} ${s.y} L ${s.x - 2.6} ${s.y - 2.6} Z`}
              fill="#f3ead2"
            />
            <text x={s.x} y={s.y - 20} textAnchor="middle" className="sextant-star-name">
              {s.name}
            </text>
          </g>
        ))}
      </svg>
      {/* Brass-rimmed circular mask opening over the headline */}
      <div className="sextant-mask" />
      <p className="sextant-fix-readout hybrid-mono">
        FIX TAKEN · VEGA · DENEB · ALTAIR
      </p>
    </div>
  );
};
