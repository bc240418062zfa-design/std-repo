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
      if (item.kind === 'mcqs') mcqsFiles++;
      else subjectiveFiles++;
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

  const showMidtermSection = termTab !== 'finalterm' && trackFilter !== 'subjective';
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

  const renderCourseCard = (course: GroupedCourse, section: 'midterm' | 'finalterm') => {
    const topPastPaper = getPastPaperDocLinks(course.courseCode)[0];
    return (
      <article
        key={`${section}-${course.courseCode}`}
        className="celestial-top-glint card-celestial rounded-2xl border border-slate-200/90 p-5 flex flex-col gap-4"
      >
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-sm font-extrabold text-[#050B18] tracking-tight">
              {course.courseCode}
            </span>
            <span className="text-[12px] font-mono text-slate-500 truncate max-w-[68%] text-right">
              {course.faculty}
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-950 leading-snug">
            {course.courseTitle}
          </h3>

          {course.topics.length > 0 && (
            <p className="text-xs text-slate-600 line-clamp-3 sm:line-clamp-2 leading-relaxed">
              {course.topics.slice(0, 3).join(' · ')}
            </p>
          )}
        </div>

        <div className="space-y-2 pt-3 border-t border-slate-100">
          {section === 'midterm' && course.mcqsEntry && (trackFilter === 'all' || trackFilter === 'mcqs') && (
            <a
              href={`/midterm-prep/${course.mcqsEntry.filename}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenMidtermDoc(course.mcqsEntry!.filename);
              }}
              className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/90 hover:border-blue-300 transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <ListChecks className="w-4 h-4 text-blue-700 shrink-0" />
                <span className="text-xs font-bold text-slate-900 group-hover:text-blue-800 truncate">
                  Midterm Important MCQs
                </span>
              </span>
              <span className="flex items-center gap-1 text-[12px] font-mono font-semibold text-blue-700 shrink-0 tabular-nums">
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
              className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-amber-50/70 border border-slate-200/90 hover:border-amber-300 transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-amber-700 shrink-0" />
                <span className="text-xs font-bold text-slate-900 group-hover:text-amber-900 truncate">
                  Midterm Subjective (Solved)
                </span>
              </span>
              <span className="flex items-center gap-1 text-[12px] font-mono font-semibold text-amber-800 shrink-0 tabular-nums">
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
              className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200/90 hover:border-emerald-300 transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <ListChecks className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 truncate">
                  Finalterm Important MCQs
                </span>
              </span>
              <span className="flex items-center gap-1 text-[12px] font-mono font-semibold text-emerald-700 shrink-0 tabular-nums">
                <span>{course.finaltermEntry.itemCount} Qs</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </a>
          )}

          <div className="pt-1 flex items-center justify-between gap-2">
            {topPastPaper ? (
              <a
                href={`/doc/${topPastPaper.slug}`}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-blue-700 hover:text-blue-900 transition-colors"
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
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-500 hover:text-blue-700 transition-colors"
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
      <section aria-label={isMidterm ? 'Midterm packs' : 'Finalterm packs'} className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-950">
              {isMidterm ? 'Midterm Packs' : 'Finalterm Packs'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
              {packCount.toLocaleString()} packs · {courseCount.toLocaleString()} courses ·{' '}
              {questionCount.toLocaleString()} questions
            </p>
          </div>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full border tabular-nums ${
              isMidterm
                ? 'bg-blue-50 border-blue-200 text-blue-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            Showing {visible.length} of {filtered.length} {isMidterm ? 'midterm' : 'finalterm'} subjects
          </span>
        </div>

        {visible.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              No {isMidterm ? 'midterm' : 'finalterm'} packs matched &ldquo;{searchQuery}&rdquo;
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Try searching by exact course code (e.g. ACC311, CS101, MTH101, ZOO516) or clear filters to browse all{' '}
              {courseCount} {isMidterm ? 'midterm' : 'finalterm'} courses.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visible.map((course) => renderCourseCard(course, section))}
          </div>
        )}

        {!hasActiveFilters && visible.length < filtered.length && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setLimit(limit + 60)}
              className={`px-6 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-xs ${
                isMidterm ? 'bg-[#0B1526] hover:bg-blue-700' : 'bg-[#052e1b] hover:bg-emerald-700'
              }`}
            >
              Load More {isMidterm ? 'Midterm' : 'Finalterm'} Subjects ({filtered.length - visible.length} remaining)
            </button>
            <button
              type="button"
              onClick={() => setLimit(filtered.length)}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Show All {filtered.length} {isMidterm ? 'Midterm' : 'Finalterm'} Subjects
            </button>
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Dark Architectural Observatory Header */}
      <CelestialPageHeader
        kickerIcon={<GraduationCap className="w-4 h-4" />}
        kickerText="VU Prep Hub 2026 · Midterm & Finalterm Question Banks"
        badgeText={`${stats.totalCourses} Courses · ${stats.totalFiles} Packs`}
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
            { val: stats.totalCourses, suffix: '', color: 'text-white', label: 'Courses' },
            { val: stats.totalFiles, suffix: '', color: 'text-amber-300', label: 'Total Packs' },
            { val: stats.midtermPacks, suffix: '', color: 'text-sky-200', label: 'Midterm Packs' },
            { val: stats.finaltermPacks, suffix: '', color: 'text-emerald-300', label: 'Finalterm Packs' }
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.06 + idx * 0.05, ease: EASE_OUT_EXPO }}
              className="bg-[#132238] border border-white/10 p-4 rounded-xl"
            >
              <div className={`text-2xl sm:text-3xl font-extrabold font-mono tabular-nums ${stat.color}`}>
                <AnimatedCounter value={stat.val} suffix={stat.suffix} />
              </div>
              <div className="text-xs text-slate-300 font-medium mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </CelestialPageHeader>

      {/* Term Picker — two big term cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="tablist" aria-label="Choose exam term">
        {[
          {
            id: 'midterm' as TermTab,
            title: 'Midterm Packs',
            desc: 'Midterm Important MCQs + Solved Subjective Q&As',
            packs: stats.midtermPacks,
            courses: stats.midtermCourses,
            questions: stats.midtermQuestions,
            activeClasses: 'border-blue-600 ring-2 ring-blue-600/20 bg-blue-50/60',
            iconBg: 'bg-blue-700',
            countColor: 'text-blue-700'
          },
          {
            id: 'finalterm' as TermTab,
            title: 'Finalterm Packs',
            desc: 'Finalterm Important MCQs with verified answer keys',
            packs: stats.finaltermPacks,
            courses: stats.finaltermCourses,
            questions: stats.finaltermQuestions,
            activeClasses: 'border-emerald-600 ring-2 ring-emerald-600/20 bg-emerald-50/60',
            iconBg: 'bg-emerald-700',
            countColor: 'text-emerald-700'
          }
        ].map((term) => {
          const active = termTab === term.id;
          return (
            <button
              key={term.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTermTab(active ? 'all' : term.id)}
              className={`text-left rounded-2xl border p-5 flex items-start gap-4 transition-all cursor-pointer bg-white hover:shadow-sm ${
                active ? term.activeClasses : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <span className={`w-11 h-11 rounded-xl ${term.iconBg} text-white flex items-center justify-center shrink-0`}>
                <GraduationCap className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-base font-extrabold text-slate-950">{term.title}</span>
                <span className="block text-xs text-slate-600 mt-0.5">{term.desc}</span>
                <span className={`block text-sm font-mono font-bold mt-2 tabular-nums ${term.countColor}`}>
                  {term.packs.toLocaleString()} packs · {term.courses.toLocaleString()} courses ·{' '}
                  {term.questions.toLocaleString()} questions
                </span>
                <span className="block text-xs font-semibold text-slate-500 mt-1">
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
        className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xs"
      >
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ACC311, CS201, Auditing, OOP..."
              className="w-full pl-11 pr-10 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-700 focus:outline-none text-base sm:text-sm text-slate-900 font-medium transition-colors"
              aria-label="Search Prep Hub courses and topics"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Term Switcher */}
          <div
            className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/90 shrink-0"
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
                  onClick={() => setTermTab(tab.id)}
                  className={`px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-[#0B1526] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Track Switcher (midterm tracks only; finalterm is MCQs) */}
          {termTab !== 'finalterm' && (
            <div
              className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/90 shrink-0"
              role="tablist"
              aria-label="Filter by preparation track"
            >
              {[
                { id: 'all' as TrackFilter, label: `All (${stats.totalCourses})` },
                { id: 'mcqs' as TrackFilter, label: `MCQs (${stats.mcqsFiles})` },
                { id: 'subjective' as TrackFilter, label: `Subjective (${stats.subjectiveFiles})` }
              ].map((tab) => {
                const active = trackFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTrackFilter(tab.id)}
                    className={`px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-[#0B1526] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Department / Prefix & Faculty Filter Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600 flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5 text-blue-700" />
              <span>Code Prefix:</span>
            </span>
            <select
              value={selectedPrefix}
              onChange={(e) => setSelectedPrefix(e.target.value)}
              className="h-11 sm:h-11 sm:h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:border-blue-700 focus:outline-none cursor-pointer"
              aria-label="Filter by course code prefix"
            >
              {prefixes.map((p) => (
                <option key={p} value={p}>
                  {p === 'ALL' ? `All Departments (${prefixes.length - 1})` : `${p} Courses`}
                </option>
              ))}
            </select>

            <select
              value={selectedFaculty}
              onChange={(e) => setSelectedFaculty(e.target.value)}
              className="h-11 sm:h-11 sm:h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:border-blue-700 focus:outline-none cursor-pointer max-w-[240px]"
              aria-label="Filter by faculty"
            >
              {faculties.map((f) => (
                <option key={f} value={f}>
                  {f === 'ALL' ? 'All Faculties' : f}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="h-11 sm:h-11 sm:h-9 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer transition-colors"
              >
                Reset
              </button>
            )}
          </div>

          {/* Popular Course Quick Jump */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="text-slate-500 font-medium">Popular:</span>
            {quickCourses.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setSearchQuery(code)}
                className="font-mono font-bold text-blue-700 hover:text-blue-900 hover:underline cursor-pointer"
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* Results Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-slate-600 px-1">
        <span className="tabular-nums">
          Direct Full-Text Question Banks · Zero Login Required
        </span>
        <span className="font-mono text-[12px] text-slate-500">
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
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
            <h2 className="text-base font-bold text-slate-900">
              Finalterm packs are MCQs only
            </h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              The Subjective track has no finalterm packs. Switch the track back to All or MCQs to browse the{' '}
              {stats.finaltermPacks} finalterm packs.
            </p>
            <button
              type="button"
              onClick={() => setTrackFilter('all')}
              className="px-5 py-2.5 rounded-xl bg-[#0B1526] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              Show All Tracks
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
