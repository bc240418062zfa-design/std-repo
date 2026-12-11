import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  ChevronDown,
  Download,
  Eye,
  EyeOff,
  FileText,
  Layers,
  ListChecks,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { MasteryRing, QuizOption, QuizFeedback, QuizProgress, QuizResults, QuizReveal, QuizShell } from '../components/quiz';
import { CelestialOrbitalRings, CelestialStarfield } from '../components/CelestialBackdrop';
import { HybridMotion } from '../components/hybrid/HybridMotion';
import type { QuizOptionState, QuizTopicBreakdown } from '../components/quiz';
import { MidtermDocPayload } from '../types/midterm';
import { NotFoundPage } from './NotFoundPage';
import {
  findMidtermEntryBySlug,
  getAllMidtermPrepEntries,
  getMidtermCoursePrefixNeighbors,
  getMidtermSiblingEntry,
  getPastPaperDocLinks,
  readInlineSsrMidtermDoc
} from '../utils/midtermPrep';

interface MidtermDocPageProps {
  requestedSlug: string;
  onOpenMidtermDoc: (filename: string) => void;
  onOpenMidtermHub: () => void;
  onSelectCourse: (courseCode: string) => void;
  onNavigate: (page: string) => void;
  /** Library search from the not-found state (optional; falls back to home). */
  onSearch?: (query: string) => void;
}

const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'] as const;

