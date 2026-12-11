/**
 * Quiz UI system (Dec 2026 remake) — one shared set of quiz components
 * for every quiz surface on the site (MCQsPage practice / exam / review /
 * revision, MidtermDocPage study / self-test). All colour lives in
 * semantic `.q*` classes in src/index.css (explicit light + dark values),
 * so the components never depend on the Tailwind dark shim.
 */
export { QuizOption } from './QuizOption';
export type { QuizOptionProps, QuizOptionState } from './QuizOption';
export { QuizFeedback } from './QuizFeedback';
export type { QuizFeedbackProps } from './QuizFeedback';
export { QuizProgress } from './QuizProgress';
export type { QuizProgressProps } from './QuizProgress';
export { QuizTimer } from './QuizTimer';
export type { QuizTimerProps } from './QuizTimer';
export { QuizNavigator } from './QuizNavigator';
export type { QuizNavigatorProps, NavigatorItem, NavigatorItemState } from './QuizNavigator';
export { QuizResults } from './QuizResults';
export type { QuizResultsProps, QuizTopicBreakdown } from './QuizResults';
export { QuizShell } from './QuizShell';
export type { QuizShellProps } from './QuizShell';
export { MasteryRing } from './MasteryRing';
export type { MasteryRingProps } from './MasteryRing';
export { QuizReveal } from './QuizReveal';
export type { QuizRevealProps } from './QuizReveal';
