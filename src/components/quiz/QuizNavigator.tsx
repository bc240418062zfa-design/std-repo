import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, XCircle } from 'lucide-react';

/**
 * Quiz UI system — question map (navigator). 44px cells (phone minimum),
 * chunked paging (default 100 per page) so a 3,100-question set stays
 * usable, current-question ring, and a legend. Replaces the tiny
 * 36px-cell grids that scrolled hundreds of cells.
 */
export type NavigatorItemState =
  | 'unanswered'
  | 'answered'
  | 'correct'
  | 'wrong'
  | 'flagged';

export interface NavigatorItem {
  state: NavigatorItemState;
  flagged?: boolean;
}

export interface QuizNavigatorProps {
  items: NavigatorItem[];
  currentIndex: number;
  pageSize?: number;
  onJump: (index: number) => void;
  /** Accessible name, e.g. "Question map". */
  label?: string;
  /**
   * Legend wording override. Subjective decks mark questions "Mastered"
   * (no wrong state exists there), so they relabel the green entry and
   * hide the missed entry. Defaults keep the MCQ wording.
   */
  legendLabels?: { correct?: string; wrong?: string; flagged?: string };
  /** Which legend entries to show. Defaults to all three. */
  legendItems?: Array<'correct' | 'wrong' | 'flagged'>;
}

const CELL_CLASS: Record<NavigatorItemState, string> = {
  unanswered: '',
  answered: 'qnav__cell--answered',
  correct: 'qnav__cell--correct',
  wrong: 'qnav__cell--wrong',
  flagged: 'qnav__cell--flagged'
};

const DEFAULT_LEGEND_ITEMS: Array<'correct' | 'wrong' | 'flagged'> = [
  'correct',
  'wrong',
  'flagged'
];

export const QuizNavigator: React.FC<QuizNavigatorProps> = ({
  items,
  currentIndex,
  pageSize = 100,
  onJump,
  label = 'Question map',
  legendLabels,
  legendItems = DEFAULT_LEGEND_ITEMS
}) => {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const initialPage = Math.min(totalPages - 1, Math.floor(currentIndex / pageSize));
  const [page, setPage] = useState(initialPage);
  // Keep the visible page in sync when the user jumps far (e.g. Next/Prev).
  const activePage = Math.floor(currentIndex / pageSize);
  const shownPage = activePage !== page ? activePage : page;

  const start = shownPage * pageSize;
  const pageItems = items.slice(start, start + pageSize);

  const answeredCount = items.filter((i) => i.state !== 'unanswered').length;

  return (
    <div className="qnav" aria-label={label}>
      <div className="qnav__head">
        <span className="qnav__title">{label}</span>
        <span className="qnav__count">
          {answeredCount}/{items.length} answered
        </span>
      </div>

      <div className="qnav__grid">
        {pageItems.map((item, i) => {
          const idx = start + i;
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onJump(idx)}
              aria-label={`Question ${idx + 1}${item.state !== 'unanswered' ? `, ${item.state}` : ''}${isCurrent ? ', current' : ''}`}
              aria-current={isCurrent}
              className={`qnav__cell ${CELL_CLASS[item.state]}${isCurrent ? ' qnav__cell--current' : ''}`}
            >
              {idx + 1}
              {item.flagged && <span className="qnav__flag" aria-label="Flagged" />}
            </button>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="qnav__pager">
          <button
            type="button"
            disabled={shownPage <= 0}
            onClick={() => setPage(shownPage - 1)}
            className="qnav__pager-btn"
            aria-label="Previous page of questions"
          >
            <ChevronLeft className="qnav__pager-icon" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <span className="qnav__pager-label">
            {start + 1}–{Math.min(start + pageSize, items.length)} of {items.length}
          </span>
          <button
            type="button"
            disabled={shownPage >= totalPages - 1}
            onClick={() => setPage(shownPage + 1)}
            className="qnav__pager-btn"
            aria-label="Next page of questions"
          >
            <span>Next</span>
            <ChevronRight className="qnav__pager-icon" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="qnav__legend">
        {legendItems.includes('correct') && (
          <span className="qnav__legend-item">
            <CheckCircle2 className="qnav__legend-icon qnav__legend-icon--correct" aria-hidden="true" />
            {legendLabels?.correct ?? 'Correct'}
          </span>
        )}
        {legendItems.includes('wrong') && (
          <span className="qnav__legend-item">
            <XCircle className="qnav__legend-icon qnav__legend-icon--wrong" aria-hidden="true" />
            {legendLabels?.wrong ?? 'Missed'}
          </span>
        )}
        {legendItems.includes('flagged') && (
          <span className="qnav__legend-item">
            <span className="qnav__legend-dot" aria-hidden="true" />
            {legendLabels?.flagged ?? 'Flagged'}
          </span>
        )}
      </div>
    </div>
  );
};
