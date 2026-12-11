import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Course } from '../types';
import {
  Search,
  BookOpen,
  ArrowRight,
  Filter,
  FileText
} from 'lucide-react';
import {
  AnimatedCounter,
  EASE_OUT_EXPO
} from '../components/MotionPrimitives';
import { CelestialPageHeader } from '../components/CelestialBackdrop';
import { HybridMotion } from '../components/hybrid/HybridMotion';

interface CoursesPageProps {
  courses: Course[];
  onSelectCourse: (courseCode: string) => void;
}

/**
 * Stage 5 — Courses directory as the catalogue of seed packets under a
 * celestial chart header (062 listing C-356 × 103 listing S-86/S-89).
 * Presentation only: search, faculty filter, counts and course selection
 * behave exactly as before; every count is computed from the data.
 */
export const CoursesPage: React.FC<CoursesPageProps> = ({ courses, onSelectCourse }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState<string>('ALL');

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

  const totalFiles = useMemo(() => {
    return courses.reduce((acc, c) => acc + (c.fileCount || 0), 0);
  }, [courses]);

  const facultyCount = faculties.length - 1;

  return (
    <div className="hybrid-page course-page max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <HybridMotion />
      {/* Celestial Observatory Page Header */}
      <CelestialPageHeader
        kickerIcon={<BookOpen className="w-4 h-4" />}
        kickerText="Virtual University Academic Curriculum"
        badgeText={`${facultyCount} Faculties · ${courses.length} Accredited Courses`}
        title={
          <>
            Virtual University{' '}
            <span className="text-amber-300">
              All {courses.length} Courses Directory
            </span>
          </>
        }
        description={`Comprehensive curriculum index of all ${courses.length} accredited courses across ${facultyCount} faculties. Select any course to access verified lecture handouts, Moaaz & Waqar Siddhu solved papers, and 2026 assignment solution templates.`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
          {[
            { val: courses.length, suffix: '', color: 'text-white', label: 'Total VU Courses' },
            { val: totalFiles, suffix: '', color: 'text-amber-300', label: 'Verified Documents' },
            { val: facultyCount, suffix: '', color: 'text-emerald-300', label: 'Academic Faculties' },
            { val: 100, suffix: '% Free', color: 'text-sky-200', label: 'Open Student Access' }
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.08 + idx * 0.05, ease: EASE_OUT_EXPO }}
              className="course-register-cell p-4"
            >
              <div className={`text-2xl sm:text-3xl font-extrabold font-mono tabular-nums ${stat.color}`}>
                <AnimatedCounter value={stat.val} suffix={stat.suffix} />
              </div>
              <div className="hybrid-mono text-[11px] uppercase tracking-[0.14em] text-[#cfc3a8] mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </CelestialPageHeader>

      {/* Borrow-slip search + faculty drawer labels */}
      <div className="course-filter-slip mt-6 p-4 sm:p-5" data-reveal="waypoint">
        <span className="hybrid-label-holder hybrid-section-holder">Find your course</span>
        <div className="mt-3 max-w-xl relative">
          <Search className="w-5 h-5 text-[var(--brass-deep)] dark:text-[var(--brass-bright)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search CS101, MTH101, MGT101 or title..."
            aria-label="Search courses"
            className="hybrid-search-input w-full pl-10 pr-4 py-3 min-h-[48px] text-base bg-transparent text-[var(--ink)] dark:text-[#f0e7d3] placeholder:text-[var(--ink-soft)] dark:placeholder:text-[#8b9ab2]"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by faculty">
          <span className="hybrid-mono text-xs font-semibold text-[var(--ink-soft)] dark:text-[#b9c5d8] flex items-center gap-1 mr-1 select-none">
            <Filter className="w-3.5 h-3.5 text-[var(--brass-deep)] dark:text-[var(--brass-bright)]" />
            <span>Faculty:</span>
          </span>
          {faculties.map((fac) => {
            const isSelected = selectedFaculty === fac;
            return (
              <button
                key={fac}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedFaculty(fac)}
                className={`course-chip cursor-pointer ${isSelected ? 'is-active' : ''}`}
              >
                {fac === 'ALL' ? `All Faculties (${courses.length})` : fac}
              </button>
            );
          })}
        </div>
      </div>

      <p className="course-register-strip mt-4 px-4 py-3 tabular-nums" aria-live="polite">
        Showing <strong className="font-mono text-[var(--ink)] dark:text-[#f0e7d3]">{filteredCourses.length}</strong> of{' '}
        <strong className="font-mono text-[var(--ink)] dark:text-[#f0e7d3]">{courses.length}</strong> courses
        {searchQuery.trim() ? ` for “${searchQuery.trim()}”` : ''}
        {selectedFaculty !== 'ALL' ? ` in ${selectedFaculty}` : ''}.
        {searchQuery && (
          <>
            {' '}
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="guide-text-link cursor-pointer min-h-[44px]"
            >
              Clear search filter
            </button>
          </>
        )}
      </p>

      {filteredCourses.length === 0 ? (
        <div className="hybrid-empty-drawer mt-8 space-y-4">
          <div className="hybrid-drawer-pull mx-auto" aria-hidden="true" />
          <p className="hybrid-display text-xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">
            No matching courses found
          </p>
          <p>
            We couldn&apos;t find a course matching &ldquo;{searchQuery}&rdquo;. Try searching by course number or select All Faculties.
          </p>
          <button
            type="button"
            onClick={() => { setSearchQuery(''); setSelectedFaculty('ALL'); }}
            className="hybrid-start min-h-[44px] cursor-pointer"
          >
            Reset search &amp; filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8" data-reveal="waypoint">
            <span className="hybrid-label-holder hybrid-section-holder">Catalogue of courses</span>
            <div className="hybrid-twine-rule" style={{ marginTop: '0.6rem' }} aria-hidden="true" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
            {filteredCourses.map((c, idx) => (
              <article
                key={c.code}
                className="hybrid-packet hybrid-sight course-packet-in"
                style={{ animationDelay: `${Math.min(idx, 11) * 45}ms` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="hybrid-label-holder" style={{ fontSize: '13px' }}>{c.code}</span>
                  <span className="hybrid-mono text-[12px] text-[var(--ink-soft)] dark:text-[#b9c5d8] flex items-center gap-1 tabular-nums pt-1">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{c.fileCount ? `${c.fileCount} files` : 'Prep packs'}</span>
                  </span>
                </div>

                <h3 className="hybrid-display mt-3 text-xl font-bold leading-snug">
                  <button
                    type="button"
                    onClick={() => onSelectCourse(c.code)}
                    className="text-left text-[var(--ink)] dark:text-[#f0e7d3] hover:text-[var(--germ-deep)] dark:hover:text-[#9fc48d] cursor-pointer"
                  >
                    {c.title}
                  </button>
                </h3>

                <p className="hybrid-mono text-[12px] text-[var(--ink-soft)] dark:text-[#b9c5d8] mt-1.5 break-words">
                  {c.faculty}
                </p>

                <div className="mt-auto pt-3">
                  <div className="hybrid-twine-rule mb-1" style={{ marginTop: 0 }} aria-hidden="true" />
                  <div className="hybrid-sowing-row">
                    <span>Files</span>
                    <span className="tabular-nums">{c.fileCount ? `${c.fileCount} files` : 'Midterm Prep 2026 Question Banks'}</span>
                  </div>
                  <div className="hybrid-sowing-row">
                    <span>Access</span>
                    <span>Direct Download</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectCourse(c.code)}
                    aria-label={`Open the ${c.code} library`}
                    className="group hybrid-sowing-row w-full min-h-[44px] items-center rounded-md px-2 -mx-2 transition-colors hover:bg-[rgba(78,122,114,0.10)] cursor-pointer"
                  >
                    <span className="text-xs font-bold text-[var(--ink)] dark:text-[#f0e7d3]">Open Library</span>
                    <ArrowRight className="w-4 h-4 text-[var(--teal-deep)] dark:text-[#7fb069] transition-transform duration-150 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
