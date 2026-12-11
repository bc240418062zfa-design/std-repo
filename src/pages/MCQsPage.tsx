import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Search,
  Eye,
  EyeOff,
  ListChecks,
  Timer,
  Flag,
  FileText,
  Check,
  Keyboard,
  Share2,
  Copy,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Zap,
  Flame
} from 'lucide-react';
import { mcqSets } from '../data/mcqs';
import { subjectiveSets } from '../data/subjective';
import { ExamTerm, McqQuestion, McqSet } from '../types';
import { CelestialOrbitalRings, CelestialDivider } from '../components/CelestialBackdrop';
import {
  MasteryRing,
  QuizOption,
  QuizFeedback,
  QuizProgress,
  QuizNavigator,
  QuizTimer,
  QuizResults,
  QuizReveal,
  QuizShell
} from '../components/quiz';
import type { NavigatorItem, QuizOptionState } from '../components/quiz';
import { HybridMotion } from '../components/hybrid/HybridMotion';

interface MCQsPageProps {
  activeSetId: string | null;
  onSelectSetId: (setId: string | null) => void;
  onSelectCourseInLibrary?: (courseCode: string) => void;
  onOpenSubjectiveSet?: (subSetId: string) => void;
}

type StudyMode = 'practice' | 'exam' | 'revision';
type PracticeFilter = 'all' | 'unanswered' | 'incorrect' | 'bookmarked';

interface SetProgress {
  answers: Record<string, number>;
  bookmarks: string[];
}

type StoredProgress = Record<string, SetProgress>;

const STORAGE_KEY = 'mihora_mcq_progress_v1';
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface CourseTheme {
  badgeBg: string;
  badgeText: string;
  accentBar: string;
  subtleRing: string;
}

function getCourseTheme(_code: string, term?: ExamTerm): CourseTheme {
  const isFinal = term === 'finalterm';
  return {
    badgeBg: 'bg-[var(--packet)] border-[1.5px] border-[var(--brass)] group-hover:bg-[var(--ink-deep)] transition-colors',
    badgeText: 'text-[var(--brass-deep)] group-hover:text-[var(--brass-bright)]',
    accentBar: isFinal ? 'bg-[var(--brass)]' : 'bg-[var(--teal-chart)]',
    subtleRing: 'hover:border-[var(--brass)]'
  };
}

