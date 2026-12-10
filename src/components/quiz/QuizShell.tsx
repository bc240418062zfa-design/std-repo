import React from 'react';

/**
 * Quiz UI system — question card shell. Kicker row (Q n/N, topic, action
 * slot for bookmark/flag), the question stem, the options (children),
 * and a footer slot (prev/next). One shell for practice and exam so the
 * two modes finally look like the same product.
 */
export interface QuizShellProps {
  /** Left side of the kicker row, e.g. "Question 04 / 40 · Paper #12 · Topic". */
  kicker: React.ReactNode;
  /** Bookmark / flag / save buttons. */
  actions?: React.ReactNode;
  /** The question text — verbatim. */
  stem: React.ReactNode;
  children: React.ReactNode;
  /** Prev / Next navigation. */
  footer?: React.ReactNode;
  /** 0–100: position progress shown as a top hairline. */
  positionPct?: number;
}

export const QuizShell: React.FC<QuizShellProps> = ({
  kicker,
  actions,
  stem,
  children,
  footer,
  positionPct
}) => {
  return (
    <div className="qshell">
      {positionPct !== undefined && (
        <div className="qshell__progress" aria-hidden="true">
          <div className="qshell__progress-fill" style={{ width: `${positionPct}%` }} />
        </div>
      )}
      <div className="qshell__body">
        <div className="qshell__kicker">
          <div className="qshell__kicker-meta">{kicker}</div>
          {actions && <div className="qshell__actions">{actions}</div>}
        </div>
        <h2 className="qshell__stem">{stem}</h2>
        <div className="qshell__options">{children}</div>
        {footer && <div className="qshell__footer">{footer}</div>}
      </div>
    </div>
  );
};
