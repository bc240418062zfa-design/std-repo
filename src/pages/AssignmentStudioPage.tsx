import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Layers,
  Lock,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  ASSIGNMENTS,
  assignmentSlug,
  getAssignmentBySlug,
  variantDisplayName,
} from '../data/assignments';
import type { AssignmentBlock, AssignmentSection, AssignmentSubject } from '../data/assignments';
import { CS301_SAMPLE_CPP } from '../data/assignments/cs301Code';
import {
  DOC_FONTS,
  DOC_HEADER_FOOTER_STYLES,
  DOC_HEADING_STYLES,
  DOC_INTRO_STYLES,
  DOC_LIST_STYLES,
  DOC_MARGIN_STYLES,
  DOC_TABLE_STYLES,
  DOC_THEMES,
  VARIANT_COMBINATION_COUNT,
  buildAssignmentDocx,
  resolveFont,
  resolveTheme,
  selectionFromSeed,
  variantCodeFromSelection,
} from '../utils/assignmentDocx';
import type { DocCoverStyle, DocPageStyle, VariantSelection } from '../utils/assignmentDocx';
import { buildAssignmentPdf } from '../utils/assignmentPdf';

interface AssignmentStudioPageProps {
  slug: string;
  onOpenAssignment: (slug: string) => void;
  onNavigateHub: () => void;
}

const NAME_KEY = 'mihora-assignment-name';
const VUID_KEY = 'mihora-assignment-vuid';

function isPlainLeftClick(event: React.MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function readStored(key: string): string {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) ?? '' : '';
  } catch {
    return '';
  }
}

function storeValue(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode); the studio still works.
  }
}

/** Small typed accessors for the loosely-typed interactive payload. */
function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : value == null ? fallback : String(value);
}
function asNumber(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/** Render **bold** segments inside otherwise plain text. */
function renderInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  if (parts.length === 1) return text;
  return parts.map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : <React.Fragment key={index}>{part}</React.Fragment>,
  );
}

