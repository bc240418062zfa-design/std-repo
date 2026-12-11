import React, { useEffect, useRef, useState } from 'react';
import { LIBRARY_STATS, fmt } from '../../utils/libraryStats';

/**
 * Pinned course instruments (Celestial F3): a compass rose bottom-right
 * (90/72/56px, 32 ticks, cardinal letters, two-tone needle scrubbed to
 * page progress p x 360deg, ring one revolution per 240s, BRG readout)
 * plus the SAILED / DIST TO NEXT WAYPOINT log-line. Honest study units:
 * the course length is the real prep-pack register total, so SAILED
 * counts packs charted along the page and DIST counts packs to the next
 * of the five landing waypoints — no invented nautical miles.
 * Live figures are aria-hidden; a visually-hidden status updates once
 * per waypoint. Reduced motion: needle/readout step by waypoint.
 */
const WAYPOINTS = ['Register', 'Drawers', 'Packets', 'Route', 'Guides'];

export const CourseInstruments: React.FC = () => {
  const needleRef = useRef<SVGGElement>(null);
  const sailedRef = useRef<HTMLSpanElement>(null);
  const distRef = useRef<HTMLSpanElement>(null);
  const brgRef = useRef<HTMLSpanElement>(null);
  const [leg, setLeg] = useState(0);
  const total = LIBRARY_STATS.packs;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let p = 0;
    let lastLeg = -1;
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    const render = (progress: number) => {
      const legIndex = Math.min(WAYPOINTS.length - 1, Math.floor(progress * WAYPOINTS.length));
      const legPacks = total / WAYPOINTS.length;
      const sailed = progress * total;
      const dist = progress >= 1 ? 0 : (legIndex + 1) * legPacks - sailed;
      if (needleRef.current) {
        needleRef.current.style.transform = `rotate(${progress * 360}deg)`;
      }
      if (sailedRef.current) sailedRef.current.textContent = fmt(Math.round(sailed));
      if (distRef.current) {
        distRef.current.textContent =
          progress >= 0.999 ? '— LANDFALL' : fmt(Math.max(0, Math.round(dist)));
      }
      if (brgRef.current) {
        brgRef.current.textContent = `${String(Math.round(progress * 360) % 360).padStart(3, '0')}°`;
      }
      if (legIndex !== lastLeg) {
        lastLeg = legIndex;
        setLeg(legIndex);
      }
    };
    const tick = () => {
      if (!document.hidden) {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const target = clamp01(window.scrollY / max);
        if (reduced) {
          // Waypoint-stepped: snap to the reached leg, no scrubbing.
          p = Math.floor(target * WAYPOINTS.length) / WAYPOINTS.length;
          render(target >= 0.999 ? 1 : p);
        } else {
          p += (target - p) * 0.09;
          if (Math.abs(target - p) < 0.0005) p = target;
          render(p);
        }
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [total]);

  const ticks = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2;
    const long = i % 8 === 0;
    const r1 = long ? 38 : 42;
    return (
      <line
        key={i}
        x1={50 + r1 * Math.sin(a)}
        y1={50 - r1 * Math.cos(a)}
        x2={50 + 46 * Math.sin(a)}
        y2={50 - 46 * Math.cos(a)}
        stroke="var(--brass)"
        strokeWidth={long ? 1.6 : 0.8}
      />
    );
  });

  return (
    <div className="course-instruments" data-compass="bearing sailed dist-to-next-waypoint">
      <p className="sr-only" role="status">
        Waypoint {leg + 1} of {WAYPOINTS.length} reached: {WAYPOINTS[leg]}. Course length{' '}
        {fmt(total)} prep packs.
      </p>
      <div className="course-readout hybrid-mono" aria-hidden="true">
        <span>
          SAILED <span ref={sailedRef}>0</span> / {fmt(total)} PACKS
        </span>
        <span>
          DIST TO NEXT WAYPOINT <span ref={distRef}>{fmt(Math.round(total / WAYPOINTS.length))}</span>
        </span>
        <span className="course-complete">COURSE COMPLETE — {fmt(total)} PACKS</span>
      </div>
      <div className="compass-rose" aria-hidden="true">
        <svg viewBox="0 0 100 100" className="compass-svg" role="presentation">
          <circle cx="50" cy="50" r="48" fill="var(--packet-bright)" stroke="var(--brass)" strokeWidth="1.5" />
          <g className="compass-ring">
            {ticks}
            <text x="50" y="14" textAnchor="middle" className="compass-cardinal">N</text>
            <text x="88" y="53" textAnchor="middle" className="compass-cardinal">E</text>
            <text x="50" y="93" textAnchor="middle" className="compass-cardinal">S</text>
            <text x="12" y="53" textAnchor="middle" className="compass-cardinal">W</text>
            <path d="M50 18 L54 50 L50 46 L46 50 Z" fill="var(--teal-chart)" opacity="0.55" />
          </g>
          <g ref={needleRef} className="compass-needle">
            <path d="M50 16 L54.5 50 L50 45 L45.5 50 Z" fill="var(--vermilion)" />
            <path d="M50 84 L54.5 50 L50 55 L45.5 50 Z" fill="var(--ink)" />
          </g>
          <circle cx="50" cy="50" r="4" fill="var(--packet-bright)" stroke="var(--brass-deep)" strokeWidth="1.5" />
        </svg>
        <span className="compass-brg hybrid-mono">
          BRG <span ref={brgRef}>000°</span>
        </span>
      </div>
    </div>
  );
};