function loadProgress(): StoredProgress {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function saveProgress(data: StoredProgress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getShareUrl(setId: string): string {
  if (typeof window === 'undefined') return `https://study.mihora.tech/mcqs/${setId}`;
  return `${window.location.origin}/mcqs/${setId}`;
}

export const MCQsPage: React.FC<MCQsPageProps> = ({
  activeSetId,
  onSelectSetId,
  onSelectCourseInLibrary,
  onOpenSubjectiveSet
}) => {
  const [termFilter, setTermFilter] = useState<'all' | ExamTerm>('midterm');
  const [copiedSetId, setCopiedSetId] = useState<string | null>(null);
  const [mode, setMode] = useState<StudyMode>('practice');
  const [progress, setProgress] = useState<StoredProgress>(loadProgress);
  const [confirmReset, setConfirmReset] = useState(false);

  const [topicFilter, setTopicFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [practiceFilter, setPracticeFilter] = useState<PracticeFilter>('all');
  const [shuffledOrder, setShuffledOrder] = useState<boolean>(false);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(false);

  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(true);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const [examStatus, setExamStatus] = useState<'setup' | 'running' | 'submitted'>('setup');
  const [examSize, setExamSize] = useState<number>(25);
  const [examQuestions, setExamQuestions] = useState<McqQuestion[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examFlagged, setExamFlagged] = useState<Set<string>>(new Set());
  const [examIndex, setExamIndex] = useState<number>(0);
  const [examSecondsLeft, setExamSecondsLeft] = useState<number>(0);
  const [examTotalSeconds, setExamTotalSeconds] = useState<number>(0);
  const [confirmSubmitExam, setConfirmSubmitExam] = useState<boolean>(false);
  const [examReviewFilter, setExamReviewFilter] = useState<'all' | 'incorrect' | 'correct'>('all');

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const activeSet: McqSet | null = useMemo(() => {
    if (!activeSetId) return null;
    return mcqSets.find((s) => s.id === activeSetId) || null;
  }, [activeSetId]);

  const siblingTermSets = useMemo(() => {
    if (!activeSet) return [];
    return mcqSets.filter((s) => s.courseCode === activeSet.courseCode && s.id !== activeSet.id);
  }, [activeSet]);

  const activeSetProgress: SetProgress = useMemo(() => {
    if (!activeSet) return { answers: {}, bookmarks: [] };
    return progress[activeSet.id] || { answers: {}, bookmarks: [] };
  }, [progress, activeSet]);

  useEffect(() => {
    setTopicFilter('ALL');
    setSearchQuery('');
    setPracticeFilter('all');
    setCurrentIndex(0);
    setConfirmReset(false);
    setRevealedIds(new Set());
    setShuffledOrder(false);
    setExamStatus('setup');
    setConfirmSubmitExam(false);
  }, [activeSet?.id]);

  const visibleHubSets = useMemo(() => {
    if (termFilter === 'all') return mcqSets;
    return mcqSets.filter((s) => s.term === termFilter);
  }, [termFilter]);

  const bankSummary = useMemo(() => {
    let midtermCount = 0;
    let finalCount = 0;
    let solvedTotal = 0;
    let correctTotal = 0;
    for (const s of mcqSets) {
      if (s.term === 'midterm') midtermCount += s.questions.length;
      else finalCount += s.questions.length;

      const p = progress[s.id];
      if (p) {
        for (const q of s.questions) {
          const ans = p.answers[q.id];
          if (ans !== undefined) {
            solvedTotal++;
            if (ans === q.correctIndex) correctTotal++;
          }
        }
      }
    }
    const totalCount = midtermCount + finalCount;
    const totalSubjects = new Set(mcqSets.map((s) => s.courseCode)).size;
    const overallAcc = solvedTotal > 0 ? Math.round((correctTotal / solvedTotal) * 100) : 0;
    return {
      midtermCount,
      finalCount,
      totalCount,
      totalSubjects,
      solvedTotal,
      correctTotal,
      overallAcc
    };
  }, [progress]);

  const handleCopyShareLink = async (setId: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const url = getShareUrl(setId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSetId(setId);
      setTimeout(() => {
        setCopiedSetId((cur) => (cur === setId ? null : cur));
      }, 2200);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleNativeShare = async (set: McqSet) => {
    const url = getShareUrl(set.id);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${set.courseCode} ${set.termLabel} MCQs – MIHORA VU`,
          text: `Practice ${set.questions.length} verified ${set.courseCode} (${set.courseTitle}) ${set.termLabel} MCQs & Mock Quiz on MIHORA VU:`,
          url
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    handleCopyShareLink(set.id);
  };

  const filteredQuestions = useMemo(() => {
    if (!activeSet) return [];
    const q = searchQuery.trim().toLowerCase();
    const list = activeSet.questions.filter((item) => {
      if (topicFilter !== 'ALL' && item.topic !== topicFilter) return false;
      if (q) {
        const matchesText =
          item.question.toLowerCase().includes(q) ||
          item.options.some((opt) => opt.toLowerCase().includes(q)) ||
          (item.topic && item.topic.toLowerCase().includes(q));
        if (!matchesText) return false;
      }
      if (mode === 'practice') {
        const chosen = activeSetProgress.answers[item.id];
        if (practiceFilter === 'unanswered' && chosen !== undefined) return false;
        if (
          practiceFilter === 'incorrect' &&
          (chosen === undefined || chosen === item.correctIndex)
        ) {
          return false;
        }
        if (
          practiceFilter === 'bookmarked' &&
          !activeSetProgress.bookmarks.includes(item.id)
        ) {
          return false;
        }
      }
      return true;
    });

    if (shuffledOrder) {
      return shuffleArray(list);
    }
    return list;
  }, [
    activeSet,
    topicFilter,
    searchQuery,
    mode,
    practiceFilter,
    activeSetProgress.answers,
    activeSetProgress.bookmarks,
    shuffledOrder,
    shuffleSeed
  ]);

  useEffect(() => {
    if (filteredQuestions.length === 0) {
      setCurrentIndex(0);
    } else if (currentIndex >= filteredQuestions.length) {
      setCurrentIndex(filteredQuestions.length - 1);
    }
  }, [filteredQuestions.length, currentIndex]);

  const currentQuestion: McqQuestion | undefined = filteredQuestions[currentIndex];

  const activeStats = useMemo(() => {
    if (!activeSet) {
      return { total: 0, answered: 0, correct: 0, accuracy: 0, completion: 0, bookmarked: 0 };
    }
    const total = activeSet.questions.length;
    let answered = 0;
    let correct = 0;
    for (const q of activeSet.questions) {
      const a = activeSetProgress.answers[q.id];
      if (a !== undefined) {
        answered++;
        if (a === q.correctIndex) correct++;
      }
    }
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    const completion = total > 0 ? Math.round((answered / total) * 100) : 0;
    return {
      total,
      answered,
      correct,
      accuracy,
      completion,
      bookmarked: activeSetProgress.bookmarks.length
    };
  }, [activeSet, activeSetProgress]);

  const handleSelectAnswer = useCallback(
    (questionId: string, optionIndex: number) => {
      if (!activeSet) return;
      setProgress((prev) => {
        const current = prev[activeSet.id] || { answers: {}, bookmarks: [] };
        return {
          ...prev,
          [activeSet.id]: {
            ...current,
            answers: {
              ...current.answers,
              [questionId]: optionIndex
            }
          }
        };
      });

      if (autoAdvance) {
        setTimeout(() => {
          setCurrentIndex((idx) => (idx < filteredQuestions.length - 1 ? idx + 1 : idx));
        }, 420);
      }
    },
    [activeSet, autoAdvance, filteredQuestions.length]
  );

  const handleToggleBookmark = useCallback(
    (questionId: string) => {
      if (!activeSet) return;
      setProgress((prev) => {
        const current = prev[activeSet.id] || { answers: {}, bookmarks: [] };
        const exists = current.bookmarks.includes(questionId);
        return {
          ...prev,
          [activeSet.id]: {
            ...current,
            bookmarks: exists
              ? current.bookmarks.filter((id) => id !== questionId)
              : [...current.bookmarks, questionId]
          }
        };
      });
    },
    [activeSet]
  );

  const handleResetSetProgress = () => {
    if (!activeSet) return;
    setProgress((prev) => {
      const next = { ...prev };
      delete next[activeSet.id];
      return next;
    });
    setConfirmReset(false);
    setPracticeFilter('all');
    setCurrentIndex(0);
  };

  useEffect(() => {
    if (!activeSet || mode !== 'practice' || !currentQuestion) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === '1' || key === 'a') {
        e.preventDefault();
        handleSelectAnswer(currentQuestion.id, 0);
      } else if (key === '2' || key === 'b') {
        e.preventDefault();
        handleSelectAnswer(currentQuestion.id, 1);
      } else if (key === '3' || key === 'c') {
        e.preventDefault();
        handleSelectAnswer(currentQuestion.id, 2);
      } else if (key === '4' || key === 'd') {
        e.preventDefault();
        handleSelectAnswer(currentQuestion.id, 3);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (key === 'f') {
        e.preventDefault();
        handleToggleBookmark(currentQuestion.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeSet,
    mode,
    currentQuestion,
    filteredQuestions.length,
    handleSelectAnswer,
    handleToggleBookmark
  ]);

  useEffect(() => {
    if (!activeSet || mode !== 'exam' || examStatus !== 'running') return;
    if (examSecondsLeft <= 0) {
      setExamStatus('submitted');
      setConfirmSubmitExam(false);
      return;
    }

    const timer = window.setInterval(() => {
      setExamSecondsLeft((s) => {
        if (s <= 1) {
          setExamStatus('submitted');
          setConfirmSubmitExam(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeSet, mode, examStatus, examSecondsLeft]);

  const handleStartExam = () => {
    if (!activeSet) return;
    const pool =
      topicFilter === 'ALL'
        ? activeSet.questions
        : activeSet.questions.filter((q) => q.topic === topicFilter);
    const chosenCount = Math.min(examSize, pool.length);
    const picked = shuffleArray(pool).slice(0, chosenCount);
    const totalSecs = chosenCount * 45;

    setExamQuestions(picked);
    setExamAnswers({});
    setExamFlagged(new Set());
    setExamIndex(0);
    setExamSecondsLeft(totalSecs);
    setExamTotalSeconds(totalSecs);
    setConfirmSubmitExam(false);
    setExamReviewFilter('all');
    setExamStatus('running');
  };

  const handleToggleExamFlag = (questionId: string) => {
    setExamFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  };

  // Per-topic breakdown for the results screen (display aggregation only).
  const examTopicBreakdown = useMemo(() => {
    const byTopic = new Map<string, { correct: number; total: number }>();
    for (const q of examQuestions) {
      const name = q.topic || 'General';
      const cur = byTopic.get(name) || { correct: 0, total: 0 };
      cur.total += 1;
      if (examAnswers[q.id] === q.correctIndex) cur.correct += 1;
      byTopic.set(name, cur);
    }
    return [...byTopic.entries()]
      .map(([name, v]) => ({ name, correct: v.correct, total: v.total }))
      .sort((a, b) => b.total - a.total);
  }, [examQuestions, examAnswers]);

  // "Retry missed only": fresh timed attempt at the missed questions.
  const handleRetryMissed = () => {
    const missed = examQuestions.filter((q) => examAnswers[q.id] !== q.correctIndex);
    if (missed.length === 0) return;
    setExamQuestions(missed);
    setExamAnswers({});
    setExamFlagged(new Set());
    setExamIndex(0);
    setExamSecondsLeft(missed.length * 45);
    setExamTotalSeconds(missed.length * 45);
    setConfirmSubmitExam(false);
    setExamReviewFilter('all');
    setExamStatus('running');
  };

  const examScoreSummary = useMemo(() => {
    let correct = 0;
    let attempted = 0;
    for (const q of examQuestions) {
      const a = examAnswers[q.id];
      if (a !== undefined) {
        attempted++;
        if (a === q.correctIndex) correct++;
      }
    }
    const total = examQuestions.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const usedSecs = Math.max(0, examTotalSeconds - examSecondsLeft);
    return {
      correct,
      attempted,
      wrong: attempted - correct,
      unanswered: total - attempted,
      total,
      pct,
      usedSecs
    };
  }, [examQuestions, examAnswers, examTotalSeconds, examSecondsLeft]);

  const toggleRevisionReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const examActiveQuestion = examQuestions[examIndex];

  // =========================================================================
  // VIEW 1: MCQs BENTO STUDIO DIRECTORY (/mcqs)
  // =========================================================================
  if (!activeSet) {
    const termTabs = [
      { id: 'midterm' as const, label: `Midterm (${bankSummary.midtermCount})` },
      { id: 'finalterm' as const, label: `Finalterm (${bankSummary.finalCount})` },
      { id: 'all' as const, label: `All (${bankSummary.totalCount})` }
    ];

    return (
      <div className="hybrid-page studio-page min-h-screen">
        <HybridMotion />
        {/* Editorial Studio Header */}
        <section className="relative overflow-hidden bg-[var(--ink-deep)] text-white border-b border-[rgba(196,154,74,0.45)]">
          <CelestialOrbitalRings compact />
          <div className="absolute inset-0 bg-academic-grid opacity-30 pointer-events-none" />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 space-y-4"
              >
                <p className="text-[12px] sm:text-xs font-mono uppercase tracking-[0.14em] text-amber-300 font-semibold tabular-nums">
                  Interactive Assessment Studio · {bankSummary.totalSubjects} Subjects · {bankSummary.totalCount.toLocaleString()} Verified MCQs
                </p>

                <h1
                  className="hybrid-display text-4xl sm:text-6xl font-bold text-white leading-[1.05]"
                  style={{ textWrap: 'balance' }}
                >
                  Practice Subject MCQs,{' '}
                  <span className="text-amber-300">Timed Mock Exams</span> &amp; Flash Sheets
                </h1>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  Open any dedicated subject quiz page for instant verification, timed exam simulation, or share its direct URL straight with classmates.
                </p>

                {/* Term Filter Switcher */}
                <div className="pt-2">
                  <div
                    className="studio-switcher-dark inline-flex flex-wrap p-1"
                    role="tablist"
                    aria-label="Filter MCQ subjects by term"
                  >
                    {termTabs.map((tab) => {
                      const active = termFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setTermFilter(tab.id)}
                          className={`relative px-4 py-2 min-h-[44px] rounded-[4px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            active ? 'text-[var(--packet)]' : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="mcq-term-filter"
                              transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                              className="absolute inset-0 rounded-[4px] bg-[var(--germ-green)]"
                            />
                          )}
                          <span className="relative z-10">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>

              {/* Right Panel: Live Practice Readiness Overview */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 studio-register-cell p-6 space-y-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-[12px] font-mono uppercase tracking-[0.14em] text-amber-300 font-semibold">
                      Your Readiness Overview
                    </div>
                    <div className="text-2xl font-bold text-white font-mono tabular-nums">
                      {bankSummary.solvedTotal} / {bankSummary.totalCount}
                    </div>
                    <p className="text-xs text-slate-300">
                      Questions mastered across all subjects
                    </p>
                  </div>

                  <MasteryRing
                    percent={bankSummary.overallAcc}
                    size={84}
                    strokeWidth={7}
                    strokeColor="#FBBF24"
                    sublabel="Accuracy"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-white/10 text-center">
                  <div className="p-2.5 rounded-md bg-[rgba(20,32,42,0.65)] border border-[rgba(196,154,74,0.35)]">
                    <div className="font-mono text-base font-bold text-white tabular-nums">
                      {mcqSets.length}
                    </div>
                    <div className="text-[12px] text-[#b9c5d8]">Subject Pages</div>
                  </div>
                  <div className="p-2.5 rounded-md bg-[rgba(20,32,42,0.65)] border border-[rgba(196,154,74,0.35)]">
                    <div className="font-mono text-base font-bold text-emerald-300 tabular-nums">
                      {bankSummary.correctTotal}
                    </div>
                    <div className="text-[12px] text-[#b9c5d8]">Verified Right</div>
                  </div>
                  <div className="p-2.5 rounded-md bg-[rgba(20,32,42,0.65)] border border-[rgba(196,154,74,0.35)]">
                    <div className="font-mono text-base font-bold text-amber-300 tabular-nums">
                      3 Modes
                    </div>
                    <div className="text-[12px] text-[#b9c5d8]">Study &amp; Exam</div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Subject Cards Directory Grid */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4">
            <div>
              <h2 className="hybrid-display text-3xl sm:text-4xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">
                {termFilter === 'midterm'
                  ? 'Midterm Subject Studios'
                  : termFilter === 'finalterm'
                  ? 'Finalterm Subject Studios'
                  : 'All Interactive MCQ Subjects'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b9c5d8] mt-1">
                Pick a subject below to start practicing, or copy its direct URL to share with study groups.
              </p>
            </div>
            <div className="hybrid-label-holder tabular-nums">
              {visibleHubSets.length} active studios
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleHubSets.map((set, idx) => {
              const p = progress[set.id] || { answers: {}, bookmarks: [] };
              const answeredCount = Object.keys(p.answers).length;
              let correctCount = 0;
              for (const q of set.questions) {
                if (p.answers[q.id] === q.correctIndex) correctCount++;
              }
              const acc = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
              const isCopied = copiedSetId === set.id;
              const theme = getCourseTheme(set.courseCode, set.term);

              return (
                <motion.div
                  key={set.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.24,
                    delay: Math.min(idx * 0.03, 0.16),
                    ease: [0.16, 1, 0.3, 1]
                  }}
                  className={`group hybrid-packet hybrid-sight studio-packet-in ${theme.subtleRing}`}
                  style={{ animationDelay: `${Math.min(idx, 11) * 45}ms` }}
                >
                  {/* Semantic Term Rule (Cobalt = Midterm, Warm Brass = Finalterm) */}
                  <div className={`h-1 w-full ${theme.accentBar}`} />

                  <div className="flex-1 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      {/* Monogram Plate + Unboxed Term Info */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-12 h-12 rounded-xl ${theme.badgeBg} ${theme.badgeText} font-mono font-bold text-xs flex items-center justify-center shrink-0`}
                          >
                            {set.courseCode}
                          </div>
                          <div className="min-w-0">
                            <div className="hybrid-label-holder tabular-nums">
                              <span className={set.term === 'finalterm' ? 'text-[var(--brass-deep)] dark:text-[var(--brass-bright)] font-semibold' : 'text-[var(--teal-deep)] dark:text-[#7fb069] font-semibold'}>
                                {set.termLabel}
                              </span>{' '}
                              · {set.questions.length} MCQs
                            </div>
                            <a
                              href={`/mcqs/${set.id}`}
                              onClick={(e) => {
                                e.preventDefault();
                                onSelectSetId(set.id);
                              }}
                              className="block"
                            >
                              <h3 className="hybrid-display text-xl font-bold text-[var(--ink)] dark:text-[#f0e7d3] group-hover:text-[var(--germ-deep)] dark:group-hover:text-[#9fc48d] transition-colors leading-snug">
                                {set.courseTitle}
                              </h3>
                            </a>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleCopyShareLink(set.id, e)}
                          title="Copy shareable subject link"
                          aria-label={`Copy shareable link for ${set.courseCode}`}
                          className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md border-[1.5px] transition-colors cursor-pointer shrink-0 ${
                            isCopied
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                              : 'bg-[var(--packet)] hover:bg-[var(--packet-bright)] border-[var(--twine)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {isCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                        </button>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b9c5d8] leading-relaxed line-clamp-2">
                        {set.description}
                      </p>

                      {set.topics.length > 0 && (
                        <div className="text-xs text-slate-500 dark:text-[#b9c5d8] truncate">
                          Topics: <span className="font-medium text-slate-700 dark:text-[#d8c9a8]">{set.topics.slice(0, 3).join(' · ')}</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      {/* Progress — the shared QuizProgress bar */}
                      <QuizProgress
                        current={answeredCount}
                        total={set.questions.length}
                        correct={correctCount}
                        label={`${answeredCount} of ${set.questions.length} solved in ${set.courseCode}`}
                        countText={
                          <>
                            <strong className="text-[#0D1B2A]">{answeredCount}</strong>/{set.questions.length} solved
                            {' · '}
                            {answeredCount > 0 ? `${acc}% accuracy` : 'Ready to start'}
                          </>
                        }
                      />

                      {/* Primary Card Launch Action */}
                      <a
                        href={`/mcqs/${set.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectSetId(set.id);
                        }}
                        className="w-full min-h-[48px] py-2.5 px-4 rounded-md bg-[var(--germ-green)] hover:bg-[var(--germ-deep)] text-[var(--packet)] text-sm font-bold transition-colors flex items-center justify-between"
                      >
                        <span>{answeredCount > 0 ? 'Continue Practice' : 'Start Interactive Quiz'}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: DEDICATED SUBJECT QUIZ STUDIO (/mcqs/<setId>)
  // =========================================================================
  const isCopiedActive = copiedSetId === activeSet.id;
  const otherSets = mcqSets.filter((s) => s.id !== activeSet.id);
  const matchingSubjective = subjectiveSets.find(
    (s) => s.courseCode.toUpperCase() === activeSet.courseCode.toUpperCase()
  );

  return (
    <div className="hybrid-page studio-page min-h-screen">
        <HybridMotion />
      {/* Compact Focused Studio Top Ribbon */}
      <section className="relative overflow-hidden bg-[var(--ink-deep)] text-white border-b border-[rgba(196,154,74,0.45)]">
        <CelestialOrbitalRings compact />
        <div className="absolute inset-0 bg-academic-grid opacity-30 pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-4"
        >
          {/* Breadcrumb & Share Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#b9c5d8]">
              <a
                href="/mcqs"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectSetId(null);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-slate-200 hover:text-white font-semibold transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Subjects</span>
              </a>
              <span aria-hidden="true">/</span>
              <span className="font-mono text-amber-300 font-semibold">
                {activeSet.courseCode} · {activeSet.termLabel}
              </span>
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              {siblingTermSets.map((sib) => (
                <a
                  key={sib.id}
                  href={`/mcqs/${sib.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectSetId(sib.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg bg-[#132238] hover:bg-[#192D48] border border-white/10 text-slate-200 hover:text-white text-xs font-medium transition-colors"
                >
                  <span>Switch to {sib.termLabel} ({sib.questions.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </a>
              ))}

              <button
                type="button"
                onClick={() => handleCopyShareLink(activeSet.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  isCopiedActive
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-[#132238] hover:bg-[#192D48] border-white/15 text-white'
                }`}
              >
                {isCopiedActive ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-amber-300" />}
                <span>{isCopiedActive ? 'Copied Link' : 'Copy Link'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNativeShare(activeSet)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg bg-[var(--germ-green)] hover:bg-[var(--germ-deep)] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>

              {matchingSubjective && onOpenSubjectiveSet && (
                <button
                  type="button"
                  onClick={() => onOpenSubjectiveSet(matchingSubjective.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg bg-amber-500 hover:bg-amber-400 text-[#0D1B2A] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Subjective Fast-Prep</span>
                </button>
              )}

              {onSelectCourseInLibrary && (
                <button
                  type="button"
                  onClick={() => onSelectCourseInLibrary(activeSet.courseCode)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg bg-white hover:bg-[#FAF8F4] text-[#0D1B2A] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[var(--germ-deep)] dark:text-[#9fc48d]" />
                  <span>{activeSet.courseCode} Notes</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#132238] border border-white/15 text-amber-300 font-mono font-bold text-sm flex items-center justify-center shrink-0">
                {activeSet.courseCode}
              </div>
              <div className="min-w-0 space-y-1">
                <h1
                  className="hybrid-display text-2xl sm:text-4xl font-bold text-white leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {activeSet.courseTitle}
                </h1>
                <p className="text-xs sm:text-sm font-mono text-slate-300 tabular-nums">
                  {activeSet.termLabel} Bank · {activeStats.total} Verified Questions · {activeStats.answered} Solved ({activeStats.accuracy}% accuracy)
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Streamlined Single-Row Studio Control Bar */}
        <section className="studio-card p-3 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Study Mode Segmented Switcher */}
          <div
            className="studio-switcher inline-flex flex-wrap p-1 self-start xl:self-auto"
            role="tablist"
            aria-label="Study mode"
          >
            {(
              [
                { id: 'practice' as const, label: 'Practice Studio', Icon: BookOpen },
                { id: 'exam' as const, label: 'Mock Exam', Icon: Timer },
                { id: 'revision' as const, label: 'Quick Revision', Icon: ListChecks }
              ] as const
            ).map(({ id, label, Icon }) => {
              const isActive = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setMode(id)}
                  className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive ? 'text-white' : 'text-slate-700 dark:text-[#d8c9a8] hover:text-[#0D1B2A]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mcq-mode-selector"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 bg-[var(--germ-green)] rounded-[4px]"
                    />
                  )}
                  <Icon className={`relative z-10 w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-slate-500 dark:text-[#b9c5d8]'}`} />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Inline Utility Controls (Hidden during active timed exam) */}
          {!(mode === 'exam' && examStatus === 'running') && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Compact Search */}
              <div className="relative flex-1 sm:flex-initial sm:w-52">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentIndex(0);
                  }}
                  placeholder={`Search ${activeSet.courseCode}...`}
                  className="celestial-input h-11 w-full pl-8 pr-3 text-base sm:text-sm rounded-xl text-slate-900 dark:text-[#f0e7d3]"
                  aria-label="Search questions"
                />
              </div>

              {/* Topic Selector */}
              {activeSet.topics.length > 0 && (
                <div className="relative">
                  <select
                    value={topicFilter}
                    onChange={(e) => {
                      setTopicFilter(e.target.value);
                      setCurrentIndex(0);
                    }}
                    className="celestial-input h-11 appearance-none pl-3 pr-8 text-xs rounded-xl text-slate-800 dark:text-[#f0e7d3] font-semibold cursor-pointer max-w-[175px] truncate"
                    aria-label="Filter by topic"
                  >
                    <option value="ALL">All Topics ({activeSet.questions.length})</option>
                    {activeSet.topics.map((t) => {
                      const count = activeSet.questions.filter((q) => q.topic === t).length;
                      return (
                        <option key={t} value={t}>
                          {t} ({count})
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              )}

              {/* Compact Practice Status Filter */}
              {mode === 'practice' && (
                <div className="relative">
                  <select
                    value={practiceFilter}
                    onChange={(e) => {
                      setPracticeFilter(e.target.value as PracticeFilter);
                      setCurrentIndex(0);
                    }}
                    className="celestial-input h-11 appearance-none pl-3 pr-8 text-xs rounded-xl text-slate-800 dark:text-[#f0e7d3] font-semibold cursor-pointer"
                    aria-label="Filter by practice status"
                  >
                    <option value="all">All ({activeStats.total})</option>
                    <option value="unanswered">Unanswered ({activeStats.total - activeStats.answered})</option>
                    <option value="incorrect">Missed ({activeStats.answered - activeStats.correct})</option>
                    <option value="bookmarked">Saved ({activeStats.bookmarked})</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              )}

              {/* Auto-Advance Quick Toggle */}
              {mode === 'practice' && (
                <button
                  type="button"
                  onClick={() => setAutoAdvance((v) => !v)}
                  aria-pressed={autoAdvance}
                  title="Automatically move to next question after answering"
                  className={`h-11 inline-flex items-center gap-1.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    autoAdvance
                      ? 'bg-[rgba(76,122,63,0.12)] border-[rgba(76,122,63,0.5)] text-[var(--germ-deep)] dark:text-[#9fc48d]'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 dark:text-[#b9c5d8]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Auto-Next</span>
                </button>
              )}

              {/* Shuffle */}
              {mode === 'practice' && (
                <button
                  type="button"
                  onClick={() => {
                    setShuffledOrder((s) => !s);
                    setShuffleSeed((n) => n + 1);
                    setCurrentIndex(0);
                  }}
                  className={`h-11 inline-flex items-center gap-1.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    shuffledOrder
                      ? 'bg-[rgba(76,122,63,0.12)] border-[rgba(76,122,63,0.5)] text-[var(--germ-deep)] dark:text-[#9fc48d]'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 dark:text-[#d8c9a8]'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{shuffledOrder ? 'Shuffled' : 'Shuffle'}</span>
                </button>
              )}

              {/* Reset */}
              {(activeStats.answered > 0 || activeStats.bookmarked > 0) &&
                (confirmReset ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleResetSetProgress}
                      className="h-11 px-3 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="h-11 px-3 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 dark:text-[#d8c9a8] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="h-11 inline-flex items-center gap-1.5 px-3 rounded-xl text-xs font-medium bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-600 dark:text-[#b9c5d8] hover:text-rose-700 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                ))}
            </div>
          )}
        </section>

        {/* MODE 1: INTERACTIVE PRACTICE STUDIO */}
        {mode === 'practice' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Focus Question Canvas */}
            <div className="lg:col-span-8 space-y-4">
              {!currentQuestion ? (
                <div className="hybrid-empty-drawer p-12 space-y-4">
                  <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-[#0D1B2A]">No matching questions in this filter</h3>
                    <p className="text-sm text-slate-600 dark:text-[#b9c5d8] max-w-md mx-auto">
                      Clear the search keyword or switch your filter back to All questions to continue practicing.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setTopicFilter('ALL');
                      setPracticeFilter('all');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[var(--ink-deep)] hover:bg-[var(--germ-deep)] text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Show All {activeSet.courseCode} Questions
                  </button>
                </div>
              ) : (
                (() => {
                  const chosen = activeSetProgress.answers[currentQuestion.id];
                  const isAnswered = chosen !== undefined;
                  const isCorrect = isAnswered && chosen === currentQuestion.correctIndex;
                  const isBookmarked = activeSetProgress.bookmarks.includes(currentQuestion.id);

                  // Footer nav lives in a const so it can be passed as the
                  // QuizShell footer prop (declared before the shell opens).
                  const footerNav = (
                    <>
                      <button
                        type="button"
                        disabled={currentIndex <= 0}
                        onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF8F4] disabled:opacity-40 disabled:pointer-events-none text-xs sm:text-sm font-semibold text-slate-700 dark:text-[#d8c9a8] cursor-pointer min-h-[44px]"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>

                      <div className="hidden sm:flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-[#b9c5d8] font-mono">
                        <Keyboard className="w-3.5 h-3.5" />
                        <span>A–D / 1–4 Answer · ← → Step · F Save</span>
                      </div>

                      <button
                        type="button"
                        disabled={currentIndex >= filteredQuestions.length - 1}
                        onClick={() =>
                          setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))
                        }
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--ink-deep)] hover:bg-[var(--germ-deep)] disabled:opacity-40 disabled:pointer-events-none text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer min-h-[44px]"
                      >
                        <span>Next Question</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  );

                  return (
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentQuestion.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <QuizShell
                          positionPct={Math.round(((currentIndex + 1) / filteredQuestions.length) * 100)}
                          kicker={
                            <>
                              <strong>
                                Question {String(currentIndex + 1).padStart(2, '0')} / {String(filteredQuestions.length).padStart(2, '0')}
                              </strong>
                              <span aria-hidden="true">·</span>
                              <span>Paper #{currentQuestion.num}</span>
                              {currentQuestion.topic && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="qshell__topic">{currentQuestion.topic}</span>
                                </>
                              )}
                            </>
                          }
                          actions={
                            <motion.button
                              whileTap={{ scale: 0.94 }}
                              type="button"
                              onClick={() => handleToggleBookmark(currentQuestion.id)}
                              aria-pressed={isBookmarked}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                isBookmarked
                                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 dark:text-[#b9c5d8]'
                              }`}
                            >
                              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-600' : ''}`} />
                              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                            </motion.button>
                          }
                          stem={currentQuestion.question}
                          footer={footerNav}
                        >

                          {/* Quiz options — one shared row component (quiz UI remake) */}
                          <div
                            className="space-y-3"
                            role="radiogroup"
                            aria-label={`Options for question ${currentQuestion.num}`}
                          >
                            {currentQuestion.options.map((opt, idx) => {
                              const isSelected = chosen === idx;
                              const isRightOption = idx === currentQuestion.correctIndex;
                              const state: QuizOptionState = !isAnswered
                                ? isSelected
                                  ? 'selected'
                                  : 'idle'
                                : isRightOption
                                  ? 'correct'
                                  : isSelected
                                    ? 'wrong'
                                    : 'dimmed';
                              return (
                                <QuizOption
                                  key={idx}
                                  letter={OPTION_LETTERS[idx]}
                                  text={opt}
                                  state={state}
                                  onSelect={() => handleSelectAnswer(currentQuestion.id, idx)}
                                  statusLabel={
                                    isAnswered
                                      ? isRightOption
                                        ? 'Correct'
                                        : isSelected
                                          ? 'Your pick'
                                          : undefined
                                      : undefined
                                  }
                                  ariaLabel={`Option ${OPTION_LETTERS[idx]}: ${opt}`}
                                />
                              );
                            })}
                          </div>

                          {/* Answer feedback — one short line, never repeats the option text */}
                          <div aria-live="polite">
                            <AnimatePresence>
                              {isAnswered && (
                                <motion.div
                                  initial={{ opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -4 }}
                                  transition={{ duration: 0.16 }}
                                >
                                  <QuizFeedback
                                    tone={isCorrect ? 'correct' : 'wrong'}
                                    correctLetter={OPTION_LETTERS[currentQuestion.correctIndex]}
                                    onRetry={
                                      isCorrect
                                        ? undefined
                                        : () => {
                                            setProgress((prev) => {
                                              const cur = prev[activeSet.id] || { answers: {}, bookmarks: [] };
                                              const nextAns = { ...cur.answers };
                                              delete nextAns[currentQuestion.id];
                                              return { ...prev, [activeSet.id]: { ...cur, answers: nextAns } };
                                            });
                                          }
                                    }
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                        </QuizShell>
                      </motion.div>
                    </AnimatePresence>
                  );
                })()
              )}
            </div>

            {/* Right Rail: Live Mastery Telemetry & Question Jump Map */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="studio-card p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="text-xs font-mono font-semibold text-[var(--germ-deep)] dark:text-[#9fc48d] uppercase tracking-wider">
                      Session Mastery
                    </div>
                    <h3 className="text-lg font-bold text-slate-950 tabular-nums">
                      {activeStats.answered} / {activeStats.total} Solved
                    </h3>
                    <div className="flex items-center gap-3 text-xs font-mono tabular-nums pt-0.5">
                      <span className="text-emerald-700 font-semibold">{activeStats.correct} Right</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-rose-700 font-semibold">
                        {activeStats.answered - activeStats.correct} Missed
                      </span>
                    </div>
                  </div>

                  <MasteryRing
                    percent={activeStats.accuracy}
                    size={72}
                    strokeWidth={6}
                    trackColor="#E2E8F0"
                    strokeColor={activeStats.accuracy >= 70 ? '#059669' : '#2563EB'}
                    labelColor="text-slate-950"
                    sublabel="Score"
                  />
                </div>

                <QuizNavigator
                  items={filteredQuestions.map((q) => {
                    const ans = activeSetProgress.answers[q.id];
                    const state: NavigatorItem['state'] =
                      ans === undefined
                        ? 'unanswered'
                        : ans === q.correctIndex
                          ? 'correct'
                          : 'wrong';
                    return {
                      state,
                      flagged: activeSetProgress.bookmarks.includes(q.id)
                    };
                  })}
                  currentIndex={currentIndex}
                  onJump={setCurrentIndex}
                  label="Question Map"
                />
              </div>
            </aside>
          </section>
        )}

        {/* MODE 2: TIMED MOCK EXAM SIMULATION */}
        {mode === 'exam' && (
          <section>
            {examStatus === 'setup' && (
              <div className="studio-card max-w-3xl mx-auto p-6 sm:p-10 space-y-7">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-[12px] font-mono font-semibold uppercase tracking-[0.14em] text-[var(--germ-deep)] dark:text-[#9fc48d]">
                    <Timer className="w-4 h-4" />
                    <span>VU Exam Simulation</span>
                  </div>
                  <h2 className="hybrid-display text-3xl sm:text-4xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">
                    Configure {activeSet.courseCode} Timed Mock Exam
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-[#b9c5d8] leading-relaxed">
                    Randomized questions drawn from {activeSet.courseCode} ({activeSet.termLabel}
                    {topicFilter !== 'ALL' ? ` · Topic: ${topicFilter}` : ''}). Graded upon completion or timer expiry.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-[#b9c5d8]">
                    Select Question Length (45 sec / question)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[15, 25, 40, Math.min(100, activeSet.questions.length)].map((count, i) => {
                      const available =
                        topicFilter === 'ALL'
                          ? activeSet.questions.length
                          : activeSet.questions.filter((q) => q.topic === topicFilter).length;
                      const actualCount = Math.min(count, available);
                      const label = i === 3 ? `Full (${actualCount})` : `${actualCount} MCQs`;
                      const mins = Math.round((actualCount * 45) / 60);
                      const isPicked = examSize === count;

                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setExamSize(count)}
                          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                            isPicked
                              ? 'bg-[var(--ink-deep)] border-[var(--brass)] text-[#f3ead2]'
                              : 'bg-[#FAF8F4] hover:border-[#0D1B2A]/40 border-[#DDD6C8] text-[#0D1B2A]'
                          }`}
                        >
                          <div className="font-mono text-base font-bold tabular-nums">{label}</div>
                          <div
                            className={`text-xs mt-1 font-mono tabular-nums ${
                              isPicked ? 'text-amber-300' : 'text-slate-500 dark:text-[#b9c5d8]'
                            }`}
                          >
                            ~{mins} min timer
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E0D5]">
                  <div className="text-xs text-slate-600 dark:text-[#b9c5d8]">
                    Target benchmark: <strong className="text-[#0D1B2A]">70%+</strong> for VU distinction.
                  </div>
                  <button
                    type="button"
                    onClick={handleStartExam}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--germ-green)] hover:bg-[var(--germ-deep)] text-white font-semibold text-sm transition-colors cursor-pointer min-h-[48px]"
                  >
                    <Timer className="w-4 h-4" />
                    <span>Begin Timed Mock Exam</span>
                  </button>
                </div>
              </div>
            )}

            {examStatus === 'running' && examActiveQuestion && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                  <QuizShell
                    positionPct={Math.round(((examIndex + 1) / examQuestions.length) * 100)}
                    kicker={
                      <>
                        <strong>
                          Exam Q {examIndex + 1} / {examQuestions.length}
                        </strong>
                        {examActiveQuestion.topic && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="qshell__topic">{examActiveQuestion.topic}</span>
                          </>
                        )}
                      </>
                    }
                    actions={
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleExamFlag(examActiveQuestion.id)}
                          aria-pressed={examFlagged.has(examActiveQuestion.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-xl text-xs font-semibold border cursor-pointer ${
                            examFlagged.has(examActiveQuestion.id)
                              ? 'bg-amber-50 border-amber-300 text-amber-800'
                              : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 dark:text-[#b9c5d8]'
                          }`}
                        >
                          <Flag className="w-3.5 h-3.5" />
                          <span>{examFlagged.has(examActiveQuestion.id) ? 'Flagged' : 'Flag'}</span>
                        </button>
                        <QuizTimer secondsLeft={examSecondsLeft} />
                      </>
                    }
                    stem={examActiveQuestion.question}
                    footer={
                      <>
                        <button
                          type="button"
                          disabled={examIndex <= 0}
                          onClick={() => setExamIndex((i) => Math.max(0, i - 1))}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF8F4] disabled:opacity-40 disabled:pointer-events-none text-xs sm:text-sm font-semibold text-slate-700 dark:text-[#d8c9a8] cursor-pointer min-h-[44px]"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>Previous</span>
                        </button>

                        <div className="flex items-center gap-2">
                          {examIndex < examQuestions.length - 1 ? (
                            <button
                              type="button"
                              onClick={() => setExamIndex((i) => i + 1)}
                              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--ink-deep)] hover:bg-[var(--germ-deep)] text-white text-xs sm:text-sm font-semibold cursor-pointer min-h-[44px] transition-colors"
                            >
                              <span>Save &amp; Next</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmSubmitExam(true)}
                              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold cursor-pointer min-h-[44px] transition-colors"
                            >
                              <Check className="w-4 h-4" />
                              <span>Finish &amp; Grade</span>
                            </button>
                          )}
                        </div>
                      </>
                    }
                  >
                    <div className="space-y-3" role="radiogroup" aria-label="Exam answer choices">
                      {examActiveQuestion.options.map((opt, idx) => {
                        const isChosen = examAnswers[examActiveQuestion.id] === idx;
                        return (
                          <QuizOption
                            key={idx}
                            letter={OPTION_LETTERS[idx]}
                            text={opt}
                            state={isChosen ? 'selected' : 'idle'}
                            onSelect={() =>
                              setExamAnswers((prev) => ({
                                ...prev,
                                [examActiveQuestion.id]: idx
                              }))
                            }
                            ariaLabel={`Option ${OPTION_LETTERS[idx]}: ${opt}`}
                          />
                        );
                      })}
                    </div>
                  </QuizShell>
                </div>

                <aside className="lg:col-span-4 studio-card p-5 sm:p-6 space-y-5">
                  <QuizNavigator
                    items={examQuestions.map((q) => ({
                      state:
                        examAnswers[q.id] === undefined ? 'unanswered' : 'answered',
                      flagged: examFlagged.has(q.id)
                    }))}
                    currentIndex={examIndex}
                    onJump={setExamIndex}
                    label="Exam Sheet"
                  />

                  <div className="pt-3 border-t border-[#F0ECE3] space-y-3">
                    {!confirmSubmitExam ? (
                      <button
                        type="button"
                        onClick={() => setConfirmSubmitExam(true)}
                        className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs sm:text-sm cursor-pointer transition-colors"
                      >
                        Submit Mock Exam
                      </button>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5 text-xs">
                        <p className="font-semibold text-amber-950">
                          Submit exam now? ({Object.keys(examAnswers).length} of {examQuestions.length} answered)
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setExamStatus('submitted');
                              setConfirmSubmitExam(false);
                            }}
                            className="flex-1 py-2 min-h-[44px] rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer"
                          >
                            Yes, Submit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmSubmitExam(false)}
                            className="flex-1 py-2 min-h-[44px] rounded-lg bg-[var(--packet)] border border-[var(--twine)] text-[var(--ink)] font-medium cursor-pointer"
                          >
                            Keep Going
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </aside>
              </div>
            )}

            {examStatus === 'submitted' && (
              <div className="space-y-6">
                <QuizResults
                  correct={examScoreSummary.correct}
                  total={examScoreSummary.total}
                  wrong={examScoreSummary.wrong}
                  unanswered={examScoreSummary.unanswered}
                  usedSecs={examScoreSummary.usedSecs}
                  topics={examTopicBreakdown}
                  missedCount={examScoreSummary.wrong + examScoreSummary.unanswered}
                  onRetryMissed={
                    examScoreSummary.wrong + examScoreSummary.unanswered > 0
                      ? handleRetryMissed
                      : undefined
                  }
                  onRetake={() => setExamStatus('setup')}
                  heading={`${activeSet.courseCode} Mock Result`}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-lg font-bold text-[#0D1B2A]">Detailed Answer Review</h4>
                  <div className="studio-switcher inline-flex flex-wrap p-1">
                    {(
                      [
                        { id: 'all', label: `All (${examQuestions.length})` },
                        { id: 'incorrect', label: `Missed (${examScoreSummary.wrong + examScoreSummary.unanswered})` },
                        { id: 'correct', label: `Correct (${examScoreSummary.correct})` }
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setExamReviewFilter(tab.id)}
                        className={`px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                          examReviewFilter === tab.id
                            ? 'bg-[var(--germ-green)] text-[var(--packet)]'
                            : 'text-slate-700 dark:text-[#d8c9a8] hover:text-[#0D1B2A]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {examQuestions
                    .filter((q) => {
                      const ans = examAnswers[q.id];
                      const right = ans === q.correctIndex;
                      if (examReviewFilter === 'incorrect') return !right;
                      if (examReviewFilter === 'correct') return right;
                      return true;
                    })
                    .map((q, idx) => {
                      const chosen = examAnswers[q.id];
                      const right = chosen === q.correctIndex;

                      return (
                        <div
                          key={q.id}
                          className="studio-card p-5 sm:p-6 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                            <span className="text-slate-500 dark:text-[#b9c5d8] font-semibold">
                              Review #{idx + 1} · Paper Q{q.num}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                right ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {right ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <XCircle className="w-4 h-4" />
                              )}
                              <span>
                                {chosen === undefined
                                  ? 'Unanswered'
                                  : right
                                  ? 'Correct'
                                  : 'Incorrect'}
                              </span>
                            </span>
                          </div>

                          <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-[#f0e7d3]">
                            {q.question}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="list">
                            {q.options.map((opt, oIdx) => {
                              const isRightOpt = oIdx === q.correctIndex;
                              const isUserOpt = chosen === oIdx;
                              const state: QuizOptionState = isRightOpt
                                ? 'correct'
                                : isUserOpt
                                  ? 'wrong'
                                  : 'dimmed';
                              return (
                                <QuizOption
                                  key={oIdx}
                                  letter={OPTION_LETTERS[oIdx]}
                                  text={opt}
                                  state={state}
                                  interactive={false}
                                  statusLabel={
                                    isRightOpt ? 'Correct' : isUserOpt ? 'Your pick' : undefined
                                  }
                                />
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* MODE 3: QUICK REVISION SHEET */}
        {mode === 'revision' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="text-xs sm:text-sm text-slate-600 dark:text-[#b9c5d8] font-medium">
                Showing <span className="font-mono font-bold text-slate-900 dark:text-[#f0e7d3] tabular-nums">{filteredQuestions.length}</span> verified MCQs for rapid last-minute review
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowAllAnswers((v) => !v);
                  setRevealedIds(new Set());
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 dark:text-[#d8c9a8] cursor-pointer"
              >
                {showAllAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showAllAnswers ? 'Hide All Answers (Self-Test)' : 'Reveal All Answers'}</span>
              </button>
            </div>

            {filteredQuestions.length === 0 ? (
              <div className="hybrid-empty-drawer p-10 text-sm">
                No questions match your search or topic filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredQuestions.map((q) => {
                  const isRevealed = showAllAnswers || revealedIds.has(q.id);
                  return (
                    <QuizShell
                      key={q.id}
                      kicker={
                        <>
                          <strong>Q{q.num}</strong>
                          {q.topic && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="qshell__topic">{q.topic}</span>
                            </>
                          )}
                        </>
                      }
                      stem={q.question}
                    >
                      <div className="space-y-2" role="list">
                        {q.options.map((opt, oIdx) => {
                          const isRight = oIdx === q.correctIndex;
                          return (
                            <QuizOption
                              key={oIdx}
                              letter={OPTION_LETTERS[oIdx]}
                              text={opt}
                              state={isRevealed && isRight ? 'revealed' : 'idle'}
                              interactive={false}
                              statusLabel={isRevealed && isRight ? 'Correct' : undefined}
                            />
                          );
                        })}
                      </div>

                      {!showAllAnswers && (
                        <QuizReveal
                          revealed={isRevealed}
                          onToggle={() => toggleRevisionReveal(q.id)}
                          revealLabel="Show Answer"
                          hideLabel="Hide Answer"
                        />
                      )}
                    </QuizShell>
                  );
                })}
              </div>
            )}
          </section>
        )}

        <CelestialDivider className="pt-4" />

        {/* Cross-links to other dedicated Subject MCQ Pages */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-950">Other Subject MCQ Pages</h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-[#b9c5d8]">
                Switch courses or copy a shareable quiz link for classmates.
              </p>
            </div>
            <a
              href="/mcqs"
              onClick={(e) => {
                e.preventDefault();
                onSelectSetId(null);
              }}
              className="text-xs font-semibold text-[var(--germ-deep)] dark:text-[#9fc48d] hover:text-[var(--germ-deep)] inline-flex items-center min-h-[44px]"
            >
              View All Subjects →
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {otherSets.map((set) => {
              const isCopied = copiedSetId === set.id;
              return (
                <div
                  key={set.id}
                  className="group hybrid-packet hybrid-sight p-4 flex-row items-center justify-between gap-3"
                >
                  <a
                    href={`/mcqs/${set.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectSetId(set.id);
                    }}
                    className="flex items-center gap-3 min-w-0"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#F3EFE6] border border-[#DDD6C8] group-hover:bg-[#0D1B2A] group-hover:border-[#0D1B2A] text-[#0D1B2A] group-hover:text-amber-300 font-mono font-bold text-xs flex items-center justify-center shrink-0 transition-colors">
                      {set.courseCode}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-mono font-semibold text-slate-500 dark:text-[#b9c5d8]">
                        {set.termLabel} · {set.questions.length} MCQs
                      </div>
                      <div className="text-sm font-bold text-[#0D1B2A] group-hover:text-[var(--germ-deep)] dark:text-[#9fc48d] truncate">
                        {set.courseTitle}
                      </div>
                    </div>
                  </a>

                  <button
                    type="button"
                    onClick={(e) => handleCopyShareLink(set.id, e)}
                    aria-label={`Copy link for ${set.courseCode} ${set.termLabel}`}
                    className={`px-3 py-1.5 min-h-[44px] rounded-lg border text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                      isCopied
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-[#FAF8F4] hover:bg-[#F3EFE6] border-[#DDD6C8] text-slate-600 dark:text-[#b9c5d8]'
                    }`}
                  >
                    {isCopied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
