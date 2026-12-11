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
  Flame
} from 'lucide-react';
import { Course } from '../types';
import { trackFormSubmit, trackSearch } from '../utils/analytics';
import { mcqSets } from '../data/mcqs';
import { subjectiveSets } from '../data/subjective';
import { getAllMidtermPrepEntries } from '../utils/midtermPrep';
import {
  AnimatedButton,
  AnimatedCounter,
  SpotlightCard,
  EASE_OUT_EXPO
} from './MotionPrimitives';
import { SextantSighting } from './hybrid/SextantSighting';
import { CelestialStarfield, CelestialOrbitalRings } from './CelestialBackdrop';

interface HeroProps {
  query: string;
  onQueryChange: (val: string) => void;
  onSearchSubmit?: () => void;
  onCategoryClick: (category: string) => void;
  onCourseClick: (course: string) => void;
  totalResources: number;
  totalCourses: number;
  courses?: Course[];
  onOpenMcqs?: () => void;
  onOpenSubjective?: () => void;
  onOpenPastPapers?: () => void;
  onOpenSimulator?: () => void;
}

const ROTATING_HINTS = [
  'Search CS201 midterm, handouts, Moaaz...',
  'Try "CS301 Data Structures"...',
  'Try "MTH101 handouts" or "ENG201"...',
  'Press "/" to jump to instant search...'
];

// Banner + counts live in Navbar/libraryStats (computed register).

