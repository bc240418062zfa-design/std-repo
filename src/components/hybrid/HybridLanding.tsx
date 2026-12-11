import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Sprout } from 'lucide-react';
import coursesData from '../../data/courses.json';
import { getAllMidtermPrepEntries } from '../../utils/midtermPrep';
import { LIBRARY_STATS, fmt } from '../../utils/libraryStats';

interface HybridLandingProps {
  onCourseClick: (code: string) => void;
  onNavigate: (page: string) => void;
}

const PACKET_COURSES = ['CS101', 'MTH101', 'ENG101', 'PSY101', 'MGT101', 'CS201', 'MTH202', 'ENG201'];
const LOG_KEY = 'mihora-logged-sections';
const SECTION_IDS = ['register', 'drawers', 'packets', 'route', 'guides'] as const;

/**
 * Knot-tying LOGGED log (Celestial F5): each section heading carries a
 * real button; tying the knot plays a loop flourish (400ms ease-knot),
 * prints a vermilion LOGGED tick and persists in sessionStorage.
 * Unreached sections refuse: "NOT YET REACHED". aria-pressed carries state.
 */
const KnotLog: React.FC<{
  id: string;
  label: string;
  logged: boolean;
  onToggle: (id: string) => void;
}> = ({ id, label, logged, onToggle }) => {
  const [refused, setRefused] = useState(false);
  const handle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const section = e.currentTarget.closest('[data-log-section]');
    const rect = section?.getBoundingClientRect();
    if (!logged && rect && rect.top > window.innerHeight * 0.9) {
      setRefused(true);
      window.setTimeout(() => setRefused(false), 2600);
      return;
    }
    onToggle(id);
  };
  return (
    <span className="knot-log">
      <button
        type="button"
        aria-pressed={logged}
        aria-label={logged ? `${label} logged. Undo log entry` : `Log ${label} as reached`}
        onClick={handle}
        className={`knot-log-button hybrid-knot ${logged ? 'is-logged' : ''}`}
        data-knot-log={id}
      >
        <svg viewBox="0 0 28 28" className="knot-loop" aria-hidden="true">
          <path
            d="M14 3 C 22 3, 25 9, 21 14 C 17 19, 7 19, 7 13 C 7 7, 14 5, 18 9 C 21 12, 19 18, 14 21 L 14 25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span>{logged ? 'LOGGED ✓' : 'Tie the knot'}</span>
      </button>
      {refused && (
        <span className="knot-refusal" role="status">
          NOT YET REACHED — sail to this section first.
        </span>
      )}
    </span>
  );
};

/** Section header in a brass label holder (Seed 103-4) + knot log. */
const SectionHeader: React.FC<{
  holder: string;
  headingId: string;
  title: React.ReactNode;
  logId: string;
  logged: boolean;
  onToggleLog: (id: string) => void;
  align?: 'left' | 'center';
  extra?: React.ReactNode;
}> = ({ holder, headingId, title, logId, logged, onToggleLog, align = 'left', extra }) => (
  <div
    data-reveal="waypoint"
    className={`flex flex-wrap items-end gap-3 ${align === 'center' ? 'justify-center text-center' : 'justify-between'}`}
  >
    <div className={align === 'center' ? 'flex flex-col items-center' : ''}>
      <span className="hybrid-label-holder hybrid-section-holder">{holder}</span>
      <h2 id={headingId} className="hybrid-display mt-2 text-4xl text-[var(--ink)] dark:text-slate-50 sm:text-5xl">
        {title}
      </h2>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      {extra}
      <KnotLog id={logId} label={holder} logged={logged} onToggle={onToggleLog} />
    </div>
  </div>
);

/** Twine rule closing each section (Seed 103-16). */
const TwineRule: React.FC = () => <div className="hybrid-twine-rule" aria-hidden="true" />;

