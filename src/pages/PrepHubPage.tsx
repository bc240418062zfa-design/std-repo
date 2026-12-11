import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  BookOpen,
  ListChecks,
  FileText,
  ArrowRight,
  X,
  Filter,
  GraduationCap,
  ChevronRight
} from 'lucide-react';
import {
  getAllMidtermPrepEntries,
  getMidtermCoursesGrouped,
  getPastPaperDocLinks
} from '../utils/midtermPrep';
import { CelestialPageHeader } from '../components/CelestialBackdrop';
import { HybridMotion } from '../components/hybrid/HybridMotion';
import {
  AnimatedCounter,
  ScrollReveal,
  EASE_OUT_EXPO
} from '../components/MotionPrimitives';

interface PrepHubPageProps {
  onOpenMidtermDoc: (filename: string) => void;
  onSelectCourse: (courseCode: string) => void;
}

type TermTab = 'all' | 'midterm' | 'finalterm';
type TrackFilter = 'all' | 'mcqs' | 'subjective';

type GroupedCourse = ReturnType<typeof getMidtermCoursesGrouped>[number];

export const PrepHubPage: React.FC<PrepHubPageProps> = ({
  onOpenMidtermDoc,
  onSelectCourse
}) => {
  const allEntries = useMemo(() => getAllMidtermPrepEntries(), []);
  const groupedCourses = useMemo(() => getMidtermCoursesGrouped(), []);

  const [searchQuery, setSearchQuery] = useState('');
  const [termTab, setTermTab] = useState<TermTab>('all');
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [selectedFaculty, setSelectedFaculty] = useState<string>('ALL');
  const [selectedPrefix, setSelectedPrefix] = useState<string>('ALL');
  const [midtermLimit, setMidtermLimit] = useState<number>(48);
  const [finaltermLimit, setFinaltermLimit] = useState<number>(48);

  // All counts are computed from the index — never hardcoded.
  const stats = useMemo(() => {
    let totalQuestions = 0;
    let totalPages = 0;
    let midtermPacks = 0;
    let finaltermPacks = 0;
    let midtermQuestions = 0;
    let finaltermQuestions = 0;
    let mcqsFiles = 0;
    let midtermMcqsFiles = 0;
    let subjectiveFiles = 0;

    for (const item of allEntries) {
      totalQuestions += item.itemCount;
      totalPages += item.pageCount;
      if (item.term === 'finalterm') {
        finaltermPacks++;
        finaltermQuestions += item.itemCount;
      } else {
        midtermPacks++;
        midtermQuestions += item.itemCount;
      }
      if (item.kind === 'mcqs') {
        mcqsFiles++;
        if (item.term !== 'finalterm') midtermMcqsFiles++;
      } else subjectiveFiles++;
    }

    const midtermCourses = groupedCourses.filter((c) => c.mcqsEntry || c.subjectiveEntry).length;
    const finaltermCourses = groupedCourses.filter((c) => c.finaltermEntry).length;

    return {
      totalCourses: groupedCourses.length,
      totalFiles: allEntries.length,
      midtermPacks,
      finaltermPacks,
      midtermQuestions,
      finaltermQuestions,
      midtermCourses,
      finaltermCourses,
      mcqsFiles,
      midtermMcqsFiles,
      subjectiveFiles,
      totalQuestions,
      totalPages
    };
  }, [allEntries, groupedCourses]);

  const faculties = useMemo(() => {
    const set = new Set<string>();
    for (const c of groupedCourses) {
      if (c.faculty) set.add(c.faculty);
    }
    return ['ALL', ...Array.from(set).sort()];
  }, [groupedCourses]);

  const prefixes = useMemo(() => {
    const set = new Set<string>();
    for (const c of groupedCourses) {
      const p = c.courseCode.replace(/\d+.*$/, '').toUpperCase();
      if (p) set.add(p);
    }
    return ['ALL', ...Array.from(set).sort()];
  }, [groupedCourses]);

  const matchesCommonFilters = (course: GroupedCourse): boolean => {
    if (selectedFaculty !== 'ALL' && course.faculty !== selectedFaculty) return false;
    if (selectedPrefix !== 'ALL') {
      const prefix = course.courseCode.replace(/\d+.*$/, '').toUpperCase();
      if (prefix !== selectedPrefix) return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      course.courseCode.toLowerCase().includes(q) ||
      course.courseTitle.toLowerCase().includes(q) ||
      course.faculty.toLowerCase().includes(q) ||
      course.topics.some((t) => t.toLowerCase().includes(q))
    );
  };

  const filteredMidtermCourses = useMemo(
    () =>
      groupedCourses.filter((course) => {
        if (!course.mcqsEntry && !course.subjectiveEntry) return false;
        if (trackFilter === 'mcqs' && !course.mcqsEntry) return false;
        if (trackFilter === 'subjective' && !course.subjectiveEntry) return false;
        return matchesCommonFilters(course);
      }),
    [groupedCourses, searchQuery, selectedFaculty, selectedPrefix, trackFilter]
  );

  const filteredFinaltermCourses = useMemo(
    () =>
      groupedCourses.filter((course) => {
        if (!course.finaltermEntry) return false;
        // Finalterm packs are MCQs only — a Subjective track filter
        // hides the whole finalterm section (see the section render).
        return matchesCommonFilters(course);
      }),
    [groupedCourses, searchQuery, selectedFaculty, selectedPrefix]
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    termTab !== 'all' ||
    trackFilter !== 'all' ||
    selectedFaculty !== 'ALL' ||
    selectedPrefix !== 'ALL';

  // Subjective packs live in the midterm drawer, so the Subjective
  // track keeps the midterm section open and hides only finalterm
  // (finalterm packs are MCQs only).
  const showMidtermSection = termTab !== 'finalterm';
  const showFinaltermSection = termTab !== 'midterm' && trackFilter !== 'subjective';

  const visibleMidtermCourses = useMemo(() => {
    if (hasActiveFilters) return filteredMidtermCourses;
    return filteredMidtermCourses.slice(0, midtermLimit);
  }, [filteredMidtermCourses, hasActiveFilters, midtermLimit]);

  const visibleFinaltermCourses = useMemo(() => {
    if (hasActiveFilters) return filteredFinaltermCourses;
    return filteredFinaltermCourses.slice(0, finaltermLimit);
  }, [filteredFinaltermCourses, hasActiveFilters, finaltermLimit]);

  const quickCourses = ['CS101', 'CS201', 'CS301', 'CS304', 'CS403', 'ENG101', 'ENG201', 'MGT101', 'MTH101', 'PAK301'];

  const resetFilters = () => {
    setSearchQuery('');
    setTermTab('all');
    setTrackFilter('all');
    setSelectedFaculty('ALL');
    setSelectedPrefix('ALL');
  };

  // Term/track invariant: finalterm packs are MCQs only, so the
  // combination Finalterm + Subjective can never be entered. Search and
  // Popular shortcuts deliberately never mutate term/track.
  const selectTerm = (next: TermTab) => {
    setTermTab(next);
    if (next === 'finalterm' && trackFilter === 'subjective') {
      setTrackFilter('all');
    }
  };

  const selectTrack = (next: TrackFilter) => {
    if (next === 'subjective' && termTab === 'finalterm') return;
    setTrackFilter(next);
  };

  const renderCourseCard = (course: GroupedCourse, section: 'midterm' | 'finalterm', index = 0) => {
    const topPastPaper = getPastPaperDocLinks(course.courseCode)[0];
    return (
      <article
        key={`${section}-${course.courseCode}`}
        className="hybrid-packet hybrid-sight prep-packet-in"
        style={{ animationDelay: `${Math.min(index, 11) * 45}ms` }}
      >
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <span className="hybrid-label-holder" style={{ fontSize: '13px' }}>
              {course.courseCode}
            </span>
            <span className="hybrid-mono text-[12px] text-[var(--ink-soft)] dark:text-[#b9c5d8] truncate max-w-[58%] text-right pt-1">
              {course.faculty}
            </span>
          </div>

          <h3 className="hybrid-display text-xl font-bold leading-snug text-[var(--ink)] dark:text-[#f0e7d3]">
            {course.courseTitle}
          </h3>

          {course.topics.length > 0 && (
            <p className="text-xs text-[var(--ink-soft)] dark:text-[#b9c5d8] line-clamp-3 sm:line-clamp-2 leading-relaxed">
              {course.topics.slice(0, 3).join(' · ')}
            </p>
          )}
        </div>

        <div className="mt-auto space-y-1 pt-3">
          <div className="hybrid-twine-rule mb-2" style={{ marginTop: 0 }} aria-hidden="true" />
          {section === 'midterm' && course.mcqsEntry && (trackFilter === 'all' || trackFilter === 'mcqs') && (
            <a
              href={`/midterm-prep/${course.mcqsEntry.filename}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenMidtermDoc(course.mcqsEntry!.filename);
              }}
              className="group hybrid-sowing-row min-h-[44px] items-center rounded-md px-2 transition-colors hover:bg-[rgba(78,122,114,0.10)]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <ListChecks className="w-4 h-4 text-[var(--teal-deep)] dark:text-[#7fb069] shrink-0" />
                <span className="text-xs font-bold text-[var(--ink)] dark:text-[#f0e7d3] truncate">
                  Midterm Important MCQs
                </span>
              </span>
              <span className="flex items-center gap-1 hybrid-mono text-[12px] font-bold text-[var(--teal-deep)] dark:text-[#7fb069] shrink-0 tabular-nums">
                <span>{course.mcqsEntry.itemCount} Qs</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </a>
          )}

          {section === 'midterm' && course.subjectiveEntry && (trackFilter === 'all' || trackFilter === 'subjective') && (
            <a
              href={`/midterm-prep/${course.subjectiveEntry.filename}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenMidtermDoc(course.subjectiveEntry!.filename);
              }}
              className="group hybrid-sowing-row min-h-[44px] items-center rounded-md px-2 transition-colors hover:bg-[rgba(196,154,74,0.14)]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-[var(--brass-deep)] dark:text-[var(--brass-bright)] shrink-0" />
                <span className="text-xs font-bold text-[var(--ink)] dark:text-[#f0e7d3] truncate">
                  Midterm Subjective (Solved)
                </span>
              </span>
              <span className="flex items-center gap-1 hybrid-mono text-[12px] font-bold text-[var(--brass-deep)] dark:text-[var(--brass-bright)] shrink-0 tabular-nums">
                <span>{course.subjectiveEntry.itemCount} Q&amp;As</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </a>
          )}

          {section === 'finalterm' && course.finaltermEntry && (
            <a
              href={`/midterm-prep/${course.finaltermEntry.filename}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenMidtermDoc(course.finaltermEntry!.filename);
              }}
              className="group hybrid-sowing-row min-h-[44px] items-center rounded-md px-2 transition-colors hover:bg-[rgba(76,122,63,0.12)]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <ListChecks className="w-4 h-4 text-[var(--germ-deep)] dark:text-[#7fb069] shrink-0" />
                <span className="text-xs font-bold text-[var(--ink)] dark:text-[#f0e7d3] truncate">
                  Finalterm Important MCQs
                </span>
              </span>
              <span className="flex items-center gap-1 hybrid-mono text-[12px] font-bold text-[var(--germ-deep)] dark:text-[#7fb069] shrink-0 tabular-nums">
                <span>{course.finaltermEntry.itemCount} Qs</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </a>
          )}

          <div className="pt-1 flex items-center justify-between gap-2">
            {topPastPaper ? (
              <a
                href={`/doc/${topPastPaper.slug}`}
                className="inline-flex min-h-[44px] items-center gap-1 px-1 text-[12px] font-bold text-[var(--teal-deep)] dark:text-[#7fb069] hover:underline transition-colors"
              >
                <FileText className="w-3 h-3" />
                <span>Past papers</span>
              </a>
            ) : (
              <span />
            )}
            <a
              href={`/courses/${course.courseCode.toLowerCase()}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectCourse(course.courseCode);
              }}
              className="inline-flex min-h-[44px] items-center gap-1 px-1 text-[12px] font-semibold text-[var(--ink-soft)] dark:text-[#b9c5d8] hover:text-[var(--brass-deep)] dark:hover:text-[var(--brass-bright)] transition-colors"
            >
              <span>All {course.courseCode} Course Files</span>
              <ChevronRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </article>
    );
  };

  const renderSection = (
    section: 'midterm' | 'finalterm',
    filtered: GroupedCourse[],
    visible: GroupedCourse[],
    limit: number,
    setLimit: (n: number) => void
  ) => {
    const isMidterm = section === 'midterm';
    const packCount = isMidterm ? stats.midtermPacks : stats.finaltermPacks;
    const courseCount = isMidterm ? stats.midtermCourses : stats.finaltermCourses;
    const questionCount = isMidterm ? stats.midtermQuestions : stats.finaltermQuestions;
    return (
      <section
        aria-label={isMidterm ? 'Midterm packs' : 'Finalterm packs'}
        className="space-y-4"
      >
        <div
          className="hybrid-section-holder flex flex-wrap items-end justify-between gap-3 px-1"
          data-reveal="waypoint"
        >
          <div>
            <span className="hybrid-label-holder">
              {isMidterm ? 'Drawer I · Midterm' : 'Drawer II · Finalterm'}
            </span>
            <h2 className="hybrid-display text-2xl sm:text-3xl font-bold text-[var(--ink)] dark:text-[#f0e7d3] mt-2">
              {isMidterm ? 'Midterm Packs' : 'Finalterm Packs'}
            </h2>
            <p className="hybrid-mono text-xs text-[var(--ink-soft)] dark:text-[#b9c5d8] mt-1 tabular-nums">
              {packCount.toLocaleString()} packs · {courseCount.toLocaleString()} of{' '}
              {stats.totalCourses.toLocaleString()} courses with {isMidterm ? 'midterm' : 'finalterm'} packs ·{' '}
              {questionCount.toLocaleString()} questions
            </p>
          </div>
          <span className="hybrid-label-holder tabular-nums">
            Showing {visible.length} of {filtered.length} {isMidterm ? 'midterm' : 'finalterm'} subjects
          </span>
        </div>
        <div className="hybrid-twine-rule" style={{ marginTop: '0.5rem' }} aria-hidden="true" />

        {visible.length === 0 ? (
          <div className="hybrid-empty-drawer space-y-3">
            <div className="hybrid-drawer-pull" aria-hidden="true" />
            <BookOpen className="w-10 h-10 mx-auto opacity-60" />
            <h3 className="hybrid-display text-xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">
              No {isMidterm ? 'midterm' : 'finalterm'} packs matched &ldquo;{searchQuery}&rdquo;
            </h3>
            <p className="text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
              This drawer is empty for that search. Try an exact course code (e.g. ACC311, CS101,
              MTH101, ZOO516) or clear the filters to browse all {courseCount}{' '}
              {isMidterm ? 'midterm' : 'finalterm'} courses.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="hybrid-start cursor-pointer"
            >
              Clear filters — open every drawer
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visible.map((course, idx) => renderCourseCard(course, section, idx))}
          </div>
        )}

        {!hasActiveFilters && visible.length < filtered.length && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setLimit(limit + 60)}
              className="hybrid-start min-h-[44px] cursor-pointer"
            >
              Load More {isMidterm ? 'Midterm' : 'Finalterm'} Subjects ({filtered.length - visible.length} remaining)
            </button>
            <button
              type="button"
              onClick={() => setLimit(filtered.length)}
              className="hybrid-label-holder min-h-[44px] cursor-pointer hover:-translate-y-0.5 transition-transform"
            >
              Show All {filtered.length} {isMidterm ? 'Midterm' : 'Finalterm'} Subjects
            </button>
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="prep-hub-page max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <HybridMotion />
      {/* Dark Architectural Observatory Header */}
      <CelestialPageHeader
        kickerIcon={<GraduationCap className="w-4 h-4" />}
        kickerText="VU Prep Hub 2026 · Midterm & Finalterm Question Banks"
        badgeText={`${stats.totalCourses} Courses Total · ${stats.totalFiles} Packs`}
        title={
          <>
            VU Prep Hub 2026{' '}
            <span className="text-amber-300">
              Midterm &amp; Finalterm Packs
            </span>
          </>
        }
        description={`Read complete solved Midterm & Finalterm Important MCQs (verified answer keys) and Solved Subjective Q&As directly on-page across ${stats.totalCourses} Virtual University courses — ${stats.totalQuestions.toLocaleString()} questions in ${stats.totalFiles.toLocaleString()} packs, organized by lecture topic for rapid exam preparation.`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
          {[
            { val: stats.totalCourses, suffix: '', color: 'text-white', label: 'Courses Total' },
            { val: stats.totalFiles, suffix: '', color: 'text-amber-300', label: 'Total Packs' },
            { val: stats.midtermPacks, suffix: '', color: 'text-sky-200', label: 'Midterm Packs' },
            { val: stats.finaltermPacks, suffix: '', color: 'text-emerald-300', label: 'Finalterm Packs' }
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.06 + idx * 0.05, ease: EASE_OUT_EXPO }}
              className="prep-register-cell p-4"
            >
              <div className={`text-2xl sm:text-3xl font-extrabold font-mono tabular-nums ${stat.color}`}>
                <AnimatedCounter value={stat.val} suffix={stat.suffix} />
              </div>
              <div className="hybrid-mono text-[11px] uppercase tracking-[0.14em] text-[#cfc3a8] mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </CelestialPageHeader>

      {/* Term Picker — two catalogue drawers (Seed Library), charted
          with celestial register figures. Tap a drawer to open only
          that term; tap again to show both. */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        role="tablist"
        aria-label="Choose exam term"
        data-reveal="packet"
      >
        {[
          {
            id: 'midterm' as TermTab,
            drawer: 'Drawer I',
            title: 'Midterm Packs',
            desc: 'Midterm Important MCQs + Solved Subjective Q&As',
            packs: stats.midtermPacks,
            courses: stats.midtermCourses,
            questions: stats.midtermQuestions
          },
          {
            id: 'finalterm' as TermTab,
            drawer: 'Drawer II',
            title: 'Finalterm Packs',
            desc: 'Finalterm Important MCQs with verified answer keys',
            packs: stats.finaltermPacks,
            courses: stats.finaltermCourses,
            questions: stats.finaltermQuestions
          }
        ].map((term) => {
          const active = termTab === term.id;
          return (
            <button
              key={term.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectTerm(active ? 'all' : term.id)}
              className={`hybrid-drawer hybrid-sight prep-drawer text-left cursor-pointer ${
                active ? 'prep-drawer-open' : ''
              }`}
            >
              <span className="hybrid-drawer-pull block" aria-hidden="true" />
              <span className="hybrid-drawer-label block m-4 mt-3 px-4 py-3.5">
                <span className="flex items-start justify-between gap-3">
                  <span className="hybrid-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brass-deep)]">
                    {term.drawer} · Catalogue
                  </span>
                  {active && <span className="hybrid-stamp">Open</span>}
                </span>
                <span className="hybrid-display block text-2xl font-bold leading-tight mt-1">
                  {term.title}
                </span>
                <span className="block text-xs text-[var(--ink-soft)] mt-0.5">{term.desc}</span>
                <span className="hybrid-mono block text-sm font-bold mt-2 tabular-nums text-[var(--germ-deep)]">
                  {term.packs.toLocaleString()} packs · {term.courses.toLocaleString()} of{' '}
                  {stats.totalCourses.toLocaleString()} courses ·{' '}
                  {term.questions.toLocaleString()} questions
                </span>
                <span className="block text-xs font-semibold text-[var(--ink-soft)] mt-1">
                  {active ? 'Tap again to show both terms' : 'Tap to show only this term'}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Command Bar */}
      <ScrollReveal
        direction="up"
        distance={14}
        className="hybrid-borrow-slip prep-filter-slip hybrid-sight p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--brass-deep)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ACC311, CS201, Auditing, OOP..."
              className="hybrid-search-input w-full min-h-[48px] pl-11 pr-12 py-3 rounded-md text-base sm:text-sm font-medium"
              aria-label="Search Prep Hub courses and topics"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-md text-[var(--ink-soft)] hover:text-[var(--vermilion)] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Term Switcher */}
          <div
            className="prep-switcher grid grid-cols-3 w-full lg:w-auto p-1 shrink-0"
            role="tablist"
            aria-label="Filter by exam term"
          >
            {[
              { id: 'all' as TermTab, label: `All (${stats.totalFiles})` },
              { id: 'midterm' as TermTab, label: `Midterm (${stats.midtermPacks})` },
              { id: 'finalterm' as TermTab, label: `Finalterm (${stats.finaltermPacks})` }
            ].map((tab) => {
              const active = termTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectTerm(tab.id)}
                  className={`px-1.5 sm:px-3.5 py-2 min-h-[44px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'prep-switcher-active'
                      : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Track switcher stays mounted in every term. Subjective is
              disabled (not vanished) under Finalterm, with the reason
              printed below the switchers. */}
            <div
              className="prep-switcher grid grid-cols-3 w-full lg:w-auto p-1 shrink-0"
              role="tablist"
              aria-label="Filter by preparation track"
            >
              {[
                { id: 'all' as TrackFilter, label: 'All tracks' },
                { id: 'mcqs' as TrackFilter, label: `MCQs (${stats.midtermMcqsFiles})` },
                { id: 'subjective' as TrackFilter, label: `Subjective (${stats.subjectiveFiles})` }
              ].map((tab) => {
                const active = trackFilter === tab.id;
                const disabled = tab.id === 'subjective' && termTab === 'finalterm';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-disabled={disabled}
                    disabled={disabled}
                    title={disabled ? 'Finalterm packs are MCQs only; Subjective packs are in Drawer I (Midterm).' : undefined}
                    onClick={() => selectTrack(tab.id)}
                    className={`px-1.5 sm:px-3.5 py-2 min-h-[44px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      active
                        ? 'prep-switcher-active'
                        : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                    } ${disabled ? 'opacity-45 cursor-not-allowed' : ''}`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
        </div>
        {termTab === 'finalterm' && (
          <p className="hybrid-mono text-[12px] leading-relaxed text-[var(--ink-soft)] dark:text-[#b9c5d8]" role="note">
            Finalterm packs are MCQs only — Subjective packs live in Drawer I (Midterm).
          </p>
        )}

        {/* Department / prefix / faculty + Popular quick jumps.
            Intentional grid: selects stay paired, RESET stays on the
            label line, and Popular gets its own clean row — no orphan
            wrap and no ruled line through the course codes. */}
        <div className="prep-filter-row pt-3 border-t border-dashed border-[var(--twine)]">
          <div className="prep-filter-controls">
            <div className="flex min-h-[44px] items-center justify-between gap-3">
              <span className="hybrid-label-holder">
                <Filter className="w-3.5 h-3.5" />
                <span>Code Prefix / Faculty</span>
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="hybrid-stamp min-h-[44px] shrink-0 cursor-pointer bg-transparent"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={selectedPrefix}
                onChange={(e) => setSelectedPrefix(e.target.value)}
                className="prep-select h-11 w-full min-w-0 px-3 text-xs font-semibold cursor-pointer"
                aria-label="Filter by course code prefix"
              >
                {prefixes.map((prefix) => (
                  <option key={prefix} value={prefix}>
                    {prefix === 'ALL' ? `All Departments (${prefixes.length - 1})` : `${prefix} Courses`}
                  </option>
                ))}
              </select>

              <select
                value={selectedFaculty}
                onChange={(e) => setSelectedFaculty(e.target.value)}
                className="prep-select h-11 w-full min-w-0 px-3 text-xs font-semibold cursor-pointer"
                aria-label="Filter by faculty"
              >
                {faculties.map((faculty) => (
                  <option key={faculty} value={faculty}>
                    {faculty === 'ALL' ? 'All Faculties' : faculty}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Popular Course Quick Jump */}
          <div className="prep-popular">
            <span className="hybrid-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-soft)] dark:text-[#b9c5d8] font-bold">
              Popular
            </span>
            <div className="prep-popular-grid">
              {quickCourses.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSearchQuery(code)}
                  className="prep-popular-code hybrid-mono"
                  aria-label={`Search ${code} packs`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Results Summary Bar */}
      <div className="prep-register-strip flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3">
        <span className="tabular-nums">
          Direct Full-Text Question Banks · Zero Login Required
        </span>
        <span className="hybrid-mono text-[12px] font-bold text-[var(--brass-deep)] dark:text-[var(--brass-bright)] tabular-nums">
          {stats.totalQuestions.toLocaleString()} questions · {stats.totalPages.toLocaleString()} pages transcribed
        </span>
      </div>

      {/* Separate Midterm / Finalterm Sections */}
      <div className="space-y-10">
        {showMidtermSection &&
          renderSection('midterm', filteredMidtermCourses, visibleMidtermCourses, midtermLimit, setMidtermLimit)}
        {showFinaltermSection &&
          renderSection('finalterm', filteredFinaltermCourses, visibleFinaltermCourses, finaltermLimit, setFinaltermLimit)}
        {!showMidtermSection && !showFinaltermSection && (
          <div className="hybrid-empty-drawer space-y-3">
            <div className="hybrid-drawer-pull" aria-hidden="true" />
            <BookOpen className="w-10 h-10 mx-auto opacity-60" />
            <h2 className="hybrid-display text-xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">
              Finalterm packs are MCQs only
            </h2>
            <p className="text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
              The Subjective track has no finalterm packs. Switch the track back to All or MCQs to browse the{' '}
              {stats.finaltermPacks} finalterm packs.
            </p>
            <button
              type="button"
              onClick={() => setTrackFilter('all')}
              className="hybrid-start min-h-[44px] cursor-pointer"
            >
              Show All Tracks
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
