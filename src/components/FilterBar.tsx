import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FilterState, Course } from '../types';
import { Filter, RotateCcw, Check, ChevronDown } from 'lucide-react';
import { EASE_OUT_EXPO } from './MotionPrimitives';
import {
  TOTAL_RESOURCES_FALLBACK,
  UNIQUE_RESOURCES_FALLBACK,
  UNIQUE_RESOURCE_FORMAT_COUNTS_FALLBACK,
  UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK
} from '../utils/libraryStats';

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  courses: Course[];
  limit: number;
  onLimitChange: (limit: number) => void;
  totalFiltered: number;
  totalMatching: number;
  // All catalog records, including repeat listings that the grid
  // collapses into unique files. Shown beside the unique-file count so
  // the two totals are never mistaken for one another.
  totalCatalogRecords?: number;
  // Unique-file counts per type/format (after collapsing repeat listings).
  // When provided, dropdown labels show these truthful counts instead of
  // the old hardcoded archive totals.
  typeCounts?: Record<string, number>;
  formatCounts?: Record<string, number>;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
  courses,
  limit,
  onLimitChange,
  totalFiltered,
  totalMatching,
  totalCatalogRecords = TOTAL_RESOURCES_FALLBACK,
  typeCounts,
  formatCounts
}) => {
  const fmt = (n: number) => n.toLocaleString();
  const resourceTypes = [
    { label: 'All Types', value: '' },
    { label: `Midterms (${fmt(typeCounts?.MIDTERM ?? UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK.MIDTERM)})`, value: 'MIDTERM' },
    { label: `Finalterm (${fmt(typeCounts?.FINALTERM ?? UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK.FINALTERM)})`, value: 'FINALTERM' },
    { label: `Quizzes (${fmt(typeCounts?.QUIZ ?? UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK.QUIZ)})`, value: 'QUIZ' },
    { label: `MCQ Files (${fmt(typeCounts?.MCQFILE ?? UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK.MCQFILE)})`, value: 'MCQFILE' },
    { label: `Handouts & Books (${fmt(typeCounts?.HANDOUT ?? UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK.HANDOUT)})`, value: 'HANDOUT' },
    { label: `Assignments & GDBs (${fmt(typeCounts?.ASSIGNMENT ?? UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK.ASSIGNMENT)})`, value: 'ASSIGNMENT' },
    { label: `Other Course Files (${fmt(typeCounts?.OTHER ?? UNIQUE_RESOURCE_TYPE_COUNTS_FALLBACK.OTHER)})`, value: 'OTHER' }
  ];

  const formats = [
    { label: 'All Formats', value: '' },
    { label: `PDF Documents (${fmt(formatCounts?.PDF ?? UNIQUE_RESOURCE_FORMAT_COUNTS_FALLBACK.PDF)})`, value: 'PDF' },
    { label: `Images / Screenshots (${fmt(formatCounts?.IMAGE ?? UNIQUE_RESOURCE_FORMAT_COUNTS_FALLBACK.IMAGE)})`, value: 'IMAGE' },
    { label: `Word DOC/DOCX (${fmt(formatCounts?.DOC ?? UNIQUE_RESOURCE_FORMAT_COUNTS_FALLBACK.DOC)})`, value: 'DOC' },
    { label: `PowerPoint PPT (${fmt(formatCounts?.PPT ?? UNIQUE_RESOURCE_FORMAT_COUNTS_FALLBACK.PPT)})`, value: 'PPT' },
    { label: `ZIP Archives (${fmt(formatCounts?.ARCHIVE ?? UNIQUE_RESOURCE_FORMAT_COUNTS_FALLBACK.ARCHIVE)})`, value: 'ARCHIVE' },
    { label: `Other Formats (${fmt(formatCounts?.OTHER ?? UNIQUE_RESOURCE_FORMAT_COUNTS_FALLBACK.OTHER)})`, value: 'OTHER' },
    { label: `Text Notes (${fmt(formatCounts?.TXT ?? UNIQUE_RESOURCE_FORMAT_COUNTS_FALLBACK.TXT)})`, value: 'TXT' }
  ];

  const isMcqActive = filters.tags.includes('MCQ');

  const handleToggleMcq = () => {
    if (isMcqActive) {
      onFilterChange({
        ...filters,
        tags: filters.tags.filter((t) => t !== 'MCQ')
      });
    } else {
      onFilterChange({
        ...filters,
        tags: [...filters.tags, 'MCQ']
      });
    }
  };

  const activeFilterCount =
    (filters.course ? 1 : 0) +
    (filters.type ? 1 : 0) +
    (filters.format ? 1 : 0) +
    (filters.solvedOnly ? 1 : 0) +
    (filters.pastPapersOnly ? 1 : 0) +
    (filters.currentOnly ? 1 : 0) +
    filters.tags.length;

  const handleReset = () => {
    onFilterChange({
      course: '',
      type: '',
      format: '',
      tags: [],
      solvedOnly: false,
      pastPapersOnly: false,
      currentOnly: false
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
      className="surface-frosted border border-slate-200/90 rounded-3xl lg:sticky lg:top-[76px] xl:top-[84px] z-20 shadow-[0_12px_28px_-14px_rgba(15,23,42,0.14)]"
    >
      <div className="py-3.5 px-4 sm:px-5">
      <div className="flex flex-col gap-3">
        {/* Filters Selectors: full-width first row. Keeping the count /
            per-page controls in their own row below prevents that meta
            block from squeezing the filters into a narrow column. */}
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:flex xl:flex-wrap xl:items-center gap-2 w-full min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mr-0.5 select-none min-[480px]:col-span-2 xl:col-span-1 min-h-[44px] xl:min-h-0">
            <Filter className="w-3.5 h-3.5 text-blue-600" />
            <span>Find files</span>
          </div>

          {/* Course Selector */}
          <div className="relative min-w-0">
            <select
              value={filters.course}
              onChange={(e) => onFilterChange({ ...filters, course: e.target.value })}
              className="h-12 w-full xl:w-auto xl:max-w-[220px] appearance-none celestial-input text-slate-800 text-base sm:text-xs font-semibold rounded-xl pl-3 pr-8 cursor-pointer truncate"
              aria-label="Filter by course"
            >
              <option value="">All Courses ({courses.length})</option>
              {courses.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Type Selector */}
          <div className="relative min-w-0">
            <select
              value={filters.type}
              onChange={(e) => onFilterChange({ ...filters, type: e.target.value })}
              className="h-12 w-full xl:w-auto appearance-none celestial-input text-slate-800 text-base sm:text-xs font-semibold rounded-xl pl-3 pr-8 cursor-pointer truncate"
              aria-label="Filter by type"
            >
              {resourceTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Format Selector */}
          <div className="relative min-w-0">
            <select
              value={filters.format}
              onChange={(e) => onFilterChange({ ...filters, format: e.target.value })}
              className="h-12 w-full xl:w-auto appearance-none celestial-input text-slate-800 text-base sm:text-xs font-semibold rounded-xl pl-3 pr-8 cursor-pointer truncate"
              aria-label="Filter by format"
            >
              {formats.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="h-4 w-px bg-slate-200/80 mx-0.5 hidden xl:block" aria-hidden="true" />

          {/* Fast Toggle Buttons with spring tap & check animation */}
          <motion.button
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => onFilterChange({ ...filters, solvedOnly: !filters.solvedOnly })}
            className={`h-12 inline-flex items-center justify-center xl:justify-start gap-1.5 px-3 text-xs font-semibold rounded-xl transition-all cursor-pointer border whitespace-nowrap ${
              filters.solvedOnly
                ? 'bg-blue-700 border-blue-700 text-white shadow-xs'
                : 'bg-white/95 border-slate-200/90 text-slate-700 hover:bg-sky-50/70 hover:border-sky-300'
            }`}
          >
            <AnimatePresence mode="popLayout">
              {filters.solvedOnly && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                >
                  <Check className="w-3.5 h-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
            <span>Solved Only</span>
          </motion.button>

          <motion.button
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => onFilterChange({ ...filters, pastPapersOnly: !filters.pastPapersOnly })}
            className={`h-12 inline-flex items-center justify-center xl:justify-start gap-1.5 px-3 text-xs font-semibold rounded-xl transition-all cursor-pointer border whitespace-nowrap ${
              filters.pastPapersOnly
                ? 'bg-blue-700 border-blue-700 text-white shadow-xs'
                : 'bg-white/95 border-slate-200/90 text-slate-700 hover:bg-sky-50/70 hover:border-sky-300'
            }`}
          >
            <AnimatePresence mode="popLayout">
              {filters.pastPapersOnly && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                >
                  <Check className="w-3.5 h-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
            <span>Past Papers</span>
          </motion.button>

          <motion.button
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={handleToggleMcq}
            className={`h-12 inline-flex items-center justify-center xl:justify-start gap-1.5 px-3 text-xs font-semibold rounded-xl transition-all cursor-pointer border whitespace-nowrap ${
              isMcqActive
                ? 'bg-blue-700 border-blue-700 text-white shadow-xs'
                : 'bg-white/95 border-slate-200/90 text-slate-700 hover:bg-sky-50/70 hover:border-sky-300'
            }`}
          >
            <AnimatePresence mode="popLayout">
              {isMcqActive && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                >
                  <Check className="w-3.5 h-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
            <span>MCQ-tagged files</span>
          </motion.button>

          <AnimatePresence>
            {activeFilterCount > 0 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.88, x: -6 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.88, x: -6 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={handleReset}
                className="h-12 inline-flex items-center justify-center xl:justify-start gap-1 px-3 text-xs font-semibold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer border border-rose-200 whitespace-nowrap"
                title="Reset all filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset ({activeFilterCount})</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Count + results per page: separate full-width row so the tip,
            count and page-size controls stay connected to the filters
            above instead of floating in leftover space. */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 border-t border-slate-200/70 pt-3 text-xs text-slate-500">
          <span className="hidden sm:block text-slate-500 font-normal leading-relaxed">
            Tip: pick your course, then a type — or type a course code like CS101 in the search above.
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 md:justify-end">
          <span className="text-slate-600 font-medium tabular-nums leading-relaxed">
            <strong className="text-slate-900 font-mono font-bold">{totalFiltered}</strong> of{' '}
            <strong className="text-slate-900 font-mono font-bold">
              {(totalMatching || UNIQUE_RESOURCES_FALLBACK).toLocaleString()}
            </strong>{' '}
            unique files
            <span className="block sm:inline text-slate-500">
              {' '}({totalCatalogRecords.toLocaleString()} catalog records incl. repeat listings)
            </span>
          </span>
          <span className="text-slate-600 font-medium whitespace-nowrap">Show per page:</span>
          <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80" role="group" aria-label="Show per page">
            {[12, 24, 48, 96].map((l) => {
              const active = limit === l;
              return (
                <button
                  key={l}
                  type="button"
                  onClick={() => onLimitChange(l)}
                  className={`relative px-3 py-2 min-h-[44px] min-w-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer font-mono tabular-nums ${
                    active ? 'text-white font-bold' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="filter-limit-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-[#0B1526] rounded-lg shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{l}</span>
                </button>
              );
            })}
          </div>
          </div>
        </div>
      </div>
      </div>
    </motion.div>
  );
};
