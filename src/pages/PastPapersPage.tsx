import React, { useState, useEffect, useMemo, useRef } from 'react';
import { NextSteps, youtubeNextStep } from '../components/Retention';
import { 
  FileText, 
  Search, 
  BookOpen, 
  Calendar, 
  Clock, 
  User, 
  ShieldAlert, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  ChevronRight, 
  ChevronLeft,
  ChevronDown, 
  RotateCcw, 
  HelpCircle, 
  Lock, 
  Check, 
  Copy, 
  ExternalLink,
  MessageSquareQuote,
  ListFilter,
  GraduationCap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { reviewsIndex, fetchCourseReviews, ReviewsResponse } from '../utils/reviewsClient';
import { CourseReviewSummary, ReviewItem } from '../types';
import {
  ScrollReveal,
  SpotlightCard,
  AnimatedButton,
  AnimatedCounter,
  EASE_OUT_EXPO
} from '../components/MotionPrimitives';
import { CelestialPageHeader } from '../components/CelestialBackdrop';

// Course codes are typed many ways ("cs201", "CS 201", "cs-201") —
// compare them stripped of case, spaces and dashes.
const normalizeCourseCode = (value: string) =>
  value.toUpperCase().replace(/[\s-]/g, '');

interface PastPapersPageProps {
  initialCourse?: string;
  onSelectCourseInLibrary?: (courseCode: string) => void;
}

export const PastPapersPage: React.FC<PastPapersPageProps> = ({
  initialCourse = 'CS101',
  onSelectCourseInLibrary
}) => {
  // Course Selection State
  const [selectedCourseCode, setSelectedCourseCode] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const fromUrl = new URLSearchParams(window.location.search).get('course');
      const match = fromUrl
        ? reviewsIndex.find(
            (c) => normalizeCourseCode(c.code) === normalizeCourseCode(fromUrl)
          )
        : undefined;
      if (match) return match.code;
    }
    return initialCourse.toUpperCase();
  });
  const [courseSearch, setCourseSearch] = useState<string>('');
  const [facultyFilter, setFacultyFilter] = useState<string>('ALL');

  // Inside-course search & pagination
  const [keywordFilter, setKeywordFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [reviewsData, setReviewsData] = useState<ReviewsResponse | null>(null);

  // Copied indicator state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Live-typing machinery: a short debounce so content follows a typed
  // course code without a chip/dropdown click, plus refs so the pending
  // timer always compares against the latest selection/filter.
  const liveSearchTimerRef = useRef<number | null>(null);
  const selectedCourseCodeRef = useRef(selectedCourseCode);
  selectedCourseCodeRef.current = selectedCourseCode;
  const facultyFilterRef = useRef(facultyFilter);
  facultyFilterRef.current = facultyFilter;
  useEffect(
    () => () => {
      if (liveSearchTimerRef.current !== null) {
        window.clearTimeout(liveSearchTimerRef.current);
      }
    },
    []
  );

  // Available faculties for filtering
  const faculties = useMemo(() => {
    const set = new Set<string>();
    reviewsIndex.forEach((c) => {
      if (c.faculty) set.add(c.faculty);
    });
    return Array.from(set).sort();
  }, []);

  // Filtered course catalog for picker
  const filteredCourses = useMemo(() => {
    const q = courseSearch.toLowerCase().trim();
    return reviewsIndex.filter((c) => {
      const matchesSearch =
        !q ||
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        (c.sampleTopics || []).some((t) => t.toLowerCase().includes(q));

      const matchesFaculty =
        facultyFilter === 'ALL' || c.faculty === facultyFilter;

      return matchesSearch && matchesFaculty;
    });
  }, [courseSearch, facultyFilter]);

  // Selected course summary
  const selectedCourseSummary = useMemo(() => {
    return (
      reviewsIndex.find((c) => c.code === selectedCourseCode) || {
        code: selectedCourseCode,
        title: `${selectedCourseCode} Course Papers`,
        faculty: 'Academic Studies',
        reviewCount: 0,
        latestDate: '2026',
        sampleTopics: []
      }
    );
  }, [selectedCourseCode]);

  // Fetch reviews whenever selected course, page, or search keyword changes
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchCourseReviews(selectedCourseCode, currentPage, 10, keywordFilter).then(
      (res) => {
        if (isMounted) {
          setReviewsData(res);
          setLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
    };
  }, [selectedCourseCode, currentPage, keywordFilter]);

  // Handle course switch (chip, dropdown, live typing, Enter — one path,
  // so ?course= in the URL always follows the course on screen).
  const handleSelectCourse = (code: string) => {
    if (liveSearchTimerRef.current !== null) {
      window.clearTimeout(liveSearchTimerRef.current);
      liveSearchTimerRef.current = null;
    }
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('course', code);
      window.history.replaceState(null, '', url.toString());
    }
    // Re-selecting the course already on screen must not wipe the
    // in-course keyword/page the student is looking at.
    if (code === selectedCourseCodeRef.current) return;
    setSelectedCourseCode(code);
    setCurrentPage(1);
    setKeywordFilter('');
  };

  // Exact course-code match for typed text, ignoring the faculty filter:
  // typing a full code is an unambiguous instruction to open that course.
  const findExactCourse = (value: string) => {
    const typed = normalizeCourseCode(value.trim());
    if (!typed) return undefined;
    return reviewsIndex.find((c) => normalizeCourseCode(c.code) === typed);
  };

  const applyTypedCourse = (course: (typeof reviewsIndex)[number]) => {
    // A typed code wins over a faculty filter that would hide it.
    if (
      facultyFilterRef.current !== 'ALL' &&
      course.faculty !== facultyFilterRef.current
    ) {
      setFacultyFilter('ALL');
    }
    handleSelectCourse(course.code);
  };

  // Typing applies live: once the typed text is a complete course code
  // (debounced 350ms so mid-typing states never thrash the reviews
  // fetch), the page content switches to that course on its own.
  const handleCourseSearchChange = (value: string) => {
    setCourseSearch(value);
    if (liveSearchTimerRef.current !== null) {
      window.clearTimeout(liveSearchTimerRef.current);
      liveSearchTimerRef.current = null;
    }
    const exact = findExactCourse(value);
    if (!exact || exact.code === selectedCourseCodeRef.current) return;
    liveSearchTimerRef.current = window.setTimeout(() => {
      liveSearchTimerRef.current = null;
      if (exact.code !== selectedCourseCodeRef.current) {
        applyTypedCourse(exact);
      }
    }, 350);
  };

  // Enter commits the best match for partial codes / titles too:
  // exact code first, then a code starting with the typed text, then
  // the first course the filter is showing.
  const handleCourseSearchKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key !== 'Enter' || !courseSearch.trim()) return;
    e.preventDefault();
    const exact = findExactCourse(courseSearch);
    if (exact) {
      applyTypedCourse(exact);
      return;
    }
    const typed = normalizeCourseCode(courseSearch.trim());
    const best =
      filteredCourses.find((c) =>
        normalizeCourseCode(c.code).startsWith(typed)
      ) || filteredCourses[0];
    if (best) applyTypedCourse(best);
  };

  // Handle copy review text with ethical watermark
  const handleCopyReview = (review: ReviewItem) => {
    const textToCopy = `[VU 2026 Midterm Exam Review - ${selectedCourseCode}]\nAuthor: ${review.sharedBy}\nDate: ${review.date} (${review.time})\n\nStudent Experience:\n"${review.message}"\n\nKey Questions / Topics:\n${(review.keyPoints || []).map((k) => `• ${k}`).join('\n')}\n\n— Verified via MIHORA STUDY LIBRARY (https://study.mihora.tech/past-papers)`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedId(review.id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const totalReviewCount = useMemo(
    () => reviewsIndex.reduce((acc, c) => acc + (c.reviewCount || 0), 0),
    []
  );

  // Selected course pinned first so it never disappears from the picker
  // when search/faculty filters exclude it.
  const pickerCourses = useMemo(() => {
    if (filteredCourses.some((c) => c.code === selectedCourseCode)) {
      return filteredCourses;
    }
    const selected = reviewsIndex.find((c) => c.code === selectedCourseCode);
    return selected ? [selected, ...filteredCourses] : filteredCourses;
  }, [filteredCourses, selectedCourseCode]);

  // Best match for the typed text (for the live status hint below the
  // filter row): exact code, else code-prefix, else first filtered.
  const bestSearchMatch = useMemo(() => {
    const typed = normalizeCourseCode(courseSearch.trim());
    if (!typed) return undefined;
    return (
      reviewsIndex.find((c) => normalizeCourseCode(c.code) === typed) ||
      filteredCourses.find((c) =>
        normalizeCourseCode(c.code).startsWith(typed)
      ) ||
      filteredCourses[0]
    );
  }, [courseSearch, filteredCourses]);

  // Curated quick course buttons
  const quickCourses = ['CS101', 'CS201', 'CS301', 'MTH101', 'ENG201', 'STA301', 'ISL202', 'PAK301', 'MGT101', 'ACC501'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10">
      {/* 1. Celestial Observatory Header & Anti-Scraping Protection Banner */}
      <CelestialPageHeader
        kickerIcon={<GraduationCap className="w-4 h-4" />}
        kickerText="2026 Midterm & Exam Papers Archive"
        badgeText={`${totalReviewCount.toLocaleString()} Student Exam Reviews`}
        title={
          <>
            2026 Past Papers &amp;{' '}
            <span className="text-amber-300">
              Verified Exam Reviews
            </span>
          </>
        }
        description={`Ground-truth exam reviews, authentic memory-recalled questions, and subjective topics directly reported by Virtual University students across ${reviewsIndex.length} courses.`}
        rightSlot={
          <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
            <div className="bg-[#132238] border border-white/10 rounded-xl p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-extrabold font-mono text-amber-300 tabular-nums">
                <AnimatedCounter value={reviewsIndex.length} />
              </div>
              <div className="text-xs text-slate-300 mt-0.5">VU Courses</div>
            </div>
            <div className="bg-[#132238] border border-white/10 rounded-xl p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-extrabold font-mono text-white tabular-nums">
                <AnimatedCounter value={totalReviewCount} suffix="+" />
              </div>
              <div className="text-xs text-slate-300 mt-0.5">Exam Reviews</div>
            </div>
          </div>
        }
      />

      {/* Plain explainer + route to downloadable papers */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-1">
        <p className="text-sm text-slate-700">
          Student exam reviews — for downloadable solved papers, open your course files.
        </p>
        <div className="flex flex-wrap gap-2 sm:ml-auto shrink-0">
          <a
            href={`/courses/${selectedCourseCode.toLowerCase()}/`}
            onClick={(e) => {
              if (onSelectCourseInLibrary && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onSelectCourseInLibrary(selectedCourseCode);
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-[#0D1B2A] hover:bg-blue-700 text-white text-xs font-bold transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-amber-300" />
            <span>Open {selectedCourseCode} Course Files</span>
          </a>
          <a
            href="/prep-hub/"
            className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-white hover:bg-[#F3EFE6] border border-[#DDD6C8] text-slate-800 text-xs font-bold transition-colors"
          >
            <GraduationCap className="w-3.5 h-3.5 text-blue-700" />
            <span>Prep Hub Packs</span>
          </a>
        </div>
      </div>

      {/* 2. Course Selection & Quick Shortcuts Cockpit */}
      <ScrollReveal delay={0.05} className="bg-white border border-[#E5E0D5] rounded-2xl p-5 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5E0D5]">
          <div>
            <h2 className="section-title flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-700" />
              <span>Select Virtual University Course ({reviewsIndex.length} Available)</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Choose a course to load verified student exam memories, key questions, and topic distributions.
            </p>
          </div>

          {/* Quick Course Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-mono font-bold text-slate-500 uppercase mr-1">Popular:</span>
            {quickCourses.map((c) => {
              const isSelected = selectedCourseCode === c;
              return (
                <motion.button
                  key={c}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSelectCourse(c)}
                  className={`relative px-3 py-2 min-h-[44px] rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer border ${
                    isSelected
                      ? 'bg-[#0D1B2A] border-[#0D1B2A] text-white'
                      : 'bg-[#FAF8F4] hover:bg-[#F3EFE6] border-[#E5E0D5] text-slate-700'
                  }`}
                >
                  <span>{c}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Search by Course Code or Keyword */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={courseSearch}
              onChange={(e) => handleCourseSearchChange(e.target.value)}
              onKeyDown={handleCourseSearchKeyDown}
              placeholder="Type a course code — CS201, MTH101..."
              aria-label="Type a course code to open its past papers"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="w-full pl-9 pr-3 min-h-[44px] text-base sm:text-sm rounded-xl bg-[#FAF8F4] border border-[#DDD6C8] focus:border-blue-700 focus:outline-none text-slate-900"
            />
          </div>

          {/* Faculty Filter Dropdown */}
          <div className="relative">
            <select
              value={facultyFilter}
              onChange={(e) => setFacultyFilter(e.target.value)}
              className="w-full pl-3 pr-9 min-h-[44px] text-base sm:text-sm rounded-xl bg-[#FAF8F4] border border-[#DDD6C8] focus:border-blue-700 focus:outline-none text-slate-800 font-medium cursor-pointer appearance-none"
            >
              <option value="ALL">All Academic Disciplines ({reviewsIndex.length})</option>
              {faculties.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Active Course Selector Dropdown */}
          <div className="relative">
            <select
              value={selectedCourseCode}
              onChange={(e) => handleSelectCourse(e.target.value)}
              className="w-full pl-3 pr-9 min-h-[44px] text-base sm:text-sm rounded-xl border border-blue-700/40 bg-[#F3EFE6] text-[#0D1B2A] font-bold focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer appearance-none"
            >
              {pickerCourses.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.title} ({c.reviewCount} reviews)
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Live typing status: content follows a typed course code. */}
        {courseSearch.trim() && (
          <p className="text-xs text-slate-600" aria-live="polite">
            {bestSearchMatch ? (
              bestSearchMatch.code === selectedCourseCode ? (
                <>
                  Showing <strong>{selectedCourseCode}</strong> reviews below.
                </>
              ) : normalizeCourseCode(bestSearchMatch.code) ===
                normalizeCourseCode(courseSearch.trim()) ? (
                <>
                  Opening <strong>{bestSearchMatch.code}</strong> reviews below…
                </>
              ) : (
                <>
                  {filteredCourses.length}{' '}
                  {filteredCourses.length === 1 ? 'course matches' : 'courses match'}{' '}
                  — press Enter to open <strong>{bestSearchMatch.code}</strong>, or
                  keep typing the full code and it opens on its own.
                </>
              )
            ) : (
              <>No course matches &ldquo;{courseSearch.trim()}&rdquo; — check the code and try again.</>
            )}
          </p>
        )}
      </ScrollReveal>

      {/* Anti-scraping notice (demoted below the picker, text unchanged) */}
      <div className="flex items-start gap-2 px-1 text-xs text-slate-500">
        <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-700">Data Security &amp; Anti-Dumping Architecture:</strong> This archive enforces single-stream rate limiting and paginated access. Automated mass scraping and bulk extraction are restricted to preserve server availability and source integrity.
        </p>
      </div>

      {/* 3. Active Course Status & Topics Bar */}
      <ScrollReveal delay={0.08} className="bg-white border border-[#E5E0D5] rounded-2xl p-6 sm:p-7 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E0D5]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xl sm:text-2xl font-black text-[#0D1B2A]">
                {selectedCourseSummary.code}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {selectedCourseSummary.faculty}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-xs text-emerald-700 font-bold tabular-nums font-mono">
                {selectedCourseSummary.reviewCount} Verified Reviews
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {selectedCourseSummary.title}
            </h3>
          </div>

          {/* Jump to Course Files in Library */}
          {onSelectCourseInLibrary && (
            <AnimatedButton
              type="button"
              shimmer={false}
              onClick={() => onSelectCourseInLibrary(selectedCourseSummary.code)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer border border-slate-200 shadow-2xs self-start sm:self-auto text-left leading-snug"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>{selectedCourseSummary.code} Course Page — Files, Packs & Guides</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </AnimatedButton>
          )}
        </div>

        {/* Sample Exam Topics Chips */}
        {selectedCourseSummary.sampleTopics && selectedCourseSummary.sampleTopics.length > 0 && (
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block">
              High-Frequency Exam Topics Mentioned By Students:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedCourseSummary.sampleTopics.map((topic, idx) => (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={{ y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setKeywordFilter(topic)}
                  className={`px-3 min-h-[44px] inline-flex items-center rounded-lg border text-xs transition-colors cursor-pointer ${
                    keywordFilter === topic
                      ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                      : 'bg-slate-50 hover:bg-blue-50 border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-800'
                  }`}
                >
                  #{topic}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* In-Course Keyword Filter Field */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keywordFilter}
              onChange={(e) => {
                setKeywordFilter(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={`Search reviews: MS Word, loop, MCQs...`}
              enterKeyHint="search"
              className="w-full pl-9 pr-3 min-h-[44px] text-base sm:text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            />
          </div>
          {keywordFilter && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setKeywordFilter('');
                setCurrentPage(1);
              }}
              className="px-3 py-2 min-h-[44px] rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            >
              Clear Filter
            </motion.button>
          )}
        </div>
      </ScrollReveal>

      {/* 4. Student Reviews Stream Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquareQuote className="w-4 h-4 text-blue-600" />
            <span>
              Verified Student Exam Memories & Questions
              {reviewsData && ` (${reviewsData.totalReviews} Total)`}
            </span>
          </h3>

          {reviewsData && reviewsData.totalPages > 1 && (
            <span className="text-xs font-mono text-slate-500">
              Page {reviewsData.page} of {reviewsData.totalPages}
            </span>
          )}
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="p-6 sm:p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
            <div className="up-ring w-7 h-7 mx-auto" role="status" aria-label="Loading" />
            <p className="text-xs text-slate-500 font-mono">Loading verified exam reviews...</p>
          </div>
        )}

        {/* Error message */}
        {!loading && reviewsData && !reviewsData.ok && (
          <div className="p-6 bg-red-50 rounded-2xl border border-red-200 text-red-800 text-xs space-y-1">
            <strong>Notice:</strong> {reviewsData.error || 'Failed to retrieve reviews.'}
          </div>
        )}

        {/* Zero Results State */}
        {!loading && reviewsData && reviewsData.ok && reviewsData.reviews.length === 0 && (
          <div className="p-6 sm:p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
            <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No matching student reviews found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No reviews match &ldquo;{keywordFilter}&rdquo; in {selectedCourseCode}. Try a different topic or clear the search.
            </p>
          </div>
        )}

        {/* Review Cards Grid */}
        <AnimatePresence mode="wait">
          {!loading && reviewsData && reviewsData.ok && reviewsData.reviews.length > 0 && (
            <motion.div
              key={`${selectedCourseCode}-${reviewsData.page}-${keywordFilter}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
            >
              {reviewsData.reviews.map((rev, idx) => (
                <motion.div
                  key={rev.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, delay: Math.min(idx * 0.04, 0.24), ease: EASE_OUT_EXPO }}
                >
                  <SpotlightCard
                    hoverLift={-2}
                    className="group h-full bg-white rounded-3xl border border-[#E5E0D5] shadow-xs hover:border-blue-700 hover:shadow-sm hover:-translate-y-0.5 p-5 sm:p-6 transition"
                  >
                    <div className="space-y-4">
                      {/* Review Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 font-mono font-bold text-xs border border-blue-100 shrink-0">
                            Review #{rev.reviewNum}
                          </span>
                          <span className="font-semibold text-slate-800 truncate max-w-[130px] sm:max-w-[180px]">
                            {rev.sharedBy}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-slate-400 font-mono text-xs shrink-0">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>{rev.date}</span>
                          </span>
                          {rev.time && (
                            <span className="hidden sm:inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{rev.time}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Student Message / Exam Experience */}
                      {rev.message && (
                        <p className="text-sm text-slate-700 leading-relaxed italic bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                          &ldquo;{rev.message}&rdquo;
                        </p>
                      )}

                      {/* Key Points / Questions Remembered */}
                      {rev.keyPoints && rev.keyPoints.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block">
                            Questions &amp; Exam Points:
                          </span>
                          <ul className="space-y-1.5">
                            {rev.keyPoints.map((point, pIdx) => (
                              <li
                                key={pIdx}
                                className="text-[13px] sm:text-sm text-slate-800 flex items-start gap-2 bg-slate-50/50 p-2 rounded-lg border border-slate-100/80 leading-relaxed"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Footer Controls & Copy Button */}
                    <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                      <span className="text-xs font-mono text-slate-400">
                        Verified Student Submission
                      </span>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => handleCopyReview(rev)}
                        className={`inline-flex items-center gap-1 px-3 min-h-[44px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          copiedId === rev.id
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200'
                        }`}
                        title="Copy question text to clipboard"
                      >
                        {copiedId === rev.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="font-bold">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Questions</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 5. Pagination Bar (Anti-Dumping Single Stream Navigation) */}
        {!loading && reviewsData && reviewsData.totalPages > 1 && (
          <div className="bg-white rounded-2xl border border-[#E5E0D5] shadow-xs p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-slate-500 font-mono">
              Showing reviews {(reviewsData.page - 1) * 10 + 1} to{' '}
              {Math.min(reviewsData.page * 10, reviewsData.totalReviews)} of{' '}
              {reviewsData.totalReviews} total
            </span>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                disabled={reviewsData.page <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 min-h-[44px] rounded-xl border border-slate-200 bg-white/90 hover:bg-blue-50/70 disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </motion.button>

              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, reviewsData.totalPages) }, (_, i) => {
                  let pageNum = i + 1;
                  if (reviewsData.totalPages > 5 && reviewsData.page > 3) {
                    pageNum = reviewsData.page - 3 + i;
                    if (pageNum > reviewsData.totalPages) pageNum = reviewsData.totalPages - (4 - i);
                  }
                  if (pageNum <= 0) return null;

                  return (
                    <motion.button
                      key={pageNum}
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`min-w-[44px] min-h-[44px] px-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${Math.abs(pageNum - reviewsData.page) > 1 ? 'hidden sm:block' : ''} ${
                        reviewsData.page === pageNum
                          ? 'bg-[#0D1B2A] text-white'
                          : 'bg-[#FAF8F4] hover:bg-[#F3EFE6] text-slate-700 border border-[#E5E0D5]'
                      }`}
                    >
                      {pageNum}
                    </motion.button>
                  );
                })}
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                disabled={reviewsData.page >= reviewsData.totalPages}
                onClick={() => setCurrentPage((p) => Math.min(reviewsData.totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-2xs"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </div>
        )}
        <NextSteps
            className="mt-8"
            links={[
              { label: '🎯 Practice All Subject MCQs', desc: 'Demo Exam · 269,224 questions · 435 subjects', href: '/mcqs/', highlight: true, practiceSource: 'past-papers-next-steps' },
              { label: '🗣️ Current Reviews', desc: 'Fall 2026 midterm reviews — paper kaisa aaya tha', href: '/midterm-reviews/' },
              { label: '📚 Prep Hub', desc: '975 solved MCQ + subjective packs', href: '/prep-hub/' },
              youtubeNextStep('past-papers-next-steps'),
            ]}
          />
      </div>
    </div>
  );
};
