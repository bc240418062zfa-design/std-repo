import React, { useEffect, useState } from 'react';

/**
 * Sextant sighting ceremony (Celestial Navigation signature, F1).
 *
 * Stage 3 placement repair: the instrument now lives in a reserved
 * chart band above the hero copy. It never crosses the eyebrow,
 * headline, subtitle, or readout. The drawing is a true sextant sector
 * (about 70 degrees of graduated arc, not a semicircle/protractor),
 * with an index arm, a filled tapered telescope tube with objective
 * bell and eyepiece, triangulation to Vega/Deneb/Altair, and the small
 * cocked-hat fix. The H1 remains real DOM text below the band.
 *
 * Session flag: the full ceremony plays once per session; later visits
 * print the fixed state. A 3000ms watchdog forces the fixed state;
 * reduced motion and no-JS get the drawn fix statically.
 */
export const SextantSighting: React.FC = () => {
  const [phase, setPhase] = useState<'fixed' | 'sighting'>('fixed');
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)');
    const syncCompact = () => setCompact(media.matches);
    syncCompact();
    media.addEventListener?.('change', syncCompact);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return () => media.removeEventListener?.('change', syncCompact);
    }
    let seen = false;
    try {
      seen = window.sessionStorage.getItem('mihora-sextant-sighted') === '1';
      window.sessionStorage.setItem('mihora-sextant-sighted', '1');
    } catch {
      seen = false;
    }
    if (seen) {
      return () => media.removeEventListener?.('change', syncCompact);
    }
    setPhase('sighting');
    const watchdog = window.setTimeout(() => setPhase('fixed'), 3000);
    return () => {
      window.clearTimeout(watchdog);
      media.removeEventListener?.('change', syncCompact);
    };
  }, []);

  const stars = [
    { name: 'Vega', x: 330, y: 42, delay: '0.15s' },
    { name: 'Deneb', x: 675, y: 38, delay: '0.55s' },
    { name: 'Altair', x: 548, y: 66, delay: '0.95s' }
  ];
  const pivot = { x: 500, y: 54 };
  const radius = 112;
  const hat = '486,116 514,108 501,132';
  const arcPoint = (deg: number, r = radius) => {
    const a = (deg * Math.PI) / 180;
    return {
      x: pivot.x + r * Math.cos(a),
      y: pivot.y + r * Math.sin(a)
    };
  };
  const arcStart = arcPoint(125);
  const arcEnd = arcPoint(55);
  const innerStart = arcPoint(125, radius - 24);
  const innerEnd = arcPoint(55, radius - 24);
  const indexEnd = arcPoint(79, radius - 4);

  return (
    <div
      className={`sextant-sighting ${phase === 'sighting' ? 'is-sighting' : 'is-fixed'}`}
      aria-hidden="true"
      role="presentation"
      data-sextant="Vega Deneb Altair cocked-hat fix"
    >
      <svg
        viewBox={compact ? '252 0 496 190' : '0 0 1000 190'}
        preserveAspectRatio="xMidYMid meet"
        className="sextant-svg"
      >
        {/* Triangulation lines stay inside the reserved band. */}
        {stars.map((s, i) => (
          <line
            key={`sight-${s.name}`}
            className="sextant-triangulation"
            style={{ animationDelay: `${0.9 + i * 0.4}s` }}
            x1={s.x}
            y1={s.y}
            x2={501}
            y2={119}
            stroke="var(--brass-bright)"
            strokeWidth="1.8"
            strokeDasharray="6 6"
          />
        ))}

        <g className="sextant-arc">
          {/* Sextant sector frame: pivot, struts, graduated arc. */}
          {[55, 72.5, 90, 107.5, 125].map((deg) => {
            const end = arcPoint(deg);
            return (
              <line
                key={deg}
                x1={pivot.x}
                y1={pivot.y}
                x2={end.x}
                y2={end.y}
                stroke="var(--brass)"
                strokeWidth="2.4"
                opacity="0.9"
              />
            );
          })}
          <path
            d={`M ${arcStart.x} ${arcStart.y} A ${radius} ${radius} 0 0 0 ${arcEnd.x} ${arcEnd.y}`}
            fill="none"
            stroke="var(--brass)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d={`M ${innerStart.x} ${innerStart.y} A ${radius - 24} ${radius - 24} 0 0 0 ${innerEnd.x} ${innerEnd.y}`}
            fill="none"
            stroke="var(--brass-bright)"
            strokeWidth="2"
            strokeDasharray="3 6"
          />
          {Array.from({ length: 15 }, (_, i) => {
            const deg = 55 + i * 5;
            const outer = arcPoint(deg);
            const inner = arcPoint(deg, radius - (i % 3 === 0 ? 18 : 11));
            return (
              <line
                key={deg}
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                stroke="var(--brass-bright)"
                strokeWidth="2"
              />
            );
          })}
          {[
            { label: '0°', deg: 122 },
            { label: '20°', deg: 104 },
            { label: '40°', deg: 86 },
            { label: '60°', deg: 68 }
          ].map(({ label, deg }) => {
            const p = arcPoint(deg, radius + 17);
            return (
              <text
                key={label}
                x={p.x}
                y={p.y + 4}
                textAnchor="middle"
                className="sextant-degree"
              >
                {label}
              </text>
            );
          })}

          {/* Index arm from the pivot to the graduated arc. */}
          <line
            x1={pivot.x}
            y1={pivot.y}
            x2={indexEnd.x}
            y2={indexEnd.y}
            stroke="var(--brass-bright)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle
            cx={indexEnd.x}
            cy={indexEnd.y}
            r="6"
            fill="var(--ink-deep)"
            stroke="var(--brass-bright)"
            strokeWidth="2.5"
          />

          {/* Telescope: filled tapered tube, objective bell, eyepiece,
              and a mount post back to the frame. It reads as a tube at
              phone size, not as three hairlines. */}
          <g className="sextant-telescope">
            <line x1="487" y1="91" x2={pivot.x} y2={pivot.y + 8} stroke="var(--brass)" strokeWidth="4" strokeLinecap="round" />
            <polygon
              points="442,82 548,62 552,79 447,99"
              fill="var(--ink-deep)"
              stroke="var(--brass-bright)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <polygon
              points="548,62 570,58 573,82 552,79"
              fill="var(--brass)"
              stroke="var(--brass-bright)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect x="426" y="82" width="18" height="15" rx="3" transform="rotate(-11 435 89)" fill="var(--drawer-oak)" stroke="var(--brass-bright)" strokeWidth="2" />
            <line x1="470" y1="76" x2="474" y2="93" stroke="var(--brass-bright)" strokeWidth="3" />
            <line x1="518" y1="67" x2="522" y2="84" stroke="var(--brass-bright)" strokeWidth="3" />
            <circle cx="572" cy="70" r="4" fill="#f7efdb" />
          </g>

          {/* Handle below the arc and the pivot boss. */}
          <path
            d="M 488 164 L 512 164 L 508 186 L 492 186 Z"
            fill="var(--drawer-oak)"
            stroke="var(--brass)"
            strokeWidth="2"
          />
          <circle cx={pivot.x} cy={pivot.y} r="8" fill="var(--ink-deep)" stroke="var(--brass-bright)" strokeWidth="3" />
        </g>

        <polygon
          points={hat}
          fill="rgba(200,69,27,0.30)"
          stroke="var(--vermilion)"
          strokeWidth="2.5"
          className="sextant-cocked-hat"
        />

        {stars.map((s) => (
          <g key={s.name} className="sextant-star" style={{ animationDelay: s.delay }}>
            <circle cx={s.x} cy={s.y} r="17" fill="rgba(196,154,74,0.20)" />
            <path
              d={`M ${s.x} ${s.y - 13} L ${s.x + 3.2} ${s.y - 3.2} L ${s.x + 13} ${s.y} L ${s.x + 3.2} ${s.y + 3.2} L ${s.x} ${s.y + 13} L ${s.x - 3.2} ${s.y + 3.2} L ${s.x - 13} ${s.y} L ${s.x - 3.2} ${s.y - 3.2} Z`}
              fill="#f7efdb"
              stroke="var(--brass-bright)"
              strokeWidth="1"
            />
            <text x={s.x} y={s.y - 22} textAnchor="middle" className="sextant-star-name">
              {s.name}
            </text>
          </g>
        ))}
      </svg>
      <div className="sextant-mask" />
      <p className="sextant-fix-readout hybrid-mono">
        SEXTANT FIX · VEGA · DENEB · ALTAIR
      </p>
    </div>
  );
};
