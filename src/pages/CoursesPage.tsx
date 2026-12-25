import React, { useState, useMemo, useEffect } from 'react';
import { NextSteps, ShareButtons, youtubeNextStep } from '../components/Retention';
import { motion } from 'motion/react';
import { Course } from '../types';
import type { MidtermPrepIndexEntry } from '../types/midterm';
import type { PastPaperDocLink } from '../utils/midtermPrep';
import {
  loadDemoExamSubjects,
  type DemoExamSubject
} from '../components/demo-exam/data';
import {
  Search,
  BookOpen,
  ChevronRight,
  Filter,
  FileText,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  ListChecks,
  Library
} from 'lucide-react';
import {
  ScrollReveal,
  AnimatedCounter,
  SpotlightCard,
  EASE_OUT_EXPO
} from '../components/MotionPrimitives';
import { CelestialPageHeader } from '../components/CelestialBackdrop';
import { UNIQUE_RESOURCES_FALLBACK, uniqueFilesForCourse } from '../utils/libraryStats';
import { ASSIGNMENT_STUDIOS } from '../data/assignments/meta';

interface CoursesPageProps {
  courses: Course[];
  onSelectCourse: (courseCode: string) => void;
  /** Set only on the dedicated /courses/<code> course page. */
  courseCode?: string | null;
  onOpenLibrary?: (courseCode: string) => void;
  onOpenMidtermDoc?: (filename: string) => void;
  onOpenStudyGuide?: (courseCode: string) => void;
  onOpenDemoExam?: (setId: string | null) => void;
  onOpenSubjectiveSet?: (setId: string) => void;
  onOpenDocSlug?: (slug: string) => void;
  onOpenAllCourses?: () => void;
  /** Verified Prep Hub packs for this course (from the pack index). */
  packs?: MidtermPrepIndexEntry[];
  /** Verified /doc/ past-paper pages for this course. */
  pastPaperDocs?: PastPaperDocLink[];
  /** Old MCQ-set id that preselects this subject in the Demo Exam. */
  demoPreselectSetId?: string | null;
  subjectiveSet?: { id: string; questionCount: number } | null;
}