export const MidtermDocPage: React.FC<MidtermDocPageProps> = ({
  requestedSlug,
  onOpenMidtermDoc,
  onOpenMidtermHub,
  onSelectCourse,
  onNavigate,
  onSearch
}) => {
  const entry = useMemo(() => findMidtermEntryBySlug(requestedSlug), [requestedSlug]);
  const siblingEntry = useMemo(
    () => (entry ? getMidtermSiblingEntry(entry) : null),
    [entry]
  );
  const neighborEntries = useMemo(
    () => (entry ? getMidtermCoursePrefixNeighbors(entry, 8) : []),
    [entry]
  );
  // Direct links into the /doc/ archive for this course (up to 6 past
  // papers, [] for the 44 midterm courses with no /doc/ entries).
  const pastPaperLinks = useMemo(
    () => (entry ? getPastPaperDocLinks(entry.courseCode) : []),
    [entry]
  );
  // Neighbouring packs in filename order — the detail page's two-leg
  // mini-route exits (Celestial detail map), computed from the index.
  const neighbouringPacks = useMemo(() => {
    if (!entry) return { prev: null, next: null };
    const sorted = [...getAllMidtermPrepEntries()].sort((a, b) =>
      a.filename.localeCompare(b.filename)
    );
    const idx = sorted.findIndex((e) => e.filename === entry.filename);
    return {
      prev: idx > 0 ? sorted[idx - 1] : null,
      next: idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null
    };
  }, [entry]);

  const [docData, setDocData] = useState<MidtermDocPayload | null>(() =>
    entry ? readInlineSsrMidtermDoc(entry.dataKey) : null
  );
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(entry && !readInlineSsrMidtermDoc(entry.dataKey))
  );
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  // Study / Interactive controls
  const [mcqMode, setMcqMode] = useState<'study' | 'quiz'>('study');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  // "Finish Self-Test": the visitor ends the self-test early so the results
  // screen (Retry Missed Only / Retake Self-Test) is reachable without
  // answering every question in the pack — including a filtered/short set.
  const [selfTestFinished, setSelfTestFinished] = useState<boolean>(false);
  const [subMode, setSubMode] = useState<'transcript' | 'recall'>('transcript');
  const [revealedSubIds, setRevealedSubIds] = useState<Set<number>>(new Set());

  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');
  // Mobile: the sidebar rail (study controls + topics) is collapsed by
  // default so the questions are visible immediately on a phone.
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedTopic('ALL');
    setSearchQuery('');
    setQuizAnswers({});
    setRevealedSubIds(new Set());
    setMcqMode('study');
    setSubMode('transcript');

    if (!entry) {
      setDocData(null);
      setLoading(false);
      return;
    }

    const inlineDoc = readInlineSsrMidtermDoc(entry.dataKey);
    if (inlineDoc && reloadNonce === 0) {
      setDocData(inlineDoc);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    fetch(`/midterm-data/${encodeURIComponent(entry.dataKey)}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MidtermDocPayload>;
      })
      .then((payload) => {
        if (!active) return;
        setDocData(payload);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError('Unable to load midterm study bank.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [entry, reloadNonce]);

  const filteredMcqs = useMemo(() => {
    if (!docData?.mcqs) return [];
    const qLower = searchQuery.trim().toLowerCase();
    return docData.mcqs.filter((item) => {
      if (selectedTopic !== 'ALL' && item.topic !== selectedTopic) return false;
      if (!qLower) return true;
      return (
        item.question.toLowerCase().includes(qLower) ||
        item.topic.toLowerCase().includes(qLower) ||
        item.options.some((o) => o.toLowerCase().includes(qLower))
      );
    });
  }, [docData, selectedTopic, searchQuery]);

  const filteredSubjective = useMemo(() => {
    if (!docData?.subjective) return [];
    const qLower = searchQuery.trim().toLowerCase();
    return docData.subjective.filter((item) => {
      if (selectedTopic !== 'ALL' && item.topic !== selectedTopic) return false;
      if (!qLower) return true;
      return (
        item.question.toLowerCase().includes(qLower) ||
        item.answer.toLowerCase().includes(qLower) ||
        item.topic.toLowerCase().includes(qLower)
      );
    });
  }, [docData, selectedTopic, searchQuery]);

  const quizStats = useMemo(() => {
    const list = docData?.mcqs || [];
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    let scoredTotal = 0;
    for (const item of list) {
      const picked = quizAnswers[item.number];
      // IMPORTANT: some doc questions have no verified answer
      // (correctIndex null). They are unscored: a pick on one is neither
      // correct nor wrong, and it never counts toward the missed total.
      // Only questions WITH a verified answer feed correct/wrong.
      const hasVerifiedAnswer = item.correctIndex !== null && item.correctIndex !== undefined;
      if (hasVerifiedAnswer) {
        scoredTotal++;
        if (picked !== undefined) {
          if (picked === item.correctIndex) correct++;
          else wrong++;
        }
      }
      if (picked !== undefined) answered++;
    }
    return {
      total: list.length,
      answered,
      correct,
      wrong,
      scoredTotal,
      unansweredScored: scoredTotal - correct - wrong,
      accuracy: answered > 0 ? Math.round((correct / answered) * 100) : 0
    };
  }, [docData, quizAnswers]);

  // Self-test timer: started when the visitor enters quiz mode, so the
  // results screen can show real elapsed time (no timer existed before).
  const quizStartRef = useRef<number | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mcqMode === 'quiz' && quizStartRef.current === null) {
      quizStartRef.current = Date.now();
    } else if (mcqMode === 'study') {
      quizStartRef.current = null;
      // Leaving quiz mode discards any early finish, so a fresh self-test
      // starts clean when the visitor returns to quiz mode.
      setSelfTestFinished(false);
    }
  }, [mcqMode]);

  // When the visitor finishes the self-test early (Finish button), scroll
  // the results screen into view so it is immediately visible.
  useEffect(() => {
    if (selfTestFinished) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selfTestFinished]);

  // Per-topic breakdown for the self-test results screen (display
  // aggregation only; null-answer questions are unscored, as above).
  const quizTopicBreakdown = useMemo<QuizTopicBreakdown[]>(() => {
    const byTopic = new Map<string, { correct: number; total: number }>();
    for (const q of docData?.mcqs || []) {
      if (q.correctIndex === null || q.correctIndex === undefined) continue;
      const name = q.topic || 'General';
      const cur = byTopic.get(name) || { correct: 0, total: 0 };
      cur.total += 1;
      if (quizAnswers[q.number] === q.correctIndex) cur.correct += 1;
      byTopic.set(name, cur);
    }
    return [...byTopic.entries()]
      .map(([name, v]) => ({ name, correct: v.correct, total: v.total }))
      .sort((a, b) => b.total - a.total);
  }, [docData, quizAnswers]);

  // "Retry missed only": clear answers for the missed/unanswered scored
  // questions, keep the correct ones, restart the timer for the retry.
  const handleRetryMissed = () => {
    setSelfTestFinished(false);
    const mcqs = docData?.mcqs;
    if (!mcqs) return;
    setQuizAnswers((prev) => {
      const next: Record<number, number> = {};
      for (const q of mcqs) {
        // Unscored (null-answer) picks are kept as-is: they are neither
        // right nor wrong, so retrying must not wipe them.
        if (q.correctIndex === null || q.correctIndex === undefined) {
          if (prev[q.number] !== undefined) next[q.number] = prev[q.number];
          continue;
        }
        if (prev[q.number] === q.correctIndex) next[q.number] = prev[q.number];
      }
      return next;
    });
    quizStartRef.current = Date.now();
  };

  const handleRetakeSelfTest = () => {
    setSelfTestFinished(false);
    setQuizAnswers({});
    quizStartRef.current = Date.now();
  };

  // "Finish Self-Test": end the self-test early so the results screen
  // (with Retry Missed Only / Retake Self-Test) is reachable without
  // answering every question in the pack — including a filtered/short set.
  const handleFinishSelfTest = () => {
    setSelfTestFinished(true);
  };

  const selfTestComplete =
    mcqMode === 'quiz' &&
    quizStats.scoredTotal > 0 &&
    (quizStats.answered === quizStats.total || selfTestFinished);
  const selfTestUsedSecs =
    quizStartRef.current !== null
      ? Math.max(0, Math.floor((Date.now() - quizStartRef.current) / 1000))
      : 0;

  // Subjective mastery (shared MasteryRing): share of answers revealed.
  // Transcript mode reveals everything, so it reads 100%; recall mode
  // tracks the visitor's own reveals. Same ring as the MCQ/subjective
  // studios — one mastery system across every quiz surface.
  const subTotal = docData?.subjective?.length || 0;
  const subRevealedCount = subMode === 'transcript' ? subTotal : revealedSubIds.size;
  const subMasteryPct =
    subTotal > 0 ? Math.round((subRevealedCount / subTotal) * 100) : 0;

  const handleCopyLink = async () => {
    if (!entry) return;
    const url = `https://study.mihora.tech/midterm-prep/${entry.filename}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  // Download Notes (.pdf) — builds the notes as a PDF and downloads it
  // straight to the visitor's PC. This replaced window.print(), which
  // opened the Windows print dialog instead of giving the visitor a file.
  // jsPDF is loaded lazily here so it stays out of the main bundle.
  const handleDownloadNotesPdf = async () => {
    if (!entry || !docData || downloadingPdf) return;
    setPdfError(null);
    setDownloadingPdf(true);
    try {
      const { generateMidtermNotesPDF } = await import('../utils/pdfGenerator');
      await generateMidtermNotesPDF({
        dataKey: entry.dataKey,
        courseCode: entry.courseCode,
        courseTitle: entry.courseTitle,
        headerTitle: docData.headerTitle,
        subtitle: docData.subtitle,
        kind: entry.kind,
        term: entry.term,
        topicFilter: selectedTopic === 'ALL' ? null : selectedTopic,
        pageUrl: window.location.href,
        mcqs: entry.kind === 'mcqs' ? filteredMcqs : undefined,
        subjective: entry.kind === 'mcqs' ? undefined : filteredSubjective
      });
    } catch {
      setPdfError('PDF download failed. Please try again.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (!entry) {
    return (
      <NotFoundPage
        title="Midterm Preparation File Not Found"
        message={`We couldn't locate a midterm preparation file matching "${requestedSlug}". Browse all ${getAllMidtermPrepEntries().length.toLocaleString()} solved objective & subjective packs in the Midterm Prep 2026 Hub.`}
        requestedPath={`/midterm-prep/${requestedSlug}`}
        onNavigateHome={() => onNavigate('home')}
        onOpenMidtermPrep={onOpenMidtermHub}
        onNavigate={onNavigate}
        onSelectCourse={onSelectCourse}
        onSearch={(q) => (onSearch ? onSearch(q) : onNavigate('home'))}
      />
    );
  }

  const isMcq = entry.kind === 'mcqs';
  const notesCount = isMcq ? filteredMcqs.length : filteredSubjective.length;
  const topicsList = docData?.topics?.length ? docData.topics : entry.topics;

  return (
    <div className="pack-page max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-7">
      <HybridMotion />
      {/* Dark Observatory Document Header */}
      <header className="pack-header hybrid-chart-frame hybrid-sight relative overflow-hidden bg-studio-stage text-white p-5 pt-12 sm:p-8 sm:pt-14">
        <CelestialStarfield density={0.45} safeLabels />
        <CelestialOrbitalRings compact />

        <div className="relative z-10 space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href="/prep-hub"
              onClick={(e) => {
                e.preventDefault();
                onOpenMidtermHub();
              }}
              className="hybrid-label-holder pack-breadcrumb min-h-[44px] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Prep Hub</span>
            </a>

            <div className="pack-readout hybrid-mono">
              {entry.courseCode} · {entry.term === 'finalterm' ? 'FINALTERM MCQS BANK' : isMcq ? 'OBJECTIVE MCQS BANK' : 'SOLVED SUBJECTIVE Q&AS'} · {entry.itemCount}{' '}
              {isMcq ? 'QUESTIONS' : 'SOLVED Q&AS'}{entry.pageCount > 0 ? ` · ${entry.pageCount} PAGES` : ''}
            </div>
          </div>

          <div className="space-y-2">
            <h1
              data-speakable="true"
              className="hybrid-display text-3xl sm:text-5xl text-[#f7efdb] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {entry.courseCode} — {entry.courseTitle}:{' '}
              <span className="italic text-[var(--brass-bright)]">
                {entry.term === 'finalterm' ? 'Finalterm Important MCQs' : isMcq ? 'Midterm Important MCQs' : 'Midterm Important Subjective (Solved)'}
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#e6dcc0] max-w-3xl leading-relaxed">
              Department: <strong className="text-[#f7efdb]">{entry.faculty}</strong>. Complete extracted{' '}
              {isMcq
                ? 'multiple-choice question bank with verified bold answer keys and interactive self-test mode.'
                : 'solved midterm subjective questions and model answers organized by syllabus topic.'}
            </p>
          </div>

          {/* Catalogue entry: the pack as a chart sheet / enlarged seed
              packet. Every figure is computed from the entry and the
              loaded payload — no invented coordinates or counts. */}
          <table className="pack-register-table">
            <caption>Catalogue entry · {entry.courseCode} pack register</caption>
            <tbody>
              <tr>
                <th scope="row">Course</th>
                <td>{entry.courseCode} — {entry.courseTitle}</td>
                <th scope="row">Faculty</th>
                <td>{entry.faculty}</td>
              </tr>
              <tr>
                <th scope="row">Term</th>
                <td>{entry.term === 'finalterm' ? 'Finalterm' : 'Midterm'}</td>
                <th scope="row">Pack</th>
                <td>{isMcq ? 'Important MCQs' : 'Subjective (Solved)'}</td>
              </tr>
              <tr>
                <th scope="row">{isMcq ? 'Questions' : 'Solved Q&As'}</th>
                <td>{entry.itemCount.toLocaleString()}</td>
                <th scope="row">Topics</th>
                <td>{topicsList.length.toLocaleString()}{entry.pageCount > 0 ? ` · ${entry.pageCount.toLocaleString()} pages` : ''}</td>
              </tr>
            </tbody>
          </table>

          {/* Action Toolbar — one horizontally scrollable row on phones
              (was 3 wrapped rows of 44px buttons = ~140px of hero height) */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-2.5 pt-1 overflow-x-auto sm:overflow-visible -mx-1 px-1 sm:mx-0 sm:px-0 max-sm:[mask-image:linear-gradient(to_right,#000_88%,transparent)] max-sm:[-webkit-mask-image:linear-gradient(to_right,#000_88%,transparent)]">
            {siblingEntry && (
              <a
                href={`/midterm-prep/${siblingEntry.filename}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenMidtermDoc(siblingEntry.filename);
                }}
                className="pack-action pack-action--primary"
              >
                {siblingEntry.kind === 'mcqs' ? (
                  <ListChecks className="w-4 h-4 text-[var(--germ-deep)]" />
                ) : (
                  <FileText className="w-4 h-4 text-[var(--brass-deep)]" />
                )}
                <span>
                  Switch to {siblingEntry.kind === 'mcqs' ? `${siblingEntry.term === 'finalterm' ? 'Finalterm' : 'Midterm'} Important MCQs (${siblingEntry.itemCount})` : `Solved Subjective (${siblingEntry.itemCount})`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            )}

            <a
              href={`/midterm-data/${encodeURIComponent(entry.dataKey)}.json`}
              download={`${entry.dataKey}.json`}
              className="pack-action pack-action--brass"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Questions (.json)</span>
            </a>

            <button
              type="button"
              onClick={handleCopyLink}
              className="pack-action pack-action--ghost"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Link Copied' : 'Copy Share Link'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadNotesPdf}
              disabled={!docData || downloadingPdf || notesCount === 0}
              className="pack-action pack-action--ghost disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {downloadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>{downloadingPdf ? 'Preparing PDF…' : 'Download Notes (.pdf)'}</span>
            </button>

            <a
              href={`/courses/${entry.courseCode.toLowerCase()}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectCourse(entry.courseCode);
              }}
              className="pack-action pack-action--ghost"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>All {entry.courseCode} Files</span>
            </a>
          </div>
          {pdfError && <p className="pack-pdf-error" role="alert">{pdfError}</p>}
        </div>
      </header>

      {/* Main Content Layout: Left Topic & Control Rail + Right Complete Bank */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Topic Index & Mode Controls */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
          {/* Mobile-only toggle: the sidebar rail collapses on phones so the
              questions are visible immediately; one tap opens the controls. */}
          <button
            type="button"
            onClick={() => setMobileRailOpen((v) => !v)}
            aria-expanded={mobileRailOpen}
            className="pack-rail-toggle lg:hidden"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[var(--germ-deep)]" />
              <span>Study Controls &amp; Topics</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${mobileRailOpen ? 'rotate-180' : ''}`}
            />
          </button>
          <div className={`${mobileRailOpen ? 'block' : 'hidden'} lg:block space-y-4`}>
          {/* Study Mode Control Card */}
          <div className="hybrid-borrow-slip prep-filter-slip pack-rail-card p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="hybrid-label-holder">Study Controls</span>
              {isMcq && mcqMode === 'quiz' && (
                <span className="hybrid-mono text-xs font-bold text-[var(--germ-deep)] dark:text-[#9fc48d] tabular-nums">
                  Score: {quizStats.correct}/{quizStats.answered} ({quizStats.accuracy}%)
                </span>
              )}
            </div>

            {isMcq ? (
              <div className="space-y-2.5">
                <div className="prep-switcher grid grid-cols-2 gap-1 p-1">
                  <button
                    type="button"
                    onClick={() => setMcqMode('study')}
                    className={`py-2 px-2.5 min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      mcqMode === 'study'
                        ? 'prep-switcher-active'
                        : 'text-[var(--ink-soft)] hover:text-[var(--ink)] dark:text-[#b9c5d8]'
                    }`}
                  >
                    Study Key View
                  </button>
                  <button
                    type="button"
                    onClick={() => setMcqMode('quiz')}
                    className={`py-2 px-2.5 min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      mcqMode === 'quiz'
                        ? 'prep-switcher-active'
                        : 'text-[var(--ink-soft)] hover:text-[var(--ink)] dark:text-[#b9c5d8]'
                    }`}
                  >
                    Self-Test Quiz
                  </button>
                </div>

                {mcqMode === 'quiz' && (
                  <>
                    <div className="flex items-center justify-between pt-1 text-xs text-[var(--ink-soft)] dark:text-[#b9c5d8]">
                      <span className="tabular-nums">
                        Answered {quizStats.answered} of {quizStats.total}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setQuizAnswers({});
                          setSelfTestFinished(false);
                        }}
                        className="pack-text-action"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    </div>
                    {quizStats.answered > 0 && !selfTestComplete && (
                      <button
                        type="button"
                        onClick={handleFinishSelfTest}
                        className="hybrid-start w-full min-h-[44px] justify-center cursor-pointer"
                      >
                        Finish Self-Test — See Results
                      </button>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="prep-switcher grid grid-cols-2 gap-1 p-1">
                  <button
                    type="button"
                    onClick={() => setSubMode('transcript')}
                    className={`py-2 px-2.5 min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      subMode === 'transcript'
                        ? 'prep-switcher-active'
                        : 'text-[var(--ink-soft)] hover:text-[var(--ink)] dark:text-[#b9c5d8]'
                    }`}
                  >
                    Full Transcript
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubMode('recall')}
                    className={`py-2 px-2.5 min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      subMode === 'recall'
                        ? 'prep-switcher-active'
                        : 'text-[var(--ink-soft)] hover:text-[var(--ink)] dark:text-[#b9c5d8]'
                    }`}
                  >
                    Recall Flash Mode
                  </button>
                </div>
                {subMode === 'recall' && (
                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedSubIds(new Set((docData?.subjective || []).map((q) => q.number)))
                      }
                      className="pack-text-action"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Reveal All</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRevealedSubIds(new Set())}
                      className="pack-text-action pack-text-action--muted"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide All</span>
                    </button>
                  </div>
                )}
                {/* Subjective mastery — the shared MasteryRing, same system
                    as the MCQ/subjective studios, so the pack page shows
                    mastery progress instead of only a linear bar. */}
                <div className="hidden lg:flex items-center gap-4 pt-3 border-t border-dashed border-[var(--twine)]">
                  <MasteryRing
                    percent={subMasteryPct}
                    size={72}
                    strokeWidth={6}
                    trackColor="#e2d5b8"
                    strokeColor={subMasteryPct >= 70 ? '#4c7a3f' : '#a97e2f'}
                    labelColor="text-[var(--ink)] dark:text-[#f0e7d3]"
                    sublabel="Mastery"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--ink)] dark:text-[#f0e7d3] tabular-nums">
                      {subRevealedCount} of {subTotal} answers revealed
                    </div>
                    <p className="text-[12px] text-[var(--ink-soft)] dark:text-[#b9c5d8] leading-snug">
                      Reveal answers to build mastery — same ring as the MCQ studio.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* In-File Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--brass-deep)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter questions in this file..."
                className="hybrid-search-input pack-search-input w-full pl-9 pr-12 py-2.5 min-h-[48px] text-base sm:text-sm"
                aria-label="Filter questions inside this midterm file"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center text-[var(--ink-soft)] hover:text-[var(--vermilion)] cursor-pointer"
                  aria-label="Clear question filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Extracted Syllabus Topic Filter */}
          {topicsList.length > 0 && (
            <div className="hybrid-register pack-rail-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="hybrid-label-holder">
                  <Layers className="w-3.5 h-3.5 text-[var(--germ-deep)]" />
                  <span>Topics Covered ({topicsList.length})</span>
                </h2>
                {selectedTopic !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTopic('ALL')}
                    className="pack-text-action"
                  >
                    Show All
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
                <button
                  type="button"
                  onClick={() => setSelectedTopic('ALL')}
                  className={`pack-topic-row ${selectedTopic === 'ALL' ? 'pack-topic-row--active' : ''}`}
                >
                  All Syllabus Topics ({entry.itemCount})
                </button>
                {topicsList.map((topic) => {
                  const active = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSelectedTopic(topic)}
                      className={`pack-topic-row ${active ? 'pack-topic-row--active' : ''}`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Passing Calculator Link Card */}
          <div className="hybrid-drawer pack-simulator p-5 pt-3 space-y-2.5">
            <div className="hybrid-drawer-pull mx-auto mb-3" aria-hidden="true" />
            <div className="hybrid-mono text-[12px] text-[var(--brass-bright)] uppercase tracking-[0.14em] font-bold">
              VU 20% Two-Half Rule
            </div>
            <h2 className="hybrid-display text-xl font-bold leading-snug text-[#f7efdb]">
              Check Your {entry.courseCode} Midterm &amp; Final Passing Target
            </h2>
            <p className="text-xs text-[#e6dcc0] leading-relaxed">
              Simulate your quiz, assignment, and midterm marks to calculate the exact Final-Term score needed.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="hybrid-start w-full min-h-[44px] justify-center cursor-pointer mt-1"
            >
              <Calculator className="w-3.5 h-3.5 text-[var(--germ-deep)]" />
              <span>Open Passing Simulator</span>
            </button>
          </div>
          </div>
        </aside>

        {/* Complete Question Bank / Transcript Main Column */}
        <main className="pack-main lg:col-span-8 space-y-4">
          {loading ? (
            <div className="pack-loading" aria-busy="true">
              <div className="pack-skeleton-line pack-skeleton-line--wide" aria-hidden="true" />
              <div className="pack-skeleton-line" aria-hidden="true" />
              <div className="pack-skeleton-line pack-skeleton-line--short" aria-hidden="true" />
              <p className="text-sm font-semibold text-[var(--ink)] dark:text-[#f0e7d3]">
                Loading full {entry.courseCode} {entry.term === 'finalterm' ? 'finalterm' : 'midterm'} bank...
              </p>
            </div>
          ) : error ? (
            <div className="hybrid-empty-drawer space-y-4">
              <div className="hybrid-drawer-pull mx-auto" aria-hidden="true" />
              <div className="w-12 h-12 mx-auto rounded-full border border-[var(--brass)] flex items-center justify-center text-[var(--brass-deep)]">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h2 className="hybrid-display text-2xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">
                  Couldn&rsquo;t load this question bank
                </h2>
                <p className="text-sm leading-relaxed max-w-md mx-auto">
                  The file couldn&rsquo;t be fetched right now. Your connection
                  may have dropped, or the file is temporarily unavailable.
                  Nothing is lost &mdash; try again, or head back to the hub.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="hybrid-start w-full sm:w-auto min-h-[48px] justify-center cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Try again</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenMidtermHub}
                  className="hybrid-label-holder w-full sm:w-auto min-h-[48px] justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Midterm Hub</span>
                </button>
              </div>
            </div>
          ) : isMcq ? (
            <>
              <div className="prep-register-strip flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3">
                <span className="tabular-nums">
                  Showing <strong className="font-mono text-[var(--ink)] dark:text-[#f0e7d3]">{filteredMcqs.length}</strong> of{' '}
                  <strong className="font-mono text-[var(--ink)] dark:text-[#f0e7d3]">{docData?.mcqs?.length || 0}</strong> verified MCQs
                </span>
                <span className="hybrid-mono text-[12px] font-bold text-[var(--brass-deep)] dark:text-[var(--brass-bright)]">
                  {mcqMode === 'study' ? 'Verified Correct Answers Marked' : 'Interactive Self-Test Active'}
                </span>
              </div>

              {mcqMode === 'quiz' && quizStats.total > 0 && (
                <div className="pack-progress">
                  <QuizProgress
                    current={quizStats.answered}
                    total={quizStats.total}
                    correct={quizStats.correct}
                    missed={quizStats.wrong}
                    label={`Answered ${quizStats.answered} of ${quizStats.total}`}
                  />
                </div>
              )}

              {selfTestComplete && (
                <div ref={resultsRef} className="scroll-mt-24">
                  <QuizResults
                    correct={quizStats.correct}
                    total={quizStats.scoredTotal}
                    wrong={quizStats.wrong}
                    unanswered={quizStats.unansweredScored}
                    usedSecs={selfTestUsedSecs}
                    topics={quizTopicBreakdown}
                    missedCount={quizStats.wrong + quizStats.unansweredScored}
                    onRetryMissed={
                      quizStats.wrong + quizStats.unansweredScored > 0 ? handleRetryMissed : undefined
                    }
                    onRetake={handleRetakeSelfTest}
                    retakeLabel="Retake Self-Test"
                    heading={`${entry.courseCode} Self-Test Result`}
                  />
                </div>
              )}

              {filteredMcqs.length === 0 ? (
                <div className="hybrid-empty-drawer space-y-3">
                  <div className="hybrid-drawer-pull mx-auto" aria-hidden="true" />
                  <p className="hybrid-display text-xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">No questions matched your filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopic('ALL');
                      setSearchQuery('');
                    }}
                    className="hybrid-start min-h-[44px] cursor-pointer"
                  >
                    Reset Question Filter
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredMcqs.map((q) => {
                    const userPick = quizAnswers[q.number];
                    const hasPicked = userPick !== undefined;

                    return (
                      <div
                        id={`q-${q.number}`}
                        key={`${q.number}-${q.question.slice(0, 24)}`}
                        className="pack-question scroll-mt-24"
                      >
                        <QuizShell
                          kicker={
                            <>
                              <strong>Question {q.number}</strong>
                              <span aria-hidden="true">·</span>
                              <span className="qshell__topic">{q.topic}</span>
                            </>
                          }
                          stem={q.question}
                        >

                        <div
                          className="grid grid-cols-1 gap-3"
                          role={mcqMode === 'quiz' ? 'radiogroup' : 'list'}
                        >
                          {q.options.map((optText, optIdx) => {
                            const letter = LETTERS[optIdx] || String(optIdx + 1);
                            const isCorrect = q.correctIndex === optIdx;
                            const hasVerifiedAnswer =
                              q.correctIndex !== null && q.correctIndex !== undefined;
                            const isUserPick = userPick === optIdx;

                            if (mcqMode === 'study') {
                              return (
                                <QuizOption
                                  key={optIdx}
                                  letter={letter}
                                  text={optText}
                                  state={isCorrect ? 'revealed' : 'idle'}
                                  interactive={false}
                                  statusLabel={isCorrect ? 'Correct' : undefined}
                                />
                              );
                            }

                            // IMPORTANT: some doc questions have no verified
                            // answer (correctIndex null). A pick on those must
                            // NOT be marked wrong — it stays 'selected'.
                            const state: QuizOptionState = !hasPicked
                              ? 'idle'
                              : isCorrect
                                ? 'correct'
                                : isUserPick && hasVerifiedAnswer
                                  ? 'wrong'
                                  : isUserPick
                                    ? 'selected'
                                    : 'dimmed';
                            return (
                              <QuizOption
                                key={optIdx}
                                letter={letter}
                                text={optText}
                                state={state}
                                onSelect={() =>
                                  setQuizAnswers((prev) => ({
                                    ...prev,
                                    [q.number]: optIdx
                                  }))
                                }
                                statusLabel={
                                  hasPicked
                                    ? isCorrect
                                      ? 'Correct'
                                      : isUserPick && hasVerifiedAnswer
                                        ? 'Your pick'
                                        : undefined
                                    : undefined
                                }
                                ariaLabel={`Option ${letter}: ${optText}`}
                              />
                            );
                          })}
                        </div>

                        {mcqMode === 'quiz' &&
                          hasPicked &&
                          q.correctIndex !== null &&
                          q.correctIndex !== undefined && (
                            <QuizFeedback
                              tone={userPick === q.correctIndex ? 'correct' : 'wrong'}
                              correctLetter={LETTERS[q.correctIndex] || String(q.correctIndex + 1)}
                            />
                          )}
                        {(q.correctIndex === null || q.correctIndex === undefined) && (
                          <p className="pack-provisional" role="note">
                            <span className="hybrid-stamp">Provisional</span>
                            <span>
                              Answer not in record{mcqMode === 'quiz' && hasPicked ? ' — your pick is not scored.' : '.'}
                            </span>
                          </p>
                        )}
                        </QuizShell>
                      </div>
                    );
                  })}
                  {mcqMode === 'quiz' && quizStats.answered > 0 && !selfTestComplete && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleFinishSelfTest}
                        className="hybrid-start w-full min-h-[44px] justify-center cursor-pointer"
                      >
                        Finish Self-Test — See Results
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              {/* Subjective mastery in the main column below lg — the rail
                  copy is inside the collapsed Study Controls rail there, so
                  without this the ring is invisible on phones/tablets. */}
              <div className="lg:hidden hybrid-borrow-slip pack-rail-card flex items-center gap-4 p-4">
                <MasteryRing
                  percent={subMasteryPct}
                  size={72}
                  strokeWidth={6}
                  trackColor="#e2d5b8"
                  strokeColor={subMasteryPct >= 70 ? '#4c7a3f' : '#a97e2f'}
                  labelColor="text-[var(--ink)] dark:text-[#f0e7d3]"
                  sublabel="Mastery"
                />
                <div className="min-w-0">
                  <div className="hybrid-label-holder">Mastery</div>
                  <div className="mt-1.5 text-xs font-bold text-[var(--ink)] dark:text-[#f0e7d3] tabular-nums">
                    {subRevealedCount} of {subTotal} answers revealed
                  </div>
                  <p className="text-[12px] text-[var(--ink-soft)] dark:text-[#b9c5d8] leading-snug">
                    Reveal answers to build mastery — same ring as the MCQ studio.
                  </p>
                </div>
              </div>
              <div className="prep-register-strip flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3">
                <span className="tabular-nums">
                  Showing <strong className="font-mono text-[var(--ink)] dark:text-[#f0e7d3]">{filteredSubjective.length}</strong> of{' '}
                  <strong className="font-mono text-[var(--ink)] dark:text-[#f0e7d3]">{docData?.subjective?.length || 0}</strong> solved subjective questions
                </span>
                <span className="hybrid-mono text-[12px] font-bold text-[var(--brass-deep)] dark:text-[var(--brass-bright)]">
                  {subMode === 'transcript' ? 'Complete Solved Answers' : 'Tap Card to Reveal Answer'}
                </span>
              </div>

              {/* Recall progress — how many answers have been revealed */}
              {subMode === 'recall' && docData?.subjective && docData.subjective.length > 0 && (
                <div className="pack-progress">
                  <QuizProgress
                    current={revealedSubIds.size}
                    total={docData.subjective.length}
                    label={`${revealedSubIds.size} of ${docData.subjective.length} answers revealed`}
                    countText={`${revealedSubIds.size}/${docData.subjective.length} revealed`}
                  />
                </div>
              )}

              {filteredSubjective.length === 0 ? (
                <div className="hybrid-empty-drawer space-y-3">
                  <div className="hybrid-drawer-pull mx-auto" aria-hidden="true" />
                  <p className="hybrid-display text-xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">No subjective questions matched your filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopic('ALL');
                      setSearchQuery('');
                    }}
                    className="hybrid-start min-h-[44px] cursor-pointer"
                  >
                    Reset Question Filter
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSubjective.map((item) => {
                    const isRevealed =
                      subMode === 'transcript' || revealedSubIds.has(item.number);

                    return (
                      <div
                        id={`q-${item.number}`}
                        key={`${item.number}-${item.question.slice(0, 24)}`}
                        className="pack-question scroll-mt-24"
                      >
                        <QuizShell
                          kicker={
                            <>
                              <strong>
                                Q{item.number}
                                {item.marks ? ` · ${item.marks}` : ''}
                              </strong>
                              <span aria-hidden="true">·</span>
                              <span className="qshell__topic">{item.topic}</span>
                            </>
                          }
                          stem={item.question}
                        >
                          {subMode === 'recall' && (
                            <QuizReveal
                              revealed={isRevealed}
                              onToggle={() =>
                                setRevealedSubIds((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(item.number)) next.delete(item.number);
                                  else next.add(item.number);
                                  return next;
                                })
                              }
                              className="pack-reveal"
                              revealLabel="Reveal Solved Answer"
                              hideLabel="Hide Solved Answer"
                            />
                          )}

                        {isRevealed && item.answer && (
                          <div className="pack-answer">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="hybrid-eyebrow">Verified Answer</span>
                              <span className="hybrid-stamp">Revealed</span>
                            </div>
                            <p className="whitespace-pre-line break-words">{item.answer}</p>
                          </div>
                        )}
                        {isRevealed && !item.answer && (
                          <p className="pack-provisional" role="note">
                            Answer not available for this question yet.
                          </p>
                        )}
                        </QuizShell>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Supplemental / Unstructured lines if present in source PDF */}
          {docData?.extraLines && docData.extraLines.length > 0 && (
            <section className="hybrid-borrow-slip prep-filter-slip p-5 sm:p-6 space-y-2" data-reveal="waypoint">
              <h2 className="hybrid-display text-xl font-bold text-[var(--ink)] dark:text-[#f0e7d3]">
                Additional Reference Notes from {entry.courseCode} PDF
              </h2>
              <div className="space-y-1.5 text-sm sm:text-base text-[var(--ink)] dark:text-[#e8dfca] leading-relaxed">
                {docData.extraLines.map((line, i) => (
                  <p key={i} className="break-words">{line}</p>
                ))}
              </div>
            </section>
          )}

          {/* Neighbouring packs: two-leg mini-route exits. */}
          {(neighbouringPacks.prev || neighbouringPacks.next) && (
            <nav className="pack-neighbour-route" aria-label="Neighbouring prep packs" data-reveal="waypoint">
              <div className="hybrid-section-holder">
                <span className="hybrid-label-holder">Neighbouring Packs</span>
              </div>
              <div className="pack-neighbour-grid">
                {neighbouringPacks.prev ? (
                  <a
                    href={`/midterm-prep/${neighbouringPacks.prev.filename}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenMidtermDoc(neighbouringPacks.prev!.filename);
                    }}
                    className="hybrid-packet hybrid-sight pack-related-card group"
                  >
                    <span className="hybrid-label-holder">← Previous pack</span>
                    <span className="hybrid-display pack-related-title">{neighbouringPacks.prev.courseCode} — {neighbouringPacks.prev.courseTitle}</span>
                    <span className="hybrid-mono pack-related-meta">
                      {neighbouringPacks.prev.term === 'finalterm' ? 'Finalterm MCQs' : neighbouringPacks.prev.kind === 'mcqs' ? 'Midterm MCQs' : 'Subjective'} · {neighbouringPacks.prev.itemCount.toLocaleString()} Qs
                    </span>
                  </a>
                ) : (
                  <div className="hybrid-empty-drawer pack-related-card">First pack in the series</div>
                )}
                <span className="pack-route-link" aria-hidden="true" />
                {neighbouringPacks.next ? (
                  <a
                    href={`/midterm-prep/${neighbouringPacks.next.filename}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenMidtermDoc(neighbouringPacks.next!.filename);
                    }}
                    className="hybrid-packet hybrid-sight pack-related-card group"
                  >
                    <span className="hybrid-label-holder">Next pack →</span>
                    <span className="hybrid-display pack-related-title">{neighbouringPacks.next.courseCode} — {neighbouringPacks.next.courseTitle}</span>
                    <span className="hybrid-mono pack-related-meta">
                      {neighbouringPacks.next.term === 'finalterm' ? 'Finalterm MCQs' : neighbouringPacks.next.kind === 'mcqs' ? 'Midterm MCQs' : 'Subjective'} · {neighbouringPacks.next.itemCount.toLocaleString()} Qs
                    </span>
                  </a>
                ) : (
                  <div className="hybrid-empty-drawer pack-related-card">Last pack in the series</div>
                )}
              </div>
            </nav>
          )}

          {/* Related Same-Department Midterm Prep Packs */}
          {neighborEntries.length > 0 && (
            <section className="pt-4 space-y-3" data-reveal="waypoint">
              <div className="hybrid-section-holder">
                <span className="hybrid-label-holder">Same Drawer</span>
                <h2 className="hybrid-display text-2xl font-bold text-[var(--ink)] dark:text-[#f0e7d3] mt-2">
                  Related Midterm Prep 2026 Packs
                </h2>
              </div>
              <div className="hybrid-twine-rule" aria-hidden="true" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {neighborEntries.map((n) => (
                  <a
                    key={n.filename}
                    href={`/midterm-prep/${n.filename}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenMidtermDoc(n.filename);
                    }}
                    className="hybrid-packet hybrid-sight pack-related-card group"
                  >
                    <span className="hybrid-label-holder">{n.courseCode}</span>
                    <span className="hybrid-display pack-related-title">{n.courseTitle}</span>
                    <span className="hybrid-mono pack-related-meta">
                      {n.term === 'finalterm' ? 'Finalterm MCQs' : n.kind === 'mcqs' ? 'Midterm MCQs' : 'Subjective'} · {n.itemCount.toLocaleString()} Qs
                      <ArrowRight className="inline w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}
          {/* Past Papers for this course — direct links into the /doc/
              archive. Plain hrefs (no SPA interception) so the links are
              real crawlable anchors and work with JS off. */}
          {pastPaperLinks.length > 0 && (
            <section className="pt-4 space-y-3" data-reveal="waypoint">
              <div className="hybrid-section-holder">
                <span className="hybrid-label-holder">Archive Drawer</span>
                <h2 className="hybrid-display text-2xl font-bold text-[var(--ink)] dark:text-[#f0e7d3] mt-2">
                  Past Papers for {entry.courseCode}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink-soft)] dark:text-[#b9c5d8] leading-relaxed">
                Solved past papers and study files for {entry.courseTitle} from the study library.
              </p>
              <div className="hybrid-twine-rule" aria-hidden="true" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pastPaperLinks.map((doc) => (
                  <a
                    key={doc.slug}
                    href={`/doc/${doc.slug}`}
                    className="hybrid-packet hybrid-sight pack-related-card group"
                  >
                    <span className="hybrid-label-holder">{entry.courseCode} · Document</span>
                    <span className="hybrid-display pack-related-title">{doc.title}</span>
                    <span className="hybrid-mono pack-related-meta">
                      Open document page
                      <ArrowRight className="inline w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
              <div className="pt-1">
                <a
                  href={`/courses/${entry.courseCode.toLowerCase()}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectCourse(entry.courseCode);
                  }}
                  className="pack-text-action"
                >
                  <span>View all {entry.courseCode} files</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
