import React, { useMemo } from 'react';
import { ArrowRight, BookOpen, Sprout } from 'lucide-react';
import coursesData from '../../data/courses.json';
import { getAllMidtermPrepEntries } from '../../utils/midtermPrep';
import { LIBRARY_STATS, fmt } from '../../utils/libraryStats';

interface HybridLandingProps {
  onCourseClick: (code: string) => void;
  onNavigate: (page: string) => void;
}

const PACKET_COURSES = ['CS101', 'MTH101', 'ENG101', 'PSY101', 'MGT101', 'CS201'];

/**
 * Stage 1 landing sections in the approved Celestial × Seed hybrid:
 * stats register (ruled ledger), Prep Hub catalogue drawers, seed-packet
 * course cards with sowing data, the Search → Packet → Practice →
 * Revision great-circle route over a germination root line, and the
 * study-guides strip. Every count is computed from the data registers.
 */
export const HybridLanding: React.FC<HybridLandingProps> = ({ onCourseClick, onNavigate }) => {
  const s = LIBRARY_STATS;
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

  const register: Array<{ value: number; label: string; note: string }> = [
    { value: s.packMcqs, label: 'MCQs in packs', note: `${fmt(s.newMcqsAdded)} newly added` },
    { value: s.packs, label: 'Prep packs', note: `${fmt(s.midtermPacks)} midterm · ${fmt(s.finaltermPacks)} finalterm` },
    { value: s.courses, label: 'VU courses', note: `${fmt(s.prepCourses)} with prep packs` },
    { value: s.documents, label: 'Study documents', note: 'papers · handouts · solutions' },
    { value: s.guides, label: 'Study guides', note: 'one per subject' }
  ];

  const waypoints = [
    { step: 'Search', seed: 'Seed', text: 'Find your course code — the packet is already catalogued.' },
    { step: 'Packet', seed: 'Germination', text: 'Open the midterm or finalterm drawer for that course.' },
    { step: 'Practice', seed: 'Shoot', text: 'Work the MCQs and subjective questions with instant checks.' },
    { step: 'Revision', seed: 'Landfall', text: 'Retry only what you missed, then sit the paper calm.' }
  ];

  return (
    <div className="relative">
      {/* Root progress line down the margin (Seed Library), desktop only */}
      <div aria-hidden="true" className="pointer-events-none absolute left-5 top-0 bottom-0 hidden w-[3px] xl:block">
        <div className="hybrid-root-grow" style={{ left: '50%' }} />
      </div>

      {/* Stats register */}
      <section aria-label="Library register" className="mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div data-reveal className="hybrid-register grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {register.map((item) => (
            <div key={item.label} className="hybrid-register-cell">
              <div className="hybrid-mono text-3xl font-semibold text-[var(--ink)] dark:text-slate-50" data-count-to={item.value}>
                {fmt(item.value)}
              </div>
              <div className="mt-1 text-sm font-semibold text-[var(--ink)] dark:text-slate-100">{item.label}</div>
              <div className="hybrid-mono mt-0.5 text-xs text-[var(--ink-soft)] dark:text-slate-400">{item.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Prep Hub catalogue drawers */}
      <section aria-labelledby="hybrid-prep-hub" className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div data-reveal="waypoint" className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="hybrid-eyebrow">Prep Hub · Catalogue Drawers</p>
            <h2 id="hybrid-prep-hub" className="hybrid-display mt-1 text-4xl text-[var(--ink)] dark:text-slate-50 sm:text-5xl">
              Pull a drawer, start the paper
            </h2>
          </div>
          <span className="hybrid-label-holder">{fmt(s.packs)} packs · {fmt(s.prepCourses)} courses</span>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {[
            {
              title: 'Midterm Drawer',
              packs: s.midtermPacks,
              mcqs: s.midtermMcqs,
              text: 'MCQ and subjective packs for the midterm paper, course by course.'
            },
            {
              title: 'Finalterm Drawer',
              packs: s.finaltermPacks,
              mcqs: s.finaltermMcqs,
              text: 'Finalterm MCQ packs to close the semester with confidence.'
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
              style={{ '--reveal-delay': `${i * 80}ms` } as React.CSSProperties}
              className="hybrid-drawer hybrid-sight p-6 sm:p-8"
            >
              <div className="hybrid-drawer-pull" aria-hidden="true" />
              <div className="hybrid-drawer-label mx-auto mt-5 max-w-md px-5 py-4 text-center">
                <div className="hybrid-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brass-deep)]">
                  {drawer.title}
                </div>
                <div className="hybrid-display mt-1 text-5xl leading-none">
                  <span data-count-to={drawer.packs}>{fmt(drawer.packs)}</span>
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
      </section>

      {/* Seed-packet course cards */}
      <section aria-labelledby="hybrid-packets" className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div data-reveal="waypoint">
          <p className="hybrid-eyebrow">Seed Packets · Most Sown Courses</p>
          <h2 id="hybrid-packets" className="hybrid-display mt-1 text-4xl text-[var(--ink)] dark:text-slate-50 sm:text-5xl">
            Pick a packet, plant the semester
          </h2>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {packets.map((packet, i) => (
            <button
              key={packet.code}
              type="button"
              onClick={() => onCourseClick(packet.code)}
              data-reveal="packet"
              style={{ '--reveal-delay': `${(i % 3) * 80}ms` } as React.CSSProperties}
              className="hybrid-packet text-left"
              aria-label={`Open ${packet.code} ${packet.title}`}
            >
              <span className="hybrid-label-holder self-start">{packet.code}</span>
              <span className="hybrid-display mt-3 block text-3xl leading-tight">{packet.title}</span>
              <span className="hybrid-donor-note mt-1 block text-lg">{packet.faculty}</span>
              <span className="mt-4 block">
                <span className="hybrid-sowing-row"><span>Prep packs</span><strong>{fmt(packet.packs)}</strong></span>
                <span className="hybrid-sowing-row"><span>Pack MCQs</span><strong>{fmt(packet.mcqs)}</strong></span>
                <span className="hybrid-sowing-row"><span>Library files</span><strong>{fmt(packet.files)}</strong></span>
              </span>
              <span className="mt-4 flex items-center gap-2 font-semibold text-[var(--germ-deep)] dark:text-emerald-300">
                Sow this course <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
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
      </section>

      {/* Great-circle route over the germination line */}
      <section
        data-route-section
        data-germ-section
        aria-labelledby="hybrid-route"
        className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 lg:px-8"
      >
        <div data-reveal="waypoint" className="text-center">
          <p className="hybrid-eyebrow">The Study Route · Seed → Landfall</p>
          <h2 id="hybrid-route" className="hybrid-display mt-1 text-4xl text-[var(--ink)] dark:text-slate-50 sm:text-5xl">
            Search → Packet → Practice → Revision
          </h2>
        </div>
        <div className="relative mt-8">
          <svg viewBox="0 0 1000 90" className="hidden w-full md:block" aria-hidden="true" role="presentation">
            <path d="M40 70 C 260 8, 420 84, 500 44 S 800 8, 960 62" fill="none" stroke="var(--brass)" strokeWidth="2.5" className="hybrid-route-solid" />
            <path d="M40 70 C 260 8, 420 84, 500 44 S 800 8, 960 62" fill="none" stroke="var(--teal-chart)" strokeWidth="1.5" className="hybrid-route-path" />
            {[40, 347, 653, 960].map((cx, i) => (
              <g key={cx} className="hybrid-waypoint">
                <circle cx={cx} cy={i === 0 ? 70 : i === 3 ? 62 : 44} r="7" fill="var(--packet-bright)" stroke="var(--brass)" strokeWidth="2.5" />
                <text x={cx} y={i === 0 ? 70 : i === 3 ? 62 : 44} textAnchor="middle" dominantBaseline="central" fontSize="10" fill="var(--brass-deep)" fontFamily="var(--font-mono)">{i + 1}</text>
              </g>
            ))}
          </svg>
          <div className="hybrid-root-line grid grid-cols-1 gap-5 md:grid-cols-4">
            <div className="hybrid-root-grow hidden md:block" aria-hidden="true" />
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
                  {wp.seed} · Waypoint {i + 1}
                </p>
                <h3 className="hybrid-display mt-1 text-3xl text-[var(--ink)] dark:text-slate-50">{wp.step}</h3>
                <p className="mt-2 text-base leading-relaxed text-[var(--ink-soft)] dark:text-slate-300">{wp.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Study-guides strip */}
      <section aria-labelledby="hybrid-guides" className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div data-reveal className="hybrid-chart-frame bg-[var(--ink-deep)] p-6 text-[#f3ead2] sm:p-9">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="hybrid-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brass-bright)]">
                Study Guides · Sowing Calendar
              </p>
              <h2 id="hybrid-guides" className="hybrid-display mt-2 text-4xl leading-tight sm:text-5xl">
                <span data-count-to={s.guides}>{fmt(s.guides)}</span> midterm study guides, one per subject
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#e6dcc0]">
                Short, calm guides that tell you what to study first — open yours before the paper, not the night before.
              </p>
            </div>
            <a
              href="/study-guides"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('study-guides');
              }}
              className="hybrid-banner-pill shrink-0"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" /> Open study guides
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