const CoursesDirectory: React.FC<CoursesPageProps> = ({ courses, onSelectCourse }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState<string>('ALL');
  // Render in batches (audit 25 Dec 2026): 455 cards at once is heavy on
  // student phones. Search/faculty still filter the full catalog; only
  // the rendered slice is capped, with an explicit Load more.
  const PAGE_SIZE = 60;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const faculties = useMemo(() => {
    const set = new Set<string>();
    courses.forEach((c) => {
      if (c.faculty) set.add(c.faculty);
    });
    return ['ALL', ...Array.from(set).sort()];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return courses.filter((c) => {
      const matchesFaculty = selectedFaculty === 'ALL' || c.faculty === selectedFaculty;
      const matchesQuery =
        !q ||
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q);
      return matchesFaculty && matchesQuery;
    });
  }, [courses, selectedFaculty, searchQuery]);

  const visibleCourses = filteredCourses.slice(0, visibleCount);

  // Unique study files across all courses (repeat catalog listings
  // collapsed); courses.json fileCount counts catalog records.
  const totalFiles = UNIQUE_RESOURCES_FALLBACK;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10">
      {/* Celestial Observatory Page Header */}
      <CelestialPageHeader
        kickerIcon={<BookOpen className="w-4 h-4" />}
        kickerText="Virtual University Academic Curriculum"
        badgeText={`${faculties.length - 1} Faculties · ${courses.length} Courses`}
        title={
          <>
            Virtual University{' '}
            <span className="text-amber-300">
              All {courses.length} Courses Directory
            </span>
          </>
        }
        description={`Comprehensive curriculum index of all ${courses.length} courses across ${faculties.length - 1} faculties. Select any course to access verified lecture handouts, Moaaz & Waqar Siddhu solved papers, and 2026 assignment solution templates.`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
          {[
            { val: courses.length, suffix: '', color: 'text-white', label: 'Total VU Courses' },
            { val: totalFiles, suffix: '', color: 'text-amber-300', label: 'Unique Study Files' },
            { val: faculties.length - 1, suffix: '', color: 'text-emerald-300', label: 'Academic Faculties' },
            { val: 100, suffix: '% Free', color: 'text-sky-200', label: 'Open Student Access' }
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.08 + idx * 0.05, ease: EASE_OUT_EXPO }}
              whileHover={{ y: -2 }}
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

      {/* Search and Faculty Filter Bar */}
      <ScrollReveal direction="up" distance={14} className="bg-white border border-[#E5E0D5] rounded-2xl p-4 sm:p-6 space-y-4 shadow-xs">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setVisibleCount(PAGE_SIZE); }}
              placeholder="Search CS101, MTH101, MGT101 or title..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#DDD6C8] focus:border-blue-700 focus:outline-none text-base sm:text-sm text-slate-900 font-medium"
            />
          </div>

          {/* Faculty Buttons */}
          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1 max-sm:[mask-image:linear-gradient(to_right,#000_88%,transparent)] max-sm:[-webkit-mask-image:linear-gradient(to_right,#000_88%,transparent)] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 pt-1">
            <span className="text-xs font-semibold text-slate-600 flex items-center gap-1 mr-1 select-none">
              <Filter className="w-3.5 h-3.5 text-blue-700" />
              <span>Faculty:</span>
            </span>
            {faculties.map((fac) => {
              const isSelected = selectedFaculty === fac;
              return (
                <motion.button
                  key={fac}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => { setSelectedFaculty(fac); setVisibleCount(PAGE_SIZE); }}
                  className={`px-3 py-2 min-h-[44px] inline-flex shrink-0 items-center rounded-lg text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap border ${
                    isSelected
                      ? 'bg-[#0D1B2A] border-[#0D1B2A] text-white'
                      : 'bg-[#FAF8F4] hover:bg-[#F3EFE6] border-[#E5E0D5] text-slate-700'
                  }`}
                >
                  {fac === 'ALL' ? `All Faculties (${courses.length})` : fac}
                </motion.button>
              );
            })}
          </div>
      </ScrollReveal>

      {/* Courses Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-600 px-1">
          <span>
            Showing <strong className="text-slate-900 font-mono tabular-nums">{visibleCourses.length}</strong> of <strong className="text-slate-900 font-mono tabular-nums">{filteredCourses.length}</strong> matching · <strong className="text-slate-900 font-mono tabular-nums">{courses.length}</strong> courses
          </span>
          {searchQuery && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => { setSearchQuery(''); setVisibleCount(PAGE_SIZE); }}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer min-h-[44px] px-2 inline-flex items-center"
            >
              Clear search filter
            </motion.button>
          )}
        </div>

        {filteredCourses.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 sm:p-12 text-center bg-white border border-[#E5E0D5] rounded-2xl space-y-3"
          >
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">No matching courses found</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              We couldn't find a course matching &ldquo;{searchQuery}&rdquo;. Try searching by course number or select All Faculties.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {visibleCourses.map((c, idx) => (
              <div key={c.code}>
                <a
                  href={`/courses/${c.code.toLowerCase()}/`}
                  onClick={(e) => {
                    // Plain left-click stays in the SPA; modified clicks
                    // (new tab/window) follow the real href.
                    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectCourse(c.code);
                    }
                  }}
                  className="block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                <SpotlightCard
                  className="group h-full p-5 sm:p-6 rounded-3xl bg-white border border-[#E5E0D5] shadow-xs hover:border-blue-700 hover:shadow-sm hover:-translate-y-0.5 cursor-pointer transition"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-extrabold px-2.5 py-1 rounded-lg bg-[#F3EFE6] text-[#0D1B2A] border border-[#DDD6C8] group-hover:bg-[#0D1B2A] group-hover:text-amber-300 group-hover:border-[#0D1B2A] transition-colors">
                        {c.code}
                      </span>
                      <span className="text-xs font-mono font-medium text-slate-500 flex items-center gap-1 tabular-nums">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        {/* Verified 13 Dec 2026: every 0-file course still has
                            Prep Hub packs, so never show a bare "0 files". */}
                        <span>{c.fileCount ? `${uniqueFilesForCourse(c.code)} unique files` : 'Packs & guides inside'}</span>
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 leading-snug">
                      {c.title}
                    </h3>

                    <p className="text-xs text-slate-500 truncate">
                      {c.faculty}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-4 border-t border-[#E5E0D5] text-xs text-slate-500">
                    <span className="text-xs font-medium text-slate-500">Files, packs &amp; guides</span>
                    <span className="font-semibold text-blue-700 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      <span>Open Course</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </SpotlightCard>
                </a>
              </div>
            ))}
          </div>
        )}

        {visibleCount < filteredCourses.length && (
          <div className="flex flex-col items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0D1B2A] hover:bg-blue-700 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              Load more courses ({filteredCourses.length - visibleCount} remaining)
            </button>
            <p className="text-xs text-slate-500">
              Or search by course code or title above to jump straight to your subject.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/** Plain left-click stays in the SPA; modified clicks follow the href. */
function spaClick(e: React.MouseEvent, action?: () => void) {
  if (!action) return;
  if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    action();
  }
}

const packLabel = (pack: MidtermPrepIndexEntry): string => {
  const term = pack.term === 'finalterm' ? 'Finalterm' : 'Midterm';
  return pack.kind === 'subjective'
    ? `${term} Subjective (${pack.itemCount.toLocaleString()} Q&As)`
    : `${term} Important MCQs (${pack.itemCount.toLocaleString()} Qs)`;
};

/**
 * Dedicated course page for /courses/<code> — the same URL the
 * prerender emits for every catalog course. Every link here is
 * verified against its data source before it renders: packs and
 * /doc/ pages come from their indexes (passed in by App), the study
 * guide is checked against /study-guides/_index.json, and the demo
 * exam against the demo-exam subject index. Nothing is guessed.
 */
const CourseDetailPage: React.FC<CoursesPageProps> = ({
  courses,
  courseCode,
  onOpenLibrary,
  onOpenMidtermDoc,
  onOpenStudyGuide,
  onOpenDemoExam,
  onOpenSubjectiveSet,
  onOpenDocSlug,
  onOpenAllCourses,
  packs = [],
  pastPaperDocs = [],
  demoPreselectSetId = null,
  subjectiveSet = null
}) => {
  const course = courses.find((c) => c.code === courseCode) || null;
  // undefined = still verifying; null = verified absent.
  const [hasGuide, setHasGuide] = useState<boolean | undefined>(undefined);
  const [demoSubject, setDemoSubject] = useState<DemoExamSubject | null | undefined>(
    undefined
  );

  useEffect(() => {
    if (!course) return;
    let active = true;
    setHasGuide(undefined);
    setDemoSubject(undefined);
    fetch('/study-guides/_index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Array<{ code: string }>>;
      })
      .then((index) => {
        if (active) setHasGuide(index.some((entry) => entry.code === course.code));
      })
      .catch(() => {
        if (active) setHasGuide(false);
      });
    loadDemoExamSubjects()
      .then((subjects) => {
        if (active) {
          setDemoSubject(subjects.find((s) => s.courseCode === course.code) || null);
        }
      })
      .catch(() => {
        if (active) setDemoSubject(null);
      });
    return () => {
      active = false;
    };
  }, [course]);

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-4 text-center">
        <h1 className="text-2xl font-extrabold text-slate-950">Course not found</h1>
        <p className="text-sm text-slate-600">
          This course code is not in the Virtual University catalog.
        </p>
        <a
          href="/courses/"
          onClick={(e) => spaClick(e, onOpenAllCourses)}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> All Courses
        </a>
      </div>
    );
  }

  // Unique files for this course (fileCount in courses.json counts
  // catalog records, including repeat listings of the same file).
  const fileCount = uniqueFilesForCourse(course.code);
  const sortedPacks = [...packs].sort((a, b) => {
    const rank = (pack: MidtermPrepIndexEntry) =>
      pack.kind === 'subjective' ? 2 : pack.term === 'finalterm' ? 1 : 0;
    return rank(a) - rank(b);
  });
  const packQuestionTotal = packs.reduce((sum, pack) => sum + pack.itemCount, 0);
  const verifying = hasGuide === undefined || demoSubject === undefined;
  const hasAnyAction =
    fileCount > 0 || hasGuide === true || !!demoSubject || !!subjectiveSet;

  const actionCardClass =
    'group flex items-start gap-3 min-h-[44px] p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E0D5] hover:border-blue-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10">
      <CelestialPageHeader
        kickerIcon={<GraduationCap className="w-4 h-4" />}
        kickerText={`${course.code} · Virtual University Course`}
        badgeText={course.faculty}
        title={
          fileCount > 0
            ? `${course.code} – ${course.title}: Assignment 1 & 2 Solution 2026, Past Papers & Handouts PDF`
            : `${course.code} – ${course.title}: Midterm Prep 2026 Solved Question Banks`
        }
        description={
          fileCount > 0
            ? `${course.faculty} · ${fileCount.toLocaleString()} unique study files in the library${packs.length ? `, ${packs.length} Prep Hub pack${packs.length === 1 ? '' : 's'} (${packQuestionTotal.toLocaleString()} questions)` : ''}. Everything for ${course.code} in one place — files, packs, guide and demo exam.`
            : `${course.faculty} · ${packs.length} Prep Hub pack${packs.length === 1 ? '' : 's'} (${packQuestionTotal.toLocaleString()} questions) readable in full on-page. No library files for this course in the archive yet.`
        }
      />

      <ShareButtons title={`${course.code} — ${course.title}`} pageType="subject" />

      {/* Verified destinations for this course */}
      <section aria-label={`${course.code} study options`} className="space-y-3">
        <h2 className="section-title">
          Study {course.code} — {course.title}
        </h2>
        {verifying && (
          <p className="text-xs text-slate-500" role="status">
            Checking study guide and demo exam availability for {course.code}…
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fileCount > 0 && (
            <a
              href={`/?course=${course.code}`}
              onClick={(e) => spaClick(e, () => onOpenLibrary?.(course.code))}
              className={actionCardClass}
            >
              <span className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/70 flex items-center justify-center shrink-0">
                <Library className="w-5 h-5 text-blue-700" />
              </span>
              <span className="min-w-0 space-y-1">
                <span className="flex items-center gap-1 text-sm sm:text-base font-bold text-slate-950 group-hover:text-blue-700">
                  {course.code} Library Files
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="block text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {fileCount.toLocaleString()} unique study files — handouts, solved
                  past papers, assignments and quiz files.
                </span>
              </span>
            </a>
          )}

          {hasGuide === true && (
            <a
              href={`/study-guide/${course.code}/`}
              onClick={(e) => spaClick(e, () => onOpenStudyGuide?.(course.code))}
              className={actionCardClass}
            >
              <span className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/70 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-sky-700" />
              </span>
              <span className="min-w-0 space-y-1">
                <span className="flex items-center gap-1 text-sm sm:text-base font-bold text-slate-950 group-hover:text-blue-700">
                  {course.code} Midterm Study Guide
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="block text-xs sm:text-sm text-slate-600 leading-relaxed">
                  What to study first, lecture scope and a revision plan for{' '}
                  {course.title}.
                </span>
              </span>
            </a>
          )}

          {demoSubject && (
            <a
              href={demoPreselectSetId ? `/mcqs/${demoPreselectSetId}` : '/mcqs'}
              onClick={(e) => spaClick(e, () => onOpenDemoExam?.(demoPreselectSetId))}
              className={actionCardClass}
            >
              <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
                <ListChecks className="w-5 h-5 text-emerald-700" />
              </span>
              <span className="min-w-0 space-y-1">
                <span className="flex items-center gap-1 text-sm sm:text-base font-bold text-slate-950 group-hover:text-blue-700">
                  {course.code} Demo Exam
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="block text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {(demoSubject.midCount + demoSubject.finalCount).toLocaleString()}{' '}
                  MCQs ({demoSubject.midCount.toLocaleString()} midterm ·{' '}
                  {demoSubject.finalCount.toLocaleString()} finalterm) in the
                  VUTES-style demo exam
                  {demoPreselectSetId
                    ? `, ${course.code} preselected.`
                    : ` — pick ${course.code} from the subject list.`}
                </span>
              </span>
            </a>
          )}

          {ASSIGNMENT_STUDIOS.filter((studio) => studio.code === course.code).map((studio) => (
            <a key={studio.slug} href={`/assignments/${studio.slug}/`} className={actionCardClass}>
              <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-emerald-700" />
              </span>
              <span className="min-w-0 space-y-1">
                <span className="flex items-center gap-1 text-sm sm:text-base font-bold text-slate-950 group-hover:text-blue-700">
                  {course.code} Assignment 2 Studio — Fall 2026
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="block text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Explained sample solution due {studio.dueDateDisplay}. Add your name and VU ID, choose a style, download your own file.
                </span>
              </span>
            </a>
          ))}

          {subjectiveSet && (
            <a
              href={`/subjective/${subjectiveSet.id}/`}
              onClick={(e) => spaClick(e, () => onOpenSubjectiveSet?.(subjectiveSet.id))}
              className={actionCardClass}
            >
              <span className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-amber-700" />
              </span>
              <span className="min-w-0 space-y-1">
                <span className="flex items-center gap-1 text-sm sm:text-base font-bold text-slate-950 group-hover:text-blue-700">
                  {course.code} Subjective Studio
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="block text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {subjectiveSet.questionCount.toLocaleString()} high-yield 2/3/5-mark
                  questions with memory hooks and marking keys.
                </span>
              </span>
            </a>
          )}
        </div>
        {!verifying && !hasAnyAction && sortedPacks.length === 0 && (
          <p className="text-sm text-slate-600 bg-white border border-[#E5E0D5] rounded-2xl p-4 sm:p-5">
            No files, packs, guide or demo exam for {course.code} yet — browse the
            full directory for related courses.
          </p>
        )}
      </section>

      {/* Prep Hub packs */}
      {sortedPacks.length > 0 && (
        <section aria-label={`${course.code} Prep Hub packs`} className="space-y-3">
          <h2 className="section-title">
            {course.code} Prep Packs ({sortedPacks.length})
          </h2>
          <div className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {sortedPacks.map((pack) => (
              <a
                key={pack.filename}
                href={`/midterm-prep/${pack.filename}/`}
                onClick={(e) => spaClick(e, () => onOpenMidtermDoc?.(pack.filename))}
                className={actionCardClass}
              >
                <span className="min-w-0 space-y-1">
                  <span className="flex items-center gap-1 text-sm sm:text-base font-bold text-slate-950 group-hover:text-blue-700">
                    {packLabel(pack)}
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </span>
                  <span className="block text-xs text-slate-500 break-all">
                    {pack.filename}
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Solved past-paper document pages */}
      {pastPaperDocs.length > 0 && (
        <section aria-label={`${course.code} solved past papers`} className="space-y-3">
          <h2 className="section-title">
            {course.code} Solved Past Papers
          </h2>
          <ul className="bg-white border border-[#E5E0D5] rounded-2xl divide-y divide-[#E5E0D5] overflow-hidden">
            {pastPaperDocs.map((doc) => (
              <li key={doc.slug}>
                <a
                  href={`/doc/${doc.slug}/`}
                  onClick={(e) => spaClick(e, () => onOpenDocSlug?.(doc.slug))}
                  className="flex items-center justify-between gap-3 min-h-[44px] px-4 py-3 text-sm font-medium text-slate-800 hover:text-blue-700 hover:bg-[#FAF8F4] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700"
                >
                  <span className="min-w-0 break-words">{doc.title}</span>
                  <ChevronRight className="w-4 h-4 shrink-0 text-slate-400" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <a
        href="/courses/"
        onClick={(e) => spaClick(e, onOpenAllCourses)}
        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#E5E0D5] hover:border-blue-700 text-sm font-bold text-slate-800 hover:text-blue-700"
      >
        <ArrowLeft className="w-4 h-4" /> All {courses.length} Courses
      </a>

      <NextSteps
            className="mt-2"
            links={[
              { label: '🎯 Practice All Subject MCQs', desc: 'Demo Exam · 269,224 questions · 435 subjects', href: '/mcqs/', highlight: true, practiceSource: 'course-next-steps' },
              { label: '🗣️ Current Reviews', desc: 'Fall 2026 midterm reviews — paper kaisa aaya tha', href: '/midterm-reviews/' },
              { label: '🗂️ Solved Past Papers', desc: 'Moaaz & Waqar midterm + finalterm archives', href: '/past-papers/' },
              youtubeNextStep('course-next-steps'),
            ]}
          />
    </div>
  );
};

export const CoursesPage: React.FC<CoursesPageProps> = (props) =>
  props.courseCode ? <CourseDetailPage {...props} /> : <CoursesDirectory {...props} />;
