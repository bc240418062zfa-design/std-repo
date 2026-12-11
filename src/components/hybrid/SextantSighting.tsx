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
 *
 * Stage 2 visibility fix: the fixed state must READ as a sextant, not
 * blend into the starfield. The SVG now uses `meet` (the old `slice`
 * cropped the arc pivot below the container on wide heroes), strokes
 * are instrument-weight, the frame carries an index arm, telescope and
 * degree graduations, star names are labelled plates, and the fix
 * readout is a brass-rimmed chip. Ceremony or fixed, the instrument is
 * visibly present.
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
    { name: 'Vega', x: 150, y: 74, delay: '0.15s' },
    { name: 'Deneb', x: 850, y: 58, delay: '0.55s' },
    { name: 'Altair', x: 520, y: 138, delay: '0.95s' }
  ];
  // Cocked hat: the small triangle of error at the fix, above the H1.
  const hat = '484,214 524,204 504,234';
  // Sextant frame geometry: pivot low-centre, arc radius 270.
  const pivot = { x: 500, y: 292 };
  const radius = 270;

  return (
    <div
      className={`sextant-sighting ${phase === 'sighting' ? 'is-sighting' : 'is-fixed'}`}
      aria-hidden="true"
      role="presentation"
      data-sextant="Vega Deneb Altair cocked-hat fix"
    >
      <svg viewBox="0 0 1000 320" preserveAspectRatio="xMidYMin meet" className="sextant-svg">
        {/* Sextant frame: graduated arc sweeping 40 degrees, index arm,
            telescope and handle — the instrument itself, not clip-art. */}
        <g className="sextant-arc">
          <path
            d={`M ${pivot.x - radius} ${pivot.y} A ${radius} ${radius} 0 0 1 ${pivot.x + radius} ${pivot.y}`}
            fill="none"
            stroke="var(--brass)"
            strokeWidth="4"
          />
          <path
            d={`M ${pivot.x - radius + 34} ${pivot.y} A ${radius - 34} ${radius - 34} 0 0 1 ${pivot.x + radius - 34} ${pivot.y}`}
            fill="none"
            stroke="var(--brass-bright)"
            strokeWidth="2"
            strokeDasharray="3 7"
          />
          {/* Frame struts from pivot to arc */}
          {[-60, -30, 0, 30, 60].map((deg) => {
            const a = ((deg - 90) * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={pivot.x}
                y1={pivot.y}
                x2={pivot.x + radius * Math.cos(a)}
                y2={pivot.y + radius * Math.sin(a)}
                stroke="var(--brass)"
                strokeWidth="2.5"
                opacity="0.85"
              />
            );
          })}
          {/* Graduations every ~5.6 degrees, long at quarters */}
          {Array.from({ length: 17 }, (_, i) => {
            const a = Math.PI * (1 - i / 16);
            const inner = i % 4 === 0 ? radius - 24 : radius - 14;
            return (
              <line
                key={i}
                x1={pivot.x + radius * Math.cos(a)}
                y1={pivot.y - radius * Math.sin(a)}
                x2={pivot.x + inner * Math.cos(a)}
                y2={pivot.y - inner * Math.sin(a)}
                stroke="var(--brass-bright)"
                strokeWidth="2.2"
              />
            );
          })}
          {/* Degree labels on the arc */}
          {[
            { label: '0°', deg: -78 },
            { label: '20°', deg: -38 },
            { label: '40°', deg: 2 },
            { label: '60°', deg: 42 }
          ].map(({ label, deg }) => {
            const a = ((deg - 90) * Math.PI) / 180;
            const r = radius + 22;
            return (
              <text
                key={label}
                x={pivot.x + r * Math.cos(a)}
                y={pivot.y + r * Math.sin(a)}
                textAnchor="middle"
                className="sextant-degree"
              >
                {label}
              </text>
            );
          })}
          {/* Index arm: pivot to the Altair sighting line, with vernier */}
          <line
            x1={pivot.x}
            y1={pivot.y}
            x2={520}
            y2={150}
            stroke="var(--brass-bright)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="520" cy="150" r="7" fill="var(--ink-deep)" stroke="var(--brass-bright)" strokeWidth="2.5" />
          {/* Telescope tube, horizontal from the frame */}
          <g stroke="var(--brass-bright)" strokeWidth="3" strokeLinecap="round">
            <line x1="430" y1="252" x2="512" y2="252" />
            <line x1="512" y1="246" x2="512" y2="258" />
            <line x1="430" y1="247" x2="430" y2="257" />
          </g>
          {/* Handle below the pivot */}
          <path
            d={`M ${pivot.x - 14} ${pivot.y + 4} L ${pivot.x + 14} ${pivot.y + 4} L ${pivot.x + 8} ${pivot.y + 24} L ${pivot.x - 8} ${pivot.y + 24} Z`}
            fill="var(--drawer-oak)"
            stroke="var(--brass)"
            strokeWidth="2"
          />
          <circle cx={pivot.x} cy={pivot.y} r="8" fill="var(--ink-deep)" stroke="var(--brass-bright)" strokeWidth="3" />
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
            y2={218}
            stroke="var(--brass-bright)"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
        ))}
        <polygon points={hat} fill="rgba(200,69,27,0.30)" stroke="var(--vermilion)" strokeWidth="2.5" className="sextant-cocked-hat" />
        {/* The three sighting stars, brightening in sequence */}
        {stars.map((s) => (
          <g key={s.name} className="sextant-star" style={{ animationDelay: s.delay }}>
            <circle cx={s.x} cy={s.y} r="20" fill="rgba(196,154,74,0.22)" />
            <circle cx={s.x} cy={s.y} r="9" fill="rgba(243,234,210,0.35)" />
            <path
              d={`M ${s.x} ${s.y - 15} L ${s.x + 3.6} ${s.y - 3.6} L ${s.x + 15} ${s.y} L ${s.x + 3.6} ${s.y + 3.6} L ${s.x} ${s.y + 15} L ${s.x - 3.6} ${s.y + 3.6} L ${s.x - 15} ${s.y} L ${s.x - 3.6} ${s.y - 3.6} Z`}
              fill="#f7efdb"
              stroke="var(--brass-bright)"
              strokeWidth="1"
            />
            <text x={s.x} y={s.y - 28} textAnchor="middle" className="sextant-star-name">
              {s.name}
            </text>
          </g>
        ))}
      </svg>
      {/* Brass-rimmed circular mask opening over the headline */}
      <div className="sextant-mask" />
      <p className="sextant-fix-readout hybrid-mono">
        SEXTANT FIX · VEGA · DENEB · ALTAIR
      </p>
    </div>
  );
};
