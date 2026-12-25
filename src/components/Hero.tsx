import React, { useRef, useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import {
  Search,
  X,
  BookOpen,
  ArrowRight,
  CornerDownLeft,
  ListChecks,
  Files,
  Calculator,
  Flame,
  MessageSquareQuote
} from 'lucide-react';
import { Course } from '../types';
import { uniqueFilesForCourse } from '../utils/libraryStats';
import { trackFormSubmit, trackSearch, trackYoutubeClick } from '../utils/analytics';
import { YOUTUBE_CHANNEL_URL } from './Retention';
import { subjectiveSets } from '../data/subjective';
import {
  DEMO_EXAM_QUESTION_COUNT_TOTAL,
  DEMO_EXAM_SUBJECT_COUNT,
} from './demo-exam/stats';
import {
  AnimatedButton,
  AnimatedCounter,
  SpotlightCard,
  CourseMarquee,
  EASE_OUT_EXPO
} from './MotionPrimitives';
import { CelestialStarfield, CelestialOrbitalRings } from './CelestialBackdrop';
import { BASE_REVIEWS_SUBJECTS, useReviewsCount } from '../utils/reviewsApi';
import { ASSIGNMENT_STUDIOS } from '../data/assignments/meta';

interface HeroProps {
  query: string;
  onQueryChange: (val: string) => void;
  onSearchSubmit?: () => void;
  onCategoryClick: (category: string) => void;
  onCourseClick: (course: string) => void;
  /** Unique study files (repeat catalog listings collapsed). */
  totalUniqueFiles: number;
  totalCourses: number;
  courses?: Course[];
  onOpenMcqs?: () => void;
  onOpenSubjective?: () => void;
  onOpenCurrentReviews?: () => void;
  onSubmitReview?: () => void;
  onOpenSimulator?: () => void;
}

const ROTATING_HINTS = [
  'Search CS201 midterm, handouts, Moaaz...',
  'Try "CS301 Data Structures"...',
  'Try "MTH101 handouts" or "ENG201"...',
  'Press "/" to jump to instant search...'
];

/** Seasonal Assignment Studios strip: shown until the last studio's due
 *  date plus VU's 24-hour grace day has passed, then it removes itself. */
const ASSIGNMENT_SEASON_OPEN = (() => {
  const lastDue = ASSIGNMENT_STUDIOS.reduce(
    (max, s) => (s.dueDateIso > max ? s.dueDateIso : max),
    '',
  );
  const [y, m, d] = lastDue.split('-').map(Number);
  const graceEnd = new Date(y, m - 1, d + 1, 23, 59, 59);
  return Date.now() <= graceEnd.getTime();
})();

export const Hero: React.FC<HeroProps> = ({
  query,
  onQueryChange,
  onSearchSubmit,
  onCategoryClick,
  onCourseClick,
  totalUniqueFiles,
  totalCourses,
  courses = [],
  onOpenMcqs,
  onOpenSubjective,
  onOpenCurrentReviews,
  onSubmitReview,
  onOpenSimulator
}) => {
  const { total: reviewsTotal } = useReviewsCount();
  const totalMcqQuestions = DEMO_EXAM_QUESTION_COUNT_TOTAL;
  const totalSubjectiveQuestions = useMemo(
    () => subjectiveSets.reduce((sum, s) => sum + s.questions.length, 0),
    []
  );
  const sectionRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  // Rotating hints are noise on touch / small screens — static there.
  const [staticHint, setStaticHint] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start']
  });

  const bgGridY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const orbLeftY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const orbRightY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.92], [1, 0.85]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const update = () => setStaticHint(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (staticHint) return;
    const interval = setInterval(() => {
      setHintIndex((prev) => (prev + 1) % ROTATING_HINTS.length);
    }, 4200);
    return () => clearInterval(interval);
  }, [staticHint]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdK = (e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K');
      const active = document.activeElement as HTMLElement | null;
      const typingElsewhere =
        !!active &&
        active !== inputRef.current &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable);
      const isSlash = e.key === '/' && !typingElsewhere && active !== inputRef.current;

      if (isCmdK || isSlash) {
        e.preventDefault();
        inputRef.current?.focus();
        setShowSuggestions(true);
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const matchingCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || courses.length === 0) return [];

    return courses
      .filter((c) => c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q))
      .slice(0, 4);
  }, [query, courses]);

  const quickSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    return [
      { label: `Search solved papers for "${query}"`, value: `${query} solved` },
      { label: `Search midterm papers for "${query}"`, value: `${query} midterm` },
      { label: `Search final term papers for "${query}"`, value: `${query} finalterm` },
      { label: `Search handouts for "${query}"`, value: `${query} handout` }
    ];
  }, [query]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    // The search is handled in JS, so enhanced measurement never records
    // form_submit / view_search_results for it (96 starts, 0 submits in
    // 28 days). Send both explicitly — see src/utils/analytics.ts.
    trackFormSubmit('hero-search');
    trackSearch(query);
    onSearchSubmit?.();
  };

  const handleSelectCourseSuggestion = (courseCode: string) => {
    setShowSuggestions(false);
    onCourseClick(courseCode);
  };

  const handleSelectQuerySuggestion = (val: string) => {
    onQueryChange(val);
    setShowSuggestions(false);
    onSearchSubmit?.();
  };

  const quickCollections = [
    { label: 'Assignments 2026', query: 'assignment' },
    { label: 'Moaaz Papers', query: 'moaaz' },
    { label: 'Waqar Siddhu', query: 'waqar' },
    { label: 'Midterms', query: 'midterm' },
    { label: 'Finalterm', query: 'finalterm' },
    { label: 'Handouts', query: 'handout' }
  ];

  const popularCourses = ['CS101', 'CS201', 'CS301', 'CS304', 'CS403', 'CS504', 'CS601', 'MTH101'];

  const marqueeItems = [
    { code: 'CS101', label: 'Intro to Computing', hint: 'Mid & Final' },
    { code: 'CS201', label: 'Intro to Programming', hint: 'C++ & Solved' },
    { code: 'CS301', label: 'Data Structures', hint: 'Moaaz & MCQs' },
    { code: 'CS304', label: 'Object Oriented Prog', hint: 'Solved Bank' },
    { code: 'CS403', label: 'Database Systems', hint: 'ERD & SQL' },
    { code: 'CS504', label: 'Software Engineering', hint: 'Waqar Papers' },
    { code: 'CS601', label: 'Data Communication', hint: 'Handouts' },
    { code: 'MTH101', label: 'Calculus & Geometry', hint: 'Formulas' },
    { code: 'MTH202', label: 'Discrete Mathematics', hint: 'Practice' },
    { code: 'ENG201', label: 'Technical Writing', hint: 'Midterms' },
    { code: 'MGT101', label: 'Financial Accounting', hint: 'Solved' },
    { code: 'PAK301', label: 'Pakistan Studies', hint: 'MCQs Bank' }
  ];

  const hasSuggestions = showSuggestions && (matchingCourses.length > 0 || quickSuggestions.length > 0);

  return (
    <>
      <section
        ref={sectionRef}
        className="relative overflow-hidden bg-studio-stage text-white pt-6 pb-10 sm:pt-10 sm:pb-14 lg:pt-12 lg:pb-16"
      >
        {/* Interactive Celestial Starfield & Constellation Threads */}
        <CelestialStarfield density={1.1} />

        {/* Rotating Orbital Astrolabe Geometry */}
        <CelestialOrbitalRings />

        {/* Scroll-parallax architectural perspective grid */}
        <motion.div
          style={{ y: bgGridY }}
          className="absolute inset-0 bg-academic-grid opacity-45 pointer-events-none"
          aria-hidden="true"
        />

        {/* Ambient floating + scroll-parallaxed aurora light orbs */}
        <motion.div
          style={{ y: orbLeftY }}
          className="pointer-events-none absolute -top-28 -left-24 w-[280px] h-[280px] sm:w-[420px] sm:h-[420px] rounded-full bg-blue-700/20 blur-3xl animate-aurora-breathe"
          aria-hidden="true"
        />
        <motion.div
          style={{ y: orbRightY }}
          className="pointer-events-none absolute top-10 -right-24 w-[220px] h-[220px] sm:w-[340px] sm:h-[340px] rounded-full bg-amber-500/10 blur-3xl animate-float-reverse"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-sky-400/40 to-transparent"
          aria-hidden="true"
        />

        <motion.div
          style={{ y: contentY, opacity: contentOpacity }}
          className="relative z-10 max-w-6xl 2xl:max-w-[80rem] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8"
        >
          {/* New-content announcement — ONE slim pill (MCQs only).
              Was two stacked full-width banners with duplicate NEW pulse
              pills and mismatched widths, pushing the headline down.
              Current Reviews is featured in the nav + dock card below, so
              it is not repeated here. Counts from generated demo-exam
              stats; identical content in scripts/generate-index-html.ts. */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, ease: EASE_OUT_EXPO }}
            className="flex flex-wrap justify-center gap-2"
          >
            <a
              href="/mcqs/"
              className="group inline-flex min-h-[44px] flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-center text-xs text-slate-200 backdrop-blur-sm transition-colors hover:bg-amber-400/10 sm:rounded-full sm:text-sm"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" aria-hidden="true" />
              <span>
                <span className="font-bold tabular-nums text-white">{DEMO_EXAM_QUESTION_COUNT_TOTAL.toLocaleString()}</span>
                {' '}MCQs ·{' '}
                <span className="font-bold tabular-nums text-white">{DEMO_EXAM_SUBJECT_COUNT.toLocaleString()}</span>
                {' '}subjects — three ways to practise
              </span>
              <span className="whitespace-nowrap font-semibold text-amber-300 transition-transform duration-150 group-hover:translate-x-0.5">
                Demo Exam →
              </span>
            </a>
            <a
              href="/midterm-reviews#submit-review"
              onClick={onSubmitReview ? (e) => { e.preventDefault(); onSubmitReview(); } : undefined}
              className="group inline-flex min-h-[44px] flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-2xl border border-amber-300/40 bg-amber-400/15 px-4 py-2.5 text-center text-xs font-semibold text-amber-100 backdrop-blur-sm transition-colors hover:bg-amber-400/25 sm:rounded-full sm:text-sm"
            >
              <span aria-hidden="true">✍️</span>
              <span>Paper de diya?</span>
              <span className="whitespace-nowrap font-extrabold text-white transition-transform duration-150 group-hover:translate-x-0.5">
                Review Submit Karein →
              </span>
            </a>
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackYoutubeClick('hero')}
              className="group inline-flex min-h-[44px] flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-2.5 text-center text-xs font-semibold text-red-100 backdrop-blur-sm transition-colors hover:bg-red-500/25 sm:rounded-full sm:text-sm"
            >
              <span aria-hidden="true">▶️</span>
              <span>Video lectures bhi hain</span>
              <span className="whitespace-nowrap font-extrabold text-white transition-transform duration-150 group-hover:translate-x-0.5">
                YouTube Channel →
              </span>
            </a>
          </motion.div>

          {/* Hero Headline & Staggered Entrance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
            className="text-center space-y-3"
          >
            <p className="inline-flex flex-wrap items-center justify-center gap-x-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs sm:text-sm font-mono text-sky-300/95 tracking-wide tabular-nums">
              <span>Virtual University Academic Studio ·</span>
              <span className="font-bold text-white tabular-nums"><AnimatedCounter value={totalCourses} /></span>
              <span>Courses ·</span>
              <span className="font-bold text-white tabular-nums"><AnimatedCounter value={totalUniqueFiles} /></span>
              <span>Unique Study Files</span>
            </p>

            <h1
              className="text-[38px] leading-[1.02] sm:text-6xl lg:text-[68px] 2xl:text-[72px] font-extrabold tracking-tight text-white max-w-4xl 2xl:max-w-5xl mx-auto drop-shadow-[0_4px_24px_rgba(2,6,23,0.65)]"
              style={{ textWrap: 'balance' }}
            >
              Solved Past Papers, Handouts &amp;{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-sky-200 to-amber-200 animate-gradient-text">
                Interactive Exam Practice
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto"
            >
              Instant downloads for Virtual University solved papers (Moaaz &amp; Waqar Siddhu), official handouts, 2026 assignment guides, and interactive subject MCQ quizzes.
            </motion.p>
          </motion.div>

          {/* Luminous Bezel Command Search Bar */}
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.48, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="max-w-3xl lg:max-w-4xl mx-auto relative"
          >
            <div className="p-[1px] rounded-[17px] bg-gradient-to-r from-sky-400/45 via-slate-300/30 to-amber-300/45 shadow-[0_24px_60px_-14px_rgba(2,6,23,0.75)] transition-all duration-200 focus-within:from-sky-400 focus-within:via-blue-500 focus-within:to-amber-400 focus-within:shadow-[0_24px_68px_-12px_rgba(29,78,216,0.45)]">
              <div className="bg-white dark:ring-1 dark:ring-white/10 rounded-2xl overflow-hidden">
              <form
                onSubmit={handleFormSubmit}
                className="flex items-center p-1.5 sm:p-2.5 gap-2"
              >
                <motion.div
                  whileHover={{ rotate: -10, scale: 1.08 }}
                  className="pl-2.5 sm:pl-3.5 text-slate-400 shrink-0"
                  aria-hidden="true"
                >
                  <Search className="w-5 h-5" />
                </motion.div>

                <input
                  id="hero-search-input"
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    onQueryChange(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder={staticHint ? 'Search code — CS201…' : ROTATING_HINTS[hintIndex]}
                  className="w-full py-3 px-1 text-base sm:text-lg text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent font-medium min-w-0"
                  aria-label="Search academic study resources"
                />

                <div className="flex items-center gap-1.5 shrink-0">
                  {query ? (
                    <motion.button
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.9 }}
                      type="button"
                      onClick={() => {
                        onQueryChange('');
                        inputRef.current?.focus();
                      }}
                      className="p-2 min-h-[44px] min-w-[44px] text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  ) : (
                    <kbd className="hidden sm:inline-block px-2.5 py-1 text-xs font-mono bg-slate-100 border border-slate-200 rounded-lg text-slate-500 select-none">
                      /
                    </kbd>
                  )}

                  <AnimatedButton
                    magnetic
                    shimmer
                    type="submit"
                    className="up-btn group inline-flex items-center gap-1.5 px-4 sm:px-7 py-3 min-h-[48px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer whitespace-nowrap"
                  >
                    <span>Search</span>
                    <ArrowRight className="w-3.5 h-3.5 hidden sm:inline transition-transform duration-200 group-hover:translate-x-1" />
                  </AnimatedButton>
                </div>
              </form>


              </div>
            </div>
              <AnimatePresence>
                {hasSuggestions && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                    className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-slate-200 shadow-[0_24px_50px_-16px_rgba(2,6,23,0.55)] p-3 sm:p-4 bg-slate-50 space-y-3 text-left"
                  >
                    {matchingCourses.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between px-1 text-xs font-mono font-semibold uppercase tracking-wider text-slate-500">
                          <span>Matching Courses ({matchingCourses.length})</span>
                          <button
                            type="button"
                            onClick={() => setShowSuggestions(false)}
                            className="inline-flex min-h-[44px] items-center px-2 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                          >
                            ESC to close
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {matchingCourses.map((c, idx) => (
                            <motion.button
                              key={c.code}
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.03 }}
                              whileHover={{ x: 2 }}
                              whileTap={{ scale: 0.98 }}
                              type="button"
                              onClick={() => handleSelectCourseSuggestion(c.code)}
                              className="flex items-center justify-between min-h-[44px] p-2.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 transition-colors text-left cursor-pointer"
                            >
                              <div className="min-w-0 pr-2">
                                <div className="font-mono text-xs font-bold text-blue-700">
                                  {c.code}
                                </div>
                                <p className="text-xs text-slate-700 truncate mt-0.5">
                                  {c.title}
                                </p>
                              </div>
                              <span className="text-xs font-mono text-slate-500 shrink-0 tabular-nums">
                                {uniqueFilesForCourse(c.code)} unique files
                              </span>
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    )}

                    {quickSuggestions.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-slate-200">
                        <div className="px-1 text-xs font-mono font-semibold uppercase tracking-wider text-slate-500">
                          Quick Filters
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {quickSuggestions.map((s, idx) => (
                            <motion.button
                              key={idx}
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.03 }}
                              whileHover={{ x: 2 }}
                              whileTap={{ scale: 0.98 }}
                              type="button"
                              onClick={() => handleSelectQuerySuggestion(s.value)}
                              className="flex items-center justify-between min-h-[44px] px-3 py-2 rounded-xl text-xs text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer text-left"
                            >
                              <span className="flex items-center gap-2 truncate">
                                <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate">{s.label}</span>
                              </span>
                              <CornerDownLeft className="w-3 h-3 text-slate-400 shrink-0 ml-1" />
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
          </motion.div>

          {/* 3-up stat row — headline counts at a glance (same verbatim
              figures as the eyebrow / banner, computed values only). */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.15, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-3 max-w-xl mx-auto divide-x divide-white/10 text-center"
          >
            <div className="px-2">
              <p className="text-xl sm:text-2xl font-extrabold text-white tabular-nums"><AnimatedCounter value={totalCourses} /></p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-400">Courses</p>
            </div>
            <div className="px-2">
              <p className="text-xl sm:text-2xl font-extrabold text-white tabular-nums"><AnimatedCounter value={totalUniqueFiles} /></p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-400">Unique Study Files</p>
            </div>
            <div className="px-2">
              <p className="text-xl sm:text-2xl font-extrabold text-white tabular-nums"><AnimatedCounter value={totalMcqQuestions} /></p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-400">MCQs</p>
            </div>
          </motion.div>

          {/* Quick Filter Row & Popular Course Shortcuts */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT_EXPO }}
            className="max-w-4xl mx-auto space-y-2.5 text-center"
          >
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1 max-sm:[mask-image:linear-gradient(to_right,#000_88%,transparent)] max-sm:[-webkit-mask-image:linear-gradient(to_right,#000_88%,transparent)] sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0">
              {quickCollections.map((cat, idx) => (
                <motion.button
                  key={cat.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + idx * 0.035, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -3, scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => onCategoryClick(cat.query)}
                  className="up-chip btn-shimmer inline-flex shrink-0 items-center px-3.5 py-2.5 min-h-[44px] text-xs font-medium rounded-xl glass-panel-dark hover:bg-slate-800/95 hover:border-sky-400/40 text-slate-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {cat.label}
                </motion.button>
              ))}
            </div>

            <div className="hidden sm:flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-xs text-slate-400">
              <span className="text-slate-400">Quick courses:</span>
              {popularCourses.map((c) => (
                <motion.button
                  key={c}
                  whileHover={{ y: -2, scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={() => onCourseClick(c)}
                  className="font-mono font-semibold text-slate-300 hover:text-sky-300 transition-colors cursor-pointer inline-flex items-center min-h-[44px] px-2 -mx-1 rounded-lg"
                >
                  {c}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Asymmetric 2+2 Architectural Studio Dock */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1"
          >
            {/* Primary Interactive Exam Studios (7 cols) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {onOpenMcqs && (
                <SpotlightCard
                  href="/mcqs/"
                  onClick={onOpenMcqs}
                  spotlightColor="rgba(56, 189, 248, 0.16)"
                  className="group glass-panel-dark rounded-3xl p-4 sm:p-7 text-left transition-colors hover:border-sky-400/60 cursor-pointer flex flex-col justify-between min-h-[140px] sm:min-h-[200px]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/35 flex items-center justify-center text-sky-300 transition-transform duration-150 group-hover:scale-105">
                        <ListChecks className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-sky-300 tabular-nums">
                        {totalMcqQuestions.toLocaleString()} MCQs
                      </span>
                    </div>
                    <div className="space-y-1.5 mt-4">
                      <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-sky-200 transition-colors">
                        VU Demo Exam
                      </h2>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        Sit a timed 28-question paper in the real VUTES screens — login, instructions, summary palette, Save and Flag.
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="font-mono text-xs text-slate-400">28 MCQs · 28 Minutes · Free</span>
                    <span className="font-semibold text-sky-300 group-hover:text-white inline-flex items-center gap-1">
                      <span>Launch</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                    </span>
                  </div>
                </SpotlightCard>
              )}

              {onOpenSubjective && (
                <SpotlightCard
                  href="/subjective/"
                  onClick={onOpenSubjective}
                  spotlightColor="rgba(217, 119, 6, 0.18)"
                  className="group glass-panel-dark rounded-3xl p-4 sm:p-7 text-left transition-colors hover:border-amber-400/60 cursor-pointer flex flex-col justify-between min-h-[140px] sm:min-h-[200px]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center text-amber-300 transition-transform duration-150 group-hover:scale-105">
                        <Flame className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                        {totalSubjectiveQuestions} Q&amp;As
                      </span>
                    </div>
                    <div className="space-y-1.5 mt-4">
                      <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-amber-200 transition-colors">
                        Subjective Fast-Learning
                      </h2>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        Master 2, 3 &amp; 5-mark prompts via 10-second memory hooks, cram sheets, and marking keys.
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="font-mono text-xs text-slate-400">Hooks · Rubric · Drill</span>
                    <span className="font-semibold text-amber-300 group-hover:text-white inline-flex items-center gap-1">
                      <span>Fast-Prep</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                    </span>
                  </div>
                </SpotlightCard>
              )}
            </div>

            {/* Secondary Compact Executive Utility Column (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              {onOpenCurrentReviews && (
                <SpotlightCard
                  href="/midterm-reviews/"
                  onClick={onOpenCurrentReviews}
                  spotlightColor="rgba(56, 189, 248, 0.14)"
                  className="group glass-panel-dark rounded-3xl p-4 sm:p-6 text-left transition-colors hover:border-sky-400/55 cursor-pointer flex items-center justify-between gap-4 flex-1 min-h-[96px] lg:min-h-0"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/18 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0 transition-transform duration-150 group-hover:scale-105">
                      <MessageSquareQuote className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-mono text-sky-300 uppercase tracking-wider tabular-nums">
                        Midterm + Finalterm · {reviewsTotal.toLocaleString()} Reviews · {BASE_REVIEWS_SUBJECTS} Subjects
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-white group-hover:text-sky-200 transition-colors">
                        Current Reviews
                      </h2>
                      <p className="text-[13px] leading-snug text-slate-300 line-clamp-2">
                        What actually came in midterm and finalterm papers, subject by subject.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-sky-300 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                </SpotlightCard>
              )}

              {onOpenSimulator && (
                <SpotlightCard
                  href="/simulator/"
                  onClick={onOpenSimulator}
                  spotlightColor="rgba(56, 189, 248, 0.14)"
                  className="group glass-panel-dark rounded-3xl p-4 sm:p-6 text-left transition-colors hover:border-sky-400/55 cursor-pointer flex items-center justify-between gap-4 flex-1 min-h-[96px] lg:min-h-0"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/18 border border-teal-400/30 flex items-center justify-center text-teal-300 shrink-0 transition-transform duration-150 group-hover:scale-105">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-mono text-teal-300 uppercase tracking-wider">
                        20% Two-Half Rule
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-white group-hover:text-teal-200 transition-colors">
                        Passing Marks Simulator
                      </h2>
                      <p className="text-[13px] leading-snug text-slate-300 line-clamp-2">
                        Compute exact Finalterm scores required to pass or hit target GPA.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-teal-300 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                </SpotlightCard>
              )}
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Seasonal Assignment Studios strip (self-removes after the last
          due date + 24h grace day). */}
      {ASSIGNMENT_SEASON_OPEN && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full">
          <a
            href="/assignments/"
            className="group flex min-h-[56px] flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-400/40 bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <span>
              📝 <strong>Assignment Studios — Fall 2026 Assignment 2</strong> is live for{' '}
              {ASSIGNMENT_STUDIOS.length} subjects (
              {ASSIGNMENT_STUDIOS.map((s) => s.code).join(', ')}) — due{' '}
              {ASSIGNMENT_STUDIOS[0].dueDateDisplay.replace(/\s+\d{4}$/, '')}–
              {ASSIGNMENT_STUDIOS[ASSIGNMENT_STUDIOS.length - 1].dueDateDisplay}. Pick a style,
              download your own file.
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap font-bold">
              Open studios
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        </div>
      )}

      {/* Smooth Continuous Gliding Course Strip */}
      <CourseMarquee items={marqueeItems} onSelectCourse={onCourseClick} />
    </>
  );
};
