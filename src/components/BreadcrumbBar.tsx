import React from 'react';
import { Home, ChevronRight, X, ArrowLeft } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface BreadcrumbBarProps {
  items: BreadcrumbItem[];
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  actionVariant?: 'clear' | 'back';
  /** Dark-stage variant (home): merges into the hero instead of a
   *  light band between the header and the dark hero. */
  onDark?: boolean;
}

/** Only a plain left click is intercepted; Ctrl/Cmd/Shift/Alt-click and
 *  middle-click keep their native open-in-new-tab behaviour. */
const isPlainLeftClick = (e: React.MouseEvent) =>
  e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;

export const BreadcrumbBar: React.FC<BreadcrumbBarProps> = ({
  items,
  actionLabel,
  actionHref,
  onAction,
  actionVariant = 'back',
  onDark = false
}) => {
  if (!items || items.length === 0) return null;

  return (
    <div className={onDark
      ? 'bg-studio-stage border-b border-white/10 relative z-20'
      : 'bg-white/92 backdrop-blur-md border-b border-slate-200/85 relative z-20'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[44px] sm:min-h-[48px] py-0.5 sm:py-1 flex items-center justify-between gap-3 text-xs sm:text-[13px]">
        <nav aria-label="Breadcrumb" className={`min-w-0 flex-1 ${actionLabel && onAction ? 'max-sm:hidden' : ''}`}>
          <ol className="flex items-center gap-1 overflow-x-auto scrollbar-none whitespace-nowrap max-sm:[mask-image:linear-gradient(to_right,#000_88%,transparent)] max-sm:[-webkit-mask-image:linear-gradient(to_right,#000_88%,transparent)]">
            {items.map((item, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === items.length - 1;

              return (
                <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1 shrink-0">
                  {idx > 0 && (
                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 ${onDark ? 'text-slate-500' : 'text-slate-300'}`}
                      aria-hidden="true"
                    />
                  )}

                  {isLast || !item.href ? (
                    <span
                      aria-current={isLast ? 'page' : undefined}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 min-h-[44px] rounded-md font-semibold truncate max-w-[220px] sm:max-w-md ${onDark ? 'text-white' : 'text-slate-950'}`}
                    >
                      {isFirst && <Home className={`w-3.5 h-3.5 shrink-0 ${onDark ? 'text-sky-300' : 'text-blue-700'}`} aria-hidden="true" />}
                      <span className="truncate">{item.label}</span>
                    </span>
                  ) : (
                    <a
                      href={item.href}
                      onClick={(e) => {
                        if (item.onClick && isPlainLeftClick(e)) {
                          e.preventDefault();
                          item.onClick();
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 min-h-[44px] rounded-md transition-colors font-medium ${onDark ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-slate-600 hover:text-blue-700 hover:bg-sky-50/80'}`}
                    >
                      {isFirst && <Home className={`w-3.5 h-3.5 shrink-0 ${onDark ? 'text-slate-400' : 'text-slate-400'}`} aria-hidden="true" />}
                      <span>{item.label}</span>
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {actionLabel && onAction && (
          actionHref ? (
            <a
              href={actionHref}
              onClick={(e) => {
                if (!isPlainLeftClick(e)) return;
                e.preventDefault();
                onAction();
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[44px] rounded-lg border font-semibold transition-colors shrink-0 ${onDark ? 'border-white/20 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white' : 'border-slate-200/90 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-slate-700 hover:text-blue-700'}`}
            >
              {actionVariant === 'clear' ? (
                <X className="w-3 h-3" aria-hidden="true" />
              ) : (
                <ArrowLeft className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{actionLabel}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onAction}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[44px] rounded-lg border font-semibold transition-colors cursor-pointer shrink-0 ${onDark ? 'border-white/20 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white' : 'border-slate-200/90 bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-700 hover:text-rose-700'}`}
            >
              {actionVariant === 'clear' ? (
                <X className="w-3 h-3" aria-hidden="true" />
              ) : (
                <ArrowLeft className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{actionLabel}</span>
            </button>
          )
        )}
      </div>
    </div>
  );
};