const DataTable: React.FC<{
  headers: string[];
  rows: Array<Array<string | number>>;
  accent?: string;
  compact?: boolean;
}> = ({ headers, rows, accent, compact }) => (
  <div className="overflow-x-auto rounded-xl border border-slate-200">
    <table className={`w-full border-collapse text-left ${compact ? 'text-xs' : 'text-sm'}`}>
      {headers.length > 0 && (
        <thead>
          <tr style={accent ? { backgroundColor: `#${accent}` } : undefined} className={accent ? 'text-white' : 'bg-slate-100 text-slate-800'}>
            {headers.map((header, index) => (
              <th key={index} scope="col" className="border-b border-slate-200 px-3 py-2 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex} className={rowIndex % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
            {row.map((cell, cellIndex) => (
              <td key={cellIndex} className="border-b border-slate-100 px-3 py-2 align-top text-slate-800">
                {renderInline(String(cell))}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const MarkdownText: React.FC<{ markdown: string }> = ({ markdown }) => {
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  let numbered: string[] = [];
  const flush = (key: string) => {
    if (bullets.length) {
      const items = bullets;
      blocks.push(
        <ul key={key} className="list-disc space-y-1 pl-6">
          {items.map((item, index) => (
            <li key={index}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      bullets = [];
    }
    if (numbered.length) {
      const items = numbered;
      blocks.push(
        <ol key={key} className="list-decimal space-y-1 pl-6">
          {items.map((item, index) => (
            <li key={index}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      numbered = [];
    }
  };
  markdown.split('\n').forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flush(`flush-${index}`);
    } else if (/^[-*]\s+/.test(line)) {
      if (numbered.length) flush(`flush-${index}`);
      bullets.push(line.replace(/^[-*]\s+/, ''));
    } else if (/^\d+[.)]\s+/.test(line)) {
      if (bullets.length) flush(`flush-${index}`);
      numbered.push(line.replace(/^\d+[.)]\s+/, ''));
    } else {
      flush(`flush-${index}`);
      blocks.push(<p key={index}>{renderInline(line)}</p>);
    }
  });
  flush('flush-end');
  return <div className="space-y-3">{blocks}</div>;
};

const BlockView: React.FC<{ block: AssignmentBlock; accent?: string }> = ({ block, accent }) => {
  switch (block.type) {
    case 'para':
      return <p>{renderInline(block.text)}</p>;
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag className={`${block.ordered ? 'list-decimal' : 'list-disc'} space-y-1 pl-6`}>
          {block.items.map((item, index) => (
            <li key={index}>{renderInline(item)}</li>
          ))}
        </Tag>
      );
    }
    case 'table':
      return <DataTable headers={block.headers} rows={block.rows} accent={accent} />;
    case 'code':
      return (
        <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-[13px] leading-relaxed text-slate-100">
          <code>{block.text}</code>
        </pre>
      );
    default:
      return null;
  }
};

const SectionBody: React.FC<{ section: AssignmentSection; accent?: string }> = ({ section, accent }) => (
  <div className="space-y-3 leading-relaxed">
    {(section.blocks ?? []).map((block, index) => (
      <BlockView key={index} block={block} accent={accent} />
    ))}
    {section.bodyMarkdown ? <MarkdownText markdown={section.bodyMarkdown} /> : null}
    {(section.tables ?? []).map((table, index) => (
      <DataTable key={index} headers={table.headers} rows={table.rows} accent={accent} />
    ))}
  </div>
);

const SectionAccordion: React.FC<{
  heading: string;
  sections: AssignmentSection[];
  defaultOpenFirst?: boolean;
}> = ({ heading, sections, defaultOpenFirst }) => {
  const [open, setOpen] = useState<Record<number, boolean>>(() =>
    defaultOpenFirst && sections.length ? ({ 0: true } as Record<number, boolean>) : {},
  );
  if (!sections.length) return null;
  return (
    <section aria-label={heading} className="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs sm:p-6">
      <h2 className="text-xl font-bold text-slate-900">{heading}</h2>
      <div className="mt-4 divide-y divide-slate-100">
        {sections.map((section, index) => {
          const isOpen = Boolean(open[index]);
          return (
            <div key={index}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen((prev) => ({ ...prev, [index]: !prev[index] }))}
                  className="flex min-h-[44px] w-full items-center justify-between gap-3 py-3 text-left text-base font-semibold text-slate-900 hover:text-[#1D4ED8]"
                >
                  <span>{section.title}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              {isOpen && (
                <div className="pb-5 text-[15px] text-slate-700">
                  <SectionBody section={section} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Interactive practice — one real-logic widget per subject type.      */
/* Every branch guards its payload shape and never crashes on gaps.    */
/* ------------------------------------------------------------------ */

const InteractiveShell: React.FC<{ title: string; intro?: string; children: React.ReactNode }> = ({
  title,
  intro,
  children,
}) => (
  <section aria-label={title} className="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs sm:p-6">
    <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
      <Sparkles className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
      {title}
    </h2>
    {intro ? <p className="mt-2 text-sm leading-relaxed text-slate-600">{intro}</p> : null}
    <div className="mt-4">{children}</div>
  </section>
);

const KeyAnswersFallback: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const entries = Object.entries(subject.keyAnswers ?? {});
  return (
    <InteractiveShell title="Interactive practice" intro="Key answers for this subject — check your own working against them.">
      {entries.length ? (
        <DataTable
          headers={['Item', 'Answer']}
          rows={entries.map(([key, value]) => [
            key,
            typeof value === 'object' ? JSON.stringify(value) : String(value),
          ])}
        />
      ) : (
        <p className="text-sm text-slate-600">No interactive data is available for this subject yet.</p>
      )}
    </InteractiveShell>
  );
};

/* CS301 — min-heap simulator (capacity 20, 1-based array model). */
const HeapSimulator: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const interactive = subject.interactive;
  const sequence = useMemo(
    () => asArray(interactive.insertSequence).map((value) => asNumber(value)).filter((value) => value > 0),
    [interactive],
  );
  const capacity = Math.max(1, asNumber(asRecord(interactive.template).capacity, 20));
  const [heap, setHeap] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [custom, setCustom] = useState('');
  const [message, setMessage] = useState('Insert the six print jobs one by one, then process the two smallest.');

  const insert = (value: number, current: number[]): number[] | null => {
    if (current.length >= capacity) return null;
    const next = [...current, value];
    let i = next.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (next[i] >= next[parent]) break;
      [next[i], next[parent]] = [next[parent], next[i]];
      i = parent;
    }
    return next;
  };

  const insertNext = () => {
    if (step >= sequence.length) return;
    const value = sequence[step];
    const next = insert(value, heap);
    if (!next) {
      setMessage(`Heap is full (capacity ${capacity}). The job of ${value} pages was not inserted.`);
      return;
    }
    setHeap(next);
    setStep(step + 1);
    setMessage(`Inserted ${value} pages and sifted up. Heap (array order): ${next.join(' ')}.`);
  };

  const insertAll = () => {
    let current = heap;
    let index = step;
    while (index < sequence.length) {
      const next = insert(sequence[index], current);
      if (!next) break;
      current = next;
      index += 1;
    }
    setHeap(current);
    setStep(index);
    setMessage(
      index >= sequence.length
        ? `All ${sequence.length} jobs inserted. Heap (array order): ${current.join(' ')}.`
        : `Heap is full (capacity ${capacity}); remaining jobs were not inserted.`,
    );
  };

  const insertCustom = () => {
    const value = Number(custom);
    if (!Number.isInteger(value) || value <= 0) {
      setMessage('Enter a positive whole number of pages first.');
      return;
    }
    const next = insert(value, heap);
    if (!next) {
      setMessage(`Heap is full (capacity ${capacity}). The job of ${value} pages was not inserted.`);
      return;
    }
    setHeap(next);
    setCustom('');
    setMessage(`Inserted your job of ${value} pages. Heap (array order): ${next.join(' ')}.`);
  };

  const deleteMin = () => {
    if (!heap.length) {
      setMessage('Heap is empty — deleteMin() returns -1 and nothing is processed.');
      return;
    }
    const removed = heap[0];
    const next = [...heap];
    const last = next.pop() as number;
    if (next.length) {
      next[0] = last;
      let i = 0;
      for (;;) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        let smallest = i;
        if (left < next.length && next[left] < next[smallest]) smallest = left;
        if (right < next.length && next[right] < next[smallest]) smallest = right;
        if (smallest === i) break;
        [next[i], next[smallest]] = [next[smallest], next[i]];
        i = smallest;
      }
    }
    setHeap(next);
    setMessage(
      next.length
        ? `Processed: ${removed} pages. Updated heap (array order): ${next.join(' ')}.`
        : `Processed: ${removed} pages. Heap is now empty.`,
    );
  };

  const reset = () => {
    setHeap([]);
    setStep(0);
    setCustom('');
    setMessage('Reset. Insert the six print jobs one by one, then process the two smallest.');
  };

  return (
    <InteractiveShell
      title="Try it: min-heap print job simulator"
      intro={`Assignment sequence: ${sequence.join(', ')} pages. Capacity ${capacity} jobs; the smallest job is always processed first.`}
    >
      <div className="flex flex-wrap items-center gap-2" aria-label="Heap array in array order">
        {heap.length === 0 ? (
          <span className="rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500">
            Heap is empty
          </span>
        ) : (
          heap.map((value, index) => (
            <span
              key={index}
              className={`flex min-h-[44px] min-w-[44px] flex-col items-center justify-center rounded-xl border px-2 py-1 ${
                index === 0 ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white' : 'border-[#E5E0D5] bg-white text-slate-900'
              }`}
            >
              <span className="text-base font-bold leading-none">{value}</span>
              <span className={`text-[10px] leading-none ${index === 0 ? 'text-white/80' : 'text-slate-400'}`}>
                [{index + 1}]{index === 0 ? ' min' : ''}
              </span>
            </span>
          ))
        )}
        <span className="text-sm text-slate-500">
          {heap.length}/{capacity} jobs
        </span>
      </div>

      <p role="status" className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
        {message}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={insertNext}
          disabled={step >= sequence.length}
          className="min-h-[44px] rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {step < sequence.length ? `Insert next job (${sequence[step]} pages)` : 'All assignment jobs inserted'}
        </button>
        <button
          type="button"
          onClick={insertAll}
          disabled={step >= sequence.length}
          className="min-h-[44px] rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:text-slate-300"
        >
          Insert all remaining
        </button>
        <button
          type="button"
          onClick={deleteMin}
          className="min-h-[44px] rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
        >
          Process smallest (deleteMin)
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
        </button>
      </div>

      <form
        className="mt-4 flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          insertCustom();
        }}
      >
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">Your own job (pages)</span>
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            placeholder="e.g. 7"
            className="min-h-[44px] w-36 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-base text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm"
          />
        </label>
        <button
          type="submit"
          className="min-h-[44px] rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
        >
          Insert custom job
        </button>
      </form>
    </InteractiveShell>
  );
};

/* CS502 — 0/1 knapsack explorer with the full DP table. */
const KnapsackExplorer: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const interactive = subject.interactive;
  const capacity = Math.max(1, asNumber(interactive.capacity, 50));
  const items = useMemo(
    () =>
      asArray(interactive.items).map((entry) => {
        const record = asRecord(entry);
        return {
          item: asNumber(record.item),
          weight: asNumber(record.weight),
          value: asNumber(record.value),
          selected: record.selected === true,
        };
      }),
    [interactive],
  );
  const dpValues = useMemo(
    () => asArray(asRecord(interactive.dpTable).values).map((row) => asArray(row).map((cell) => asNumber(cell))),
    [interactive],
  );
  const optimumValue = asNumber(interactive.totalValue, asNumber(subject.keyAnswers.maximumTotalValue));
  const optimumItems = asArray(interactive.selected).map((value) => asNumber(value));
  const [chosen, setChosen] = useState<Record<number, boolean>>({});

  if (!items.length) return <KeyAnswersFallback subject={subject} />;

  const selectedItems = items.filter((entry) => chosen[entry.item]);
  const totalWeight = selectedItems.reduce((sum, entry) => sum + entry.weight, 0);
  const totalValue = selectedItems.reduce((sum, entry) => sum + entry.value, 0);
  const unused = capacity - totalWeight;
  const overCapacity = totalWeight > capacity;
  const isOptimum =
    !overCapacity &&
    totalValue === optimumValue &&
    selectedItems.length === optimumItems.length &&
    optimumItems.every((item) => chosen[item]);

  return (
    <InteractiveShell
      title="Try it: 0/1 knapsack explorer"
      intro={`Toggle items in and out of the ${capacity} KG bag. The dynamic-programming optimum is value ${optimumValue} with items ${optimumItems.join(', ') || '—'}.`}
    >
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((entry) => {
          const active = Boolean(chosen[entry.item]);
          return (
            <label
              key={entry.item}
              className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm ${
                active ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-slate-900' : 'border-[#E5E0D5] bg-white text-slate-700'
              }`}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={(event) => setChosen((prev) => ({ ...prev, [entry.item]: event.target.checked }))}
                className="h-5 w-5 shrink-0 accent-[#1D4ED8]"
              />
              <span>
                <strong>Item {entry.item}</strong> — {entry.weight} KG, value {entry.value}
              </span>
            </label>
          );
        })}
      </div>

      <div
        role="status"
        className={`mt-4 rounded-xl p-4 text-sm leading-relaxed ${
          overCapacity ? 'bg-red-50 text-red-900' : isOptimum ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-50 text-slate-700'
        }`}
      >
        <p>
          Selected: {selectedItems.length ? selectedItems.map((entry) => `Item ${entry.item}`).join(', ') : 'nothing yet'} ·
          Weight <strong>{totalWeight} KG</strong> · Value <strong>{totalValue}</strong> ·{' '}
          {overCapacity ? (
            <strong>Over capacity by {totalWeight - capacity} KG — this selection cannot be carried.</strong>
          ) : (
            <>Unused capacity <strong>{unused} KG</strong>.</>
          )}
        </p>
        {!overCapacity && (
          <p className="mt-1">
            {isOptimum
              ? 'That is exactly the DP optimum. Well done.'
              : totalValue >= optimumValue
                ? 'Same value as the optimum, with a different item set — check the weights carefully.'
                : `The optimum value is ${optimumValue}, so this selection is ${optimumValue - totalValue} below it.`}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setChosen(Object.fromEntries(items.map((entry) => [entry.item, entry.selected])))}
          className="min-h-[44px] rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
        >
          Show optimum selection
        </button>
        <button
          type="button"
          onClick={() => setChosen({})}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear
        </button>
      </div>

      {dpValues.length > 0 && (
        <details className="mt-5">
          <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-[#1D4ED8]">
            Full DP table K[i][c] — {dpValues.length} rows × {dpValues[0]?.length ?? 0} capacities (scroll sideways)
          </summary>
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="border-collapse text-center text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-800">
                  <th scope="col" className="sticky left-0 border-b border-slate-200 bg-slate-100 px-2 py-1.5">i \ c</th>
                  {(dpValues[0] ?? []).map((_, capacityIndex) => (
                    <th key={capacityIndex} scope="col" className="border-b border-slate-200 px-2 py-1.5 font-semibold">
                      {capacityIndex}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dpValues.map((row, rowIndex) => (
                  <tr key={rowIndex} className={rowIndex % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                    <th scope="row" className="sticky left-0 border-b border-slate-100 bg-inherit px-2 py-1.5 font-semibold text-slate-700">
                      {rowIndex}
                    </th>
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className={`border-b border-slate-100 px-2 py-1.5 ${
                          rowIndex === dpValues.length - 1 && cellIndex === capacity
                            ? 'bg-[#1D4ED8] font-bold text-white'
                            : 'text-slate-700'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </InteractiveShell>
  );
};

/* CS614 — inverted index search + live bitmap AND. */
const IndexBitmapExplorer: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const interactive = subject.interactive;
  const indexEntries = useMemo(
    () =>
      asArray(interactive.invertedIndex).map((entry) => {
        const record = asRecord(entry);
        return {
          term: asString(record.term),
          postings: asArray(record.postings).map((posting) => asString(posting)),
          documentFrequency: asNumber(record.documentFrequency),
        };
      }),
    [interactive],
  );
  const bitmaps = useMemo(
    () =>
      asArray(interactive.bitmaps).map((entry) => {
        const record = asRecord(entry);
        return {
          column: asString(record.column),
          value: asString(record.value),
          bits: asString(record.bits),
          rows: asArray(record.rows).map((row) => asNumber(row)),
        };
      }),
    [interactive],
  );
  const [termQuery, setTermQuery] = useState('');
  const [leftIndex, setLeftIndex] = useState(0);
  const [rightIndex, setRightIndex] = useState(() =>
    Math.max(0, bitmaps.findIndex((bitmap) => bitmap.value === 'Active')),
  );

  if (!indexEntries.length && !bitmaps.length) return <KeyAnswersFallback subject={subject} />;

  const needle = termQuery.trim().toLowerCase();
  const matchedTerms = needle
    ? indexEntries.filter((entry) => entry.term.toLowerCase().includes(needle))
    : indexEntries;

  const left = bitmaps[leftIndex];
  const right = bitmaps[rightIndex];
  const width = Math.max(left?.bits.length ?? 0, right?.bits.length ?? 0);
  const andBits =
    left && right
      ? Array.from({ length: width }, (_, i) =>
          left.bits[i] === '1' && right.bits[i] === '1' ? '1' : '0',
        ).join('')
      : '';
  const andRows = andBits
    .split('')
    .map((bit, i) => (bit === '1' ? i + 1 : 0))
    .filter((row) => row > 0);

  const bitRow = (label: string, bits: string, highlight: boolean) => (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-36 shrink-0 text-sm font-semibold text-slate-700">{label}</span>
      <span className="flex gap-1" aria-label={`${label} bitmap ${bits}`}>
        {bits.split('').map((bit, i) => (
          <span
            key={i}
            className={`flex h-8 w-8 items-center justify-center rounded-md font-mono text-sm font-bold ${
              bit === '1'
                ? highlight
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-slate-800 text-white'
                : 'bg-slate-100 text-slate-400'
            }`}
          >
            {bit}
          </span>
        ))}
      </span>
      <span className="font-mono text-sm text-slate-500">{bits}</span>
    </div>
  );

  const bitmapSelect = (
    label: string,
    value: number,
    onChange: (next: number) => void,
  ) => (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-700">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-base text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm"
      >
        {bitmaps.map((bitmap, index) => (
          <option key={index} value={index}>
            {bitmap.column} = {bitmap.value} ({bitmap.bits})
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <InteractiveShell
      title="Try it: inverted index search & bitmap AND"
      intro="Search the inverted index by term, then AND any two bitmaps together — the result is computed live, bit by bit."
    >
      <label className="relative block sm:max-w-sm">
        <span className="sr-only">Search inverted index terms</span>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={termQuery}
          onChange={(event) => setTermQuery(event.target.value)}
          placeholder="Search a term, e.g. computer"
          className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 text-base text-slate-900 shadow-xs outline-none placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm"
        />
      </label>

      <div className="mt-3">
        {matchedTerms.length ? (
          <DataTable
            headers={['Term', 'Postings list', 'Document frequency']}
            rows={matchedTerms.map((entry) => [
              entry.term,
              `{${entry.postings.join(', ')}}`,
              entry.documentFrequency || entry.postings.length,
            ])}
          />
        ) : (
          <p role="status" className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
            No term matches “{termQuery}”. Terms are lower-case with no stemming — try “science” or “campus”.
          </p>
        )}
      </div>

      {bitmaps.length > 0 && (
        <div className="mt-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900">Bitmap rows</h3>
          <div className="space-y-2">
            {bitmaps.map((bitmap, index) => (
              <React.Fragment key={index}>
                {bitRow(`${bitmap.column} = ${bitmap.value}`, bitmap.bits, false)}
              </React.Fragment>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {bitmapSelect('First bitmap', leftIndex, setLeftIndex)}
            {bitmapSelect('Second bitmap (AND)', rightIndex, setRightIndex)}
          </div>
          {left && right && (
            <div role="status" className="space-y-2 rounded-xl bg-slate-50 p-4">
              {bitRow(left.value, left.bits, false)}
              {bitRow(right.value, right.bits, false)}
              {bitRow('AND result', andBits, true)}
              <p className="text-sm text-slate-700">
                {left.value} AND {right.value} = <strong className="font-mono">{andBits}</strong>
                {andRows.length
                  ? ` — matching fact-table row${andRows.length > 1 ? 's' : ''}: ${andRows.join(', ')}.`
                  : ' — no rows match both conditions.'}
              </p>
            </div>
          )}
        </div>
      )}
    </InteractiveShell>
  );
};

/* CS601 — wave matching quiz + live XOR / Hamming distance calculator. */
const WaveXorExplorer: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const interactive = subject.interactive;
  const matching = useMemo(
    () =>
      asArray(interactive.matching).map((entry) => {
        const record = asRecord(entry);
        return {
          wave: asString(record.wave),
          range: asString(record.range),
          correctChoice: asString(record.correctChoice),
        };
      }),
    [interactive],
  );
  const choices = useMemo(
    () => asArray(interactive.choices).map((choice) => asString(choice)).filter(Boolean),
    [interactive],
  );
  const xorData = asRecord(interactive.xor);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const [wordA, setWordA] = useState(asString(xorData.validCodeword, '11110'));
  const [wordB, setWordB] = useState(asString(xorData.receivedWord, '00101'));

  if (!matching.length && !choices.length) return <KeyAnswersFallback subject={subject} />;

  const score = matching.filter((entry, index) => answers[index] === entry.correctChoice).length;
  const usedChoices = Object.values(answers).filter(Boolean);
  const duplicated = usedChoices.filter((choice, index) => usedChoices.indexOf(choice) !== index);

  const cleanBits = (value: string) => value.replace(/[^01]/g, '').slice(0, 32);
  const bitsA = cleanBits(wordA);
  const bitsB = cleanBits(wordB);
  const sameLength = bitsA.length > 0 && bitsA.length === bitsB.length;
  const xorResult = sameLength
    ? bitsA.split('').map((bit, i) => (bit === bitsB[i] ? '0' : '1')).join('')
    : '';
  const hamming = xorResult.split('').filter((bit) => bit === '1').length;
  const differing = xorResult
    .split('')
    .map((bit, i) => (bit === '1' ? i + 1 : 0))
    .filter((position) => position > 0);

  return (
    <InteractiveShell
      title="Try it: wave matching & XOR calculator"
      intro="Match each wave type to its application (each choice is used exactly once), then test the XOR method with your own binary words."
    >
      <div className="space-y-3">
        {matching.map((entry, index) => {
          const answer = answers[index] ?? '';
          const correct = checked && answer === entry.correctChoice;
          const wrong = checked && answer !== '' && answer !== entry.correctChoice;
          return (
            <div
              key={index}
              className={`grid items-center gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_auto] ${
                correct ? 'border-emerald-300 bg-emerald-50' : wrong ? 'border-red-300 bg-red-50' : 'border-[#E5E0D5] bg-white'
              }`}
            >
              <p className="text-sm text-slate-800">
                <strong>{entry.wave}</strong>
                {entry.range ? <span className="text-slate-500"> — {entry.range}</span> : null}
                {checked && (
                  <span className={`mt-1 block font-semibold ${correct ? 'text-emerald-800' : 'text-red-800'}`}>
                    {correct ? 'Correct.' : `Correct answer: ${entry.correctChoice}.`}
                  </span>
                )}
              </p>
              <label className="block">
                <span className="sr-only">Choice for {entry.wave}</span>
                <select
                  value={answer}
                  onChange={(event) => {
                    setAnswers((prev) => ({ ...prev, [index]: event.target.value }));
                    setChecked(false);
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-base text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:w-44 sm:text-sm"
                >
                  <option value="">Select…</option>
                  {choices.map((choice) => (
                    <option key={choice} value={choice}>
                      {choice}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          );
        })}
      </div>

      {duplicated.length > 0 && (
        <p role="status" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          {[...new Set(duplicated)].join(', ')} is used more than once — in the assignment each choice
          ({choices.join(', ')}) is used exactly once.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setChecked(true)}
          className="min-h-[44px] rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
        >
          Check matching
        </button>
        {checked && (
          <p role="status" className="text-sm font-semibold text-slate-800">
            Score: {score} / {matching.length}
            {score === matching.length ? ' — perfect matching.' : ''}
          </p>
        )}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <h3 className="text-base font-bold text-slate-900">XOR & Hamming distance calculator</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Valid codeword (binary)</span>
            <input
              type="text"
              inputMode="numeric"
              value={wordA}
              onChange={(event) => setWordA(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 font-mono text-base tracking-widest text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Received word (binary)</span>
            <input
              type="text"
              inputMode="numeric"
              value={wordB}
              onChange={(event) => setWordB(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 font-mono text-base tracking-widest text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm"
            />
          </label>
        </div>
        <div role="status" className="mt-3 rounded-xl bg-slate-50 p-4 font-mono text-sm leading-relaxed text-slate-800">
          {sameLength ? (
            <>
              <p>{bitsA} XOR {bitsB} = <strong>{xorResult}</strong></p>
              <p className="font-sans">
                Hamming distance = <strong>{hamming}</strong>
                {differing.length
                  ? ` (bits differ at position${differing.length > 1 ? 's' : ''} ${differing.join(', ')})`
                  : ' — the words are identical.'}
              </p>
            </>
          ) : (
            <p className="font-sans text-slate-600">
              Enter two binary words of the same length (only 0 and 1) to see the XOR result and Hamming distance.
            </p>
          )}
        </div>
      </div>
    </InteractiveShell>
  );
};

/* CS403P — SQL query explorer + student-only screenshot checklist. */
const SqlExplorer: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const interactive = subject.interactive;
  const queries = asRecord(interactive.queries);
  const departments = useMemo(
    () =>
      asArray(interactive.departments).map((entry) => {
        const record = asRecord(entry);
        return {
          departmentId: asNumber(record.departmentId),
          departmentName: asString(record.departmentName),
          location: asString(record.location),
        };
      }),
    [interactive],
  );
  const employees = useMemo(
    () =>
      asArray(interactive.employees).map((entry) => {
        const record = asRecord(entry);
        return {
          employeeId: asNumber(record.employeeId),
          employeeName: asString(record.employeeName),
          departmentId: asNumber(record.departmentId),
          salaryDisplay: asString(record.salaryDisplay, String(asNumber(record.salary))),
          employmentStatus: asString(record.employmentStatus),
        };
      }),
    [interactive],
  );
  const screenshotData = asRecord(interactive.screenshotChecklist);
  const screenshots = asArray(screenshotData.screenshots).map((entry) => {
    const record = asRecord(entry);
    return {
      id: asString(record.id),
      title: asString(record.title),
      marks: asNumber(record.marks),
      mustShow: asString(record.mustShow),
    };
  });
  const [doneShots, setDoneShots] = useState<Record<string, boolean>>({});
  const [showEmployees, setShowEmployees] = useState(false);

  if (!departments.length && !Object.keys(queries).length) return <KeyAnswersFallback subject={subject} />;

  const queryBlock = (key: string, label: string) => {
    const query = asRecord(queries[key]);
    const sql = asString(query.sql);
    const result = asRecord(query.resultTable);
    const headers = asArray(result.headers).map((header) => asString(header));
    const rows = asArray(result.rows).map((row) =>
      asArray(row).map((cell) => (typeof cell === 'number' ? cell : asString(cell))),
    );
    if (!sql && !rows.length) return null;
    return (
      <div key={key} className="space-y-2">
        <h3 className="text-base font-bold text-slate-900">
          {label}
          {query.marks ? <span className="ml-2 text-sm font-semibold text-slate-500">({asNumber(query.marks)} marks)</span> : null}
        </h3>
        {sql ? (
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-[13px] leading-relaxed text-slate-100">
            <code>{sql}</code>
          </pre>
        ) : null}
        {rows.length > 0 && <DataTable headers={headers} rows={rows} />}
      </div>
    );
  };

  const doneCount = screenshots.filter((shot) => doneShots[shot.id]).length;

  return (
    <InteractiveShell
      title="Try it: SQL query explorer"
      intro="The two graded queries with their exact result tables, the departments/employees data behind them, and your screenshot checklist."
    >
      <div className="space-y-6">
        {queryBlock('a', 'Question (a) — total employees & highest salary')}
        {queryBlock('b', 'Question (b) — employees & average salary per department')}
      </div>

      {departments.length > 0 && (
        <div className="mt-6">
          <h3 className="text-base font-bold text-slate-900">Departments ({departments.length})</h3>
          <div className="mt-2">
            <DataTable
              headers={['Department ID', 'Department name', 'Location', 'Employees']}
              rows={departments.map((department) => [
                department.departmentId,
                department.departmentName,
                department.location,
                employees.filter((employee) => employee.departmentId === department.departmentId).length,
              ])}
            />
          </div>
        </div>
      )}

      {employees.length > 0 && (
        <div className="mt-4">
          <button
            type="button"
            aria-expanded={showEmployees}
            onClick={() => setShowEmployees((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            {showEmployees ? 'Hide' : 'Show'} all {employees.length} employee rows
            <ChevronDown className={`h-4 w-4 transition-transform ${showEmployees ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
          {showEmployees && (
            <div className="mt-3">
              <DataTable
                compact
                headers={['Employee ID', 'Employee name', 'Department ID', 'Salary', 'Status']}
                rows={employees.map((employee) => [
                  employee.employeeId,
                  employee.employeeName,
                  employee.departmentId,
                  employee.salaryDisplay,
                  employee.employmentStatus,
                ])}
              />
            </div>
          )}
        </div>
      )}

      {screenshots.length > 0 && (
        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="text-base font-bold text-slate-900">
            Screenshot checklist ({doneCount}/{screenshots.length} taken)
          </h3>
          <div
            role="alert"
            className="mt-3 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>
              {asString(
                screenshotData.warning,
                'SSMS screenshots must be taken by you, the student, in MS SQL Server — they are never fabricated for you.',
              )}{' '}
              Run the script yourself and capture each screen with your own VU ID and name visible.
            </p>
          </div>
          <div className="mt-3 space-y-2">
            {screenshots.map((shot) => (
              <label
                key={shot.id}
                className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-sm text-slate-800"
              >
                <input
                  type="checkbox"
                  checked={Boolean(doneShots[shot.id])}
                  onChange={(event) => setDoneShots((prev) => ({ ...prev, [shot.id]: event.target.checked }))}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#1D4ED8]"
                />
                <span>
                  <strong>
                    Screenshot ({shot.id}) — {shot.title}
                  </strong>{' '}
                  <span className="text-slate-500">({shot.marks} marks)</span>
                  {shot.mustShow ? <span className="mt-0.5 block text-slate-600">Must show: {shot.mustShow}</span> : null}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </InteractiveShell>
  );
};

/* Shared classification-quiz renderer (CS625 scenarios, CS615 model quiz). */
interface QuizItem {
  label: string;
  prompt: string;
  answer: string;
  explanation?: string;
}

const ClassificationQuiz: React.FC<{ items: QuizItem[]; options: string[]; idPrefix: string }> = ({
  items,
  options,
  idPrefix,
}) => {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const score = items.filter((item, index) => answers[index] === item.answer).length;
  return (
    <div>
      <div className="space-y-3">
        {items.map((item, index) => {
          const answer = answers[index] ?? '';
          const correct = checked && answer === item.answer;
          const wrong = checked && answer !== item.answer;
          return (
            <div
              key={index}
              className={`rounded-xl border p-3 ${
                correct ? 'border-emerald-300 bg-emerald-50' : wrong ? 'border-red-300 bg-red-50' : 'border-[#E5E0D5] bg-white'
              }`}
            >
              <p className="text-sm leading-relaxed text-slate-800">
                <strong>{item.label}:</strong> {item.prompt}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <label className="block">
                  <span className="sr-only">Your classification for {item.label}</span>
                  <select
                    id={`${idPrefix}-${index}`}
                    value={answer}
                    onChange={(event) => {
                      setAnswers((prev) => ({ ...prev, [index]: event.target.value }));
                      setChecked(false);
                    }}
                    className="min-h-[44px] rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-base text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm"
                  >
                    <option value="">Select…</option>
                    {options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                {checked && (
                  <p role="status" className={`text-sm font-semibold ${correct ? 'text-emerald-800' : 'text-red-800'}`}>
                    {correct ? 'Correct.' : `Correct answer: ${item.answer}.`}
                  </p>
                )}
              </div>
              {checked && item.explanation ? (
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.explanation}</p>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setChecked(true)}
          className="min-h-[44px] rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
        >
          Check answers
        </button>
        {checked && (
          <p role="status" className="text-sm font-semibold text-slate-800">
            Score: {score} / {items.length}
            {score === items.length ? ' — perfect.' : ''}
          </p>
        )}
      </div>
    </div>
  );
};

/* CS625 — certification/licensing + hacking/eavesdropping classification quiz. */
const EthicsQuiz: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const interactive = subject.interactive;
  const toItems = (value: unknown): QuizItem[] =>
    asArray(value).map((entry, index) => {
      const record = asRecord(entry);
      return {
        label: asString(record.label, `Scenario ${index + 1}`),
        prompt: asString(record.scenario),
        answer: asString(record.answer),
        explanation: asString(record.decisiveCue)
          ? `Decisive cue: ${asString(record.decisiveCue)}`
          : undefined,
      };
    });
  const question1 = asRecord(interactive.question1);
  const question2 = asRecord(interactive.question2);
  const items1 = toItems(question1.scenarios);
  const items2 = toItems(question2.cases);

  if (!items1.length && !items2.length) return <KeyAnswersFallback subject={subject} />;

  return (
    <InteractiveShell
      title="Try it: classification quiz"
      intro="Classify every scenario yourself first, then check — the decisive cue is shown with each answer."
    >
      {items1.length > 0 && (
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Question 1 — {asString(question1.title, 'Certification or Licensing')}
          </h3>
          <div className="mt-3">
            <ClassificationQuiz items={items1} options={['Certification', 'Licensing']} idPrefix="cs625-q1" />
          </div>
        </div>
      )}
      {items2.length > 0 && (
        <div className="mt-8 border-t border-slate-100 pt-5">
          <h3 className="text-base font-bold text-slate-900">
            Question 2 — {asString(question2.title, 'Computer Hacking or Eavesdropping')}
          </h3>
          {asString(question2.intro) ? (
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{asString(question2.intro)}</p>
          ) : null}
          <div className="mt-3">
            <ClassificationQuiz
              items={items2}
              options={['Computer Hacking', 'Eavesdropping']}
              idPrefix="cs625-q2"
            />
          </div>
        </div>
      )}
    </InteractiveShell>
  );
};

/* CS615 — three-release planner + SDLC model quiz. */
const ReleasePlanner: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const interactive = subject.interactive;
  const releases = useMemo(
    () =>
      asArray(interactive.releasePlanner).map((entry) => {
        const record = asRecord(entry);
        return {
          release: asNumber(record.release),
          name: asString(record.name),
          features: asArray(record.features).map((feature) => asString(feature)),
          feedbackGate: asString(record.feedbackGate),
        };
      }),
    [interactive],
  );
  const quizItems = useMemo<QuizItem[]>(
    () =>
      asArray(interactive.modelComparisonQuiz).map((entry, index) => {
        const record = asRecord(entry);
        return {
          label: `Cue ${index + 1}`,
          prompt: asString(record.cue),
          answer: asString(record.answer),
        };
      }),
    [interactive],
  );
  const modelOptions = useMemo(
    () => [...new Set(quizItems.map((item) => item.answer).filter(Boolean))],
    [quizItems],
  );
  const [planned, setPlanned] = useState<Record<string, boolean>>({});

  if (!releases.length && !quizItems.length) return <KeyAnswersFallback subject={subject} />;

  const totalFeatures = releases.reduce((sum, release) => sum + release.features.length, 0);
  const plannedCount = Object.values(planned).filter(Boolean).length;

  return (
    <InteractiveShell
      title="Try it: release planner & model quiz"
      intro="Tick each feature into its planned release as you study the incremental plan, then match every project cue to its SDLC model."
    >
      {releases.length > 0 && (
        <div>
          <div className="grid gap-4 md:grid-cols-3">
            {releases.map((release) => (
              <div key={release.release} className="rounded-2xl border border-[#E5E0D5] bg-slate-50 p-4">
                <h3 className="text-base font-bold text-slate-900">
                  Release {release.release}
                  {release.name ? <span className="block text-sm font-semibold text-[#1D4ED8]">{release.name}</span> : null}
                </h3>
                <div className="mt-3 space-y-2">
                  {release.features.map((feature) => {
                    const key = `${release.release}:${feature}`;
                    return (
                      <label
                        key={key}
                        className="flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm text-slate-800"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(planned[key])}
                          onChange={(event) => setPlanned((prev) => ({ ...prev, [key]: event.target.checked }))}
                          className="mt-0.5 h-5 w-5 shrink-0 accent-[#1D4ED8]"
                        />
                        <span>{feature}</span>
                      </label>
                    );
                  })}
                </div>
                {release.feedbackGate ? (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    <strong className="text-slate-800">Feedback gate:</strong> {release.feedbackGate}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
          <p role="status" className="mt-3 text-sm font-semibold text-slate-700">
            {plannedCount} / {totalFeatures} features planned
            {plannedCount === totalFeatures && totalFeatures > 0
              ? ' — full three-release plan covered.'
              : '.'}
          </p>
        </div>
      )}

      {quizItems.length > 0 && (
        <div className="mt-8 border-t border-slate-100 pt-5">
          <h3 className="text-base font-bold text-slate-900">Which SDLC model fits each cue?</h3>
          <div className="mt-3">
            <ClassificationQuiz items={quizItems} options={modelOptions} idPrefix="cs615-model" />
          </div>
        </div>
      )}
    </InteractiveShell>
  );
};

const InteractiveSection: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  switch (subject.interactive.type) {
    case 'min-heap-simulator':
      return <HeapSimulator subject={subject} />;
    case 'knapsack-dp':
      return <KnapsackExplorer subject={subject} />;
    case 'inverted-index-and-bitmaps':
      return <IndexBitmapExplorer subject={subject} />;
    case 'wave-matching-and-xor':
      return <WaveXorExplorer subject={subject} />;
    case 'sql-employee-explorer':
      return <SqlExplorer subject={subject} />;
    case 'classification-quiz':
      return <EthicsQuiz subject={subject} />;
    case 'release-planner-model-quiz':
      return <ReleasePlanner subject={subject} />;
    default:
      return <KeyAnswersFallback subject={subject} />;
  }
};

/* ------------------------------------------------------------------ */
/* Studio page                                                         */
/* ------------------------------------------------------------------ */

const COVER_STYLES: Array<{ id: DocCoverStyle; name: string; hint: string }> = [
  { id: 'classic', name: 'Classic centred', hint: 'Centred title block' },
  { id: 'banner', name: 'Colour banner', hint: 'Theme-colour header band' },
  { id: 'minimal', name: 'Minimal left', hint: 'Clean left-aligned cover' },
];

export const AssignmentStudioPage: React.FC<AssignmentStudioPageProps> = ({
  slug,
  onOpenAssignment,
  onNavigateHub,
}) => {
  const subject = getAssignmentBySlug(slug);

  const [studentName, setStudentName] = useState(() => readStored(NAME_KEY));
  const [vuid, setVuid] = useState(() => readStored(VUID_KEY));
  const [variant, setVariant] = useState('');
  const [themeId, setThemeId] = useState(DOC_THEMES[0].id);
  const [fontId, setFontId] = useState(DOC_FONTS[0].id);
  const [fontSize, setFontSize] = useState(12);
  const [pageStyle, setPageStyle] = useState<DocPageStyle>('a4');
  const [coverStyle, setCoverStyle] = useState<DocCoverStyle>('classic');
  const [headingStyle, setHeadingStyle] = useState<VariantSelection['headingStyle']>('accent');
  const [tableStyle, setTableStyle] = useState<VariantSelection['tableStyle']>('accent');
  const [marginStyle, setMarginStyle] = useState<VariantSelection['marginStyle']>('normal');
  const [headerFooterStyle, setHeaderFooterStyle] = useState<VariantSelection['headerFooterStyle']>('subject');
  const [listStyle, setListStyle] = useState<VariantSelection['listStyle']>('bullet');
  const [introStyle, setIntroStyle] = useState<VariantSelection['introStyle']>('direct');
  const [seededFor, setSeededFor] = useState('');
  const [checklistDone, setChecklistDone] = useState<Record<number, boolean>>({});
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [downloadDone, setDownloadDone] = useState('');
  const [styleFlash, setStyleFlash] = useState(false);
  const previewRef = useRef<HTMLElement | null>(null);
  const flashTimer = useRef<number | undefined>(undefined);

  useEffect(() => storeValue(NAME_KEY, studentName), [studentName]);
  useEffect(() => storeValue(VUID_KEY, vuid), [vuid]);
  useEffect(() => {
    setVariant(subject?.variants[0] ?? '');
    setChecklistDone({});
    setDownloadError('');
    setSeededFor('');
  }, [subject?.code]); // eslint-disable-line react-hooks/exhaustive-deps

  const applySelection = (sel: VariantSelection) => {
    if (!subject) return;
    setVariant(subject.variants[sel.variantIndex % subject.variants.length] ?? subject.variants[0]);
    setThemeId(sel.themeId);
    setFontId(sel.fontId);
    setFontSize(sel.fontSize);
    setPageStyle(sel.page);
    setCoverStyle(sel.cover);
    setHeadingStyle(sel.headingStyle);
    setTableStyle(sel.tableStyle);
    setMarginStyle(sel.marginStyle);
    setHeaderFooterStyle(sel.headerFooterStyle);
    setListStyle(sel.listStyle);
    setIntroStyle(sel.introStyle);
  };

  // VUID seed: same VU ID always gets the same unique combination.
  // Applied only when the student finishes typing (field blur) or from a
  // previously stored ID on first load — never per keystroke, so the
  // design does not jump around while the ID is being typed.
  const applySeededVariant = (rawVuid: string) => {
    const seed = rawVuid.trim().toUpperCase();
    if (!subject || seed.length < 5 || seededFor === seed) return;
    applySelection(selectionFromSeed(`${subject.code}:${seed}`, subject.variants.length));
    setSeededFor(seed);
  };
  useEffect(() => {
    // First load with a stored VU ID: seed once. Typing afterwards is
    // handled by onBlur, not by this effect.
    if (vuid.trim().length >= 5) applySeededVariant(vuid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject?.code]);

  if (!subject) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-8 text-center shadow-xs">
          <h1 className="text-2xl font-bold text-slate-900">Assignment studio not found</h1>
          <p className="mt-2 text-sm text-slate-600">
            This studio link does not match any Fall 2026 Assignment 2 subject.
          </p>
          <button
            type="button"
            onClick={onNavigateHub}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Assignments Studio
          </button>
        </div>
      </div>
    );
  }

  const theme = resolveTheme(themeId);
  const font = resolveFont(fontId);
  const accent = `#${theme.accent}`;
  const tint = `#${theme.tint}`;
  const displayName = studentName.trim() || '{{Student Name}}';
  const displayVuid = vuid.trim() || '{{VU ID}}';
  const isCpp = subject.code === 'CS301';
  const lowerCode = subject.code.toLowerCase();
  const credentialsMissing = !studentName.trim() || !vuid.trim();
  const checklistCount = Object.values(checklistDone).filter(Boolean).length;

  // Link existence verified by the coordinator: CS403P has no course page,
  // no midterm-reviews page and no study guide — library fallback, Demo Exam
  // and finalterm reviews only. The other six subjects have every link type.
  const internalLinks: Array<{ label: string; href: string }> =
    subject.code === 'CS403P'
      ? [
          { label: 'CS403P in the course library', href: '/?course=CS403P' },
          { label: 'CS403P Demo Exam (midterm MCQs)', href: '/mcqs/cs403p-midterm' },
          { label: 'CS403P finalterm reviews', href: '/finalterm-reviews/cs403p' },
          { label: 'All Assignment 2 studios', href: '/assignments/' },
          { label: 'VU Assignment Solution 2026 guide', href: '/vu-assignment-solution-2026' },
        ]
      : [
          { label: `${subject.code} ${subject.fullName} course page`, href: `/courses/${lowerCode}` },
          { label: `${subject.code} Demo Exam (midterm MCQs)`, href: `/mcqs/${lowerCode}-midterm` },
          { label: `${subject.code} midterm reviews`, href: `/midterm-reviews/${lowerCode}` },
          { label: `${subject.code} finalterm reviews`, href: `/finalterm-reviews/${lowerCode}` },
          { label: `${subject.code} study guide`, href: `/study-guide/${subject.code}/` },
          { label: 'All Assignment 2 studios', href: '/assignments/' },
          { label: 'VU Assignment Solution 2026 guide', href: '/vu-assignment-solution-2026' },
        ];

  const variantIndex = Math.max(0, subject.variants.indexOf(variant));
  const currentSelection: VariantSelection = {
    variantIndex,
    themeId,
    fontId,
    fontSize,
    page: pageStyle,
    cover: coverStyle,
    headingStyle,
    tableStyle,
    marginStyle,
    headerFooterStyle,
    listStyle,
    introStyle,
  };
  const variantCode = variantCodeFromSelection(currentSelection);
  const exportOptions = {
    name: studentName,
    vuid,
    variant,
    theme: themeId,
    font: fontId,
    fontSize,
    page: pageStyle,
    cover: coverStyle,
    headingStyle,
    tableStyle,
    marginStyle,
    headerFooterStyle,
    listStyle,
    introStyle,
  };

  const cleanCpp = () => {
    const header =
      `// ${subject.code} ${subject.fullName} — Assignment No. ${subject.assignmentNo} (${subject.semester})\n` +
      `// Student: ${displayName} | VU ID: ${displayVuid}\n\n`;
    const body = CS301_SAMPLE_CPP
      .split('BC123456789').join(vuid.trim() || 'BC123456789')
      .split('\n')
      .filter((line) => !/sample|template|identical|zero marks|studio|mihora/i.test(line))
      .join('\n')
      .replace(/^\/\/ =+\n(?:\/\/.*\n)*?\/\/ =+\n/, '');
    return header + body.replace(/^\n+/, '');
  };

  const saveBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const download = async () => {
    setDownloadError('');
    setDownloadDone('');
    setDownloading(true);
    try {
      const fileId = (vuid.trim() || 'Student').replace(/[^A-Za-z0-9_-]/g, '');
      let blob: Blob;
      let filename: string;
      if (isCpp) {
        blob = new Blob([cleanCpp()], { type: 'text/plain;charset=utf-8' });
        filename = `${subject.code}-Assignment2-${fileId}.cpp`;
      } else {
        blob = await buildAssignmentDocx(subject, exportOptions);
        filename = `${subject.code}-Assignment2-${fileId}.docx`;
      }
      saveBlob(blob, filename);
      setDownloadDone(`Downloaded ${filename} (variant ${variantCode}). Open it, read it once, then submit your own edited file on the LMS.`);
    } catch {
      setDownloadError('The download could not be created in this browser. Please try again, or use a desktop browser.');
    } finally {
      setDownloading(false);
    }
  };

  const downloadPdf = async () => {
    setDownloadError('');
    setDownloadDone('');
    setDownloading(true);
    try {
      const fileId = (vuid.trim() || 'Student').replace(/[^A-Za-z0-9_-]/g, '');
      const blob = await buildAssignmentPdf(subject, {
        ...exportOptions,
        cppCode: isCpp ? cleanCpp() : undefined,
      });
      const filename = `${subject.code}-Assignment2-${fileId}.pdf`;
      saveBlob(blob, filename);
      setDownloadDone(`Downloaded ${filename} for reading/printing. For the LMS, submit the ${isCpp ? '.cpp' : 'Word (.docx)'} file — PDF is not the instructor format.`);
    } catch {
      setDownloadError('The PDF could not be created in this browser. Please try again, or use a desktop browser.');
    } finally {
      setDownloading(false);
    }
  };

  const flashPreview = () => {
    setStyleFlash(true);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setStyleFlash(false), 1400);
    const el = previewRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.6 || rect.bottom < 0) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const shuffleVariant = () => {
    // Guarantee a visibly different style every press: different variant,
    // different theme colour and different cover from what is on screen.
    let next = selectionFromSeed(`${subject.code}:${Date.now()}:${Math.random()}`, subject.variants.length);
    for (let attempt = 0; attempt < 40; attempt += 1) {
      if (next.variantIndex !== variantIndex && next.themeId !== themeId && next.cover !== coverStyle) break;
      next = selectionFromSeed(`${subject.code}:${Date.now()}:${Math.random()}:${attempt}`, subject.variants.length);
    }
    applySelection(next);
    flashPreview();
  };

  const chooseVariant = (entry: string) => {
    // Choosing a style visibly restyles the whole preview (theme, cover,
    // font, headings), not just the variant name.
    const index = Math.max(0, subject.variants.indexOf(entry));
    const sel = selectionFromSeed(`${subject.code}:style:${index}`, subject.variants.length);
    applySelection({ ...sel, variantIndex: index });
    flashPreview();
  };

  const selectClass =
    'min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-base text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm';
  const inputClass = selectClass;
  const labelClass = 'mb-1 block text-sm font-semibold text-slate-700';

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-28 pt-6 sm:px-6 sm:py-12 lg:px-8 lg:pb-12">
      {/* Header */}
      <header>
        <a
          href="/assignments/"
          onClick={(event) => {
            if (isPlainLeftClick(event)) {
              event.preventDefault();
              onNavigateHub();
            }
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All Assignment 2 studios
        </a>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">Assignment {subject.assignmentNo} · {subject.semester}</p>
        <h1 className="mt-1 text-2xl font-bold leading-tight text-slate-900 sm:text-4xl">
          {subject.code} {subject.fullName}
        </h1>
        <p className="mt-1 text-base text-slate-600">{subject.subtitle}</p>
        <p className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">
            <CalendarDays className="h-4 w-4" aria-hidden="true" /> Due {subject.dueDateDisplay}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">{subject.marks} marks</span>
        </p>
      </header>

      <p role="alert" className="flex items-start gap-2 text-sm leading-relaxed text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span><strong>Sample for learning only.</strong> Rewrite it in your own words — identical submissions can receive zero marks.</span>
      </p>

      <ol className="grid grid-cols-2 gap-2 text-sm font-semibold text-slate-700 lg:grid-cols-4" aria-label="How to use this studio">
        {['Write your name and VU ID', 'Choose a style', 'Check the preview', 'Download your file'].map((step, index) => (
          <li key={step} className="flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-xs">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-xs font-bold text-white">{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>

      {/* Controls + preview */}
      <div className="grid items-start gap-6 lg:grid-cols-[380px_1fr]">
        <section
          aria-label="Customise your file"
          className="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs sm:p-6"
        >
          <h2 className="text-xl font-bold text-slate-900">Step 1 — Your details</h2>
          <p className="mt-1 flex items-start gap-1.5 text-sm leading-relaxed text-slate-600">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
Stored only in this browser, never sent anywhere. They appear in your preview and file.
            </span>
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="studio-name" className={labelClass}>Student name</label>
              <input
                id="studio-name"
                type="text"
                autoComplete="name"
                value={studentName}
                onChange={(event) => setStudentName(event.target.value)}
                placeholder="e.g. Ali Ahmed"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="studio-vuid" className={labelClass}>VU ID</label>
              <input
                id="studio-vuid"
                type="text"
                autoComplete="off"
                value={vuid}
                onChange={(event) => setVuid(event.target.value)}
                onBlur={(event) => applySeededVariant(event.target.value)}
                placeholder="e.g. BC123456789"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="studio-variant" className={labelClass}>Step 2 — Choose a style ({subject.variants.length} options)</label>
              <select
                id="studio-variant"
                value={variant}
                onChange={(event) => chooseVariant(event.target.value)}
                className={selectClass}
              >
                {subject.variants.map((entry, index) => (
                  <option key={`${entry}-${index}`} value={entry}>
                    {index + 1}. {variantDisplayName(entry, subject.code)}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-sm text-slate-500">
                Only the presentation changes — answers are locked and stay correct. Pick a style
                above or press Shuffle and watch the preview change. Your unique combination from{' '}
                {VARIANT_COMBINATION_COUNT.toLocaleString()} variants is picked when you finish
                typing your VU ID.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span aria-live="polite" className={`rounded-full px-3 py-1.5 text-sm font-bold transition-colors ${styleFlash ? 'bg-[#1D4ED8] text-white' : 'bg-slate-100 text-slate-700'}`}>Your variant: {variantCode}</span>
                <button type="button" onClick={shuffleVariant} className="min-h-[44px] rounded-full border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-[#1D4ED8] hover:border-[#1D4ED8]">
                  Shuffle my style
                </button>
              </div>
            </div>

            <details className="rounded-xl border border-[#E5E0D5] px-3 py-2">
              <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-slate-700">
                More design choices (optional)
              </summary>
              <div className="space-y-4 pb-2 pt-2">
            <fieldset>
              <legend className={labelClass}>Document theme</legend>
              <div className="flex flex-wrap gap-2">
                {DOC_THEMES.map((entry) => {
                  const active = entry.id === themeId;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      aria-pressed={active}
                      title={entry.name}
                      onClick={() => setThemeId(entry.id)}
                      className={`flex min-h-[44px] items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 text-sm font-semibold transition-colors ${
                        active ? 'border-slate-900 text-slate-900' : 'border-[#E5E0D5] text-slate-600 hover:border-slate-400'
                      }`}
                    >
                      <span
                        className="h-7 w-7 shrink-0 rounded-full border border-black/10"
                        style={{ backgroundColor: `#${entry.accent}` }}
                        aria-hidden="true"
                      />
                      {entry.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-sm text-slate-500">Selected: {theme.name}</p>
            </fieldset>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="studio-font" className={labelClass}>Font</label>
                <select
                  id="studio-font"
                  value={fontId}
                  onChange={(event) => setFontId(event.target.value)}
                  className={selectClass}
                >
                  {DOC_FONTS.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="studio-page" className={labelClass}>Page size</label>
                <select
                  id="studio-page"
                  value={pageStyle}
                  onChange={(event) => setPageStyle(event.target.value as DocPageStyle)}
                  className={selectClass}
                >
                  <option value="a4">A4</option>
                  <option value="letter">Letter</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="studio-font-size" className={labelClass}>
                Font size: {fontSize} pt
              </label>
              <input
                id="studio-font-size"
                type="range"
                min={10}
                max={14}
                step={0.5}
                value={fontSize}
                onChange={(event) => setFontSize(Number(event.target.value))}
                className="min-h-[44px] w-full accent-[#1D4ED8]"
              />
            </div>

            <fieldset>
              <legend className={labelClass}>Cover style</legend>
              <div className="grid grid-cols-3 gap-2">
                {COVER_STYLES.map((entry) => {
                  const active = entry.id === coverStyle;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      aria-pressed={active}
                      title={entry.hint}
                      onClick={() => setCoverStyle(entry.id)}
                      className={`min-h-[44px] rounded-xl border px-2 py-2 text-sm font-semibold transition-colors ${
                        active
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-slate-900'
                          : 'border-[#E5E0D5] bg-white text-slate-600 hover:border-[#1D4ED8]'
                      }`}
                    >
                      {entry.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>

              {[
                { id: 'studio-heading', label: 'Heading style', value: headingStyle, set: setHeadingStyle, options: DOC_HEADING_STYLES },
                { id: 'studio-table', label: 'Table style', value: tableStyle, set: setTableStyle, options: DOC_TABLE_STYLES },
                { id: 'studio-margin', label: 'Page margins', value: marginStyle, set: setMarginStyle, options: DOC_MARGIN_STYLES },
                { id: 'studio-header-footer', label: 'Header & footer', value: headerFooterStyle, set: setHeaderFooterStyle, options: DOC_HEADER_FOOTER_STYLES },
                { id: 'studio-list', label: 'List style', value: listStyle, set: setListStyle, options: DOC_LIST_STYLES },
                { id: 'studio-intro', label: 'Opening line style', value: introStyle, set: setIntroStyle, options: DOC_INTRO_STYLES },
              ].map((field) => (
                <div key={field.id}>
                  <label htmlFor={field.id} className={labelClass}>{field.label}</label>
                  <select
                    id={field.id}
                    value={field.value}
                    onChange={(event) => (field.set as (value: string) => void)(event.target.value)}
                    className={selectClass}
                  >
                    {field.options.map((entry) => (
                      <option key={entry.id} value={entry.id}>{entry.name}</option>
                    ))}
                  </select>
                </div>
              ))}
              </div>
            </details>

            {credentialsMissing && (
              <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
                Add your name and VU ID above so the downloaded file carries your own details.
                Without them the file keeps the {'{{Student Name}}'} / {'{{VU ID}}'} placeholders.
              </p>
            )}
            {downloadError && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm leading-relaxed text-red-900">
                {downloadError}
              </p>
            )}

            <button
              type="button"
              onClick={download}
              disabled={downloading}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-wait disabled:bg-slate-300"
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              {downloading
                ? 'Preparing your file…'
                : isCpp
                  ? 'Step 4 — Download my .cpp file'
                  : 'Step 4 — Download my Word file'}
            </button>
            {downloadDone && (
              <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-900">{downloadDone}</p>
            )}
            <p className="text-center text-sm text-slate-500">
              {subject.code}-Assignment2-{(vuid.trim() || 'Student').replace(/[^A-Za-z0-9_-]/g, '')}
              {isCpp ? '.cpp' : '.docx'} · Variant {variantCode}
            </p>
            <button
              type="button"
              onClick={downloadPdf}
              disabled={downloading}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5E0D5] bg-white px-4 py-3 text-base font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:bg-slate-100"
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              Also download PDF (reading only)
            </button>
            <p className="text-center text-sm leading-relaxed text-slate-500">
              PDF is <strong>not</strong> the instructor format. Submit the {isCpp ? '.cpp' : 'Word (.docx)'} file on the LMS; use PDF only for reading or printing.
            </p>
          </div>
        </section>

        {/* Word-like preview — document theme is scoped to this page only. */}
        <section aria-label="Document preview" className="min-w-0 scroll-mt-4" ref={previewRef}>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Step 3 — Check the preview</h2>
          <div className={`rounded-2xl border bg-slate-100 p-2 shadow-xs transition-shadow sm:p-6 ${styleFlash ? 'border-[#1D4ED8] ring-4 ring-[#1D4ED8]/30' : 'border-[#E5E0D5]'}`}>
            <article
              className="mx-auto bg-white text-slate-900 shadow-md"
              style={{
                width: '100%',
                maxWidth: pageStyle === 'letter' ? '816px' : '794px',
                padding:
                  marginStyle === 'narrow'
                    ? 'clamp(14px, 4vw, 36px)'
                    : marginStyle === 'wide'
                      ? 'clamp(20px, 8vw, 84px)'
                      : 'clamp(16px, 6vw, 64px)',
                fontFamily: font.css,
                fontSize: `${fontSize}pt`,
                lineHeight: 1.55,
              }}
            >
              <div
                className="mb-6 flex flex-wrap justify-between gap-2 border-b pb-2 text-[0.78em] text-slate-500"
                style={{ borderColor: tint }}
              >
                <span>
                  {subject.code} {subject.fullName} — Assignment {subject.assignmentNo} ({subject.semester})
                </span>
                <span>
                  {displayName} · {displayVuid}
                </span>
              </div>

              {coverStyle === 'banner' ? (
                <div className="px-4 py-6 text-center text-white" style={{ backgroundColor: accent }}>
                  <p className="text-[1.7em] font-bold leading-tight">
                    {subject.code} — {subject.fullName}
                  </p>
                  <p className="mt-1 text-[1.15em] font-semibold">
                    Assignment No. {subject.assignmentNo} — {subject.semester}
                  </p>
                </div>
              ) : coverStyle === 'minimal' ? (
                <div>
                  <p className="text-[1.7em] font-bold leading-tight" style={{ color: accent }}>
                    {subject.code} {subject.fullName}
                  </p>
                  <p className="mt-1 text-[1.05em] font-semibold" style={{ color: accent }}>
                    Assignment No. {subject.assignmentNo} · {subject.semester} · {subject.marks} Marks
                  </p>
                </div>
              ) : (
                <div className="pt-10 text-center">
                  <p className="text-[1.8em] font-bold leading-tight" style={{ color: accent }}>
                    {subject.code} — {subject.fullName}
                  </p>
                  <p className="mt-2 text-[1.35em] font-bold">Assignment No. {subject.assignmentNo}</p>
                  <p className="mt-1 text-[1.1em]">{subject.semester}</p>
                </div>
              )}

              <p className={`mt-5 italic ${coverStyle === 'minimal' ? '' : 'text-center'}`}>{subject.subtitle}</p>

              <dl className="mt-6 space-y-1">
                <div>
                  <dt className="inline font-bold">Student Name: </dt>
                  <dd className="inline">{displayName}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">VU ID: </dt>
                  <dd className="inline">{displayVuid}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Subject: </dt>
                  <dd className="inline">
                    {subject.code} {subject.fullName}
                  </dd>
                </div>
                <div>
                  <dt className="inline font-bold">Assignment: </dt>
                  <dd className="inline">
                    No. {subject.assignmentNo} ({subject.semester}) · {subject.marks} Marks · Due{' '}
                    {subject.dueDateDisplay}
                  </dd>
                </div>
              </dl>

              <h2 className="mt-8 text-[1.45em] font-bold" style={{ color: accent }}>
                Assignment Question
              </h2>
              {subject.questionSections.map((section, index) => (
                <div key={index} className="mt-5">
                  <h3 className="text-[1.18em] font-bold" style={{ color: accent }}>
                    {section.title}
                  </h3>
                  <div className="mt-2">
                    <SectionBody section={section} accent={theme.accent} />
                  </div>
                </div>
              ))}

              <h2 className="mt-10 text-[1.45em] font-bold" style={{ color: accent }}>
                Solution
              </h2>
              {subject.solutionSections.map((section, index) => (
                <div key={index} className="mt-5">
                  <h3 className="text-[1.18em] font-bold" style={{ color: accent }}>
                    {section.title}
                  </h3>
                  <div className="mt-2">
                    <SectionBody section={section} accent={theme.accent} />
                  </div>
                </div>
              ))}

              {subject.checklist.length > 0 && (
                <>
                  <h2 className="mt-10 text-[1.45em] font-bold" style={{ color: accent }}>
                    Pre-Submission Checklist
                  </h2>
                  <ul className="mt-3 list-disc space-y-1 pl-6">
                    {subject.checklist.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </>
              )}

              <div
                className="mt-10 border-t pt-2 text-center text-[0.78em] italic text-slate-500"
                style={{ borderColor: tint }}
              >
                {displayName} · {displayVuid} · {subject.code} Assignment {subject.assignmentNo} ({subject.semester})
              </div>
            </article>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Preview only — the downloaded {isCpp ? '.cpp' : 'Word'} file uses the same variant, theme,
            font, size, page and cover choices.
          </p>
        </section>
      </div>

      <SectionAccordion heading="Assignment question (exact)" sections={subject.questionSections} defaultOpenFirst />
      <SectionAccordion heading="Sample solution (explained)" sections={subject.solutionSections.filter((section) => section.title.trim().toLowerCase() !== 'conclusion')} />

      <InteractiveSection subject={subject} />

      {subject.checklist.length > 0 && (
        <section
          aria-label="Pre-submission checklist"
          className="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs sm:p-6"
        >
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <CheckCircle2 className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
            Pre-submission checklist ({checklistCount}/{subject.checklist.length})
          </h2>
          <div className="mt-4 space-y-2">
            {subject.checklist.map((item, index) => (
              <label
                key={index}
                className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-800"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checklistDone[index])}
                  onChange={(event) =>
                    setChecklistDone((prev) => ({ ...prev, [index]: event.target.checked }))
                  }
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#1D4ED8]"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      <nav
        aria-label="Related pages"
        className="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs sm:p-6"
      >
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <BookOpen className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
          Keep studying {subject.code}
        </h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {internalLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
              >
                {link.label}
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Other assignment studios">
        <h2 className="text-xl font-bold text-slate-900">Other Assignment 2 studios</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ASSIGNMENTS.filter((entry) => entry.code !== subject.code).map((entry) => (
            <a
              key={entry.code}
              href={entry.route}
              onClick={(event) => {
                if (isPlainLeftClick(event)) {
                  event.preventDefault();
                  onOpenAssignment(assignmentSlug(entry));
                }
              }}
              className="flex min-h-[44px] items-center justify-between gap-3 rounded-2xl border border-[#E5E0D5] bg-white px-4 py-3 shadow-xs hover:border-[#1D4ED8]"
            >
              <span className="text-sm">
                <strong className="text-slate-900">
                  {entry.code} {entry.fullName}
                </strong>
                <span className="block text-slate-500">
                  Due {entry.dueDateDisplay} · {entry.marks} marks
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
            </a>
          ))}
        </div>
      </nav>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E0D5] bg-white/95 p-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={download}
          disabled={downloading}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-3 text-base font-semibold text-white hover:bg-[#1E40AF] disabled:bg-slate-300"
        >
          <Download className="h-5 w-5" aria-hidden="true" />
          {downloading ? 'Preparing your file…' : isCpp ? 'Download my .cpp file' : 'Download my Word file'}
        </button>
      </div>
    </div>
  );
};
