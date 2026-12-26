import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight, CalendarCheck, Check, ChevronLeft, ChevronRight, ChevronsLeft,
  ChevronsRight, Clock, Flag, HelpCircle, LayoutDashboard, Play, Printer,
  ListChecks, RotateCcw, Save, Trophy, User, X,
} from 'lucide-react';
import './demo-exam.css';
import { trackExamFinish, trackExamStart } from '../../utils/analytics';
import {
  DEMO_EXAM_AUTOSAVE_MS, DEMO_EXAM_INACTIVITY_MS, DEMO_EXAM_INSTANT_FEEDBACK,
  DEMO_EXAM_MIN_QUESTIONS, DEMO_EXAM_QUESTION_COUNT,
  DEMO_EXAM_RESTORE_MAX_AGE_MS, DEMO_EXAM_SECONDS_PER_QUESTION,
  DEMO_EXAM_WARNING_SECONDS, demoExamGrade,
} from './config';
import {
  resolveDemoPreselect, fetchDemoExamQuestions, fullPoolQuestions,
  loadDemoExamSubjects, sampleQuestions, subjectTermUniqueCount,
  type DemoExamMode, type DemoExamQuestion, type DemoExamSubject,
  type DemoExamTerm,
} from './data';
import {
  DEMO_EXAM_QUESTION_COUNT_TOTAL, DEMO_EXAM_SUBJECT_COUNT,
} from './stats';
import {
  appendHistory, clearProgress, loadHistory, loadRestorableProgress,
  loadStreak, recordStreakFinish, saveProgress,
  type DemoExamHistoryEntry, type DemoExamProgress, type DemoExamStreak,
} from './storage';

type Screen = 'login' | 'select' | 'instructions' | 'exam' | 'results' | 'dashboard';
type ToastKind = 'success' | 'warning' | 'info' | 'danger';
interface Toast { id: number; kind: ToastKind; title: string; message: string }

interface Paper {
  subject: DemoExamSubject;
  term: DemoExamTerm;
  mode: DemoExamMode;
  /** Raw subject+term pool size before duplicate-text removal. */
  poolCount: number;
  questions: DemoExamQuestion[];
}

interface ExamState {
  index: number;
  saved: Record<number, number>;
  pending: Record<number, number>;
  flagged: number[];
  remaining: number;
  qTimes: Record<number, number>;
  qVisits: Record<number, number>;
}

interface ResultSnapshot {
  paper: Paper;
  saved: Record<number, number>;
  flagged: number[];
  qTimes: Record<number, number>;
  qVisits: Record<number, number>;
  timeTakenSeconds: number;
  finishedAt: Date;
  earned: number;
  attempted: number;
}

