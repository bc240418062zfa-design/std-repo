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
import type { QuizOptionState, QuizTopicBreakdown } from '../components/quiz';
import { MidtermDocPayload, MidtermMcqItem, MidtermSubjectiveItem } from '../types/midterm';
import { OLD_MCQ_SET_PRESELECT } from '../components/demo-exam/data';
import { NotFoundPage } from './NotFoundPage';
import { DemoExamBanner } from '../components/DemoExamBanner';
import {
  findMidtermEntryBySlug,
  getAllMidtermPrepEntries,
  getMidtermCoursePrefixNeighbors,
  getMidtermDocsForCourse,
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

/** Topic + in-file search filter, shared by the rendered list and the
 *  PDF download so the PDF always contains exactly what is on screen
 *  (including when the PDF button fetches the payload itself). */
const filterMcqs = (
  mcqs: MidtermMcqItem[] | undefined,
  selectedTopic: string,
  searchQuery: string
): MidtermMcqItem[] => {
  if (!mcqs) return [];
  const qLower = searchQuery.trim().toLowerCase();
  return mcqs.filter((item) => {
    if (selectedTopic !== 'ALL' && item.topic !== selectedTopic) return false;
    if (!qLower) return true;
    return (
      item.question.toLowerCase().includes(qLower) ||
      item.topic.toLowerCase().includes(qLower) ||
      item.options.some((o) => o.toLowerCase().includes(qLower))
    );
  });
};

const filterSubjective = (
  subjective: MidtermSubjectiveItem[] | undefined,
  selectedTopic: string,
  searchQuery: string
): MidtermSubjectiveItem[] => {
  if (!subjective) return [];
  const qLower = searchQuery.trim().toLowerCase();
  return subjective.filter((item) => {
    if (selectedTopic !== 'ALL' && item.topic !== selectedTopic) return false;
    if (!qLower) return true;
    return (
      item.question.toLowerCase().includes(qLower) ||
      item.answer.toLowerCase().includes(qLower) ||
      item.topic.toLowerCase().includes(qLower)
    );
  });
};

export const MidtermDocPage: React.FC<MidtermDocPageProps> = ({
  requestedSlug,
  onOpenMidtermDoc,
  onOpenMidtermHub,
  onSelectCourse,
  onNavigate,
  onSearch
}) => {
  const entry = useMemo(() => findMidtermEntryBySlug(requestedSlug), [requestedSlug]);
  // Every pack for this course (midterm MCQs / subjective / finalterm)
  // for the hero cross-links strip — current pack marked, none hidden.
  const coursePacks = useMemo(() => {
    if (!entry) return [];
    const rank = (e: { term?: string; kind: string }) =>
      e.term === 'finalterm' ? 2 : e.kind === 'subjective' ? 1 : 0;
    return [...getMidtermDocsForCourse(entry.courseCode)].sort(
      (a, b) => rank(a) - rank(b)
    );
  }, [entry]);
  const neighborEntries = useMemo(
    () =>
      entry
        ? getMidtermCoursePrefixNeighbors(entry, 12)
            .filter((n) => n.courseCode.toUpperCase() !== entry.courseCode.toUpperCase())
            .slice(0, 8)
        : [],
    [entry]
  );
  // Study-guide slug for this course, only if a guide actually exists
  // (same lightweight index the guides hub reads; link stays hidden
  // until existence is confirmed).
  const [guideSlug, setGuideSlug] = useState<string | null>(null);
  // Demo Exam link for this subject, only if the subject actually
  // exists in the demo-exam data (public/demo-exam-data/index.json —
  // a few pack courses, e.g. BT613T/MGT703/PAK303, are not in it and
  // must not get a demo link). href preselects the subject where an
  // old /mcqs/<setId> route exists for it, else the demo hub.
  const [demoExam, setDemoExam] = useState<{ href: string; count: number } | null>(null);
  useEffect(() => {
    if (!entry) {
      setGuideSlug(null);
      setDemoExam(null);
      return;
    }
    let active = true;
    fetch('/study-guides/_index.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((idx: Array<{ code: string; slug: string }>) => {
        if (!active) return;
        const match = idx.find(
          (g) => g.code.toUpperCase() === entry.courseCode.toUpperCase()
        );
        setGuideSlug(match ? match.slug : null);
      })
      .catch(() => {
        if (active) setGuideSlug(null);
      });
    // Index rows: [code, title, midCount, finalCount, midCutUnit,
    // midUniqueCount, finalUniqueCount] (see demo-exam/data.ts).
    fetch('/demo-exam-data/index.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((rows: Array<[string, string, number, number, number | null, number?, number?]>) => {
        if (!active) return;
        const row = rows.find(
          (r) => r[0].toUpperCase() === entry.courseCode.toUpperCase()
        );
        if (!row) {
          setDemoExam(null);
          return;
        }
        const isFinal = entry.term === 'finalterm';
        const count = isFinal ? row[6] ?? row[3] : row[5] ?? row[2];
        const preselectId = `${entry.courseCode.toLowerCase()}-${isFinal ? 'finalterm' : 'midterm'}`;
        setDemoExam({
          href: OLD_MCQ_SET_PRESELECT[preselectId] ? `/mcqs/${preselectId}` : '/mcqs',
          count
        });
      })
      .catch(() => {
        if (active) setDemoExam(null);
      });
    return () => {
      active = false;
    };
  }, [entry]);
  // Direct links into the /doc/ archive for this course (up to 6 past
  // papers, [] for the 44 midterm courses with no /doc/ entries).
  const pastPaperLinks = useMemo(
    () => (entry ? getPastPaperDocLinks(entry.courseCode) : []),
    [entry]
  );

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
  // "Retry missed" view: question numbers attempted and answered wrong.
  // A view filter only — no question is removed from the pack.
  const [missedNumbers, setMissedNumbers] = useState<Set<number> | null>(null);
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
    setMissedNumbers(null);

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
        setError(`Unable to load ${entry.term === 'finalterm' ? 'finalterm' : 'midterm'} study bank.`);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [entry, reloadNonce]);

  const filteredMcqs = useMemo(
    () => filterMcqs(docData?.mcqs, selectedTopic, searchQuery),
    [docData, selectedTopic, searchQuery]
  );

  const visibleMcqs = useMemo(
    () =>
      missedNumbers
        ? filteredMcqs.filter((item) => missedNumbers.has(item.number))
        : filteredMcqs,
    [filteredMcqs, missedNumbers]
  );

  const filteredSubjective = useMemo(
    () => filterSubjective(docData?.subjective, selectedTopic, searchQuery),
    [docData, selectedTopic, searchQuery]
  );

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

  // "Retry missed only": ONLY questions attempted and answered wrong.
  // Not-attempted questions are never counted as missed. Switches the
  // list to a missed-only view (filter state — nothing is removed),
  // clears just those answers, and scrolls to the first missed one.
  const handleRetryMissed = () => {
    setSelfTestFinished(false);
    const mcqs = docData?.mcqs;
    if (!mcqs) return;
    const missed = mcqs.filter(
      (q) =>
        q.correctIndex !== null &&
        q.correctIndex !== undefined &&
        quizAnswers[q.number] !== undefined &&
        quizAnswers[q.number] !== q.correctIndex
    );
    if (missed.length === 0) return;
    setMissedNumbers(new Set(missed.map((q) => q.number)));
    setSelectedTopic('ALL');
    setSearchQuery('');
    setQuizAnswers((prev) => {
      const next = { ...prev };
      for (const q of missed) delete next[q.number];
      return next;
    });
    quizStartRef.current = Date.now();
    const firstMissed = missed[0].number;
    setTimeout(() => {
      document
        .getElementById(`q-${firstMissed}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleShowAllQuestions = () => setMissedNumbers(null);

  const handleRetakeSelfTest = () => {
    setSelfTestFinished(false);
    setMissedNumbers(null);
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

  // Subjective mastery ring: share of answers revealed. Read mode
  // reveals everything, so it reads 100%; recall mode tracks the
  // visitor's own reveals.
  const subTotal = docData?.subjective?.length || 0;
  const subRevealedCount = subMode === 'transcript' ? subTotal : revealedSubIds.size;
  const subMasteryPct =
    subTotal > 0 ? Math.round((subRevealedCount / subTotal) * 100) : 0;

  // Hero self-test CTA: switch mode, open the controls rail, and take
  // the visitor straight to the first question.
  const handleStartSelfTest = () => {
    const mcqPack = entry?.kind === 'mcqs';
    if (mcqPack) setMcqMode('quiz');
    else setSubMode('recall');
    setMobileRailOpen(true);
    const first = mcqPack ? visibleMcqs[0] : filteredSubjective[0];
    setTimeout(() => {
      if (first) {
        document
          .getElementById(`q-${first.number}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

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
    if (!entry || downloadingPdf) return;
    setPdfError(null);
    setDownloadingPdf(true);
    try {
      // The button is never disabled just because the pack payload
      // has not loaded yet (that greyed-out primary action is what
      // made subjective packs look like PDF was unavailable): fetch
      // the payload here if needed, then generate from it.
      let payload = docData;
      if (!payload) {
        const res = await fetch(`/midterm-data/${encodeURIComponent(entry.dataKey)}.json`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        payload = (await res.json()) as MidtermDocPayload;
        setDocData(payload);
        setError(null);
        setLoading(false);
      }
      const mcqs =
        entry.kind === 'mcqs'
          ? filterMcqs(payload.mcqs, selectedTopic, searchQuery)
          : undefined;
      const subjective =
        entry.kind === 'mcqs'
          ? undefined
          : filterSubjective(payload.subjective, selectedTopic, searchQuery);
      if ((mcqs?.length ?? subjective?.length ?? 0) === 0) {
        setPdfError(
          'No questions match the current topic/search filter, so there is nothing to put in the PDF. Clear the filter to download the full pack.'
        );
        return;
      }
      const { generateMidtermNotesPDF } = await import('../utils/pdfGenerator');
      await generateMidtermNotesPDF({
        dataKey: entry.dataKey,
        courseCode: entry.courseCode,
        courseTitle: entry.courseTitle,
        headerTitle: payload.headerTitle,
        subtitle: payload.subtitle,
        kind: entry.kind,
        term: entry.term,
        topicFilter: selectedTopic === 'ALL' ? null : selectedTopic,
        pageUrl: window.location.href,
        mcqs,
        subjective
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
        title="Preparation Pack Not Found"
        message={`We couldn't locate a midterm or finalterm preparation pack matching "${requestedSlug}". Browse all ${getAllMidtermPrepEntries().length.toLocaleString()} solved MCQ & subjective packs in the Prep Hub.`}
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
  const termLabel = entry.term === 'finalterm' ? 'Finalterm' : 'Midterm';
  const coursePrefix = entry.courseCode.replace(/\d+.*$/, '').toUpperCase();
  const notesCount = isMcq ? filteredMcqs.length : filteredSubjective.length;
  const loadedCount = isMcq
    ? docData?.mcqs?.length || 0
    : docData?.subjective?.length || 0;
  const pdfIsFiltered = Boolean(docData) && notesCount > 0 && notesCount < loadedCount;
  const topicsList = docData?.topics?.length ? docData.topics : entry.topics;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10">
      {/* Dark Observatory Document Header */}
      <DemoExamBanner courseCode={entry.courseCode} source="midterm-doc-banner" />
      <header className="relative overflow-hidden rounded-3xl bg-studio-stage text-white border border-slate-800 p-5 sm:p-8 shadow-[0_20px_50px_-15px_rgba(4,8,20,0.65)]">
        <div className="absolute inset-0 bg-academic-grid opacity-30 pointer-events-none" aria-hidden="true" />
        <div className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" aria-hidden="true" />

        <div className="relative z-10 space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href="/prep-hub"
              onClick={(e) => {
                e.preventDefault();
                onOpenMidtermHub();
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 text-xs font-semibold text-sky-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Prep Hub</span>
            </a>

            <div className="text-xs font-mono font-semibold text-amber-300 uppercase tracking-wider tabular-nums">
              {entry.courseCode} · {entry.term === 'finalterm' ? 'FINALTERM MCQS BANK' : isMcq ? 'OBJECTIVE MCQS BANK' : 'SOLVED SUBJECTIVE Q&AS'} · {entry.itemCount}{' '}
              {isMcq ? 'QUESTIONS' : 'SOLVED Q&AS'}{entry.pageCount > 0 ? ` · ${entry.pageCount} PAGES` : ''}
            </div>
          </div>

          <div className="space-y-2">
            <h1
              data-speakable="true"
              className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {entry.courseCode} — {entry.courseTitle}:{' '}
              <span className={isMcq ? 'text-sky-300' : 'text-amber-300'}>
                {entry.term === 'finalterm' ? 'Finalterm Important MCQs' : isMcq ? 'Midterm Important MCQs' : 'Midterm Important Subjective (Solved)'}
              </span>
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Department: <strong className="text-white">{entry.faculty}</strong>. Complete extracted{' '}
              {isMcq
                ? 'multiple-choice question bank with verified bold answer keys and interactive self-test mode.'
                : `solved ${termLabel.toLowerCase()} subjective questions and model answers organized by syllabus topic.`}
            </p>
          </div>

          {/* Action Toolbar — wraps on phones (no horizontal-scroll
              mask hiding buttons, long labels wrap inside their
              button instead of overflowing a 360px screen). PDF is
              the clear primary action: first, solid blue, never
              greyed out (it fetches the pack itself if needed, so
              it is only ever disabled while a PDF is generating).
              JSON is a small secondary outline link at the end. */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadNotesPdf}
              disabled={downloadingPdf}
              aria-busy={downloadingPdf}
              className="inline-flex w-full sm:w-auto justify-center items-center gap-2 px-5 py-2.5 min-h-[44px] max-w-full rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-extrabold transition-colors shadow-md ring-1 ring-blue-300/60 cursor-pointer disabled:cursor-wait"
            >
              {downloadingPdf ? <Loader2 className="w-4 h-4 shrink-0 animate-spin" /> : <Download className="w-4 h-4 shrink-0" />}
              <span className="min-w-0 text-left">
                {downloadingPdf
                  ? 'Preparing PDF…'
                  : pdfIsFiltered
                    ? `Download these ${notesCount.toLocaleString()} as PDF`
                    : 'Download Notes (.pdf)'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleStartSelfTest}
              className="inline-flex w-full sm:w-auto justify-center items-center gap-2 px-4 py-2.5 min-h-[44px] max-w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-extrabold transition-colors shadow-xs cursor-pointer"
            >
              <EyeOff className="w-4 h-4 shrink-0" />
              <span className="min-w-0 text-left">
                {isMcq
                  ? 'Self-Test — hide answers, test yourself'
                  : 'Hide answers & recall — test yourself'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 text-sm font-semibold transition-colors cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Link Copied' : 'Copy Share Link'}</span>
            </button>

            <a
              href={`/courses/${entry.courseCode.toLowerCase()}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectCourse(entry.courseCode);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-sky-200 text-sm font-semibold transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>All {entry.courseCode} Files</span>
            </a>

            <a
              href={`/midterm-data/${encodeURIComponent(entry.dataKey)}.json`}
              download={`${entry.dataKey}.json`}
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-3 h-3" />
              <span>Questions (.json)</span>
            </a>
          </div>
          {pdfError && <p className="text-xs text-rose-300 pt-2">{pdfError}</p>}

          {/* Cross-links strip: this subject's packs (current marked),
              its Study Guide (only when one exists) and the Demo Exam. */}
          <nav
            aria-label={`More ${entry.courseCode} study options`}
            className="flex flex-wrap items-center gap-2 pt-1"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {entry.courseCode}:
            </span>
            {coursePacks.map((pack) => {
              const label =
                pack.term === 'finalterm'
                  ? `${entry.courseCode} Finalterm MCQs (${pack.itemCount.toLocaleString()})`
                  : pack.kind === 'mcqs'
                    ? `${entry.courseCode} Midterm MCQs (${pack.itemCount.toLocaleString()})`
                    : `${entry.courseCode} Midterm Subjective (${pack.itemCount.toLocaleString()})`;
              const isCurrent = pack.filename === entry.filename;
              const chipClass =
                'inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] max-w-full rounded-full text-xs font-bold transition-colors';
              return isCurrent ? (
                <span
                  key={pack.filename}
                  aria-current="page"
                  className={`${chipClass} bg-white text-slate-950`}
                >
                  {pack.kind === 'mcqs' ? (
                    <ListChecks className="w-3.5 h-3.5 text-blue-700" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-amber-700" />
                  )}
                  {label} · current
                </span>
              ) : (
                <a
                  key={pack.filename}
                  href={`/midterm-prep/${pack.filename}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenMidtermDoc(pack.filename);
                  }}
                  className={`${chipClass} bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100`}
                >
                  {pack.kind === 'mcqs' ? (
                    <ListChecks className="w-3.5 h-3.5 text-sky-300" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  {label}
                </a>
              );
            })}
            {guideSlug && (
              <a
                href={`/study-guide/${guideSlug}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] max-w-full rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-xs font-bold transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-300" />
                {entry.courseCode} Study Guide
              </a>
            )}
            {demoExam && (
              <a
                href={demoExam.href}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] max-w-full rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-xs font-bold transition-colors"
              >
                <ListChecks className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                <span className="min-w-0">
                  {entry.courseCode} Demo Exam ({demoExam.count.toLocaleString()} MCQs)
                </span>
              </a>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content Layout: Left Topic & Control Rail + Right Complete Bank */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Topic Index & Mode Controls */}
        <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 space-y-4">
          {/* Mobile-only toggle: the sidebar rail collapses on phones so the
              questions are visible immediately; one tap opens the controls. */}
          <button
            type="button"
            onClick={() => setMobileRailOpen((v) => !v)}
            aria-expanded={mobileRailOpen}
            className="lg:hidden w-full min-h-[44px] px-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-between text-xs font-bold text-slate-900 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-700" />
              <span>Study Controls &amp; Topics</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${mobileRailOpen ? 'rotate-180' : ''}`}
            />
          </button>
          <div className={`${mobileRailOpen ? 'block' : 'hidden'} lg:block space-y-4`}>
          {/* Study Mode Control Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                Study Controls
              </span>
              {isMcq && mcqMode === 'quiz' && (
                <span className="text-xs font-mono font-bold text-blue-700 tabular-nums">
                  Score: {quizStats.correct}/{quizStats.answered} ({quizStats.accuracy}%)
                </span>
              )}
            </div>

            {isMcq ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => { setMcqMode('study'); setMissedNumbers(null); }}
                    aria-label="Read with answers (study key view)"
                    aria-pressed={mcqMode === 'study'}
                    className={`py-2 px-2.5 min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      mcqMode === 'study'
                        ? 'bg-[#0B1526] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Read with answers
                  </button>
                  <button
                    type="button"
                    onClick={() => setMcqMode('quiz')}
                    aria-label="Test yourself (self-test quiz)"
                    aria-pressed={mcqMode === 'quiz'}
                    className={`py-2 px-2.5 min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      mcqMode === 'quiz'
                        ? 'bg-blue-700 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Test yourself
                  </button>
                </div>

                {mcqMode === 'quiz' && (
                  <>
                    <div className="flex items-center justify-between pt-1 text-xs text-slate-600">
                      <span className="tabular-nums">
                        Answered {quizStats.answered} of {quizStats.total}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setQuizAnswers({});
                          setSelfTestFinished(false);
                          setMissedNumbers(null);
                        }}
                        className="inline-flex items-center gap-1 min-h-[44px] px-2 text-blue-700 hover:underline font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    </div>
                    {quizStats.answered > 0 && !selfTestComplete && (
                      <button
                        type="button"
                        onClick={handleFinishSelfTest}
                        className="w-full min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors cursor-pointer"
                      >
                        Finish Self-Test — See Results
                      </button>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setSubMode('transcript')}
                    aria-label="Read solved answers (full transcript)"
                    aria-pressed={subMode === 'transcript'}
                    className={`py-2 px-2.5 min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      subMode === 'transcript'
                        ? 'bg-[#0B1526] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Read solved answers
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubMode('recall')}
                    aria-label="Hide answers and recall (flash mode)"
                    aria-pressed={subMode === 'recall'}
                    className={`py-2 px-2.5 min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      subMode === 'recall'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Hide answers &amp; recall
                  </button>
                </div>
                {subMode === 'recall' && (
                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedSubIds(new Set((docData?.subjective || []).map((q) => q.number)))
                      }
                      className="inline-flex items-center gap-1 min-h-[44px] px-2 text-blue-700 hover:underline font-semibold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Reveal All</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRevealedSubIds(new Set())}
                      className="inline-flex items-center gap-1 min-h-[44px] px-2 text-slate-600 hover:underline font-semibold cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide All</span>
                    </button>
                  </div>
                )}
                {/* Subjective mastery — the shared MasteryRing, same system
                    as the MCQ/subjective studios, so the pack page shows
                    mastery progress instead of only a linear bar. */}
                <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
                  <MasteryRing
                    percent={subMasteryPct}
                    size={72}
                    strokeWidth={6}
                    trackColor="#E2E8F0"
                    strokeColor={subMasteryPct >= 70 ? '#059669' : '#D97706'}
                    labelColor="text-slate-950"
                    sublabel="Revealed"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 tabular-nums">
                      {subRevealedCount} of {subTotal} answers revealed
                    </div>
                    <p className="text-xs text-slate-500 leading-snug">
                      Reveal answers one by one to check what you remember.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* In-File Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter questions in this file..."
                className="w-full pl-9 pr-8 py-2.5 min-h-[44px] rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-700 focus:outline-none text-base sm:text-sm text-slate-900"
                aria-label={`Filter questions inside this ${termLabel.toLowerCase()} file`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear question filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Extracted Syllabus Topic Filter */}
          {topicsList.length > 0 && (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-700" />
                  <span>Topics Covered ({topicsList.length})</span>
                </h2>
                {selectedTopic !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTopic('ALL')}
                    className="inline-flex items-center min-h-[44px] px-2 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    Show All
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
                <button
                  type="button"
                  onClick={() => setSelectedTopic('ALL')}
                  className={`w-full text-left px-3 py-2 min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    selectedTopic === 'ALL'
                      ? 'bg-[#0B1526] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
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
                      className={`w-full text-left px-3 py-2 min-h-[44px] rounded-lg text-sm transition-colors cursor-pointer leading-snug ${
                        active
                          ? 'bg-blue-700 text-white font-semibold'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Passing Calculator Link Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-2.5 border border-slate-800">
            <div className="text-xs font-mono text-amber-300 uppercase tracking-wider font-semibold">
              VU 20% Two-Half Rule
            </div>
            <h2 className="text-sm font-bold leading-snug">
              Check Your {entry.courseCode} Midterm &amp; Final Passing Target
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Simulate your quiz, assignment, and midterm marks to calculate the exact Final-Term score needed.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="w-full py-2 px-3 min-h-[44px] rounded-xl bg-white hover:bg-sky-50 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer mt-1"
            >
              <Calculator className="w-3.5 h-3.5 text-blue-700" />
              <span>Open Passing Simulator</span>
            </button>
          </div>
          </div>
        </aside>

        {/* Complete Question Bank / Transcript Main Column */}
        <main className="lg:col-span-8 xl:col-span-9 space-y-4">
          {loading ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-12 text-center space-y-3">
              <Loader2 className="w-7 h-7 animate-spin text-blue-700 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">
                Loading full {entry.courseCode} {termLabel.toLowerCase()} bank...
              </p>
            </div>
          ) : error ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-6 sm:p-10 text-center space-y-4 shadow-xs">
              <div className="w-12 h-12 mx-auto rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-950">
                  Couldn&rsquo;t load this question bank
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                  The file couldn&rsquo;t be fetched right now. Your connection
                  may have dropped, or the file is temporarily unavailable.
                  Nothing is lost &mdash; try again, or head back to the hub.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0B1526] hover:bg-blue-700 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Try again</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenMidtermHub}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-800 text-sm font-bold transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Prep Hub</span>
                </button>
              </div>
            </div>
          ) : isMcq ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-xs text-slate-600">
                <span className="tabular-nums">
                  Showing <strong className="text-slate-950 font-mono">{visibleMcqs.length}</strong> of{' '}
                  <strong className="text-slate-950 font-mono">{docData?.mcqs?.length || 0}</strong> verified MCQs
                  {missedNumbers ? ' — missed questions only' : ''}
                </span>
                <span className="font-mono text-xs text-slate-500">
                  {mcqMode === 'study' ? 'Correct answers marked' : 'Test yourself — pick an answer to check it'}
                </span>
              </div>

              {mcqMode === 'quiz' && quizStats.total > 0 && (
                <div className="px-1">
                  <QuizProgress
                    current={quizStats.answered}
                    total={quizStats.total}
                    correct={quizStats.correct}
                    missed={quizStats.wrong}
                    label={`Answered ${quizStats.answered} of ${quizStats.total}`}
                  />
                </div>
              )}

              {missedNumbers && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2">
                  <p className="text-sm font-bold text-amber-900 tabular-nums">
                    Retrying {visibleMcqs.length} missed{' '}
                    {visibleMcqs.length === 1 ? 'question' : 'questions'} only
                  </p>
                  <button
                    type="button"
                    onClick={handleShowAllQuestions}
                    className="inline-flex items-center min-h-[44px] px-3 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold hover:bg-amber-100 transition-colors cursor-pointer"
                  >
                    Show all questions
                  </button>
                </div>
              )}

              {selfTestComplete && (
                <div ref={resultsRef} className="scroll-mt-[136px] xl:scroll-mt-24">
                  <QuizResults
                    correct={quizStats.correct}
                    total={quizStats.scoredTotal}
                    wrong={quizStats.wrong}
                    unanswered={quizStats.unansweredScored}
                    attempted={quizStats.correct + quizStats.wrong}
                    notAttempted={quizStats.unansweredScored}
                    usedSecs={selfTestUsedSecs}
                    topics={quizTopicBreakdown}
                    missedCount={quizStats.wrong}
                    onRetryMissed={
                      quizStats.wrong > 0 ? handleRetryMissed : undefined
                    }
                    onRetake={handleRetakeSelfTest}
                    retakeLabel="Retake Self-Test"
                    heading={`${entry.courseCode} Self-Test Result`}
                  />
                </div>
              )}

              {visibleMcqs.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-12 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-900">No questions matched your filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopic('ALL');
                      setSearchQuery('');
                    }}
                    className="inline-flex items-center min-h-[44px] px-2 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    Reset Question Filter
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleMcqs.map((q) => {
                    const userPick = quizAnswers[q.number];
                    const hasPicked = userPick !== undefined;

                    return (
                      <div
                        id={`q-${q.number}`}
                        key={`${q.number}-${q.question.slice(0, 24)}`}
                        className="scroll-mt-[136px] xl:scroll-mt-24"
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
                        </QuizShell>
                      </div>
                    );
                  })}
                  {mcqMode === 'quiz' && quizStats.answered > 0 && !selfTestComplete && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleFinishSelfTest}
                        className="w-full min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors cursor-pointer"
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
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-xs text-slate-600">
                <span className="tabular-nums">
                  Showing <strong className="text-slate-950 font-mono">{filteredSubjective.length}</strong> of{' '}
                  <strong className="text-slate-950 font-mono">{docData?.subjective?.length || 0}</strong> solved subjective questions
                </span>
                <span className="font-mono text-xs text-slate-500">
                  {subMode === 'transcript' ? 'Solved answers shown' : 'Answers hidden — tap to reveal each one'}
                </span>
              </div>

              {/* Recall progress — how many answers have been revealed */}
              {subMode === 'recall' && docData?.subjective && docData.subjective.length > 0 && (
                <div className="px-1">
                  <QuizProgress
                    current={revealedSubIds.size}
                    total={docData.subjective.length}
                    label={`${revealedSubIds.size} of ${docData.subjective.length} answers revealed`}
                    countText={`${revealedSubIds.size}/${docData.subjective.length} revealed`}
                  />
                </div>
              )}

              {filteredSubjective.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-12 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-900">No subjective questions matched your filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopic('ALL');
                      setSearchQuery('');
                    }}
                    className="inline-flex items-center min-h-[44px] px-2 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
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
                        className="scroll-mt-[136px] xl:scroll-mt-24"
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
                              revealLabel="Reveal Solved Answer"
                              hideLabel="Hide Solved Answer"
                            />
                          )}

                        {isRevealed && item.answer && (
                          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-base text-slate-800 leading-relaxed space-y-1.5">
                            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700">
                              Verified Answer
                            </div>
                            <p className="whitespace-pre-line break-words">{item.answer}</p>
                          </div>
                        )}
                        {isRevealed && !item.answer && (
                          <p className="text-xs text-slate-500 italic">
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
            <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-2">
              <h2 className="text-sm font-bold text-slate-900">
                Additional Reference Notes from {entry.courseCode} PDF
              </h2>
              <div className="space-y-1.5 text-sm sm:text-base text-slate-700 leading-relaxed">
                {docData.extraLines.map((line, i) => (
                  <p key={i} className="break-words">{line}</p>
                ))}
              </div>
            </section>
          )}

          {/* Related Same-Department Midterm Prep Packs */}
          {neighborEntries.length > 0 && (
            <section className="pt-4 space-y-3">
              <h2 className="text-lg font-bold text-slate-950">
                More {coursePrefix} subjects
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {neighborEntries.map((n) => (
                  <a
                    key={n.filename}
                    href={`/midterm-prep/${n.filename}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenMidtermDoc(n.filename);
                    }}
                    className="group p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-semibold text-blue-700 tabular-nums">
                        {n.courseCode} · {n.term === 'finalterm' ? 'Finalterm MCQs' : n.kind === 'mcqs' ? 'Midterm MCQs' : 'Subjective'} · {n.itemCount} Qs
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-700 leading-snug mt-0.5">
                        {n.courseTitle}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          )}
          {/* Past Papers for this course — direct links into the /doc/
              archive. Plain hrefs (no SPA interception) so the links are
              real crawlable anchors and work with JS off. */}
          {pastPaperLinks.length > 0 && (
            <section className="pt-4 space-y-3">
              <h2 className="text-lg font-bold text-slate-950">
                Past Papers for {entry.courseCode}
              </h2>
              <p className="-mt-1 text-xs text-slate-600 leading-relaxed">
                Solved past papers and study files for {entry.courseTitle} from the study library.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pastPaperLinks.map((doc) => (
                  <a
                    key={doc.slug}
                    href={`/doc/${doc.slug}`}
                    className="group p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-semibold text-blue-700 tabular-nums">
                        {entry.courseCode} · Document Page
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-700 leading-snug mt-0.5">
                        {doc.title}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-all shrink-0" />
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
                  className="inline-flex items-center gap-1 min-h-[44px] px-2 text-xs font-semibold text-blue-700 hover:text-blue-900"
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