export const Hero: React.FC<HeroProps> = ({
  query,
  onQueryChange,
  onSearchSubmit,
  onCategoryClick,
  onCourseClick,
  totalResources,
  totalCourses,
  courses = [],
  onOpenMcqs,
  onOpenSubjective,
  onOpenPastPapers,
  onOpenSimulator
}) => {
  const totalSubjectiveQuestions = useMemo(
    () => subjectiveSets.reduce((sum, s) => sum + s.questions.length, 0),
    []
  );
  // Pack-bank MCQ total + pack count, computed from the same prep index
  // the Prep Hub uses (never hardcoded): 161,090 MCQs across 975 packs.
  const packStats = useMemo(() => {
    const entries = getAllMidtermPrepEntries();
    let totalPackMcqs = 0;
    for (const e of entries) {
      if (e.kind === 'mcqs') totalPackMcqs += e.itemCount;
    }
    return { totalPackMcqs, totalPacks: entries.length };
  }, []);
  const sectionRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start']
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.92], [1, 0.85]);

  useEffect(() => {
    const interval = setInterval(() => {
      setHintIndex((prev) => (prev + 1) % ROTATING_HINTS.length);
    }, 4200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdK = (e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K');
      const isSlash = e.key === '/' && document.activeElement !== inputRef.current;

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

  const popularCourses = ['CS101', 'MTH101', 'ENG101', 'PSY101', 'MGT101'];


  const hasSuggestions = showSuggestions && (matchingCourses.length > 0 || quickSuggestions.length > 0);

  return (
    <>
      <section
        ref={sectionRef}
        className="hybrid-chart-frame relative m-3 overflow-hidden bg-studio-stage text-white pt-[198px] pb-16 sm:m-5 sm:pt-[218px] sm:pb-20"
      >
        {/* Deterministic plotted star chart + static brass plate arcs.
            No random canvas, no aurora/orbital ambient loops (F4/F11). */}
        <CelestialStarfield density={1.1} />
        <CelestialOrbitalRings className="[mask-image:radial-gradient(ellipse_42rem_16rem_at_50%_27rem,transparent_55%,#000_82%)] [-webkit-mask-image:radial-gradient(ellipse_42rem_16rem_at_50%_27rem,transparent_55%,#000_82%)]" />
        {/* Sextant sighting ceremony: arc, Vega/Deneb/Altair, cocked hat */}
        <SextantSighting />

        <motion.div
          style={{ y: contentY, opacity: contentOpacity }}
          className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-9"
        >
          {/* Hero Headline & Staggered Entrance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
            className="text-center space-y-4"
          >
            <p className="hybrid-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#C49A4A] tabular-nums">
              MIHORA Study Library · Virtual University · <AnimatedCounter value={totalCourses} /> Courses ·{' '}
              <AnimatedCounter value={totalResources} /> Verified Documents
            </p>

            <h1
              className="hero-headline-mask hybrid-display text-5xl sm:text-6xl lg:text-7xl text-[#F7EFDB] leading-[1.04] max-w-4xl mx-auto"
              style={{ textWrap: 'balance' }}
            >
              Solved Past Papers, Handouts &amp;{' '}
              <span className="italic text-[#C49A4A]">
                Interactive Exam Practice
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="text-base sm:text-lg text-[#E6DCC0] leading-relaxed max-w-2xl mx-auto"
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
            className="max-w-3xl mx-auto relative"
          >
            <div className="hybrid-borrow-slip shadow-[0_24px_60px_-14px_rgba(2,6,23,0.75)]">
              <div className="overflow-hidden rounded-[10px]">
              <form
                onSubmit={handleFormSubmit}
                className="flex items-center p-1.5 sm:p-2 gap-2"
              >
                <motion.div
                  whileHover={{ rotate: -10, scale: 1.08 }}
                  className="pl-3.5 text-slate-400 shrink-0"
                  aria-hidden="true"
                >
                  <Search className="w-5 h-5" />
                </motion.div>

                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    onQueryChange(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder={ROTATING_HINTS[hintIndex]}
                  className="hybrid-search-input w-full py-2.5 px-1 text-base text-slate-900 placeholder-slate-400 bg-transparent font-medium"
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
                    <kbd className="hidden sm:inline-block px-2.5 py-1 text-xs font-mono bg-slate-100 border border-slate-200 rounded-md text-slate-500 select-none">
                      /
                    </kbd>
                  )}

                  <AnimatedButton
                    shimmer={false}
                    type="submit"
                    className="hybrid-start hybrid-knot group cursor-pointer"
                  >
                    <span>Search</span>
                    <ArrowRight className="w-3.5 h-3.5 hidden sm:inline transition-transform duration-200 group-hover:translate-x-1" />
                  </AnimatedButton>
                </div>
              </form>

              <AnimatePresence>
                {hasSuggestions && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                    className="border-t border-slate-200 p-3 sm:p-4 bg-slate-50 space-y-3 text-left"
                  >
                    {matchingCourses.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between px-1 text-xs font-mono font-semibold uppercase tracking-wider text-slate-500">
                          <span>Matching Courses ({matchingCourses.length})</span>
                          <button
                            type="button"
                            onClick={() => setShowSuggestions(false)}
                            className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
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
                              className="flex items-center justify-between p-2.5 rounded-xl bg-white hover:bg-[#f4efe3] border border-slate-200 hover:border-[#a97e2f] transition-colors text-left cursor-pointer"
                            >
                              <div className="min-w-0 pr-2">
                                <div className="font-mono text-xs font-bold text-[#7d5e22]">
                                  {c.code}
                                </div>
                                <p className="text-xs text-slate-700 truncate mt-0.5">
                                  {c.title}
                                </p>
                              </div>
                              <span className="text-xs font-mono text-slate-500 shrink-0 tabular-nums">
                                {c.fileCount || 0} files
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
                              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer text-left"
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
              </div>
            </div>
          </motion.div>

          {/* Quick Filter Row & Popular Course Shortcuts */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT_EXPO }}
            className="max-w-4xl mx-auto space-y-4 text-center"
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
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
                  className="hybrid-label-holder min-h-[44px] cursor-pointer whitespace-nowrap transition-transform hover:-translate-y-0.5"
                >
                  {cat.label}
                </motion.button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span className="hybrid-mono text-[#C9B48A]">Quick courses:</span>
              {popularCourses.map((c) => (
                <motion.button
                  key={c}
                  whileHover={{ y: -2, scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={() => onCourseClick(c)}
                  className="hybrid-mono inline-flex min-h-[44px] items-center rounded-full border border-[#A97E2F]/70 px-3.5 font-semibold text-[#F3EAD2] transition-colors hover:bg-[#A97E2F]/25 cursor-pointer"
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
                  onClick={onOpenMcqs}
                  spotlightColor="rgba(196, 154, 74, 0.16)"
                  className="hybrid-sight group hybrid-hero-card rounded-2xl p-5 sm:p-6 text-left transition-colors hover:border-[#C49A4A]/80 cursor-pointer flex flex-col justify-between min-h-[168px] sm:min-h-[188px]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl bg-[#a97e2f]/20 border border-[#c49a4a]/40 flex items-center justify-center text-[#c49a4a] transition-transform duration-150 group-hover:scale-105">
                        <ListChecks className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-[#c49a4a] tabular-nums">
                        {packStats.totalPackMcqs.toLocaleString()} pack MCQs
                      </span>
                    </div>
                    <div className="space-y-1.5 mt-4">
                      <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-[#e6dcc0] transition-colors">
                        Interactive MCQ Studio
                      </h2>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        Practice {mcqSets.length} verified subject banks with 45s timed mock exams and rapid flash-sheets.
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="font-mono text-[12px] text-slate-500">Practice · Mock · Sheet</span>
                    <span className="font-semibold text-[#c49a4a] group-hover:text-white inline-flex items-center gap-1">
                      <span>Launch</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                    </span>
                  </div>
                </SpotlightCard>
              )}

              {onOpenSubjective && (
                <SpotlightCard
                  onClick={onOpenSubjective}
                  spotlightColor="rgba(169, 126, 47, 0.18)"
                  className="hybrid-sight group hybrid-hero-card rounded-2xl p-5 sm:p-6 text-left transition-colors hover:border-[#C49A4A]/80 cursor-pointer flex flex-col justify-between min-h-[168px] sm:min-h-[188px]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl bg-[#a97e2f]/20 border border-[#c49a4a]/40 flex items-center justify-center text-[#c49a4a] transition-transform duration-150 group-hover:scale-105">
                        <Flame className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-[#c49a4a] tabular-nums">
                        {totalSubjectiveQuestions} Q&amp;As
                      </span>
                    </div>
                    <div className="space-y-1.5 mt-4">
                      <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-[#e6dcc0] transition-colors">
                        Subjective Fast-Learning
                      </h2>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        Master 2, 3 &amp; 5-mark prompts via 10-second memory hooks, cram sheets, and marking keys.
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="font-mono text-[12px] text-slate-500">Hooks · Rubric · Drill</span>
                    <span className="font-semibold text-[#c49a4a] group-hover:text-white inline-flex items-center gap-1">
                      <span>Fast-Prep</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                    </span>
                  </div>
                </SpotlightCard>
              )}
            </div>

            {/* Secondary Compact Executive Utility Column (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              {onOpenPastPapers && (
                <SpotlightCard
                  onClick={onOpenPastPapers}
                  spotlightColor="rgba(76, 122, 63, 0.16)"
                  className="hybrid-sight group hybrid-hero-card rounded-2xl p-4 sm:p-5 text-left transition-colors hover:border-[#C49A4A]/80 cursor-pointer flex items-center justify-between gap-4 flex-1 min-h-[168px] lg:min-h-0"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#4c7a3f]/25 border border-[#7fb069]/40 flex items-center justify-center text-[#7fb069] shrink-0 transition-transform duration-150 group-hover:scale-105">
                      <Files className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-[12px] font-mono text-[#7fb069] uppercase tracking-wider">
                        Moaaz &amp; Waqar · {totalCourses} Courses
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-white group-hover:text-[#e6dcc0] transition-colors">
                        Solved Past Paper Bank
                      </h2>
                      <p className="text-xs text-slate-300 line-clamp-1">
                        Verified student exam memories, repeat MCQs &amp; subjective solutions.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#7fb069] group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                </SpotlightCard>
              )}

              {onOpenSimulator && (
                <SpotlightCard
                  onClick={onOpenSimulator}
                  spotlightColor="rgba(78, 122, 114, 0.16)"
                  className="hybrid-sight group hybrid-hero-card rounded-2xl p-4 sm:p-5 text-left transition-colors hover:border-[#c49a4a]/80 cursor-pointer flex items-center justify-between gap-4 flex-1 min-h-[168px] lg:min-h-0"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#4e7a72]/25 border border-[#4e7a72]/50 flex items-center justify-center text-[#9fc4ba] shrink-0 transition-transform duration-150 group-hover:scale-105">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-[12px] font-mono text-[#9fc4ba] uppercase tracking-wider">
                        20% Two-Half Rule
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-white group-hover:text-[#e6dcc0] transition-colors">
                        Passing Marks Simulator
                      </h2>
                      <p className="text-xs text-slate-300 line-clamp-1">
                        Compute exact Finalterm scores required to pass or hit target GPA.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9fc4ba] group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                </SpotlightCard>
              )}
            </div>
          </motion.div>
        </motion.div>
      </section>

    </>
  );
};