const fmtClock = (totalSeconds: number) => {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = `${s % 60}`.padStart(2, '0');
  // Full Practice timers run to many hours (1 minute per question).
  return h > 0 ? `${h}:${`${m}`.padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};
/** "28 minutes" for a demo paper; "29h 56m" for a full-pool session. */
const fmtDuration = (minutes: number) =>
  minutes < 60
    ? `${minutes} minute${minutes === 1 ? '' : 's'}`
    : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
/** Display name per mode — one place, used on every screen/report. */
const modeLabel = (mode: DemoExamMode) =>
  mode === 'full' ? 'Full Practice'
    : mode === 'instant' ? 'Instant Feedback'
    : 'Demo Exam';
const escapeHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Summary palette. A full-pool session can hold 1,343+ questions, so the
 * palette lives in a fixed-height box with its own side scrollbar (user
 * order 13 Dec 2026) and renders one page of 200 cells at a time inside
 * it — the page itself never grows with the pool. The current question
 * is auto-scrolled into view inside the box only (never the page), and
 * the component is memoized so the per-second timer tick does not
 * re-render hundreds of buttons. In Instant Feedback mode answered
 * cells turn green/red; in Demo/Full they stay exam-real (attempted /
 * flagged / current only).
 */
const PALETTE_PAGE_SIZE = 200;
const QuestionPalette = React.memo(function QuestionPalette({
  questions, index, saved, flagged, instant, onGo,
}: {
  questions: DemoExamQuestion[];
  index: number;
  saved: Record<number, number>;
  flagged: number[];
  instant: boolean;
  onGo: (i: number) => void;
}) {
  const total = questions.length;
  const pageCount = Math.max(1, Math.ceil(total / PALETTE_PAGE_SIZE));
  const currentPage = Math.floor(index / PALETTE_PAGE_SIZE);
  const [page, setPage] = useState(currentPage);
  useEffect(() => { setPage(currentPage); }, [currentPage]);
  const safePage = Math.min(page, pageCount - 1);
  const start = safePage * PALETTE_PAGE_SIZE;
  const end = Math.min(total, start + PALETTE_PAGE_SIZE);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const currentRef = useRef<HTMLButtonElement | null>(null);
  // Keep the current question visible inside the scroll box on every
  // navigation (Next/Previous/First/Last/palette tap/keyboard). Scrolls
  // the box only — scrollIntoView would also move the page.
  useEffect(() => {
    const box = scrollRef.current;
    const cell = currentRef.current;
    if (!box || !cell) return;
    const boxRect = box.getBoundingClientRect();
    const cellRect = cell.getBoundingClientRect();
    const target = box.scrollTop + (cellRect.top - boxRect.top)
      - box.clientHeight / 2 + cellRect.height / 2;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ top: Math.max(0, target), behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [index, safePage]);
  return (
    <>
      <div ref={scrollRef} className="vu-palette-scroll" tabIndex={0}
        role="region" aria-label={`Question palette, ${total.toLocaleString()} questions. Scroll inside this box for more.`}>
        <div className="vu-palette" role="group" aria-label="Question palette">
          {questions.slice(start, end).map((q, offset) => {
            const i = start + offset;
            const savedOpt = saved[i];
            const isFlagged = flagged.includes(i);
            let cls = 'vu-cell';
            if ((instant || DEMO_EXAM_INSTANT_FEEDBACK) && savedOpt !== undefined) {
              cls += savedOpt === q.correctIndex ? ' is-correct' : ' is-incorrect';
            } else if (isFlagged) cls += ' is-flagged';
            else if (savedOpt !== undefined) cls += ' is-attempted';
            if (i === index) cls += ' is-current';
            const stateLabel = i === index ? 'current'
              : isFlagged ? 'flagged'
              : savedOpt !== undefined
                ? instant
                  ? savedOpt === q.correctIndex ? 'answered correctly' : 'answered incorrectly'
                  : 'attempted'
                : 'unattempted';
            return (
              <button key={i} type="button" className={cls}
                ref={i === index ? currentRef : undefined}
                onClick={() => onGo(i)}
                style={total > 999 ? { fontSize: '0.72rem' } : undefined}
                aria-label={`Question ${i + 1}, ${stateLabel}`}
                aria-current={i === index ? 'true' : undefined}>
                {`${i + 1}`.padStart(2, '0')}
              </button>
            );
          })}
        </div>
      </div>
      {pageCount > 1 && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 8, marginTop: 12,
        }}>
          <button type="button" className="vu-btn vu-btn-grey"
            style={{ minHeight: 44, minWidth: 44, padding: '8px 12px' }}
            disabled={safePage === 0}
            onClick={() => setPage(safePage - 1)}
            aria-label="Previous palette page">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span style={{ flex: 1, textAlign: 'center', fontSize: '0.82rem', fontWeight: 700, color: 'var(--vu-muted)' }}>
            Questions {(start + 1).toLocaleString()}–{end.toLocaleString()} of {total.toLocaleString()}
          </span>
          <button type="button" className="vu-btn vu-btn-grey"
            style={{ minHeight: 44, minWidth: 44, padding: '8px 12px' }}
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage(safePage + 1)}
            aria-label="Next palette page">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
});

export function DemoExamPage({
  preselectSetId,
  onExamRoomChange,
}: {
  preselectSetId?: string | null;
  /** Reports exam-room screens (login/instructions/exam) so the site
   *  shell can hide its header/footer there — real-exam feel, no branding.
   *  null = not mounted yet / unmounted: shell keeps chrome hidden on the
   *  demo route until a shell screen (select/results/dashboard) reports
   *  false, so the header/footer never flash during lazy loading. */
  onExamRoomChange?: (inExamRoom: boolean | null) => void;
}) {
  const preselect = resolveDemoPreselect(preselectSetId);

  const [screen, setScreen] = useState<Screen>('login');
  const inExamRoom = screen === 'login' || screen === 'instructions' || screen === 'exam';
  const onExamRoomChangeRef = useRef(onExamRoomChange);
  onExamRoomChangeRef.current = onExamRoomChange;
  useEffect(() => {
    onExamRoomChangeRef.current?.(inExamRoom);
  }, [inExamRoom]);
  useEffect(
    () => () => {
      onExamRoomChangeRef.current?.(null);
    },
    [],
  );
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);
  const [username, setUsername] = useState('GUEST');
  const [password, setPassword] = useState('demo'); // prefilled demo value — never a real VU password (P1-9)
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginTime, setLoginTime] = useState('');
  const [term, setTerm] = useState<DemoExamTerm>(preselect?.term || 'midterm');
  const [mode, setMode] = useState<DemoExamMode>('demo');
  const [search, setSearch] = useState('');
  const [selectedCode, setSelectedCode] = useState<string>(preselect?.courseCode || '');
  const [proceeding, setProceeding] = useState(false);
  const [retaking, setRetaking] = useState(false);
  const [paper, setPaper] = useState<Paper | null>(null);
  const [paperStartTime, setPaperStartTime] = useState('');
  const [confirmInstructions, setConfirmInstructions] = useState(false);
  const [exam, setExam] = useState<ExamState | null>(null);
  const [result, setResult] = useState<ResultSnapshot | null>(null);
  const [history, setHistory] = useState<DemoExamHistoryEntry[]>([]);
  const [streak, setStreak] = useState<DemoExamStreak>({ current: 0, best: 0, lastActiveDate: '' });
  const [reviewFilter, setReviewFilter] = useState<'all' | 'correct' | 'incorrect' | 'unattempted'>('all');
  const [reviewLimit, setReviewLimit] = useState(100);
  const [dashboardLimit, setDashboardLimit] = useState(20);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  // Phone-only Summary bottom-sheet (desktop summary rail is always visible).
  const [showSummary, setShowSummary] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [savedFlash, setSavedFlash] = useState(false);
  const [autosavePill, setAutosavePill] = useState(false);
  const [restorable, setRestorable] = useState<DemoExamProgress | null>(null);
  const [logoOk, setLogoOk] = useState({ vu: true, exams: true });

  const endAtRef = useRef(0);
  const startedAtRef = useRef(0);
  const lastActivityRef = useRef(Date.now());
  const warningsFiredRef = useRef<Set<number>>(new Set());
  const finishedRef = useRef(false);
  const screenRef = useRef<Screen>('login');
  const saveFailedRef = useRef(false);
  const saveWarnedRef = useRef(false);
  const questionSinceRef = useRef(Date.now());
  const examRef = useRef<ExamState | null>(null);
  const paperRef = useRef<Paper | null>(null);
  examRef.current = exam;
  paperRef.current = paper;
  screenRef.current = screen;

  const [subjects, setSubjects] = useState<DemoExamSubject[]>([]);
  const [subjectsError, setSubjectsError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadDemoExamSubjects()
      .then((list) => { if (!cancelled) setSubjects(list); })
      .catch(() => { if (!cancelled) setSubjectsError(true); });
    return () => { cancelled = true; };
  }, []);
  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) => s.courseCode.toLowerCase().includes(q) || s.courseTitle.toLowerCase().includes(q),
    );
  }, [subjects, search]);
  const selectedSubject = useMemo(
    () => subjects.find((s) => s.courseCode === selectedCode),
    [subjects, selectedCode],
  );
  const selectedInFiltered = filteredSubjects.some((s) => s.courseCode === selectedCode);

  useEffect(() => {
    setRestorable(loadRestorableProgress());
    setHistory(loadHistory());
    setStreak(loadStreak());
  }, []);

  useEffect(() => {
    if (subjects.length && !selectedCode) {
      setSelectedCode(subjects[0].courseCode);
    }
  }, [subjects, selectedCode]);

  const toast = useCallback((kind: ToastKind, title: string, message: string) => {
    const id = Date.now() + Math.random();
    const cap = screenRef.current === 'exam' ? 2 : 4;
    setToasts((t) => [...t.slice(-(cap - 1)), { id, kind, title, message }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);

  /* ---------------- login / select / instructions ---------------- */

  const handleLogin = () => {
    const name = username.trim() || 'GUEST';
    setUsername(name);
    setLoggingIn(true);
    window.setTimeout(() => {
      setLoggingIn(false);
      setLoginTime(new Date().toLocaleTimeString());
      try {
        window.sessionStorage.setItem('mihora_demo_exam_username', name);
      } catch { /* ignore */ }
      toast('success', 'Login Successful', `Welcome, ${name}!`);
      setScreen('select');
    }, 600);
  };

  const handleProceed = async () => {
    if (!selectedInFiltered) return;
    const subject = subjects.find((s) => s.courseCode === selectedCode);
    if (!subject) { setShowComingSoon(true); return; }
    setProceeding(true);
    try {
      const usable = await fetchDemoExamQuestions(subject, term);
      if (usable.length < DEMO_EXAM_MIN_QUESTIONS) {
        setShowComingSoon(true);
        return;
      }
      setPaper({
        subject,
        term,
        mode,
        poolCount: usable.length,
        questions: mode === 'demo' ? sampleQuestions(usable) : fullPoolQuestions(usable),
      });
      setPaperStartTime(new Date().toLocaleTimeString());
      setConfirmInstructions(false);
      setScreen('instructions');
    } catch {
      toast('danger', 'Could Not Load Questions', 'Please check your connection and try again.');
    } finally {
      setProceeding(false);
    }
  };

  const persistProgress = useCallback((state: ExamState, p: Paper): boolean => {
    const ok = saveProgress({
      username,
      courseCode: p.subject.courseCode,
      courseTitle: p.subject.courseTitle,
      term: p.term,
      mode: p.mode,
      questions: p.questions,
      currentIndex: state.index,
      savedAnswers: state.saved,
      pendingAnswers: state.pending,
      flagged: state.flagged,
      remainingSeconds: state.remaining,
      startedAt: startedAtRef.current,
      loginTime,
      questionTimes: state.qTimes,
      questionVisits: state.qVisits,
      savedAt: Date.now(),
    });
    saveFailedRef.current = !ok;
    if (!ok && !saveWarnedRef.current) {
      saveWarnedRef.current = true;
      toast('warning', 'Progress Not Saved',
        'This device could not save your progress (storage full or blocked). Keep this tab open to avoid losing your answers.');
    }
    if (ok) saveWarnedRef.current = false;
    return ok;
  }, [username, loginTime, toast]);

  const beginExam = (p: Paper, initial: ExamState, startedAt: number) => {
    finishedRef.current = false;
    saveFailedRef.current = false;
    saveWarnedRef.current = false;
    warningsFiredRef.current = new Set(
      DEMO_EXAM_WARNING_SECONDS.filter((w) => initial.remaining <= w),
    );
    startedAtRef.current = startedAt;
    // Instant Feedback has no countdown: `remaining` counts UP as elapsed
    // seconds, so endAtRef holds the virtual start epoch instead.
    endAtRef.current = p.mode === 'instant'
      ? Date.now() - initial.remaining * 1000
      : Date.now() + initial.remaining * 1000;
    lastActivityRef.current = Date.now();
    questionSinceRef.current = Date.now();
    setPaper(p);
    setExam(initial);
    // This attempt supersedes any previously saved one: drop the stale
    // banner state so it cannot resurrect on return to Select.
    setRestorable(null);
    setShowFinishModal(false);
    setConfirmFinish(false);
    setScreen('exam');
  };

  const startExam = () => {
    if (!paper) return;
    trackExamStart(paper.mode, paper.subject.courseCode);
    const total = paper.questions.length * DEMO_EXAM_SECONDS_PER_QUESTION;
    beginExam(paper, {
      index: 0, saved: {}, pending: {}, flagged: [],
      remaining: paper.mode === 'instant' ? 0 : total,
      qTimes: {}, qVisits: { 0: 1 },
    }, Date.now());
    toast('info',
      paper.mode === 'instant' ? 'Instant Feedback Started' : 'Exam Started',
      paper.mode === 'instant'
        ? 'Tap an option — right or wrong shows immediately. No timer pressure.'
        : 'Good luck! Your progress will be auto-saved.');
  };

  const resumeExam = () => {
    if (!restorable) return;
    const subject = subjects.find(
      (s) => s.courseCode.toUpperCase() === restorable.courseCode.toUpperCase(),
    ) || {
      courseCode: restorable.courseCode,
      courseTitle: restorable.courseTitle,
      midCount: 0,
      finalCount: 0,
      midCutUnit: null,
      midUniqueCount: 0,
      finalUniqueCount: 0,
    };
    setUsername(restorable.username || 'GUEST');
    setLoginTime(restorable.loginTime || new Date().toLocaleTimeString());
    setRestorable(null);
    beginExam(
      {
        subject,
        term: restorable.term,
        mode: restorable.mode || 'demo',
        poolCount: restorable.questions.length,
        questions: restorable.questions,
      },
      {
        index: Math.min(restorable.currentIndex, restorable.questions.length - 1),
        saved: restorable.savedAnswers || {},
        pending: restorable.pendingAnswers || {},
        flagged: restorable.flagged || [],
        remaining: restorable.remainingSeconds,
        qTimes: restorable.questionTimes || {},
        qVisits: restorable.questionVisits || {},
      },
      restorable.startedAt || Date.now(),
    );
    toast('success', 'Exam Resumed', 'Your saved progress has been restored.');
  };

  /* ---------------- exam mechanics ---------------- */

  const accumulateQuestionTime = useCallback((state: ExamState): ExamState => {
    const now = Date.now();
    const spent = Math.round((now - questionSinceRef.current) / 1000);
    questionSinceRef.current = now;
    if (spent <= 0) return state;
    return {
      ...state,
      qTimes: { ...state.qTimes, [state.index]: (state.qTimes[state.index] || 0) + spent },
    };
  }, []);

  const finishExam = useCallback((reason: 'manual' | 'timeout' | 'inactivity') => {
    if (finishedRef.current) return;
    const p = paperRef.current;
    const state = examRef.current;
    if (!p || !state) return;
    finishedRef.current = true;
    const finalState = accumulateQuestionTime(state);
    const earned = p.questions.reduce(
      (acc, q, i) => acc + (finalState.saved[i] === q.correctIndex ? 1 : 0), 0,
    );
    const attempted = Object.keys(finalState.saved).length;
    trackExamFinish(p.mode, p.subject.courseCode, attempted, p.questions.length);
    const totalSeconds = p.questions.length * DEMO_EXAM_SECONDS_PER_QUESTION;
    const snap: ResultSnapshot = {
      paper: p,
      saved: finalState.saved,
      flagged: finalState.flagged,
      qTimes: finalState.qTimes,
      qVisits: finalState.qVisits,
      timeTakenSeconds: p.mode === 'instant'
        ? Math.max(0, finalState.remaining)
        : Math.max(0, totalSeconds - finalState.remaining),
      finishedAt: new Date(),
      earned,
      attempted,
    };
    setResult(snap);
    setReviewFilter('all');
    setReviewLimit(100);
    setShowFinishModal(false);
    clearProgress();
    setRestorable(null);
    setHistory(appendHistory({
      username,
      courseCode: p.subject.courseCode,
      courseTitle: p.subject.courseTitle,
      term: p.term,
      mode: p.mode,
      date: snap.finishedAt.toISOString(),
      earned,
      total: p.questions.length,
      percentage: Math.round((earned / p.questions.length) * 100),
      attempted,
      timeSeconds: snap.timeTakenSeconds,
    }));
    setStreak(recordStreakFinish(snap.finishedAt));
    setScreen('results');
    toast('success', p.mode === 'instant' ? 'Session Completed' : 'Exam Completed',
      reason === 'timeout' ? 'Time is up — your exam has been submitted.'
        : reason === 'inactivity' ? 'Submitted after 15 minutes of inactivity.'
        : p.mode === 'instant'
          ? 'Your Instant Feedback session is complete — review below.'
          : 'Your exam has been submitted successfully!');
  }, [accumulateQuestionTime, toast, username]);

  // Countdown + warnings + inactivity + auto-save while the exam runs.
  useEffect(() => {
    if (screen !== 'exam') return;
    const tick = window.setInterval(() => {
      const state = examRef.current;
      if (!state || finishedRef.current) return;
      const instant = paperRef.current?.mode === 'instant';
      const remaining = instant
        ? Math.max(0, Math.floor((Date.now() - endAtRef.current) / 1000))
        : Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000));
      if (remaining !== state.remaining) {
        setExam({ ...state, remaining });
        for (const w of instant ? [] : DEMO_EXAM_WARNING_SECONDS) {
          if (remaining <= w && !warningsFiredRef.current.has(w)) {
            warningsFiredRef.current.add(w);
            toast(w === 300 ? 'warning' : 'danger',
              w === 300 ? 'Time Warning' : w === 60 ? 'Final Warning' : 'Almost Time!',
              w === 300 ? '5 minutes remaining!' : w === 60 ? '1 minute remaining!' : '30 seconds remaining!');
          }
        }
      }
      if (!instant && Date.now() - lastActivityRef.current > DEMO_EXAM_INACTIVITY_MS) {
        toast('danger', 'Exam Ended', '15 minutes of inactivity detected. Submitting your exam.');
        finishExam('inactivity');
        return;
      }
      if (!instant && remaining <= 0) {
        toast('info', 'Time Up!', 'Exam time has ended. Submitting your answers...');
        finishExam('timeout');
      }
    }, 500);
    const autosave = window.setInterval(() => {
      const state = examRef.current;
      const p = paperRef.current;
      if (state && p && !finishedRef.current) {
        if (persistProgress(state, p)) {
          setAutosavePill(true);
          window.setTimeout(() => setAutosavePill(false), 2000);
        } else {
          setAutosavePill(false);
        }
      }
    }, DEMO_EXAM_AUTOSAVE_MS);
    const activity = () => { lastActivityRef.current = Date.now(); };
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'] as const;
    events.forEach((e) => window.addEventListener(e, activity, { passive: true }));
    const guard = (e: BeforeUnloadEvent) => {
      if (finishedRef.current) return;
      const state = examRef.current;
      const p = paperRef.current;
      // Autosave makes leaving safe: persist synchronously now and only
      // warn when that save actually fails (progress would be lost).
      const saved = state && p ? persistProgress(state, p) : !saveFailedRef.current;
      if (!saved) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', guard);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(autosave);
      events.forEach((e) => window.removeEventListener(e, activity));
      window.removeEventListener('beforeunload', guard);
    };
  }, [screen, finishExam, persistProgress, toast]);

  const goToQuestion = useCallback((nextIndex: number) => {
    setExam((state) => {
      if (!state || !paperRef.current) return state;
      const clamped = Math.max(0, Math.min(paperRef.current.questions.length - 1, nextIndex));
      if (clamped === state.index) return state;
      const timed = accumulateQuestionTime(state);
      return {
        ...timed,
        index: clamped,
        qVisits: { ...timed.qVisits, [clamped]: (timed.qVisits[clamped] || 0) + 1 },
      };
    });
  }, [accumulateQuestionTime]);

  const stageAnswer = useCallback((optionIndex: number) => {
    const p = paperRef.current;
    const state = examRef.current;
    if (p?.mode === 'instant' && state) {
      // Instant Feedback: a tap commits AND locks the answer at once —
      // right/wrong is revealed immediately and cannot be changed.
      if (state.saved[state.index] !== undefined) return;
      const next: ExamState = {
        ...state,
        saved: { ...state.saved, [state.index]: optionIndex },
        pending: { ...state.pending, [state.index]: optionIndex },
      };
      setExam(next);
      persistProgress(next, p);
      return;
    }
    setExam((s) => s && {
      ...s,
      pending: { ...s.pending, [s.index]: optionIndex },
    });
  }, [persistProgress]);

  const saveAnswer = useCallback(() => {
    const state = examRef.current;
    const p = paperRef.current;
    if (!state || !p || p.mode === 'instant') return;
    const staged = state.pending[state.index];
    if (staged === undefined) {
      toast('warning', 'No Selection', 'Please select an option before saving.');
      return;
    }
    const next: ExamState = {
      ...state,
      saved: { ...state.saved, [state.index]: staged },
    };
    setExam(next);
    persistProgress(next, p);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2000);
  }, [persistProgress, toast]);

  const toggleFlag = useCallback(() => {
    setExam((state) => {
      if (!state) return state;
      const flagged = state.flagged.includes(state.index)
        ? state.flagged.filter((i) => i !== state.index)
        : [...state.flagged, state.index];
      return { ...state, flagged };
    });
  }, []);

  // Keyboard: 1-4 stage (instant: answer + lock), F flag, S save
  // (demo/full only), arrows navigate, Esc closes modal.
  useEffect(() => {
    if (screen !== 'exam') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'text')) return;
      const state = examRef.current;
      if (!state) return;
      if (showFinishModal || showHelp || showComingSoon) return;
      if (e.key >= '1' && e.key <= '4') {
        const opt = Number(e.key) - 1;
        const q = paperRef.current?.questions[state.index];
        if (q && opt < q.options.length) { e.preventDefault(); stageAnswer(opt); }
      } else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFlag(); }
      else if (e.key === 's' || e.key === 'S') { e.preventDefault(); saveAnswer(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goToQuestion(state.index - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goToQuestion(state.index + 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, showFinishModal, showHelp, showComingSoon, stageAnswer, toggleFlag, saveAnswer, goToQuestion]);

  // Esc closes ALL modals, on every screen (shell help included).
  useEffect(() => {
    if (!showFinishModal && !showHelp && !showComingSoon) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowFinishModal(false);
        setShowHelp(false);
        setShowComingSoon(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showFinishModal, showHelp, showComingSoon]);

  useEffect(() => {
    if (screen === 'dashboard') setDashboardLimit(20);
  }, [screen]);

  const saveAndExit = () => {
    const state = examRef.current;
    const p = paperRef.current;
    if (!state || !p) { setScreen('select'); return; }
    const alreadyWarned = saveWarnedRef.current;
    if (!persistProgress(state, p)) {
      // Stay in the exam rather than lose answers; persistProgress has
      // already toasted once unless that warning fired earlier.
      if (alreadyWarned) {
        toast('danger', 'Could Not Save',
          'Your progress still cannot be saved on this device, so you have not been taken out of the exam.');
      }
      return;
    }
    setRestorable(loadRestorableProgress());
    setScreen('select');
    toast('success', 'Progress Saved', 'Resume this exam any time from the banner above.');
  };

  /**
   * Discard the saved attempt. One click, no window.confirm: the native
   * dialog was the trap — when the browser suppresses it (or it is
   * dismissed), confirm() returns false and the banner simply never
   * cleared, however many times Discard was tapped. Clearing is
   * verified in storage, the banner state drops immediately, and the
   * stale exam/paper state is dropped too so no pending autosave or
   * beforeunload guard can re-persist the discarded attempt
   * (finishedRef blocks both; beginExam resets it for the next exam).
   */
  const discardSavedExam = () => {
    const cleared = clearProgress();
    setRestorable(null);
    setExam(null);
    setPaper(null);
    finishedRef.current = true;
    if (cleared) {
      toast('success', 'Saved Exam Discarded',
        'Your saved progress on this device has been cleared.');
    } else {
      // Storage refused the removal: restore the banner truthfully
      // rather than pretend the saved exam is gone.
      setRestorable(loadRestorableProgress());
      toast('danger', 'Could Not Discard',
        'This device would not clear the saved exam (storage blocked). It is still saved — try again, or clear this site\'s storage in your browser settings.');
    }
  };

  const retakeSameSubject = async () => {
    if (!result || retaking) return;
    const { subject, term: retakeTerm, mode: retakeMode } = result.paper;
    setRetaking(true);
    try {
      const usable = await fetchDemoExamQuestions(subject, retakeTerm);
      if (usable.length < DEMO_EXAM_MIN_QUESTIONS) {
        setShowComingSoon(true);
        return;
      }
      setSelectedCode(subject.courseCode);
      setTerm(retakeTerm);
      setMode(retakeMode);
      setPaper({
        subject,
        term: retakeTerm,
        mode: retakeMode,
        poolCount: usable.length,
        questions: retakeMode === 'demo' ? sampleQuestions(usable) : fullPoolQuestions(usable),
      });
      setPaperStartTime(new Date().toLocaleTimeString());
      setConfirmInstructions(false);
      setExam(null);
      setResult(null);
      setScreen('instructions');
    } catch {
      toast('danger', 'Could Not Load Questions', 'Please check your connection and try again.');
    } finally {
      setRetaking(false);
    }
  };

  const takeAnotherExam = () => {
    setResult(null);
    setExam(null);
    setPaper(null);
    setScreen('select');
  };

  const printResults = () => {
    if (!result) return;
    const { paper: p } = result;
    const pct = Math.round((result.earned / p.questions.length) * 100);
    const rows = p.questions.map((q, i) => {
      const mine = result.saved[i];
      const status = mine === undefined ? 'Not attempted' : mine === q.correctIndex ? 'Correct' : 'Incorrect';
      return `<div style="border:1px solid #ddd;border-radius:8px;padding:12px;margin:10px 0">
        <strong>Question ${i + 1}:</strong> ${escapeHtml(q.question)}<br>
        <strong>Your Answer:</strong> ${mine === undefined ? 'Not attempted' : escapeHtml(q.options[mine])}<br>
        <strong>Correct Answer:</strong> ${escapeHtml(q.options[q.correctIndex])}<br>
        <em>${status}</em></div>`;
    }).join('');
    const win = window.open('', '_blank', 'width=800,height=600');
    if (!win) { toast('warning', 'Print Blocked', 'Please allow pop-ups to print your results.'); return; }
    win.document.write(`<!doctype html><html><head><title>Demo Exam Results</title>
      <style>body{font-family:Arial,sans-serif;margin:0.5in;color:#212529}h1{color:#1f4ea2;margin-bottom:0}
      .tag{color:#1ea43a;font-weight:bold}</style></head><body>
      <h1>Virtual University</h1><div class="tag">Distance Learning University</div>
      <h2>Practice Demo Exam Results Report</h2>
      <p>${escapeHtml(p.subject.courseCode)} – ${escapeHtml(p.subject.courseTitle)}<br>
      Student: ${escapeHtml(username)} (Practice Mode)<br>
      Test Type: ${p.term === 'midterm' ? 'Mid' : 'Final'} Term ${p.mode === 'full' ? 'Full Practice (all MCQs)' : p.mode === 'instant' ? 'Instant Feedback (all MCQs)' : 'Demo Exam'}<br>
      Score: ${result.earned}/${p.questions.length} (${pct}%) · Grade ${demoExamGrade(pct).grade}<br>
      Generated: ${result.finishedAt.toLocaleString()}</p>${rows}
      <p><em>Practice demo exam on study.mihora.tech — not affiliated with Virtual University.</em></p>
      </body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  /* ---------------- shared bits ---------------- */

  const vuHeader = (
    <div className="vu-wordmark" style={{ marginBottom: 18 }}>
      {logoOk.vu && (
        <img src="/demo-exam/vulogo.png" alt="" aria-hidden="true"
          onError={() => setLogoOk((s) => ({ ...s, vu: false }))} />
      )}
      <div>
        <div className="vu-uni">Virtual University</div>
        <div className="vu-tagline">Distance Learning University</div>
      </div>
      <div className="vu-exams-logo">
        {logoOk.exams ? (
          <img src="/demo-exam/examslogo.png" alt="VUTES"
            onError={() => setLogoOk((s) => ({ ...s, exams: false }))} />
        ) : (
          <>
            <div className="vu-vutes-text">vu<span>tes</span></div>
            <div className="vu-vutes-sub">Online Examination System</div>
          </>
        )}
      </div>
    </div>
  );

  const attemptedCount = exam ? Object.keys(exam.saved).length : 0;

  return (
    <div className={inExamRoom ? 'mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-2 py-3 sm:px-4 sm:py-4' : 'mx-auto w-full max-w-7xl px-3 py-6 sm:px-4'}>
      {/* MIHORA shell header — hidden inside the exam room; sr-only h1 keeps one heading in the document */}
      {inExamRoom && (
        <h1 className="sr-only">VU Demo Exam — Practice MCQs Like a VUTES Paper (Unofficial Demo)</h1>
      )}
      {!inExamRoom && (
      <header className="demo-shell-head mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1D4ED8] dark:text-sky-300">
            MIHORA VU · Demo Exam
          </p>
          <h1 className="demo-shell-title mt-1 break-words text-[26px] font-black leading-tight text-slate-950 dark:text-white sm:text-4xl">
            VU Demo Exam — Practice MCQs Like a VUTES Paper (Unofficial Demo)
          </h1>
          <p className="demo-shell-intro mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Sit a timed 28-question paper in the same screens as the real VU exam
            software — login, conduct instructions, summary palette, Save and Flag —
            sampled fresh from {DEMO_EXAM_SUBJECT_COUNT.toLocaleString()} subjects
            ({DEMO_EXAM_QUESTION_COUNT_TOTAL.toLocaleString()} MCQs). Preparing for
            mids or finals? Choose <strong>Full Practice</strong> and get every
            single MCQ of your subject — sab ke sab, nothing held back. Or pick{' '}
            <strong>Instant Feedback</strong>: tap an option and see right or
            wrong immediately. Free, no sign-up.
          </p>
        </div>
        <button type="button" onClick={() => setShowHelp(true)}
          className="demo-shell-help inline-flex min-h-[48px] items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 hover:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          aria-label="Keyboard shortcuts and help">
          <HelpCircle className="h-4 w-4" /> Help
        </button>
      </header>
      )}

      {restorable && (screen === 'login' || screen === 'select') && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/40" role="alert">
          <p className="min-w-0 break-words text-sm font-semibold text-amber-900 dark:text-amber-100">
            You have an unfinished {restorable.courseCode}{' '}
            {restorable.term === 'midterm' ? 'Mid Term' : 'Final Term'}{' '}
            {modeLabel(restorable.mode || 'demo')} (
            {restorable.questions.length.toLocaleString()} MCQs,{' '}
            {restorable.mode === 'instant'
              ? `${Object.keys(restorable.savedAnswers || {}).length} answered`
              : `${fmtClock(restorable.remainingSeconds)} left, ${Object.keys(restorable.savedAnswers || {}).length} saved`}
            ). Saved only on this device; it expires{' '}
            {Math.round(DEMO_EXAM_RESTORE_MAX_AGE_MS / 3600000)} hours after it
            was last saved. Resume it?
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={resumeExam}
              className="min-h-[48px] flex-1 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 sm:flex-none text-sm font-bold text-white">
              Resume Exam
            </button>
            <button type="button" onClick={discardSavedExam}
              className="min-h-[48px] flex-1 whitespace-nowrap rounded-lg border border-amber-400 px-4 sm:flex-none text-sm font-bold text-amber-900 dark:text-amber-100">
              Discard
            </button>
          </div>
        </div>
      )}

      {/* ---------- Screen 1: Login (VUTES room) ---------- */}
      {screen === 'login' && (
        <section className="vutes-room" aria-label="Demo exam login">
          {vuHeader}
          <button type="button" className="vu-back-link" onClick={() => setScreen('select')}>
            ← Back to subjects
          </button>
          <div className="vu-card" style={{ maxWidth: 500, margin: '10px auto 6px' }}>
            <div className="vu-strip vu-strip-pad" style={{ padding: '18px 25px', fontSize: '1.2rem' }}>
              Login Here
            </div>
            <form className="vu-card-pad" style={{ padding: '28px 25px' }}
              onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
              <label htmlFor="demo-exam-username" className="vu-field-label">Username</label>
              <input id="demo-exam-username" className="vu-input" type="text"
                value={username} onChange={(e) => setUsername(e.target.value)}
                placeholder="GUEST" autoComplete="username" style={{ marginBottom: 16 }} />
              <label htmlFor="demo-exam-password" className="vu-field-label">Demo password (prefilled)</label>
              <input id="demo-exam-password" className="vu-input" type="password"
                value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="anything" autoComplete="off" style={{ marginBottom: 14 }} />
              <p role="note" style={{
                marginBottom: 16, padding: '10px 12px', borderRadius: 8,
                background: 'var(--vu-panel)', border: '1px solid var(--vu-border)',
                fontSize: '0.88rem', fontWeight: 700, lineHeight: 1.5, textAlign: 'center',
              }}>
                Unofficial demo — this is not VUTES and not Virtual University. The password is prefilled with a demo value; never enter your real VU password here. Nothing is sent anywhere.
              </p>
              <button type="submit" className="vu-btn vu-btn-purple" disabled={loggingIn}
                style={{ width: '100%', padding: 15, fontSize: '1rem' }}>
                <CalendarCheck className="h-5 w-5" />
                {loggingIn ? 'Logging in...' : 'Login'}
              </button>
              <p style={{ marginTop: 14, fontSize: '0.85rem', color: 'var(--vu-muted)', textAlign: 'center' }}>
                Demo login — any username and password works, just like the VU demo.
              </p>
            </form>
          </div>
        </section>
      )}

      {/* ---------- Screen 2: Select Subject (MIHORA shell) ---------- */}
      {screen === 'select' && (
        <section aria-label="Select subject" data-demo-select="true"
          className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0A1328] sm:p-8">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-2xl font-black text-slate-950 dark:text-white">Select Subject</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Welcome, <strong>{username}</strong>. Choose the subject to begin:
            </p>
            <label htmlFor="demo-exam-search" className="mt-5 block text-sm font-extrabold text-slate-950 dark:text-white">Search subject code or title</label>
            <input id="demo-exam-search" type="search" value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subject code..."
              className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-slate-200 bg-white px-4 text-[16px] text-slate-900 sm:text-[15px] outline-none focus:border-[#6b39c6] focus:ring-4 focus:ring-[#6b39c6]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <label htmlFor="demo-exam-subject" className="mt-4 block text-sm font-extrabold text-slate-950 dark:text-white">Subject</label>
            <select id="demo-exam-subject" value={selectedInFiltered ? selectedCode : ''}
              disabled={subjects.length === 0} aria-busy={subjects.length === 0 && !subjectsError}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-slate-200 bg-white px-4 text-[16px] text-slate-900 sm:text-[15px] outline-none focus:border-[#6b39c6] focus:ring-4 focus:ring-[#6b39c6]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              {subjects.length === 0 && (
                <option value="">
                  {subjectsError ? 'Could not load subjects — check your connection' : 'Loading subjects...'}
                </option>
              )}
              {subjects.length > 0 && filteredSubjects.length === 0 && (
                <option value="">No subject matches your search</option>
              )}
              {subjects.length > 0 && filteredSubjects.length > 0 && !selectedInFiltered && (
                <option value="">Select a subject</option>
              )}
              {filteredSubjects.map((s) => (
                <option key={s.courseCode} value={s.courseCode}>
                  {s.courseCode} – {s.courseTitle} ({subjectTermUniqueCount(s, term).toLocaleString()} MCQs)
                </option>
              ))}
            </select>
            {subjects.length > 0 && !selectedInFiltered && (
              <p className="mt-2 text-sm font-bold text-amber-700 dark:text-amber-300" aria-live="polite">
                Select a subject
              </p>
            )}
            <fieldset className="mt-5">
              <legend className="text-sm font-extrabold text-slate-950 dark:text-white">Exam type</legend>
              <div className="flex flex-wrap gap-3">
                {(['midterm', 'finalterm'] as DemoExamTerm[]).map((t) => (
                  <label key={t}
                    className={`vu-radio-card inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border-2 px-4 text-sm font-bold ${
                      term === t
                        ? 'border-[#6b39c6] bg-[#6b39c6]/10 text-slate-950 dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#6b39c6] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}>
                    <input type="radio" name="demo-exam-term" value={t} checked={term === t}
                      onChange={() => setTerm(t)} className="h-5 w-5 shrink-0 accent-[#6b39c6]" />
                    {t === 'midterm' ? 'Mid Term' : 'Final Term'}
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Mid Term follows the Fall 2026 midterm syllabus where known
              (otherwise the first half of lectures); Final Term covers the
              remaining lectures.
            </p>
            <fieldset className="mt-5">
              <legend className="text-sm font-extrabold text-slate-950 dark:text-white">
                Choose your paper
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <label
                  className={`vu-radio-card block min-h-[44px] cursor-pointer rounded-2xl border-2 p-4 ${
                    mode === 'demo'
                      ? 'border-[#6b39c6] bg-[#6b39c6]/10'
                      : 'border-slate-200 bg-slate-50 hover:border-[#6b39c6] dark:border-slate-700 dark:bg-slate-900'
                  }`}>
                  <span className="flex items-center gap-2">
                    <input type="radio" name="demo-exam-mode" value="demo" checked={mode === 'demo'}
                      onChange={() => setMode('demo')} className="h-5 w-5 shrink-0 accent-[#6b39c6]" />
                    <span className="font-black text-slate-950 dark:text-white">Demo Exam</span>
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {DEMO_EXAM_QUESTION_COUNT} MCQs · {DEMO_EXAM_QUESTION_COUNT} minutes —
                    the real VU paper pattern, sampled fresh every attempt.
                  </span>
                </label>
                <label
                  className={`vu-radio-card block min-h-[44px] cursor-pointer rounded-2xl border-2 p-4 ${
                    mode === 'full'
                      ? 'border-[#6b39c6] bg-[#6b39c6]/10'
                      : 'border-slate-200 bg-slate-50 hover:border-[#6b39c6] dark:border-slate-700 dark:bg-slate-900'
                  }`}>
                  <span className="flex items-center gap-2">
                    <input type="radio" name="demo-exam-mode" value="full" checked={mode === 'full'}
                      onChange={() => setMode('full')} className="h-5 w-5 shrink-0 accent-[#6b39c6]" />
                    <span className="font-black text-slate-950 dark:text-white">
                      Full Practice —{' '}
                      {selectedSubject
                        ? `${subjectTermUniqueCount(selectedSubject, term).toLocaleString()} MCQs`
                        : 'All MCQs'}
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-slate-600 dark:text-slate-300">
                    Sab ke sab — every MCQ of{' '}
                    {selectedSubject ? selectedSubject.courseCode : 'your subject'}{' '}
                    {term === 'midterm' ? 'Mid Term' : 'Final Term'} in one session,
                    lecture by lecture. 1 minute per question; pause by closing
                    the tab and resume later.
                  </span>
                </label>
                <label
                  className={`vu-radio-card block min-h-[44px] cursor-pointer rounded-2xl border-2 p-4 sm:col-span-2 ${
                    mode === 'instant'
                      ? 'border-[#6b39c6] bg-[#6b39c6]/10'
                      : 'border-slate-200 bg-slate-50 hover:border-[#6b39c6] dark:border-slate-700 dark:bg-slate-900'
                  }`}>
                  <span className="flex items-center gap-2">
                    <input type="radio" name="demo-exam-mode" value="instant" checked={mode === 'instant'}
                      onChange={() => setMode('instant')} className="h-5 w-5 shrink-0 accent-[#6b39c6]" />
                    <span className="font-black text-slate-950 dark:text-white">
                      Instant Feedback —{' '}
                      {selectedSubject
                        ? `${subjectTermUniqueCount(selectedSubject, term).toLocaleString()} MCQs`
                        : 'All MCQs'}
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-slate-600 dark:text-slate-300">
                    Tap an option and pata chal jayega — right or wrong shows
                    immediately, with the correct answer revealed. Every MCQ of{' '}
                    {selectedSubject ? selectedSubject.courseCode : 'your subject'}{' '}
                    {term === 'midterm' ? 'Mid Term' : 'Final Term'}, lecture by
                    lecture, running score on screen, and no countdown — learn
                    at your own pace. Tapped answers lock, so choose carefully.
                  </span>
                </label>
              </div>
            </fieldset>
            <button type="button" onClick={handleProceed} disabled={proceeding || !selectedCode || !selectedInFiltered || subjects.length === 0}
              className="demo-proceed mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1f4ea2] to-[#20c0cd] text-base font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60">
              {proceeding ? 'Loading questions...' : 'Proceed'} <ArrowRight className="h-5 w-5" />
            </button>
            <button type="button"
              onClick={() => { setHistory(loadHistory()); setStreak(loadStreak()); setScreen('dashboard'); }}
              className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:border-[#1D4ED8] dark:border-slate-700 dark:text-slate-200">
              <LayoutDashboard className="h-4 w-4" /> View Dashboard
            </button>
          </div>
        </section>
      )}

      {/* ---------- Screen 3: Conduct Instructions (VUTES room) ---------- */}
      {screen === 'instructions' && paper && (
        <section className="vutes-room" aria-label="Conduct instructions">
          {vuHeader}
          <button type="button" className="vu-back-link" onClick={() => setScreen('select')}>
            ← Back to subjects
          </button>
          <div className="vu-card" style={{ maxWidth: 620, margin: '6px auto' }}>
            <div className="vu-strip vu-strip-pad" style={{ padding: '16px 25px', fontSize: '1.25rem', textAlign: 'center' }}>
              Conduct Instructions
            </div>
            <div className="vu-card-pad" style={{ padding: 28 }}>
              <p style={{ fontSize: '1rem' }}><strong>Paper Start Time:</strong> {paperStartTime}</p>
              <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
                {paper.mode === 'instant' ? (
                  <div className="vu-timer-circle vu-timer-lg vu-timer-long" aria-label="No countdown timer in Instant Feedback mode">
                    No timer
                  </div>
                ) : (
                  <div className={`vu-timer-circle vu-timer-lg${paper.questions.length >= 60 ? ' vu-timer-long' : ''}`} aria-label={`Total time ${fmtClock(paper.questions.length * DEMO_EXAM_SECONDS_PER_QUESTION)}`}>
                    {fmtClock(paper.questions.length * DEMO_EXAM_SECONDS_PER_QUESTION)}
                  </div>
                )}
              </div>
              <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>General Instructions:</h2>
              <p style={{ fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--vu-muted)' }}>
                This is a computer-based examination. Please ensure you have a stable
                internet connection. Each question carries equal marks.{' '}
                {paper.mode === 'instant' ? (
                  <>
                    Tap an option and the result shows <strong>immediately</strong> —
                    green for correct, red for wrong, with the correct answer
                    revealed. A tapped answer <strong>locks</strong> and cannot be
                    changed, but you can move freely between questions and flag
                    any question for revision. There is no countdown; your running
                    score stays on screen.
                  </>
                ) : (
                  <>
                    You can go back to previous questions and change your answers
                    at any time. Select an option, then press <strong>Save</strong> —
                    only saved answers are scored.
                  </>
                )}
              </p>
              <h2 style={{ fontSize: '1rem', fontWeight: 800, marginTop: 16 }}>Course Instructions:</h2>
              <p style={{ fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--vu-muted)' }}>
                This examination is for <span className="vu-exam-code">{paper.subject.courseCode}</span><span className="vu-exam-dash"> – </span><span className="vu-exam-course">{paper.subject.courseTitle}</span> (
                {paper.term === 'midterm' ? 'Mid Term' : 'Final Term'}).{' '}
                {paper.mode !== 'demo' ? (
                  <>
                    This is {paper.mode === 'instant'
                      ? <>an <strong>Instant Feedback</strong></>
                      : <>a <strong>Full Practice</strong></>} session: all{' '}
                    {paper.questions.length.toLocaleString()} MCQs of this subject
                    {paper.poolCount > paper.questions.length
                      ? ` (from a pool of ${paper.poolCount.toLocaleString()} — repeated questions appear once)`
                      : ''}{' '}
                    in lecture order, so you can prepare the complete syllabus.{' '}
                    {paper.mode === 'instant' ? (
                      <>No countdown — take as long as you need; your progress
                      auto-saves and you can resume later.</>
                    ) : (
                      <>You have {fmtDuration(paper.questions.length)} (1 minute per
                      question); your progress auto-saves and you can resume later.</>
                    )}
                  </>
                ) : (
                  <>
                    The exam consists of {paper.questions.length} multiple choice
                    questions. You have {fmtDuration(paper.questions.length)} to
                    complete the examination.
                  </>
                )}{' '}
                Read each question carefully before selecting your answer.
              </p>
              <label className="vu-checkbox" style={{ marginTop: 20 }}>
                <input type="checkbox" checked={confirmInstructions}
                  onChange={(e) => setConfirmInstructions(e.target.checked)} />
                <span>I hereby confirm that I have read above instructions carefully.</span>
              </label>
              <button type="button" className="vu-btn vu-btn-start" disabled={!confirmInstructions}
                onClick={startExam} style={{ width: '100%', padding: 15, fontSize: '1rem', marginTop: 8 }}>
                <Play className="h-5 w-5" /> {paper.mode === 'instant' ? 'Start Instant Feedback' : 'Start Paper'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ---------- Screen 4: Exam (VUTES room) ---------- */}
      {screen === 'exam' && paper && exam && (() => {
        const q = paper.questions[exam.index];
        const staged = exam.pending[exam.index] ?? exam.saved[exam.index];
        const isFlagged = exam.flagged.includes(exam.index);
        const pct = Math.round((attemptedCount / paper.questions.length) * 100);
        const instant = paper.mode === 'instant';
        const lockedAnswer = exam.saved[exam.index];
        const correctCount = instant
          ? paper.questions.reduce(
              (acc, qq, i) => acc + (exam.saved[i] === qq.correctIndex ? 1 : 0), 0)
          : 0;
        return (
          <section className="vutes-room vu-exam-room" aria-label="Demo exam paper" style={{ padding: 0 }}>
            <div className="vu-strip vu-exam-head">
              <div className="vu-exam-head-inner" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16, justifyContent: 'space-between' }}>
                <div className="vu-exam-title" style={{ fontSize: '1.1rem', minWidth: 180, flex: '1 1 220px' }}>
                  <span className="vu-exam-code">{paper.subject.courseCode}</span><span className="vu-exam-dash"> – </span><span className="vu-exam-course">{paper.subject.courseTitle}</span>
                  {paper.mode !== 'demo' && (
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#e8def5' }}>
                      {modeLabel(paper.mode)} — all {paper.questions.length.toLocaleString()} MCQs
                      {instant && <> · Score: {correctCount}/{attemptedCount} correct</>}
                    </div>
                  )}
                </div>
                <div className="vu-timer-wrap" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div className={`vu-timer-circle vu-timer-sm${exam.remaining >= 3600 ? ' vu-timer-long' : ''}${!instant && exam.remaining <= 60 ? ' vu-timer-danger' : ''}`}
                    role="timer" aria-label={instant ? `Time elapsed ${fmtClock(exam.remaining)}, no countdown` : `Time remaining ${fmtClock(exam.remaining)}`}>
                    {fmtClock(exam.remaining)}
                  </div>
                  <div className="vu-timer-caption" style={{ fontSize: '0.85rem', color: '#e8def5', textAlign: 'center' }}>
                    {instant ? 'Tap an option — instant result' : 'Marks: 1 (Time 1 Min)!'}
                  </div>
                </div>
                <div className="vu-exam-user" style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 180px', justifyContent: 'flex-end', minWidth: 0, flexWrap: 'wrap' }}>
                  <button type="button" className="vu-head-help" onClick={() => setShowHelp(true)}
                    aria-label="Help and keyboard shortcuts">?</button>
                  <button type="button" className="vu-save-exit" onClick={saveAndExit}>
                    Save &amp; Exit
                  </button>
                  <div style={{ textAlign: 'right', minWidth: 0 }}>
                    <div className="vu-login-time" style={{ fontSize: '0.75rem', color: '#e8def5' }}>Login Time {loginTime}</div>
                    <div className="vu-username" style={{ fontSize: '0.92rem', fontWeight: 700 }}>{username}</div>
                  </div>
                  <div aria-hidden="true" className="vu-avatar" style={{
                    width: 38, height: 38, borderRadius: '50%', background: '#34495e',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none',
                  }}>
                    <User className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Phone-only slim progress + Summary toggle (drawer below). */}
            <div className="vu-phone-bar">
              <span className="vu-phone-bar-count">
                Question {exam.index + 1} of {paper.questions.length}
              </span>
              <span className="vu-phone-bar-track" aria-hidden="true">
                <span className="vu-phone-bar-fill" style={{ width: `${pct}%` }} />
              </span>
              <span className="vu-phone-bar-pct">{pct}%</span>
              <button type="button" className="vu-phone-summary-btn"
                onClick={() => setShowSummary(true)}
                aria-haspopup="dialog" aria-expanded={showSummary}>
                <ListChecks className="h-5 w-5" /> Summary
                <span className="vu-phone-summary-count">{attemptedCount}/{paper.questions.length}</span>
              </button>
            </div>
            {showSummary && (
              <button type="button" className="vu-summary-backdrop" aria-label="Close summary"
                onClick={() => setShowSummary(false)} />
            )}
            <div className="vu-exam-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 14, padding: 12 }}>
              {/* Summary — above the question on phones */}
              <aside className={`vu-card vu-summary${showSummary ? ' is-open' : ''}`} aria-label="Summary"
                style={{ flex: '1 1 260px', maxWidth: 320, order: 2, alignSelf: 'flex-start', width: '100%' }}>
                <div className="vu-strip vu-summary-strip" style={{ padding: '13px 18px', textAlign: 'center' }}>
                  <span>Summary</span>
                  <button type="button" className="vu-summary-close" aria-label="Close summary"
                    onClick={() => setShowSummary(false)}>
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="vu-summary-body" style={{ padding: 18 }}>
                  <QuestionPalette
                    questions={paper.questions}
                    index={exam.index}
                    saved={exam.saved}
                    flagged={exam.flagged}
                    instant={instant}
                    onGo={(i) => { goToQuestion(i); setShowSummary(false); }}
                  />
                  <div className="vu-palette-legend" aria-label="Palette colour guide">
                    {(instant
                      ? [
                          ['is-correct', 'Correct'],
                          ['is-incorrect', 'Incorrect'],
                          ['is-flagged', 'Flagged'],
                          ['is-current', 'Current'],
                        ]
                      : [
                          ['is-attempted', 'Attempted'],
                          ['is-flagged', 'Flagged'],
                          ['is-current', 'Current'],
                        ]
                    ).map(([dot, label]) => (
                      <span key={label} className="vu-legend-item">
                        <span className={`vu-legend-dot ${dot}`} aria-hidden="true" />
                        {label}
                      </span>
                    ))}
                  </div>
                  <div style={{ textAlign: 'center', fontSize: '1.5rem', fontWeight: 900, margin: '16px 0 6px' }}
                    aria-label={`${pct} percent complete`}>
                    {pct}%
                  </div>
                  {(instant
                    ? [
                        ['Score (correct / attempted)', `${correctCount} / ${attemptedCount}`],
                        ['Attempted', attemptedCount],
                        ['Flagged', exam.flagged.length],
                        ['Total', paper.questions.length],
                      ]
                    : [
                        ['Attempted', attemptedCount],
                        ['Flagged', exam.flagged.length],
                        ['Total', paper.questions.length],
                      ]
                  ).map(([label, value]) => (
                    <div key={label as string} style={{
                      display: 'flex', justifyContent: 'space-between', padding: '8px 2px',
                      borderBottom: '1px solid var(--vu-border)', fontSize: '0.92rem',
                    }}>
                      <span style={{ color: 'var(--vu-muted)', minWidth: 0 }}>{label}</span>
                      <strong style={{ flex: 'none', marginLeft: 12 }}>{value}</strong>
                    </div>
                  ))}
                  <div className="vu-summary-nav">
                    <button type="button" className="vu-btn vu-btn-orange"
                      disabled={exam.index === 0}
                      onClick={() => { goToQuestion(0); setShowSummary(false); }}>
                      <ChevronsLeft className="h-4 w-4" /> First
                    </button>
                    <button type="button" className="vu-btn vu-btn-last"
                      disabled={exam.index >= paper.questions.length - 1}
                      onClick={() => { goToQuestion(paper.questions.length - 1); setShowSummary(false); }}>
                      Last <ChevronsRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </aside>

              {/* Question card */}
              <div className="vu-card vu-question-card" style={{ flex: '2 1 340px', order: 1, alignSelf: 'flex-start', width: '100%' }}>
                <div className="vu-strip vu-question-strip" style={{ padding: '12px 20px' }}>
                  Question No : {exam.index + 1} of {paper.questions.length}
                </div>
                <div className="vu-question-body" style={{ padding: 14 }}>
                  <p className="vu-question-text" style={{ fontSize: '1.02rem', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>{q.question}</p>
                  <div className="vu-strip vu-answer-strip" style={{ padding: '9px 15px', borderRadius: 6, margin: '12px 0 12px' }}>
                    Answer
                  </div>
                  <div role="radiogroup" aria-label="Answer options"
                    className="vu-options" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {q.options.map((option, oi) => {
                      let cls = 'vu-option';
                      if (staged === oi) cls += ' is-selected';
                      const reveal = instant
                        ? lockedAnswer !== undefined
                        : DEMO_EXAM_INSTANT_FEEDBACK && staged !== undefined;
                      if (reveal) {
                        if (oi === q.correctIndex) cls += ' is-correct';
                        else if (staged === oi) cls += ' is-wrong';
                        else if (instant) cls += ' is-dimmed';
                      }
                      if (instant && lockedAnswer !== undefined) cls += ' is-locked';
                      return (
                        <label key={oi} className={cls}>
                          <input type="radio" name={`demo-exam-q-${exam.index}`}
                            checked={staged === oi} onChange={() => stageAnswer(oi)}
                            disabled={instant && lockedAnswer !== undefined} />
                          <span className="vu-option-letter" aria-hidden="true">{String.fromCharCode(65 + oi)}</span>
                          <span className="vu-option-text" style={{ whiteSpace: 'pre-wrap', minWidth: 0 }}>{option}</span>
                          {instant && lockedAnswer !== undefined && oi === q.correctIndex && (
                            <span className="vu-option-mark" aria-hidden="true">✓</span>
                          )}
                          {instant && lockedAnswer !== undefined && lockedAnswer === oi && oi !== q.correctIndex && (
                            <span className="vu-option-mark" aria-hidden="true">✗</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                  {!instant && exam.pending[exam.index] !== undefined &&
                    exam.pending[exam.index] !== exam.saved[exam.index] && (
                      <p className="vu-staged-warning" style={{ marginTop: 14, fontSize: '0.88rem', fontWeight: 700 }}>
                        Selected — press Save to commit this answer.
                      </p>
                    )}
                  {instant && lockedAnswer !== undefined && (
                    <div className={`vu-feedback ${lockedAnswer === q.correctIndex ? 'is-correct' : 'is-wrong'}`}
                      role="status" aria-live="polite">
                      <span className="vu-feedback-text">
                        {lockedAnswer === q.correctIndex ? (
                          <><strong>✓ Correct!</strong> Score: {correctCount}/{attemptedCount}.</>
                        ) : (
                          <>
                            <strong>✗ Wrong.</strong> Correct answer:{' '}
                            <strong>{q.options[q.correctIndex]}</strong>{' '}
                            Score: {correctCount}/{attemptedCount}.
                          </>
                        )}
                      </span>
                      {exam.index < paper.questions.length - 1 ? (
                        <button type="button" className="vu-btn vu-btn-green"
                          onClick={() => goToQuestion(exam.index + 1)}>
                          Next <ChevronRight className="h-4 w-4" />
                        </button>
                      ) : (
                        <button type="button" className="vu-btn vu-btn-green"
                          onClick={() => { setConfirmFinish(false); setShowFinishModal(true); }}>
                          <CalendarCheck className="h-4 w-4" /> Finish
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer — sticky; two rows of 44px targets on phones */}
            <div className="vu-exam-foot">
              <div className="vu-exam-foot-inner" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="vu-foot-group" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button type="button" className="vu-btn vu-btn-red vu-foot-finish"
                    onClick={() => { setConfirmFinish(false); setShowFinishModal(true); }}>
                    <CalendarCheck className="h-4 w-4" /><span>Finish<span className="vu-hide-phone">&nbsp;Exam</span></span>
                  </button>
                  <button type="button" className={`vu-btn vu-foot-flag ${isFlagged ? 'vu-btn-red' : 'vu-btn-flag'}`}
                    onClick={toggleFlag} aria-pressed={isFlagged}>
                    <Flag className="h-4 w-4" /> {isFlagged ? 'Unflag' : 'Flag'}
                  </button>
                </div>
                <nav aria-label="Question navigation" className="vu-foot-nav"
                  style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                  <button type="button" className="vu-btn vu-btn-orange vu-foot-first" disabled={exam.index === 0} onClick={() => goToQuestion(0)}>
                    <ChevronsLeft className="h-4 w-4" /> First
                  </button>
                  <button type="button" className="vu-btn vu-btn-orange vu-foot-prev" disabled={exam.index === 0}
                    onClick={() => goToQuestion(exam.index - 1)}>
                    <ChevronLeft className="h-4 w-4" /><span>Prev<span className="vu-hide-phone">ious</span></span>
                  </button>
                  <button type="button" className="vu-btn vu-btn-orange vu-foot-next" disabled={exam.index >= paper.questions.length - 1}
                    onClick={() => goToQuestion(exam.index + 1)}>
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                  <button type="button" className="vu-btn vu-btn-last vu-foot-last" disabled={exam.index >= paper.questions.length - 1}
                    onClick={() => goToQuestion(paper.questions.length - 1)}>
                    Last <ChevronsRight className="h-4 w-4" />
                  </button>
                </nav>
                <div className="vu-foot-right" style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
                  <div className="vu-foot-time" style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 700, lineHeight: 1.5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                      <Clock className="h-4 w-4" style={{ color: '#ffe082' }} />
                      {instant ? fmtClock(exam.remaining) : <><span className="vu-hide-phone">Time:&nbsp;</span>{fmtClock(exam.remaining)}</>}
                    </div>
                    <div className="vu-foot-answered" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Check className="h-4 w-4" style={{ color: '#ffe082' }} /> Answered: {attemptedCount}
                    </div>
                  </div>
                  {instant ? (
                    <span className="vu-score-chip vu-foot-save" role="status"
                      aria-label={`Score ${correctCount} correct of ${attemptedCount} attempted`}>
                      <span className="vu-hide-phone">Score&nbsp;</span>{correctCount}/{attemptedCount}
                    </span>
                  ) : (
                    <button type="button" className="vu-btn vu-btn-green vu-foot-save" onClick={saveAnswer}>
                      {savedFlash ? <><Check className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save</>}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* ---------- Screen 5: Results (MIHORA shell) ---------- */}
      {screen === 'results' && result && (() => {
        const { paper: p } = result;
        const total = p.questions.length;
        const pct = Math.round((result.earned / total) * 100);
        const { grade, label } = demoExamGrade(pct);
        const incorrect = result.attempted - result.earned;
        const unattempted = total - result.attempted;
        const times = p.questions.map((_, i) => result.qTimes[i] || 0);
        const activeSeconds = times.reduce((a, b) => a + b, 0);
        const idleSeconds = Math.max(0, result.timeTakenSeconds - activeSeconds);
        const slowest = times.indexOf(Math.max(...times));
        const fastest = times.indexOf(Math.min(...times.filter((t) => t > 0).concat([Infinity])));
        const review = p.questions.map((q, i) => ({ q, i })).filter(({ q, i }) => {
          const mine = result.saved[i];
          if (reviewFilter === 'correct') return mine === q.correctIndex;
          if (reviewFilter === 'incorrect') return mine !== undefined && mine !== q.correctIndex;
          if (reviewFilter === 'unattempted') return mine === undefined;
          return true;
        });
        const cards = [
          { title: 'Final Grade', value: grade, sub: label, accent: '#dc3545' },
          { title: 'Score', value: `${pct}%`, sub: `Marks: ${result.earned}/${total}`, accent: '#28a745' },
          { title: 'Time Taken', value: fmtClock(result.timeTakenSeconds), sub: p.mode === 'instant' ? 'No countdown — your own pace' : `Total Time: ${fmtClock(total * DEMO_EXAM_SECONDS_PER_QUESTION)}`, accent: '#17a2b8' },
          { title: 'Exam Date', value: result.finishedAt.toLocaleDateString(), sub: p.mode === 'instant' ? `${total.toLocaleString()} MCQs · Instant Feedback` : `Duration: ${fmtDuration(total)}`, accent: '#6c757d' },
        ];
        return (
          <section aria-label="Examination results"
            className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0A1328]">
            <div className="bg-gradient-to-r from-[#050B18] via-[#132242] to-[#1D4ED8] px-5 py-8 text-center text-white sm:px-8">
              <h2 className="flex flex-wrap items-center justify-center gap-2 break-words text-2xl font-black sm:text-3xl">
                <Trophy className="h-7 w-7 text-amber-300" /> Examination Results
              </h2>
              <p className="mt-2 break-words text-sm text-slate-200">
                {p.subject.courseCode} – {p.subject.courseTitle}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-white/20 px-3 py-1.5">
                  {p.term === 'midterm' ? 'Mid Term' : 'Final Term'}{' '}
                  {p.mode === 'demo' ? 'Demo Exam' : `${modeLabel(p.mode)} — all MCQs`}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1.5">Student: {username}</span>
                {streak.current > 0 && (
                  <span className="rounded-full bg-[#ffe082] px-3 py-1.5 text-[#5d4037]">
                    Streak: {streak.current} day{streak.current === 1 ? '' : 's'} (Best: {streak.best})
                  </span>
                )}
              </div>
            </div>
            <div className="p-4 sm:p-8">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {cards.map((c) => (
                  <div key={c.title}
                    className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 text-center dark:border-slate-700 dark:bg-slate-900 sm:p-5"
                    style={{ borderTop: `3px solid ${c.accent}` }}>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">{c.title}</div>
                    <div className="mt-1 break-words text-2xl font-black text-slate-950 dark:text-white sm:text-3xl">{c.value}</div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.sub}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="min-w-0 rounded-xl bg-slate-50 p-4 dark:bg-slate-900 sm:p-5">
                  <h3 className="font-black text-slate-950 dark:text-white">Performance Breakdown</h3>
                  {[
                    ['Total Questions', total], ['Attempted', result.attempted],
                    ['Correct Answers', result.earned], ['Incorrect Answers', incorrect],
                    ['Unattempted', unattempted], ['Flagged Questions', result.flagged.length],
                  ].map(([k, v]) => (
                    <div key={k as string} className="flex justify-between gap-3 border-b border-slate-200 py-2 text-sm last:border-0 dark:border-slate-700">
                      <span className="min-w-0 text-slate-600 dark:text-slate-300">{k}</span><strong className="shrink-0 text-right dark:text-white">{v}</strong>
                    </div>
                  ))}
                </div>
                <div className="min-w-0 rounded-xl bg-slate-50 p-4 dark:bg-slate-900 sm:p-5">
                  <h3 className="font-black text-slate-950 dark:text-white">Time Analysis</h3>
                  {[
                    ['Average Time per Question', `${Math.round(result.timeTakenSeconds / total)}s`],
                    ['Average Time per Attempted', result.attempted ? `${Math.round(result.timeTakenSeconds / result.attempted)}s` : '-'],
                    ['Idle Time', `${idleSeconds}s`],
                    ['Idle Percentage', result.timeTakenSeconds ? `${Math.round((idleSeconds / result.timeTakenSeconds) * 100)}%` : '0%'],
                    ['Slowest Question', times[slowest] ? `Q${slowest + 1} (${times[slowest]}s)` : '-'],
                    ['Fastest Question', times[fastest] ? `Q${fastest + 1} (${times[fastest]}s)` : '-'],
                  ].map(([k, v]) => (
                    <div key={k as string} className="flex justify-between gap-3 border-b border-slate-200 py-2 text-sm last:border-0 dark:border-slate-700">
                      <span className="min-w-0 text-slate-600 dark:text-slate-300">{k}</span><strong className="shrink-0 text-right dark:text-white">{v}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <h3 className="mt-8 text-xl font-black text-slate-950 dark:text-white">Question Review</h3>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Review filter">
                {(['all', 'correct', 'incorrect', 'unattempted'] as const).map((f) => (
                  <button key={f} type="button" onClick={() => { setReviewFilter(f); setReviewLimit(100); }}
                    aria-pressed={reviewFilter === f}
                    className={`min-h-[44px] rounded-full border-2 px-4 text-sm font-bold capitalize ${
                      reviewFilter === f
                        ? 'border-[#667eea] bg-[#667eea] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}>
                    {f === 'all' ? 'All Questions' : f}
                  </button>
                ))}
              </div>
              <div className="vu-review-scroll mt-4 flex max-h-[70dvh] flex-col gap-3 overflow-y-auto pr-1 sm:max-h-[560px]">
                {review.length === 0 && (
                  <p className="py-6 text-center text-sm text-slate-500">No questions in this category.</p>
                )}
                {review.slice(0, reviewLimit).map(({ q, i }) => {
                  const mine = result.saved[i];
                  const status = mine === undefined ? 'unattempted' : mine === q.correctIndex ? 'correct' : 'incorrect';
                  return (
                    <article key={i}
                      className={`rounded-xl border-l-4 p-4 ${
                        status === 'correct' ? 'border-[#28a745] bg-green-50 dark:bg-green-950/30'
                          : status === 'incorrect' ? 'border-[#dc3545] bg-red-50 dark:bg-red-950/30'
                          : 'border-[#ffc107] bg-amber-50 dark:bg-amber-950/30'
                      }`}>
                      <p className="break-words font-bold text-slate-900 dark:text-white" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                        Question {i + 1}: {q.question}
                      </p>
                      <p className="mt-2 break-words text-sm text-slate-700 dark:text-slate-200" style={{ overflowWrap: 'anywhere' }}>
                        <strong>Your Answer:</strong>{' '}
                        {mine === undefined ? 'Not attempted' : q.options[mine]}
                      </p>
                      <p className="break-words text-sm text-slate-700 dark:text-slate-200" style={{ overflowWrap: 'anywhere' }}>
                        <strong>Correct Answer:</strong> {q.options[q.correctIndex]}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span>Time Spent: {result.qTimes[i] || 0}s</span>
                        <span>Visits: {result.qVisits[i] || 0}</span>
                        <span className={`rounded-full px-2.5 py-1 font-bold text-white ${
                          status === 'correct' ? 'bg-[#28a745]' : status === 'incorrect' ? 'bg-[#dc3545]' : 'bg-[#ffc107] text-slate-900'
                        }`}>
                          {status === 'correct' ? '✓ Correct' : status === 'incorrect' ? '✗ Incorrect' : 'Not attempted'}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
              {review.length > reviewLimit && (
                <button type="button" onClick={() => setReviewLimit((n) => n + 200)}
                  className="mt-3 flex min-h-[48px] w-full items-center justify-center rounded-xl border-2 border-[#1D4ED8] px-5 font-bold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white dark:text-sky-300">
                  Show more questions ({(review.length - reviewLimit).toLocaleString()} remaining)
                </button>
              )}

              <div className="mt-8 flex flex-wrap justify-center gap-3 border-t border-slate-200 pt-6 dark:border-slate-700">
                <button type="button" onClick={retakeSameSubject} disabled={retaking}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 font-bold text-white hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-60">
                  <RotateCcw className="h-4 w-4" /> {retaking ? 'Loading questions...' : 'Retake Same Subject'}
                </button>
                <button type="button" onClick={printResults}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#1D4ED8] px-5 font-bold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white dark:text-sky-300">
                  <Printer className="h-4 w-4" /> Print Results
                </button>
                <button type="button" onClick={() => setScreen('dashboard')}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#1D4ED8] px-5 font-bold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white dark:text-sky-300">
                  <LayoutDashboard className="h-4 w-4" /> View Dashboard
                </button>
                <button type="button" onClick={takeAnotherExam}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-slate-600 px-5 font-bold text-white hover:bg-slate-700">
                  <RotateCcw className="h-4 w-4" /> Take Another Exam
                </button>
              </div>
            </div>
          </section>
        );
      })()}

      {/* ---------- Screen 6: Dashboard (MIHORA shell) ---------- */}
      {screen === 'dashboard' && (
        <section aria-label="Performance dashboard"
          className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0A1328] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black text-slate-950 dark:text-white">Performance Dashboard</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Your exam history and progress
                {streak.current > 0 && <> · Streak: {streak.current} day{streak.current === 1 ? '' : 's'} (Best: {streak.best})</>}
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Saved locally on this device
            </span>
          </div>
          <h3 className="mt-6 font-black text-slate-950 dark:text-white">Recent Exams</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-700">
                  {['Date', 'Subject', 'Type', 'Score', 'Percent', 'Time', 'Attempted'].map((h) => (
                    <th key={h} className="px-3 py-2.5 font-extrabold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-8 text-center text-slate-500">
                    No exams recorded yet.
                  </td></tr>
                )}
                {history.slice(0, dashboardLimit).map((h, i) => (
                  <tr key={`${h.date}-${i}`} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="px-3 py-2.5 dark:text-slate-200">{new Date(h.date).toLocaleDateString()}</td>
                    <td className="max-w-[220px] break-words px-3 py-2.5 font-semibold dark:text-white">{h.courseCode} – {h.courseTitle}</td>
                    <td className="px-3 py-2.5 dark:text-slate-200">
                      {h.term === 'midterm' ? 'Mid' : 'Final'}
                      {h.mode === 'full' ? ' · Full Practice' : h.mode === 'instant' ? ' · Instant Feedback' : ' · Demo'}
                    </td>
                    <td className="px-3 py-2.5 dark:text-slate-200">{h.earned}/{h.total}</td>
                    <td className="px-3 py-2.5 dark:text-slate-200">{h.percentage}%</td>
                    <td className="px-3 py-2.5 dark:text-slate-200">
                      {Math.floor(h.timeSeconds / 60)}m {h.timeSeconds % 60}s
                    </td>
                    <td className="px-3 py-2.5 dark:text-slate-200">{h.attempted}/{h.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {history.length > dashboardLimit && (
            <button type="button" onClick={() => setDashboardLimit((n) => n + 20)}
              className="mt-3 flex min-h-[48px] w-full items-center justify-center rounded-xl border-2 border-[#1D4ED8] px-5 font-bold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white dark:text-sky-300">
              Show more exams ({(history.length - dashboardLimit).toLocaleString()} remaining)
            </button>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {result && (
              <button type="button" onClick={() => setScreen('results')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-slate-600 px-5 font-bold text-white hover:bg-slate-700">
                <ChevronLeft className="h-4 w-4" /> Back to Results
              </button>
            )}
            <button type="button" onClick={takeAnotherExam}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#1D4ED8] px-5 font-bold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white dark:text-sky-300">
              <RotateCcw className="h-4 w-4" /> Take Another Exam
            </button>
          </div>
        </section>
      )}

      {/* Disclaimer — shell screens only; the exam room stays branding-free */}
      {!inExamRoom && (
        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          Practice demo exam on study.mihora.tech — a replica for preparation, not
          affiliated with Virtual University.
        </p>
      )}

      {/* ---------- Modals ---------- */}
      {showFinishModal && (
        <div className="vutes-room vu-modal-wrap" style={{ padding: 0, background: 'none' }}>
          <div className="vu-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="finish-modal-title"
            onClick={(e) => { if (e.target === e.currentTarget) setShowFinishModal(false); }}>
            <div className="vu-modal">
              <h2 id="finish-modal-title" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                Please make sure the following before FINISHING the exam
              </h2>
              <ul style={{ margin: '16px 0 16px 20px', paddingLeft: 4, lineHeight: 1.9, color: 'var(--vu-muted)', listStyle: 'disc' }}>
                <li>You have attempted maximum number of questions. ({attemptedCount} of {paper?.questions.length} {paper?.mode === 'instant' ? 'answered' : 'saved'})</li>
                <li>All the solved questions have been reviewed carefully.</li>
                <li>You have signed the attendance sheet.</li>
              </ul>
              <label className="vu-checkbox">
                <input type="checkbox" autoFocus checked={confirmFinish}
                  onChange={(e) => setConfirmFinish(e.target.checked)} />
                <span>I have read it carefully, I still want to finish the Test.</span>
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
                <button type="button" className="vu-btn vu-btn-grey"
                  onClick={() => setShowFinishModal(false)}>
                  <X className="h-4 w-4" /> Cancel
                </button>
                <button type="button" className="vu-btn vu-btn-pink" disabled={!confirmFinish}
                  onClick={() => finishExam('manual')}>
                  <Check className="h-4 w-4" /> Finish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showComingSoon && (
        <div className="vutes-room vu-modal-wrap" style={{ padding: 0, background: 'none' }}>
          <div className="vu-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="coming-soon-title"
            onClick={(e) => { if (e.target === e.currentTarget) setShowComingSoon(false); }}>
            <div className="vu-modal">
              <h2 id="coming-soon-title" style={{ fontSize: '1.25rem', fontWeight: 800 }}>Coming Soon</h2>
              <p style={{ margin: '14px 0 20px', color: 'var(--vu-muted)', lineHeight: 1.65 }}>
                Questions for the selected subject will be added soon. Please check back later.
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="vu-btn vu-btn-pink" autoFocus
                  onClick={() => setShowComingSoon(false)}>
                  <Check className="h-4 w-4" /> OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showHelp && (
        <div className="vutes-room vu-modal-wrap" style={{ padding: 0, background: 'none' }}>
          <div className="vu-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="help-title"
            onClick={(e) => { if (e.target === e.currentTarget) setShowHelp(false); }}>
            <div className="vu-modal" style={{ maxWidth: 600 }}>
              <div className="vu-help-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <h2 id="help-title" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                  Keyboard Shortcuts &amp; Help
                </h2>
                <button type="button" aria-label="Close help" autoFocus onClick={() => setShowHelp(false)}
                  style={{ width: 44, height: 44, borderRadius: '50%', border: 0, background: 'var(--vu-panel)', color: 'var(--vu-text)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <h3 className="vu-help-heading" style={{ fontWeight: 800, marginTop: 18 }}>Navigation</h3>
              <ul style={{ lineHeight: 2, color: 'var(--vu-muted)' }}>
                <li><kbd>←</kbd> <kbd>→</kbd> Previous / Next Question</li>
                <li><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> Select Answer (Instant Feedback: answers and locks immediately)</li>
                <li><kbd>F</kbd> Flag / Unflag Question</li>
                <li><kbd>S</kbd> Save Answer (Demo Exam / Full Practice)</li>
                <li><kbd>Esc</kbd> Close Modals</li>
              </ul>
              <h3 className="vu-help-heading" style={{ fontWeight: 800, marginTop: 14 }}>Three ways to practise</h3>
              <p style={{ color: 'var(--vu-muted)', lineHeight: 1.65 }}>
                <strong>Demo Exam</strong> is the real VU pattern — 28 MCQs in
                28 minutes, sampled fresh each attempt. <strong>Full Practice</strong>{' '}
                gives you every MCQ of the subject and term (sab ke sab) in
                lecture order, 1 minute per question, with auto-save so you can
                close the tab and resume where you left off.{' '}
                <strong>Instant Feedback</strong> gives you the same complete pool
                with no countdown: tap an option and right/wrong shows immediately
                with the correct answer revealed — the tapped answer locks, and
                your running score stays on screen.
              </p>
              <h3 className="vu-help-heading" style={{ fontWeight: 800, marginTop: 14 }}>How saving works</h3>
              <p style={{ color: 'var(--vu-muted)', lineHeight: 1.65 }}>
                In Demo Exam and Full Practice, selecting an option only stages
                it — press <strong>Save</strong> to commit; only saved answers are
                scored. In Instant Feedback a tap commits and locks the answer at
                once. Progress auto-saves every 30 seconds and can be resumed if
                the page reloads.
              </p>
              <h3 className="vu-help-heading" style={{ fontWeight: 800, marginTop: 14 }}>Notifications</h3>
              <ul style={{ lineHeight: 1.9, color: 'var(--vu-muted)' }}>
                <li>Demo Exam / Full Practice: time warnings at 5 minutes, 1 minute and 30 seconds remaining</li>
                <li>Demo Exam / Full Practice auto-submit when time ends or after 15 minutes of inactivity</li>
                <li>Instant Feedback has no countdown and never auto-submits — finish when you are ready</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Toasts + auto-save pill */}
      <div className={`demo-exam-toast-stack${screen === 'exam' ? ' is-exam' : ''}`} aria-live="polite"
        style={{ pointerEvents: 'none' }}>
        {toasts.map((t) => (
          <div key={t.id} className={`demo-exam-toast is-${t.kind}`} role="status">
            <strong>{t.title}</strong>
            <div style={{ fontSize: '0.88rem', opacity: 0.85 }}>{t.message}</div>
          </div>
        ))}
      </div>
      {autosavePill && screen === 'exam' && (
        <div className="demo-exam-autosave-pill" role="status" style={{ pointerEvents: 'none' }}>Progress saved</div>
      )}
    </div>
  );
}