/** Counter: animated figure aria-hidden, final value for AT (F14). */
const Count: React.FC<{ value: number; className?: string }> = ({ value, className }) => (
  <>
    <span aria-hidden="true" data-count-to={value} className={className}>
      {fmt(value)}
    </span>
    <span className="sr-only">{fmt(value)}</span>
  </>
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/**
 * Sowing calendar seasons (Seed 103-1): a study-rhythm analogue, labelled
 * as such — sow = midterm packs, grow = practice, harvest = finalterm
 * packs, rest = guides. Not VU dates; window counts come from the register.
 */
const seasonFor = (month: number): 'sow' | 'grow' | 'harvest' | 'rest' => {
  if ([0, 1, 6, 7].includes(month)) return 'sow';
  if ([2, 8].includes(month)) return 'grow';
  if ([3, 4, 9, 10].includes(month)) return 'harvest';
  return 'rest';
};
const SEASON_LABEL = { sow: 'Sow · midterm', grow: 'Grow · practice', harvest: 'Harvest · finalterm', rest: 'Rest · guides' } as const;

/**
 * Landing sections in the approved Celestial (062, priority 1) x Seed
 * Library (103, priority 2) hybrid. Every count is computed from the
 * data registers; data words are verbatim.
 */
export const HybridLanding: React.FC<HybridLandingProps> = ({ onCourseClick, onNavigate }) => {
  const s = LIBRARY_STATS;
  const [logged, setLogged] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(LOG_KEY);
      if (raw) setLogged(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      /* session log is an enhancement only */
    }
  }, []);

  const toggleLog = useCallback((id: string) => {
    setLogged((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.sessionStorage.setItem(LOG_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);
  const logComplete = SECTION_IDS.every((id) => logged[id]);

  const packets = useMemo(() => {
    const entries = getAllMidtermPrepEntries();
    return PACKET_COURSES.map((code) => {
      const course = coursesData.find((c) => c.code === code);
      const mine = entries.filter((e) => e.courseCode === code);
      return {
        code,
        title: course?.title ?? code,
        faculty: course?.faculty ?? '',
        files: course?.fileCount ?? 0,
        packs: mine.length,
        mcqs: mine.reduce((sum, e) => sum + (e.kind === 'mcqs' ? e.itemCount : 0), 0)
      };
    });
  }, []);
  // Stamp threshold from the register: the packet with the fewest pack
  // MCQs is stamped LOW STOCK — computed, never typed (Seed 103-6).
  const lowStockCode = useMemo(
    () => packets.reduce((min, p) => (p.mcqs < min.mcqs ? p : min), packets[0])?.code,
    [packets]
  );

  const register: Array<{ value: number; label: string; note: string }> = [
    { value: s.packMcqs, label: 'MCQs in packs', note: `${fmt(s.newMcqsAdded)} newly added` },
    { value: s.packs, label: 'Prep packs', note: `${fmt(s.midtermPacks)} midterm · ${fmt(s.finaltermPacks)} finalterm` },
    { value: s.courses, label: 'VU courses', note: `${fmt(s.prepCourses)} with prep packs` },
    { value: s.documents, label: 'Study documents', note: 'papers · handouts · solutions' },
    { value: s.guides, label: 'Study guides', note: 'one per subject' }
  ];

  const waypoints = [
    { step: 'Search', seed: 'Seed', day: 'Day 0', text: 'Find your course code — the packet is already catalogued.' },
    { step: 'Packet', seed: 'Germination', day: 'Day 3', text: 'Open the midterm or finalterm drawer for that course.' },
    { step: 'Practice', seed: 'Shoot', day: 'Day 7', text: 'Work the MCQs and subjective questions with instant checks.' },
    { step: 'Revision', seed: 'Landfall', day: 'Day 14', text: 'Retry only what you missed, then sit the paper calm.' }
  ];

  const currentMonth = new Date().getMonth();
  const seasonCounts = {
    sow: s.midtermPacks,
    grow: s.packMcqs,
    harvest: s.finaltermPacks,
    rest: s.guides
  } as const;

  return (
    <div className="relative" data-hybrid-landing="celestial seed-library">
      {/* Root line down the margin (Seed 103-5): whole-page scroll,
          shown from 900px, branch ticks at section boundaries. */}
      <div aria-hidden="true" className="hybrid-root-margin">
        <div className="hybrid-root-grow hybrid-root-page" />
        {SECTION_IDS.map((id, i) => (
          <span key={id} className="hybrid-root-branch" style={{ top: `${8 + i * 21}%` }} />
        ))}
      </div>

      {/* Stats register */}
      <section
        data-log-section
        aria-labelledby="hybrid-register"
        className="mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6 lg:px-8"
      >
        <SectionHeader
          holder="Library Register · Waypoint 1"
          headingId="hybrid-register"
          title="The register, counted honestly"
          logId="register"
          logged={!!logged.register}
          onToggleLog={toggleLog}
        />
        <div data-reveal className="hybrid-register mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {register.map((item) => (
            <div key={item.label} className="hybrid-register-cell">
              <div className="hybrid-mono text-3xl font-semibold text-[var(--ink)] dark:text-slate-50">
                <Count value={item.value} />
              </div>
              <div className="mt-1 text-sm font-semibold text-[var(--ink)] dark:text-slate-100">{item.label}</div>
              <div className="hybrid-mono mt-0.5 text-xs text-[var(--ink-soft)] dark:text-slate-400">{item.note}</div>
            </div>
          ))}
        </div>
        <TwineRule />
      </section>

      {/* Prep Hub catalogue drawers */}
      <section
        data-log-section
        aria-labelledby="hybrid-prep-hub"
        className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 lg:px-8"
      >
        <SectionHeader
          holder="Prep Hub · Catalogue Drawers"
          headingId="hybrid-prep-hub"
          title="Pull a drawer, start the paper"
          logId="drawers"
          logged={!!logged.drawers}
          onToggleLog={toggleLog}
          extra={<span className="hybrid-label-holder">{fmt(s.packs)} packs · {fmt(s.prepCourses)} courses</span>}
        />
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {[
            {
              title: 'Midterm Drawer',
              packs: s.midtermPacks,
              mcqs: s.midtermMcqs,
              text: 'MCQ and subjective packs for the midterm paper, course by course.',
              sight: 'Waypoint 2 · Midterm drawer'
            },
            {
              title: 'Finalterm Drawer',
              packs: s.finaltermPacks,
              mcqs: s.finaltermMcqs,
              text: 'Finalterm MCQ packs to close the semester with confidence.',
              sight: 'Waypoint 2 · Finalterm drawer'
            }
          ].map((drawer, i) => (
            <a
              key={drawer.title}
              href="/prep-hub"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('prep-hub');
              }}
              data-reveal="packet"
              data-sight={drawer.sight}
              style={{ '--reveal-delay': `${i * 80}ms` } as React.CSSProperties}
              className="hybrid-drawer hybrid-sight p-6 sm:p-8"
            >
              <div className="hybrid-drawer-pull" aria-hidden="true" />
              <div className="hybrid-drawer-label mx-auto mt-5 max-w-md px-5 py-4 text-center">
                <div className="hybrid-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brass-deep)]">
                  {drawer.title}
                </div>
                <div className="hybrid-display mt-1 text-5xl leading-none">
                  <Count value={drawer.packs} />
                  <span className="ml-2 text-2xl">packs</span>
                </div>
                <div className="hybrid-mono mt-2 text-sm">{fmt(drawer.mcqs)} MCQs inside</div>
              </div>
              <p className="mx-auto mt-5 max-w-md text-center text-base leading-relaxed text-[#f7efdb]">{drawer.text}</p>
              <span className="mt-5 flex items-center justify-center gap-2 font-semibold text-[var(--brass-bright)]">
                Open the drawer <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
        <TwineRule />
      </section>

      {/* Seed-packet course cards: 4 / 2 / 1 grid, eight packets */}
      <section
        data-log-section
        aria-labelledby="hybrid-packets"
        className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 lg:px-8"
      >
        <SectionHeader
          holder="Seed Packets · Most Sown Courses"
          headingId="hybrid-packets"
          title="Pick a packet, plant the semester"
          logId="packets"
          logged={!!logged.packets}
          onToggleLog={toggleLog}
        />
        <ul className="mt-6 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {packets.map((packet, i) => (
            <li key={packet.code} className="flex">
              <button
                type="button"
                onClick={() => onCourseClick(packet.code)}
                data-reveal="packet"
                data-sight={`Packet ${packet.code} · ${fmt(packet.mcqs)} pack MCQs`}
                style={{ '--reveal-delay': `${(i % 4) * 80}ms` } as React.CSSProperties}
                className="hybrid-packet w-full text-left"
                aria-label={`Open ${packet.code} ${packet.title}`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="hybrid-label-holder self-start">{packet.code}</span>
                  {packet.code === lowStockCode && (
                    <span className="hybrid-stamp" aria-label="Low stock stamp">
                      Low stock
                    </span>
                  )}
                </span>
                <span className="hybrid-display mt-3 block text-3xl leading-tight">{packet.title}</span>
                <span className="hybrid-donor-note mt-1 block text-lg">{packet.faculty}</span>
                <span className="mt-4 block">
                  <span className="hybrid-sowing-row"><span>Prep packs</span><strong>{fmt(packet.packs)}</strong></span>
                  <span className="hybrid-sowing-row"><span>Pack MCQs</span><strong>{fmt(packet.mcqs)}</strong></span>
                  <span className="hybrid-sowing-row"><span>Library files</span><strong>{fmt(packet.files)}</strong></span>
                </span>
                <span className="mt-4 flex items-center gap-2 font-semibold text-[var(--germ-deep)] dark:text-[#7fb069]">
                  Sow this course <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div data-reveal className="mt-6 text-center">
          <a
            href="/courses"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('courses');
            }}
            className="hybrid-start"
          >
            Browse all {fmt(s.courses)} courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <TwineRule />
      </section>

      {/* Great-circle route over the germination scene */}
      <section
        data-log-section
        data-route-section
        data-germ-section
        aria-labelledby="hybrid-route"
        className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 lg:px-8"
      >
        <SectionHeader
          holder="The Study Route · Seed → Landfall"
          headingId="hybrid-route"
          title="Search → Packet → Practice → Revision"
          logId="route"
          logged={!!logged.route}
          onToggleLog={toggleLog}
          align="center"
        />

        {/* Germination scene (Seed 103-2): seed splits, root descends,
            shoot rises — scrubbed by --germ-progress, day 0 to 14. */}
        <div className="germination-scene" data-germination="seed root shoot day-counter">
          <svg viewBox="0 0 320 190" className="germination-svg" aria-hidden="true" role="presentation">
            <line x1="10" y1="96" x2="310" y2="96" stroke="var(--twine)" strokeWidth="2" strokeDasharray="5 5" />
            <text x="306" y="88" textAnchor="end" className="germination-soil-label">soil line</text>
            {/* Root: descends and branches */}
            <path className="germination-root" d="M160 108 C 156 128, 150 142, 138 168" fill="none" stroke="var(--germ-green)" strokeWidth="3" strokeLinecap="round" />
            <path className="germination-root germination-root-branch" d="M155 130 C 168 140, 178 150, 186 170" fill="none" stroke="var(--germ-green)" strokeWidth="2" strokeLinecap="round" />
            <path className="germination-root germination-root-branch" d="M148 148 C 136 154, 128 162, 122 176" fill="none" stroke="var(--germ-green)" strokeWidth="1.6" strokeLinecap="round" />
            {/* Seed coat, split open */}
            <path className="germination-seed germination-seed-left" d="M160 92 C 140 88, 132 104, 142 116 C 150 124, 160 120, 160 108 Z" fill="var(--drawer-oak)" />
            <path className="germination-seed germination-seed-right" d="M160 92 C 180 88, 188 104, 178 116 C 170 124, 160 120, 160 108 Z" fill="#8a683f" />
            {/* Shoot: rises through the soil line, leaves unfurl */}
            <path className="germination-shoot" d="M160 100 C 160 78, 162 58, 160 38" fill="none" stroke="var(--germ-green)" strokeWidth="3.5" strokeLinecap="round" />
            <path className="germination-leaf germination-leaf-left" d="M160 52 C 138 44, 124 30, 122 14 C 140 16, 154 30, 160 46 Z" fill="var(--germ-green)" />
            <path className="germination-leaf germination-leaf-right" d="M161 44 C 182 36, 196 22, 198 6 C 180 8, 166 22, 161 38 Z" fill="#5d8a4c" />
          </svg>
          <div className="germination-readout">
            <p className="hybrid-mono germination-day" aria-hidden="true">
              DAY <span data-germ-day>14</span> / 14
            </p>
            <p className="germination-note">
              Germination, honestly labelled: a 14-day revision count — seed to shoot as you
              scroll the route. Day 0 sowing, Day 7 practice, Day 14 landfall.
            </p>
            <div className="germination-day-labels hybrid-mono" aria-hidden="true">
              <span>Day 0</span>
              <span>Day 7</span>
              <span>Day 14</span>
            </div>
          </div>
        </div>

        <div className="relative mt-8">
          <svg viewBox="0 0 1000 90" className="hidden w-full md:block" aria-hidden="true" role="presentation">
            <path d="M40 70 C 260 8, 420 84, 500 44 S 800 8, 960 62" fill="none" stroke="var(--brass)" strokeWidth="1.5" strokeDasharray="7 5" className="hybrid-route-path" />
            {[40, 347, 653, 960].map((cx, i) => (
              <g key={cx} className="hybrid-waypoint">
                <circle cx={cx} cy={i === 0 ? 70 : i === 3 ? 62 : 44} r="7" fill="var(--packet-bright)" stroke="var(--brass)" strokeWidth="2.5" />
                <text x={cx} y={i === 0 ? 70 : i === 3 ? 62 : 44} textAnchor="middle" dominantBaseline="central" fontSize="10" fill="var(--brass-deep)" fontFamily="var(--font-mono)">{i + 1}</text>
              </g>
            ))}
          </svg>
          <div className="hybrid-root-line grid grid-cols-1 gap-6 md:grid-cols-4">
            <div className="hybrid-root-grow hybrid-root-centre" aria-hidden="true" />
            {waypoints.map((wp, i) => (
              <article
                key={wp.step}
                data-reveal="waypoint"
                style={{ '--reveal-delay': `${i * 90}ms` } as React.CSSProperties}
                className="hybrid-register relative p-5 text-center"
              >
                <div className="hybrid-seed-dot mx-auto">
                  <Sprout className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="hybrid-mono mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brass-deep)] dark:text-[var(--brass-bright)]">
                  {wp.seed} · Waypoint {i + 1} · {wp.day}
                </p>
                <h3 className="hybrid-display mt-1 text-3xl text-[var(--ink)] dark:text-slate-50">{wp.step}</h3>
                <p className="mt-2 text-base leading-relaxed text-[var(--ink-soft)] dark:text-slate-300">{wp.text}</p>
              </article>
            ))}
          </div>
        </div>
        <TwineRule />
      </section>

      {/* Study guides + real 12-month sowing calendar strip */}
      <section
        data-log-section
        aria-labelledby="hybrid-guides"
        className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 lg:px-8"
      >
        <div data-reveal className="hybrid-chart-frame bg-[var(--ink-deep)] p-6 text-[#f3ead2] sm:p-9">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="hybrid-label-holder hybrid-section-holder">Study Guides · Sowing Calendar</span>
              <h2 id="hybrid-guides" className="hybrid-display mt-3 text-4xl leading-tight sm:text-5xl">
                <Count value={s.guides} /> midterm study guides, one per subject
              </h2>
              <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-[#e6dcc0]">
                Short, calm guides that tell you what to study first — open yours before the paper, not the night before.
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-3">
              <a
                href="/study-guides"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('study-guides');
                }}
                className="hybrid-banner-pill"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" /> Open study guides
              </a>
              <KnotLog id="guides" label="Study Guides" logged={!!logged.guides} onToggle={toggleLog} />
            </div>
          </div>

          {/* Sowing calendar (Seed 103-1): twelve months, sow windows in
              germ-green, harvest in twine, current month ringed; the
              scroll-linked month is marked as the page sails. */}
          <div className="sowing-calendar" data-sowing-calendar="12-month sow harvest">
            <ol className="sowing-months">
              {MONTHS.map((month, i) => {
                const season = seasonFor(i);
                return (
                  <li
                    key={month}
                    data-sowing-month={i}
                    className={`sowing-month sowing-${season} ${i === currentMonth ? 'is-current-month' : ''}`}
                    aria-current={i === currentMonth ? 'date' : undefined}
                  >
                    <span className="sowing-month-name hybrid-mono">{month}</span>
                    <span className="sowing-month-season">{SEASON_LABEL[season]}</span>
                    <span className="sowing-month-count hybrid-mono">{fmt(seasonCounts[season])}</span>
                  </li>
                );
              })}
            </ol>
            <p className="sowing-calendar-note">
              Sowing calendar — a study rhythm, not VU dates: sow windows carry the{' '}
              {fmt(s.midtermPacks)} midterm packs in germ-green, harvest windows the{' '}
              {fmt(s.finaltermPacks)} finalterm packs in twine, rest months the {fmt(s.guides)}{' '}
              guides. This month is ringed; the marked month follows your scroll.
            </p>
          </div>
        </div>
        {logComplete && (
          <p className="hybrid-log-complete hybrid-mono" role="status">
            LOG COMPLETE ✓ — every waypoint on this sheet is tied and logged.
          </p>
        )}
        <TwineRule />
      </section>
    </div>
  );
};
