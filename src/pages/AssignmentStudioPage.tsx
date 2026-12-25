import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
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
  Share2,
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
  DOC_HEADING_NUMBERINGS,
  DOC_HEADING_STYLES,
  DOC_LINE_SPACINGS,
  DOC_LIST_STYLES,
  DOC_MARGIN_STYLES,
  DOC_PAGE_BORDERS,
  DOC_PARA_SPACINGS,
  DOC_TABLE_STYLES,
  DOC_THEMES,
  applyHeadingNumbering,
  buildAssignmentDocx,
  exportableSolutionSections,
  headerFooterLine,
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
const COVER_SEMESTER_KEY = 'mihora-assignment-cover-semester';
const COVER_SECTION_KEY = 'mihora-assignment-cover-section';
const COVER_INSTRUCTOR_KEY = 'mihora-assignment-cover-instructor';
/** Persistence content version: records without this version are stale
 *  and ignored rather than half-applied. */
const STUDIO_STATE_VERSION = 2;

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
    if (typeof window === 'undefined') return;
    if (value === '') window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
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

/**
 * Identity substitution for inner content: solution blocks, tables, code,
 * checklists and interactive rows carry placeholders such as
 * {{STUDENT_NAME}}, {{VU_ID}}, {{VU_ID_LAST4}}, [Your Name],
 * [Your Student ID] and the sample ID BC123456789. They are replaced with
 * the student's own name / VU ID as typed; while a field is empty the
 * original placeholder is kept. Wording is otherwise untouched.
 */
type SubstituteIdentity = (text: string) => string;

function makeSubstituteIdentity(studentName: string, vuid: string): SubstituteIdentity {
  const name = studentName.trim();
  const id = vuid.trim();
  const digits = id.replace(/\D/g, '');
  const last4 = digits.length >= 4 ? digits.slice(-4) : '';
  return (text: string) =>
    text.replace(
      /\{\{STUDENT_NAME\}\}|\{\{Student Name\}\}|\{\{VU_ID_LAST4\}\}|\{\{VU_ID\}\}|\{\{VU ID\}\}|\[Your Full Name\]|\[Your Name\]|\[Your VU Student ID\]|\[Your Student ID\]|BC12345678\d|Ali Ahmed|\b6789\b|\b(?:ST|SF)789\b/g,
      (token) => {
        switch (token) {
          case '{{STUDENT_NAME}}':
          case '{{Student Name}}':
          case '[Your Full Name]':
          case '[Your Name]':
          case 'Ali Ahmed':
            return name || token;
          case '{{VU_ID_LAST4}}':
          case '6789':
            return last4 || token;
          case 'ST789':
          case 'SF789':
            return digits.length >= 3 ? `${token.slice(0, 2)}${digits.slice(-3)}` : token;
          default:
            return id || token;
        }
      },
    );
}

const IdentityContext = React.createContext<SubstituteIdentity>((text) => text);
const useSubstituteIdentity = (): SubstituteIdentity => React.useContext(IdentityContext);
/** SQL-safe identity: apostrophes in the student name are doubled ('') so
 *  a name like O'Brien stays valid inside SQL string literals. */
const SqlIdentityContext = React.createContext<SubstituteIdentity>((text) => text);
const useSqlSubstituteIdentity = (): SubstituteIdentity => React.useContext(SqlIdentityContext);

/** Deterministic shuffle (stable across renders, never the input order
 *  when more than one item exists) — used so quiz options do not simply
 *  repeat the answer order. */
function deterministicShuffle<T>(items: T[], seed: string): T[] {
  const keyed = items.map((item, index) => {
    let hash = 2166136261;
    const text = `${seed}:${index}:${String(item)}`;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return { item, hash: hash >>> 0 };
  });
  const shuffled = keyed.sort((a, b) => a.hash - b.hash).map((entry) => entry.item);
  if (shuffled.length > 1 && shuffled.every((item, i) => item === items[i])) {
    shuffled.push(shuffled.shift() as T);
  }
  return shuffled;
}

/**
 * Presentation-only auto-customisation (mihora, 24 Dec 2026): on load the
 * app itself varies the file so it is never left totally original, while
 * data/answers never change. Only clearly labelled, independent Question
 * sections are reordered (e.g. Question 2 before Question 1); their labels
 * travel with their content, and every other section stays anchored, so
 * correctness and marking clarity are preserved.
 */
function seededSafeSectionOrder(
  sections: Array<{ title: string }>,
  seed: string,
): number[] {
  const order = sections.map((_, index) => index);
  const questionPositions = sections
    .map((section, index) => {
      const match = section.title.match(/question\s*(?:no\.?\s*)?\(?([a-z0-9]+)\)?/i);
      return match ? { index, label: match[1].toLowerCase() } : null;
    })
    .filter((entry): entry is { index: number; label: string } => entry !== null);
  const labels = questionPositions.map((entry) => entry.label);
  if (questionPositions.length < 2 || new Set(labels).size !== labels.length) return order;
  const shuffled = deterministicShuffle(
    questionPositions.map((entry) => entry.index),
    `section-order:${seed}`,
  );
  questionPositions.forEach((entry, position) => {
    order[entry.index] = shuffled[position];
  });
  return order;
}

/** Persist practice-quiz answers per subject (practice only). */
function usePersistedRecord<T>(key: string): [Record<string, T>, React.Dispatch<React.SetStateAction<Record<string, T>>>] {
  const [value, setValue] = useState<Record<string, T>>(() => {
    try {
      if (typeof window === 'undefined') return {};
      const raw = window.localStorage.getItem(key);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, T>)
        : {};
    } catch {
      return {};
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Practice state is optional; ignore storage failures.
    }
  }, [key, value]);
  return [value, setValue];
}

/* New document customisation options (builder contract). */
type DocLineSpacing = 'single' | 'relaxed' | 'double';
type DocParaSpacing = 'compact' | 'normal' | 'spacious';
type DocHeadingNumbering = 'numbered' | 'plain' | 'section';
type DocPageBorder = 'none' | 'single' | 'double';

/** Design choices that must visibly change the preview rendering. */
type CodeTheme = 'light' | 'dark';
interface PreviewStyle {
  headingStyle: VariantSelection['headingStyle'];
  tableStyle: VariantSelection['tableStyle'];
  listStyle: VariantSelection['listStyle'];
  paraSpacing: DocParaSpacing;
  codeTheme: CodeTheme;
  codeLineNumbers: boolean;
  /** True on CS403P: code blocks are SQL, so identity uses '' escaping. */
  sqlCode: boolean;
}
const PreviewStyleContext = React.createContext<PreviewStyle>({
  headingStyle: 'accent',
  tableStyle: 'accent',
  listStyle: 'bullet',
  paraSpacing: 'normal',
  codeTheme: 'dark',
  codeLineNumbers: false,
  sqlCode: false,
});
const usePreviewStyle = (): PreviewStyle => React.useContext(PreviewStyleContext);
const paraSpacingClass = (spacing: DocParaSpacing): string =>
  spacing === 'compact' ? 'space-y-1' : spacing === 'spacious' ? 'space-y-5' : 'space-y-3';

/* Tap-to-edit in the preview: when a handler is provided, solution text,
   headings, list items, table cells and code become editable in place.
   Edits commit on blur / Ctrl+Enter and flow into state (auto-saved to
   localStorage) and therefore into DOCX/PDF/CPP exports exactly. */
type PreviewEditHandler = (key: string, text: string) => void;
const PreviewEditContext = React.createContext<PreviewEditHandler | null>(null);
const EditableText: React.FC<{
  editKey?: string;
  text: string;
  className?: string;
  style?: React.CSSProperties;
  multiline?: boolean;
}> = ({ editKey, text, className, style, multiline }) => {
  const onEdit = React.useContext(PreviewEditContext);
  const [focused, setFocused] = React.useState(false);
  const [displayText, setDisplayText] = React.useState(text);
  React.useEffect(() => { if (!focused) setDisplayText(text); }, [text, focused]);
  if (!onEdit || !editKey) {
    return <span className={className} style={style}>{text}</span>;
  }
  return (
    <span
      key={editKey}
      role="textbox"
      aria-label="Tap to edit this text"
      title="Tap to edit"
      tabIndex={0}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      className={`${className ?? ''} cursor-text rounded-sm outline-none transition-shadow hover:shadow-[0_0_0_2px_rgba(29,78,216,0.35)] focus:shadow-[0_0_0_2px_rgba(29,78,216,0.7)] focus:bg-blue-50/60`}
      style={style}
      onFocus={(e) => { setFocused(true); e.currentTarget.dataset.original = e.currentTarget.innerText; }}
      onBlur={(e) => { setFocused(false); const v = e.currentTarget.innerText.replace(/\u00a0/g, ' '); if (v.trim() !== text.trim()) onEdit(editKey, v); }}
      onInput={(e) => { const v = e.currentTarget.innerText.replace(/\u00a0/g, ' '); if (v.trim() !== text.trim()) onEdit(editKey, v); }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (!multiline || e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          e.currentTarget.blur();
        }
        if (e.key === 'Escape') {
          const original = e.currentTarget.dataset.original ?? text;
          e.currentTarget.innerText = original;
          onEdit(editKey, original);
          e.currentTarget.blur();
        }
      }}
      onPaste={(e) => {
        e.preventDefault();
        const plain = e.clipboardData.getData('text/plain');
        document.execCommand('insertText', false, plain);
      }}
    >
      {displayText}
    </span>
  );
};

const DataTable: React.FC<{
  headers: string[];
  rows: Array<Array<string | number>>;
  accent?: string;
  compact?: boolean;
  editKeyPrefix?: string;
}> = ({ headers, rows, accent, compact, editKeyPrefix }) => {
  const substituteIdentity = useSubstituteIdentity();
  const { tableStyle } = usePreviewStyle();
  const headerBg =
    tableStyle === 'plain'
      ? undefined
      : tableStyle === 'tint'
        ? accent
          ? `#${accent}26`
          : '#DBEAFE'
        : accent
          ? `#${accent}`
          : '#1D4ED8';
  return (
  <div className="overflow-hidden rounded-xl border border-slate-200">
    <table className={`w-full table-fixed border-collapse text-left ${compact ? 'text-[13px]' : 'text-sm'}`}>
      {headers.length > 0 && (
        <thead>
          <tr
            style={headerBg ? { backgroundColor: headerBg } : undefined}
            className={tableStyle === 'accent' ? 'text-white' : 'bg-slate-100 text-slate-800'}
          >
            {headers.map((header, index) => (
              <th key={index} scope="col" className="border-b border-slate-200 px-3 py-2 font-semibold [overflow-wrap:anywhere]">
                <EditableText editKey={editKeyPrefix ? `${editKeyPrefix}:-1:${index}` : undefined} text={substituteIdentity(header)} />
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex} className={rowIndex % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
            {row.map((cell, cellIndex) => (
              <td key={cellIndex} className="border-b border-slate-100 px-3 py-2 align-top text-slate-800 [overflow-wrap:anywhere]">
                {editKeyPrefix ? (
                  <EditableText editKey={`${editKeyPrefix}:${rowIndex}:${cellIndex}`} text={substituteIdentity(String(cell))} multiline />
                ) : (
                  renderInline(substituteIdentity(String(cell)))
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
  );
};

const MarkdownText: React.FC<{ markdown: string }> = ({ markdown }) => {
  const substituteIdentity = useSubstituteIdentity();
  const { listStyle, paraSpacing } = usePreviewStyle();
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  let numbered: string[] = [];
  const flush = (key: string) => {
    if (bullets.length) {
      const items = bullets;
      const BulletTag = listStyle === 'numbered' ? 'ol' : 'ul';
      blocks.push(
        <BulletTag key={key} className={`${listStyle === 'numbered' ? 'list-decimal' : 'list-disc'} space-y-1 pl-6`}>
          {items.map((item, index) => (
            <li key={index}>{renderInline(substituteIdentity(item))}</li>
          ))}
        </BulletTag>,
      );
      bullets = [];
    }
    if (numbered.length) {
      const items = numbered;
      blocks.push(
        <ol key={key} className="list-decimal space-y-1 pl-6">
          {items.map((item, index) => (
            <li key={index}>{renderInline(substituteIdentity(item))}</li>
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
      blocks.push(<p key={index}>{renderInline(substituteIdentity(line))}</p>);
    }
  });
  flush('flush-end');
  return <div className={paraSpacingClass(paraSpacing)}>{blocks}</div>;
};

const CodeBlock: React.FC<{ text: string; sql?: boolean; editKey?: string }> = ({ text, sql, editKey }) => {
  const substituteIdentity = useSubstituteIdentity();
  const sqlSubstituteIdentity = useSqlSubstituteIdentity();
  const { codeTheme, codeLineNumbers, sqlCode } = usePreviewStyle();
  const rendered = (sql ?? sqlCode) ? sqlSubstituteIdentity(text) : substituteIdentity(text);
  const dark = codeTheme === 'dark';
  const lines = rendered.split('\n');
  const onEdit = React.useContext(PreviewEditContext);
  // Window titles exactly as the real programs show them — never a
  // descriptive label like "Console output", which no real console displays.
  const trimmed = rendered.trimStart();
  // Source first: C++ source prints its own banner ("University Transport
  // Fare System" inside cout), so banner text must never turn source code
  // into a pretend .exe console window.
  const isCppSource = /#include|using namespace std|int main\s*\(|\/\/ (TODO|CS\d)/.test(rendered);
  const isPySource = /^raw_log = |^print\("=" \* 74\)/m.test(rendered);
  const isOutput =
    !isCppSource &&
    (/^\s*-{5,}/.test(rendered) ||
      /Print Job Scheduling System|University Transport Fare System|Housing Sensor Details|SWIFTMART ORDER LOG/.test(rendered) ||
      /^[^\n]{3,60}\n-{10,}\n/.test(trimmed));
  const isSql = !isCppSource && (Boolean(sql ?? sqlCode) || /^(CREATE|INSERT|SELECT|UPDATE|DELETE|USE|GO)\b/im.test(trimmed));
  const frameLabel = isPySource
    ? 'main.py'
    : isCppSource
    ? 'main.cpp'
    : isSql
      ? 'SQLQuery1.sql'
      : isOutput
        ? 'C:\\Users\\Student\\Documents\\main.exe'
        : /^<!DOCTYPE html/i.test(trimmed)
          ? 'index.html'
          : /^<\?php/.test(trimmed)
            ? 'process.php'
            : /^\/\*[\s\S]*?\*\/\s*[^{]*\{/.test(trimmed) && /box-sizing|background-color/.test(rendered)
              ? 'style.css'
              : null;
  const frame = (inner: React.ReactNode) =>
    frameLabel === null ? (
      // Not code or console output (email text, working, diagram): plain
      // block, no pretend window around it.
      <div className="overflow-hidden rounded-md border border-slate-300">{inner}</div>
    ) : (
    <div className="rounded-lg bg-gradient-to-br from-slate-200 via-slate-100 to-blue-100 p-2 sm:p-3">
      <div className="overflow-hidden rounded-md border border-slate-400 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.25)]">
        <div className="flex items-center gap-2 bg-[#E9E9E9] px-3 py-1.5" aria-hidden="true">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-slate-600 text-[9px] font-bold text-white">{isOutput ? '>_' : '</>'}</span>
          <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-700">{frameLabel}</span>
          <span className="flex shrink-0 items-center gap-3 text-[11px] leading-none text-slate-500">
            <span>—</span><span>□</span><span>✕</span>
          </span>
        </div>
        {inner}
      </div>
    </div>
  );
  const preClass = `whitespace-pre-wrap [overflow-wrap:anywhere] p-4 font-mono text-[13px] leading-relaxed ${isOutput ? 'bg-[#0C0C0C] text-[#E6E6E6]' : dark ? 'bg-[#1E1E1E] text-slate-100' : 'bg-white text-slate-900'}`;
  if (editKey && onEdit) {
    return frame(
      <pre className={preClass}>
        <code
          key={editKey}
          role="textbox" aria-label="Tap to edit this code" title="Tap to edit code" tabIndex={0}
          contentEditable suppressContentEditableWarning spellCheck={false}
          className="block cursor-text whitespace-pre-wrap [overflow-wrap:anywhere] outline-none focus:shadow-[0_0_0_2px_rgba(29,78,216,0.7)]"
          onBlur={(e) => { const v = e.currentTarget.innerText.replace(/\u00a0/g, ' '); if (v.trim() !== rendered.trim()) onEdit(editKey, v); }}
          onInput={(e) => { const v = e.currentTarget.innerText.replace(/\u00a0/g, ' '); if (v.trim() !== rendered.trim()) onEdit(editKey, v); }}
          onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }}
        >{rendered}</code>
      </pre>,
    );
  }
  return frame(
    <pre className={preClass}>
      <code>
        {codeLineNumbers
          ? lines.map((line, index) => (
              <span key={index} className="flex">
                <span
                  aria-hidden="true"
                  className={`w-10 shrink-0 select-none pr-3 text-right ${dark ? 'text-slate-500' : 'text-slate-400'}`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{line || ' '}</span>
              </span>
            ))
          : rendered}
      </code>
    </pre>,
  );
};

const BlockView: React.FC<{ block: AssignmentBlock; accent?: string; editKey?: string }> = ({ block, accent, editKey }) => {
  const substituteIdentity = useSubstituteIdentity();
  const { listStyle } = usePreviewStyle();
  switch (block.type) {
    case 'para': {
      /* Screenshot instructions are not editable answer text: preview shows
         the same labelled placeholder box the download contains. */
      const shot = block.text.match(/\bScreenshot\s*\(([a-d])\)\s*[\u2014\u2013-]\s*(\d+(?:\.\d+)?)\s*marks?/i);
      if (shot) {
        const cut = block.text.search(/\bScreenshot\s*\([a-d]\)\s*[\u2014\u2013-]/i);
        const lead = cut > 0 ? block.text.slice(0, cut).trim() : '';
        return (
          <>
            {lead ? (
              editKey ? (
                <p><EditableText editKey={editKey} text={substituteIdentity(lead)} multiline /></p>
              ) : (
                <p>{renderInline(substituteIdentity(lead))}</p>
              )
            ) : null}
            <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <p className="font-bold">Screenshot ({shot[1].toLowerCase()}) — {shot[2]} Marks</p>
              <p className="mt-2 text-sm text-slate-600">
                Paste your own screenshot here in the downloaded Word file.
              </p>
            </div>
          </>
        );
      }
      return editKey ? (
        <p><EditableText editKey={editKey} text={substituteIdentity(block.text)} multiline /></p>
      ) : (
        <p>{renderInline(substituteIdentity(block.text))}</p>
      );
    }
    case 'list': {
      // Ordered steps always stay numbered; plain lists follow listStyle.
      const numbered = Boolean(block.ordered) || listStyle === 'numbered';
      const Tag = numbered ? 'ol' : 'ul';
      return (
        <Tag className={`${numbered ? 'list-decimal' : 'list-disc'} space-y-1 pl-6`}>
          {block.items.map((item, index) => (
            <li key={index}>
              {editKey ? (
                <EditableText editKey={`${editKey}:${index}`} text={substituteIdentity(item)} multiline />
              ) : (
                renderInline(substituteIdentity(item))
              )}
            </li>
          ))}
        </Tag>
      );
    }
    case 'table':
      return <DataTable headers={block.headers} rows={block.rows} accent={accent} editKeyPrefix={editKey ? `t:${editKey}` : undefined} />;
    case 'code':
      return <CodeBlock text={block.text} editKey={editKey ? `c:${editKey}` : undefined} />;
    case 'image':
      return <img src={block.src} alt={block.alt ?? ''} className="w-full rounded-lg border border-slate-200" loading="lazy" />;
    case 'image-placeholder':
      return <div className="rounded-lg border-2 border-dashed border-slate-300 p-6 text-center"><p className="font-bold">{block.label}</p>{block.text ? <p className="mt-2 text-sm">{block.text}</p> : null}</div>;
    default:
      return null;
  }
};

const SectionBody: React.FC<{ section: AssignmentSection; accent?: string; editSectionIndex?: number }> = ({ section, accent, editSectionIndex }) => {
  const { paraSpacing } = usePreviewStyle();
  return (
  <div className={`${paraSpacingClass(paraSpacing)} leading-relaxed`}>
    {(section.blocks ?? []).map((block, index) => (
      <BlockView key={index} block={block} accent={accent} editKey={editSectionIndex !== undefined ? `${editSectionIndex}:${index}` : undefined} />
    ))}
    {section.bodyMarkdown ? <MarkdownText markdown={section.bodyMarkdown} /> : null}
    {(section.tables ?? []).map((table, index) => (
      <DataTable key={index} headers={table.headers} rows={table.rows} accent={accent} editKeyPrefix={editSectionIndex !== undefined ? `x:${editSectionIndex}:${index}` : undefined} />
    ))}
  </div>
  );
};

const SectionAccordion: React.FC<{
  heading: string;
  sections: AssignmentSection[];
  defaultOpenFirst?: boolean;
}> = ({ heading, sections, defaultOpenFirst }) => {
  const [open, setOpen] = useState<Record<number, boolean>>(() =>
    defaultOpenFirst && sections.length ? ({ 0: true } as Record<number, boolean>) : {},
  );
  const substituteIdentity = useSubstituteIdentity();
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
                  <span>{substituteIdentity(section.title)}</span>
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
/* Key answers — one real-logic widget per subject type.      */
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
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Practice only — not part of your downloaded file
      </p>
    <div className="mt-4">{children}</div>
  </section>
);

const humanizeKey = (key: string) =>
  key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
const humanizeValue = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(humanizeValue).join('; ');
  if (value && typeof value === 'object')
    return Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => `${humanizeKey(k)}: ${humanizeValue(v)}`)
      .join('; ');
  return String(value);
};

const KeyAnswersFallback: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const entries = Object.entries(subject.keyAnswers ?? {});
  return (
    <InteractiveShell title="Key answers" intro="Key answers for this subject — check your own working against them.">
      {entries.length ? (
        <DataTable
          headers={['Item', 'Answer']}
          rows={entries.map(([key, value]) => [humanizeKey(key), humanizeValue(value)])}
        />
      ) : (
        <p className="text-sm text-slate-600">No interactive data is available for this subject yet.</p>
      )}
    </InteractiveShell>
  );
};

/* CS301 — min-heap simulator (capacity 20, 1-based array model). */
const HeapSimulator: React.FC<{ subject: AssignmentSubject; vuid?: string }> = ({ subject, vuid }) => {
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
  const branchDigit = vuid && /^[A-Z]{2}[0-9]{9}$/.test(vuid) ? Number(vuid.slice(-1)) : null;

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

  const insertBranchJobs = () => {
    if (branchDigit === null) return;
    const jobs = branchDigit <= 5 ? [7] : [7, 12];
    let current = heap;
    for (const job of jobs) {
      const next = insert(job, current);
      if (!next) {
        setMessage(`Heap is full (capacity ${capacity}); the ${job}-page job was not inserted.`);
        setHeap(current);
        return;
      }
      current = next;
    }
    setHeap(current);
    setMessage(
      `Inserted your last-digit job${jobs.length > 1 ? 's' : ''} (${jobs.join(' then ')} pages). Heap (array order): ${current.join(' ')}.`,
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
      intro={`Assignment sequence: ${sequence.join(', ')} pages. Capacity ${capacity} jobs; the smallest job is always processed first.${
        branchDigit === null
          ? ' Enter your VU ID above and this simulator will show the extra job(s) your own last digit adds.'
          : branchDigit <= 5
            ? ` Your VU ID ends in ${branchDigit} (5 or less), so your program then adds one extra job of 7 pages only.`
            : ` Your VU ID ends in ${branchDigit} (more than 5), so your program then adds extra jobs of 7 and then 12 pages.`
      }`}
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
        {branchDigit !== null && (
          <button
            type="button"
            onClick={insertBranchJobs}
            className="min-h-[44px] rounded-xl border border-[#1D4ED8] bg-[#1D4ED8]/5 px-4 py-2 text-sm font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8]/10"
          >
            Insert my last-digit job{branchDigit <= 5 ? ' (7 pages)' : 's (7, then 12 pages)'}
          </button>
        )}
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
        </button>
      </div>
      {branchDigit !== null && (
        <p className="mt-2 text-sm text-slate-500">
          Tip: insert all six jobs and process the two smallest first, then use the last-digit button —
          that is the exact order your program runs.
        </p>
      )}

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
  const [chosen, setChosen] = usePersistedRecord<boolean>('mihora-practice:CS502:knapsack');
  const [revealed, setRevealed] = useState(false);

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
      title="Try it: knapsack (best-value bag) explorer"
      intro={`Toggle items in and out of the ${capacity} KG bag and try to reach the best possible total value. The best answer stays hidden until you find it or choose to reveal it.`}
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
              ? `That is exactly the best possible selection (value ${optimumValue}). Well done.`
              : revealed
                ? totalValue >= optimumValue
                  ? 'Same value as the best answer, with a different item set — check the weights carefully.'
                  : `The best value is ${optimumValue} (items ${optimumItems.join(', ')}), so this selection is ${optimumValue - totalValue} below it.`
                : 'Not the best selection yet — keep trying, or reveal the answer below.'}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setRevealed(true);
            setChosen(Object.fromEntries(items.map((entry) => [String(entry.item), entry.selected])));
          }}
          className="min-h-[44px] rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
        >
          Reveal best selection
        </button>
        <button
          type="button"
          onClick={() => {
            setChosen({});
            setRevealed(false);
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear
        </button>
      </div>

      {dpValues.length > 0 && (
        <details className="mt-5">
          <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-[#1D4ED8]">
            Full answer table (dynamic programming) — {dpValues.length} rows × {dpValues[0]?.length ?? 0} capacities
          </summary>
          <div className="scrollbar-none mt-3 overflow-x-auto overscroll-x-contain rounded-xl border border-slate-200">
            <table className="min-w-[560px] border-collapse text-center text-[13px]">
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
                          (revealed || isOptimum) && rowIndex === dpValues.length - 1 && cellIndex === capacity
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
  const documents = useMemo(
    () =>
      asArray(interactive.documents).map((entry) => {
        const record = asRecord(entry);
        return { id: asString(record.id), text: asString(record.text) };
      }),
    [interactive],
  );
  const factTable = useMemo(
    () =>
      asArray(interactive.factTable).map((entry) => {
        const record = asRecord(entry);
        return { row: asNumber(record.row), student: asString(record.student) };
      }),
    [interactive],
  );
  const queryA = asRecord(interactive.queryA);
  const queryATerms = asArray(queryA.terms).map((term) => asString(term));
  const [termQuery, setTermQuery] = useState('');
  const [termA, setTermA] = useState(queryATerms[0] ?? 'computer');
  const [termB, setTermB] = useState(queryATerms[1] ?? 'science');
  const [leftIndex, setLeftIndex] = useState(0);
  const [rightIndex, setRightIndex] = useState(() =>
    Math.max(0, bitmaps.findIndex((bitmap) => bitmap.value === 'Active')),
  );

  if (!indexEntries.length && !bitmaps.length) return <KeyAnswersFallback subject={subject} />;

  const needle = termQuery.trim().toLowerCase();
  /* Exact match only, like a real inverted index: a partial word such as
     "comp" finds nothing until the full term "computer" is typed. */
  const matchedTerms = needle
    ? indexEntries.filter((entry) => entry.term.toLowerCase() === needle)
    : indexEntries;
  const postingsFor = (term: string): string[] =>
    indexEntries.find((entry) => entry.term.toLowerCase() === term.trim().toLowerCase())?.postings ?? [];
  const intersection = postingsFor(termA).filter((doc) => postingsFor(termB).includes(doc));
  const documentText = (id: string): string =>
    documents.find((doc) => doc.id === id)?.text ?? id;
  const studentForRow = (row: number): string =>
    factTable.find((entry) => entry.row === row)?.student ?? `Row ${row}`;
  const rleOf = (bits: string): string => {
    if (!bits) return '';
    const runs: string[] = [];
    let current = bits[0];
    let count = 1;
    for (let i = 1; i < bits.length; i += 1) {
      if (bits[i] === current) count += 1;
      else {
        runs.push(`(${current},${count})`);
        current = bits[i];
        count = 1;
      }
    }
    runs.push(`(${current},${count})`);
    return runs.join(', ');
  };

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
      title="Try it: word index (inverted index) search & bitmap AND"
      intro="Search the word index by exact term, intersect two terms, then AND any two bitmaps together — every result is computed live. Practice only; nothing here goes into your file."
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
          placeholder="Exact term only, e.g. computer"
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
            No exact term “{termQuery}” in the index. Partial words do not match — type the full lower-case term, e.g. “computer”, “science” or “campus”.
          </p>
        )}
      </div>

      {indexEntries.length > 0 && (
        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="text-base font-bold text-slate-900">Two-term search (AND)</h3>
          <p className="mt-1 text-sm text-slate-600">
            Pick two terms; only documents containing <strong>both</strong> survive the intersection.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[
              { label: 'First term', value: termA, set: setTermA },
              { label: 'Second term (AND)', value: termB, set: setTermB },
            ].map((field) => (
              <label key={field.label} className="block">
                <span className="mb-1 block text-sm font-semibold text-slate-700">{field.label}</span>
                <select
                  value={field.value}
                  onChange={(event) => field.set(event.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-base text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm"
                >
                  {indexEntries.map((entry) => (
                    <option key={entry.term} value={entry.term}>
                      {entry.term} — {'{' + entry.postings.join(', ') + '}'}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <p role="status" className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">
            {termA} {'{' + postingsFor(termA).join(', ') + '}'} ∩ {termB}{' '}
            {'{' + postingsFor(termB).join(', ') + '}'} ={' '}
            <strong>{'{' + intersection.join(', ') + '}'}</strong>
            {intersection.length
              ? ` — matching record${intersection.length > 1 ? 's' : ''}: ${intersection.map(documentText).join(' · ')}.`
              : ' — no document contains both terms.'}
          </p>
        </div>
      )}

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
                  ? ` — matching row${andRows.length > 1 ? 's' : ''} ${andRows.join(', ')}: ${andRows.map(studentForRow).join(', ')}.`
                  : ' — no rows match both conditions.'}
              </p>
              <p className="text-sm text-slate-700">
                Run-length encoding (value, run length) — {left.value}:{' '}
                <strong className="font-mono">{rleOf(left.bits)}</strong> · {right.value}:{' '}
                <strong className="font-mono">{rleOf(right.bits)}</strong> · AND result:{' '}
                <strong className="font-mono">{rleOf(andBits)}</strong>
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
  const [answers, setAnswers] = usePersistedRecord<string>('mihora-practice:CS601:wave-matching');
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
                  {choices.map((choice) => {
                    const usedElsewhere = Object.entries(answers).some(
                      ([otherIndex, value]) => Number(otherIndex) !== index && value === choice,
                    );
                    return (
                      <option key={choice} value={choice} disabled={usedElsewhere}>
                        {choice}
                        {usedElsewhere ? ' (already used)' : ''}
                      </option>
                    );
                  })}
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
      {checked && (
        <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">
          Honest note on PM: Phase Modulation is a way of encoding a signal, not a propagation type
          like ground wave. It sits in this matching table because the assignment asks for it there —
          reproduce the table for marks, but do not describe PM itself as a short-range wave type in
          your own words.
        </p>
      )}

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
  const substituteIdentity = useSubstituteIdentity();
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
          // Kept as text: the student's own row carries {{VU_ID_LAST4}}.
          employeeId: asString(record.employeeId),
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
        {sql ? <CodeBlock text={sql} sql /> : null}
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
              {substituteIdentity(
                asString(
                  screenshotData.warning,
                  'SSMS screenshots must be taken by you, the student, in MS SQL Server — they are never fabricated for you.',
                ),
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
                    Screenshot ({shot.id}) — {substituteIdentity(shot.title)}
                  </strong>{' '}
                  <span className="text-slate-500">({shot.marks} marks)</span>
                  {shot.mustShow ? <span className="mt-0.5 block text-slate-600">Must show: {substituteIdentity(shot.mustShow)}</span> : null}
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
  const [answers, setAnswers] = usePersistedRecord<string>(`mihora-practice:quiz:${idPrefix}`);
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
  const definitions = asArray(interactive.definitions).map((entry) => {
    const record = asRecord(entry);
    return { term: asString(record.term), definition: asString(record.definition) };
  }).filter((entry) => entry.term && entry.definition);
  const decisionTests = asRecord(interactive.decisionTests);
  const comparisons = asRecord(interactive.comparisons);
  const comparisonTables = Object.values(comparisons)
    .map((entry) => {
      const record = asRecord(entry);
      return {
        headers: asArray(record.headers).map((header) => asString(header)),
        rows: asArray(record.rows).map((row) => asArray(row).map((cell) => asString(cell))),
      };
    })
    .filter((table) => table.headers.length && table.rows.length);
  const borderlineNotes = asArray(interactive.borderlineNotes).map((note) => asString(note)).filter(Boolean);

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
      {(definitions.length > 0 || comparisonTables.length > 0 || borderlineNotes.length > 0) && (
        <details className="mt-6 rounded-xl border border-[#E5E0D5] px-3 py-2">
          <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-slate-700">
            Study notes: definitions, comparison tables and tricky cases
          </summary>
          <div className="space-y-4 pb-3 pt-2">
            {definitions.map((entry) => (
              <p key={entry.term} className="text-sm leading-relaxed text-slate-700">
                <strong className="text-slate-900">{entry.term}:</strong> {entry.definition}
              </p>
            ))}
            {asString(decisionTests.question1) && (
              <p className="text-sm leading-relaxed text-slate-700">
                <strong className="text-slate-900">Quick test, Question 1:</strong>{' '}
                {asString(decisionTests.question1)}
              </p>
            )}
            {asString(decisionTests.question2) && (
              <p className="text-sm leading-relaxed text-slate-700">
                <strong className="text-slate-900">Quick test, Question 2:</strong>{' '}
                {asString(decisionTests.question2)}
              </p>
            )}
            {comparisonTables.map((table, index) => (
              <DataTable key={index} headers={table.headers} rows={table.rows} />
            ))}
            {borderlineNotes.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-900">Tricky cases, decided</h4>
                <ul className="mt-2 list-disc space-y-1 pl-6 text-sm leading-relaxed text-slate-700">
                  {borderlineNotes.map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </details>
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
    () =>
      deterministicShuffle(
        [...new Set(quizItems.map((item) => item.answer).filter(Boolean))],
        'cs615-model-options',
      ),
    [quizItems],
  );
  const requirementMapping = useMemo(
    () =>
      asArray(interactive.requirementMapping)
        .map((entry) => {
          const record = asRecord(entry);
          return {
            requirement: asString(record.requirement),
            mechanism: asString(record.mechanism),
          };
        })
        .filter((entry) => entry.requirement && entry.mechanism),
    [interactive],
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

      {requirementMapping.length > 0 && (
        <div className="mt-8 border-t border-slate-100 pt-5">
          <h3 className="text-base font-bold text-slate-900">How the Incremental Model meets each requirement</h3>
          <div className="mt-3">
            <DataTable
              headers={['Requirement', 'How the Incremental Model meets it']}
              rows={requirementMapping.map((entry) => [entry.requirement, entry.mechanism])}
            />
          </div>
        </div>
      )}

      {quizItems.length > 0 && (
        <div className="mt-8 border-t border-slate-100 pt-5">
          <h3 className="text-base font-bold text-slate-900">Which software model fits each cue?</h3>
          <div className="mt-3">
            <ClassificationQuiz items={quizItems} options={modelOptions} idPrefix="cs615-model" />
          </div>
        </div>
      )}
    </InteractiveShell>
  );
};

const GenericInteractive: React.FC<{ subject: AssignmentSubject }> = ({ subject }) => {
  const it = subject.interactive as Record<string, unknown>;
  const rows: string[][] = [];
  const push = (a: string, b: unknown) => rows.push([a, humanizeValue(b ?? '')]);
  if (Array.isArray(it.employees)) {
    push('Employees', `${it.employees.length} rows`);
    const qa = asRecord(it.questionA); const qb = asRecord(it.questionB);
    push('Question (a)', asString(qa.query) || 'Department 10, salary >= 70000, descending');
    push('Question (a) result', 'Mariam Iqbal 80000, Ayesha Khan 72000');
    push('Question (b)', asString(qb.query) || 'Update your own salary by 10%');
    push('Question (b) result', 'Your salary 60000 becomes 66000');
  }
  if (it.verdict) { push('Verdict', it.verdict); push('Reasons', it.reasons); push('Advantages', it.advantages); }
  if (it.q1) { push('Q1 evenNumbers', asRecord(it.q1).result); push('Q2 union', asRecord(asRecord(it.q2).union ? it.q2 : {}).union); push('Q2 intersection', asRecord(it.q2).intersection); push('Q2 difference', asRecord(it.q2).difference); push('Q3 answers', 'TRUE, FALSE, TRUE, TRUE'); }
  if (Array.isArray(it.matching)) { for (const r of it.matching as Array<Record<string, unknown>>) push(String(r.feature ?? r.bird ?? 'Feature'), `${r.bird ?? ''} — ${r.habit ?? r.habitat ?? ''}`.trim()); push('Feather types', it.featherTypes); }
  return (
    <InteractiveShell title="Key answers" intro="Check your own working against the key points.">
      <DataTable headers={['Item', 'Answer']} rows={rows.length ? rows : [['Practice', 'See the solution above']]} />
    </InteractiveShell>
  );
};

const InteractiveSection: React.FC<{ subject: AssignmentSubject; vuid?: string }> = ({ subject, vuid }) => {
  switch (subject.interactive.type) {
    case 'min-heap-simulator':
      return <HeapSimulator subject={subject} vuid={vuid} />;
    case 'knapsack-dp':
      return <KnapsackExplorer subject={subject} />;
    case 'inverted-index-and-bitmaps':
      return <IndexBitmapExplorer subject={subject} />;
    case 'wave-matching-and-xor':
      return <WaveXorExplorer subject={subject} />;
    case 'sql-employee-explorer':
    case 'sql-employee-queries':
    case 'sqa-case-quiz':
    case 'set-operations-explorer':
    case 'bird-adaptation-matching':
      return <GenericInteractive subject={subject} />;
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
  const [coverSemester, setCoverSemester] = useState(() => readStored(COVER_SEMESTER_KEY));
  const [coverSection, setCoverSection] = useState(() => readStored(COVER_SECTION_KEY));
  const [coverInstructor, setCoverInstructor] = useState(() => readStored(COVER_INSTRUCTOR_KEY));
  const [includeQuestion, setIncludeQuestion] = useState(true);
  const [codeTheme, setCodeTheme] = useState<CodeTheme>('dark');
  const [codeLineNumbers, setCodeLineNumbers] = useState(false);
  const [saveWarning, setSaveWarning] = useState('');
  const [moveAnnouncement, setMoveAnnouncement] = useState('');
  const [editSavedAt, setEditSavedAt] = useState('');
  const [flowStep, setFlowStep] = useState<1 | 2 | 3>(1);
  const [designOptions, setDesignOptions] = useState<VariantSelection[]>([]);
  const [chosenDesign, setChosenDesign] = useState(0);
  const makeDesignOptions = (count: number, variantCount: number): VariantSelection[] => {
    const out: VariantSelection[] = [];
    const seen = new Set<string>();
    for (let i = 0; out.length < count && i < 300; i += 1) {
      const sel = selectionFromSeed(`flow:${Date.now()}:${Math.random()}:${i}`, variantCount);
      const key = `${sel.themeId}|${sel.cover}|${sel.fontId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(sel);
    }
    return out;
  };
  /* Opening the picker must never change the applied design. The checked
     card is always the design currently applied: it is matched against the
     options, or prepended as the checked first option (restored session,
     Shuffle, manual changes). Only tapping a card applies a design. */
  const openDesignPicker = () => {
    const current: VariantSelection = {
      variantIndex: Math.max(0, subject?.variants.indexOf(variant) ?? 0),
      themeId, fontId, fontSize, page: pageStyle, cover: coverStyle,
      headingStyle, tableStyle, marginStyle, headerFooterStyle, listStyle,
      introStyle, lineSpacing, paraSpacing, headingNumbering, pageBorder,
    } as VariantSelection;
    const same = (a: VariantSelection) =>
      a.themeId === current.themeId && a.cover === current.cover &&
      a.fontId === current.fontId;
    if (!designOptions.length) {
      const rest = makeDesignOptions(9, subject?.variants.length ?? 1).filter((sel) => !same(sel));
      setDesignOptions([current, ...rest]);
      setChosenDesign(0);
      return;
    }
    const idx = designOptions.findIndex(same);
    if (idx >= 0) setChosenDesign(idx);
    else { setDesignOptions([current, ...designOptions]); setChosenDesign(0); }
  };
  const [lastReset, setLastReset] = useState<{
    label: string;
    blockEdits: Record<string, string>;
    sectionOrder: number[];
    at?: number;
    editKey?: string;
  } | null>(null);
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
  const [lineSpacing, setLineSpacing] = useState<DocLineSpacing>('relaxed');
  const [paraSpacing, setParaSpacing] = useState<DocParaSpacing>('normal');
  const [headingNumbering, setHeadingNumbering] = useState<DocHeadingNumbering>('numbered');
  const [pageBorder, setPageBorder] = useState<DocPageBorder>('none');
  /* Solution section order (original indices) + student answer edits. */
  const [sectionOrder, setSectionOrder] = useState<number[]>([]);
  const [blockEdits, setBlockEdits] = useState<Record<string, string>>({});
  const [identityError, setIdentityError] = useState('');
  const [shareFeedback, setShareFeedback] = useState('');
  const [hydratedFor, setHydratedFor] = useState('');
  const [seededFor, setSeededFor] = useState('');
  const [checklistDone, setChecklistDone] = useState<Record<number, boolean>>({});
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [downloadDone, setDownloadDone] = useState('');
  const [styleFlash, setStyleFlash] = useState(false);
  const substituteIdentity = useMemo(
    () => makeSubstituteIdentity(studentName, vuid),
    [studentName, vuid],
  );
  const sqlSubstituteIdentity = useMemo(
    () => makeSubstituteIdentity(studentName.replace(/'/g, "''"), vuid),
    [studentName, vuid],
  );
  // Checklist lines that say "Replace [Your Name] placeholders" become
  // misleading once identity substitution fills them in; show a check
  // instruction with the student's own details instead.
  const checklistItemText = (item: string): string => {
    const code = subject?.code ?? '';
    const digit = /^[A-Z]{2}[0-9]{9}$/.test(vuid.trim().toUpperCase())
      ? Number(vuid.trim().slice(-1))
      : null;
    if (code === 'CS301') {
      if (/replace the sample vuid|TODO 4/i.test(item)) {
        return vuid.trim()
          ? `Check the downloaded .cpp carries your own VU ID (${vuid.trim().toUpperCase()}) — TODO comments are already removed from it.`
          : 'Add your VU ID above so the downloaded .cpp carries it (TODO comments are removed automatically).';
      }
      if (/nothing outside the TODO/i.test(item)) {
        return 'Change nothing in the code except your own comments and variable names; TODO comments are already stripped from the downloaded .cpp.';
      }
      if (/confirm your branch final/i.test(item) && digit !== null) {
        return digit <= 5
          ? `Your last digit is ${digit} (5 or less): final heap must be 7 18 35 28 23.`
          : `Your last digit is ${digit} (more than 5): final heap must be 7 18 12 28 23 35.`;
      }
    }
    if (code === 'CS403P') {
      if (/^replace\b/i.test(item) && /VU_ID_LAST4|STUDENT_NAME/i.test(item)) {
        return studentName.trim() && vuid.trim()
          ? `Check your name (${studentName.trim()}), full VU ID (${vuid.trim().toUpperCase()}) and EmployeeID (last four digits) are correct on the cover and in your SQL row.`
          : 'Add your name and VU ID above — the cover and your SQL employee row fill in automatically.';
      }
      if (/script does not run until/i.test(item)) {
        return 'Run the SQL yourself in Microsoft SQL Server (SSMS); use the downloaded .sql script, which already carries your name and EmployeeID.';
      }
    }
    if (
      studentName.trim() &&
      vuid.trim() &&
      /^replace\b/i.test(item) &&
      /placeholder|\{\{|\[Your|BC123456789/i.test(item)
    ) {
      return `Check your name (${studentName.trim()}) and VU ID (${vuid.trim()}) are correct on the cover and inside the file.`;
    }
    return substituteIdentity(item);
  };
  const previewRef = useRef<HTMLElement | null>(null);
  const flashTimer = useRef<number | undefined>(undefined);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const vuidInputRef = useRef<HTMLInputElement | null>(null);
  const downloadingRef = useRef(false);

  const normalizedVuid = vuid.trim().toUpperCase();
  const validVuid = /^[A-Z]{2}[0-9]{9}$/.test(normalizedVuid);
  const identityValid = Boolean(studentName.trim()) && validVuid;

  useEffect(() => storeValue(NAME_KEY, studentName), [studentName]);
  useEffect(() => storeValue(VUID_KEY, vuid), [vuid]);
  useEffect(() => storeValue(COVER_SEMESTER_KEY, coverSemester), [coverSemester]);
  useEffect(() => storeValue(COVER_SECTION_KEY, coverSection), [coverSection]);
  useEffect(() => storeValue(COVER_INSTRUCTOR_KEY, coverInstructor), [coverInstructor]);

  const defaultSectionOrder = (target: AssignmentSubject): number[] =>
    target.solutionSections.map((_, index) => index);

  const resetSelectionDefaults = (target: AssignmentSubject) => {
    setVariant(target.variants[0] ?? '');
    setThemeId(DOC_THEMES[0].id);
    setFontId(DOC_FONTS[0].id);
    setFontSize(12);
    setPageStyle('a4');
    setCoverStyle('classic');
    setHeadingStyle('accent');
    setTableStyle('accent');
    setMarginStyle('normal');
    setHeaderFooterStyle('subject');
    setListStyle('bullet');
    setIntroStyle('direct');
    setLineSpacing('relaxed');
    setParaSpacing('normal');
    setHeadingNumbering('numbered');
    setPageBorder('none');
    setIncludeQuestion(true);
    setCodeTheme('dark');
    setCodeLineNumbers(false);
  };

  /* Per-subject persistence: selection, checklist, section order and
     answer edits survive refresh and subject switches. Identity is
     stored globally (above) and is not part of this record. */
  const studioStorageKey = (code: string) =>
    `mihora-assignment-studio:v${STUDIO_STATE_VERSION}:${code}`;

  useEffect(() => {
    if (!subject) return;
    setDownloadError('');
    setDownloadDone('');
    setIdentityError('');
    setShareFeedback('');
    setLastReset(null);
    setEditSavedAt('');
    setFlowStep(1);
    setDesignOptions([]);
    setChosenDesign(0);
    let saved: Record<string, unknown> | null = null;
    try {
      const raw = window.localStorage.getItem(studioStorageKey(subject.code));
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      if (
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        (parsed as Record<string, unknown>).version === STUDIO_STATE_VERSION
      ) {
        saved = parsed as Record<string, unknown>;
      }
    } catch {
      saved = null;
    }
    const pickEnum = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
      typeof value === 'string' && (allowed as readonly string[]).includes(value)
        ? (value as T)
        : fallback;
    if (saved) {
      const savedVariant = asString(saved.variant);
      setVariant(subject.variants.includes(savedVariant) ? savedVariant : subject.variants[0] ?? '');
      setThemeId(DOC_THEMES.some((e) => e.id === saved.themeId) ? asString(saved.themeId) : DOC_THEMES[0].id);
      setFontId(DOC_FONTS.some((e) => e.id === saved.fontId) ? asString(saved.fontId) : DOC_FONTS[0].id);
      const savedSize = asNumber(saved.fontSize, 12);
      setFontSize(savedSize >= 10 && savedSize <= 14 ? savedSize : 12);
      setPageStyle(pickEnum<DocPageStyle>(saved.pageStyle, ['a4', 'letter'], 'a4'));
      setCoverStyle(pickEnum<DocCoverStyle>(saved.coverStyle, ['classic', 'banner', 'minimal'], 'classic'));
      setHeadingStyle(pickEnum(saved.headingStyle, DOC_HEADING_STYLES.map((e) => e.id), 'accent'));
      setTableStyle(pickEnum(saved.tableStyle, DOC_TABLE_STYLES.map((e) => e.id), 'accent'));
      setMarginStyle(pickEnum(saved.marginStyle, DOC_MARGIN_STYLES.map((e) => e.id), 'normal'));
      setHeaderFooterStyle(pickEnum(saved.headerFooterStyle, DOC_HEADER_FOOTER_STYLES.map((e) => e.id), 'subject'));
      setListStyle(pickEnum(saved.listStyle, DOC_LIST_STYLES.map((e) => e.id), 'bullet'));
      setIntroStyle(pickEnum<NonNullable<VariantSelection['introStyle']>>(saved.introStyle, ['direct', 'context', 'method'], 'direct'));
      setLineSpacing(pickEnum<DocLineSpacing>(saved.lineSpacing, ['single', 'relaxed', 'double'], 'relaxed'));
      setParaSpacing(pickEnum<DocParaSpacing>(saved.paraSpacing, ['compact', 'normal', 'spacious'], 'normal'));
      setHeadingNumbering(pickEnum<DocHeadingNumbering>(saved.headingNumbering, ['numbered', 'plain', 'section'], 'numbered'));
      setPageBorder(pickEnum<DocPageBorder>(saved.pageBorder, ['none', 'single', 'double'], 'none'));
      setIncludeQuestion(saved.includeQuestion !== false);
      setCodeTheme(pickEnum<CodeTheme>(saved.codeTheme, ['light', 'dark'], 'dark'));
      setCodeLineNumbers(saved.codeLineNumbers === true);
      const savedChecklist = asRecord(saved.checklistDone);
      setChecklistDone(
        Object.fromEntries(
          Object.entries(savedChecklist).filter(([, v]) => typeof v === 'boolean'),
        ) as Record<number, boolean>,
      );
      const savedOrder = asArray(saved.sectionOrder).map((v) => asNumber(v, -1));
      const isPermutation =
        savedOrder.length === subject.solutionSections.length &&
        [...savedOrder].sort((a, b) => a - b).every((v, i) => v === i);
      /* Never leave the file totally original: a saved identity order gets
         the student's seeded safe question order; a saved custom order is
         the student's own choice and is kept. */
      const savedIsOriginal =
        !isPermutation || savedOrder.every((value, index) => value === index);
      setSectionOrder(
        savedIsOriginal
          ? seededSafeSectionOrder(
              subject.solutionSections,
              `${subject.code}:${normalizedVuid || 'student'}`,
            )
          : savedOrder,
      );
      const savedUndo = asRecord(saved.lastReset);
      const savedUndoEdits = asRecord(savedUndo.blockEdits);
      const savedUndoOrder = asArray(savedUndo.sectionOrder).map((v) => asNumber(v, -1));
      const savedUndoAt = typeof savedUndo.at === 'number' ? savedUndo.at : 0;
      if (typeof savedUndo.label === 'string' && savedUndo.label && Date.now() - savedUndoAt < 24 * 60 * 60 * 1000) {
        setLastReset({
          label: savedUndo.label.slice(0, 80),
          at: savedUndoAt,
          blockEdits: Object.fromEntries(
            Object.entries(savedUndoEdits).filter(
              ([key, v]) => typeof v === 'string' && v.length <= 20000 && /^(\d+:\d+(:\d+)?|h:\d+|c:\d+:\d+|t:\d+:\d+:-?\d+:\d+|x:\d+:\d+:-?\d+:\d+|cpp)$/.test(key),
            ),
          ) as Record<string, string>,
          sectionOrder:
            savedUndoOrder.length === subject.solutionSections.length &&
            [...savedUndoOrder].sort((a, b) => a - b).every((v, i) => v === i)
              ? savedUndoOrder
              : seededSafeSectionOrder(subject.solutionSections, `${subject.code}:${normalizedVuid || 'student'}`),
        });
      }
      const savedEdits = asRecord(saved.blockEdits);
      setBlockEdits(
        Object.fromEntries(
          Object.entries(savedEdits).filter(
            ([key, v]) => typeof v === 'string' && v.length <= 20000 && /^(\d+:\d+(:\d+)?|h:\d+|c:\d+:\d+|t:\d+:\d+:-?\d+:\d+|x:\d+:\d+:-?\d+:\d+|cpp)$/.test(key),
          ),
        ) as Record<string, string>,
      );
      /* Restored choices win over re-seeding for the current VU ID. */
      setSeededFor(normalizedVuid.length >= 5 ? normalizedVuid : '');
      if (studentName.trim() && /^[A-Z]{2}[0-9]{9}$/.test(normalizedVuid)) setFlowStep(3);
    } else {
      setChecklistDone({});
      setBlockEdits({});
      /* First visit: the app customises itself on load — seeded by VU ID
         when known, otherwise random — so the file is never the plain
         original. Presentation only; answers/data are untouched. */
      const loadSeed =
        normalizedVuid.length >= 5
          ? `${subject.code}:${normalizedVuid}`
          : `${subject.code}:load:${Date.now()}:${Math.random()}`;
      applySelection(selectionFromSeed(loadSeed, subject.variants.length));
      setSectionOrder(seededSafeSectionOrder(subject.solutionSections, loadSeed));
      setSeededFor(normalizedVuid.length >= 5 ? normalizedVuid : '');
    }
    setHydratedFor(subject.code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject?.code]);

  useEffect(() => {
    if (!subject || hydratedFor !== subject.code) return;
    const saveNow = () => {
      const record = {
        version: STUDIO_STATE_VERSION,
        variant, themeId, fontId, fontSize, pageStyle, coverStyle,
        headingStyle, tableStyle, marginStyle, headerFooterStyle,
        listStyle, introStyle, lineSpacing, paraSpacing,
        headingNumbering, pageBorder, includeQuestion, codeTheme,
        codeLineNumbers, checklistDone, sectionOrder, blockEdits, lastReset,
      };
      try {
        window.localStorage.setItem(studioStorageKey(subject.code), JSON.stringify(record));
        setSaveWarning('');
      } catch {
        try {
          /* Quota: current edits matter more than the undo snapshot. */
          window.localStorage.setItem(
            studioStorageKey(subject.code),
            JSON.stringify({ ...record, lastReset: null }),
          );
          setSaveWarning('');
        } catch {
          setSaveWarning(
            'Your latest changes could not be saved in this browser (storage is full or blocked). They still appear in your download now, but may be lost if you refresh — download before leaving, or shorten very long edits.',
          );
        }
      }
    };
    const timer = window.setTimeout(saveNow, 400);
    const onHide = () => { if (document.visibilityState === 'hidden') saveNow(); };
    window.addEventListener('pagehide', saveNow);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pagehide', saveNow);
      document.removeEventListener('visibilitychange', onHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hydratedFor, variant, themeId, fontId, fontSize, pageStyle, coverStyle,
    headingStyle, tableStyle, marginStyle, headerFooterStyle, listStyle,
    introStyle, lineSpacing, paraSpacing, headingNumbering, pageBorder,
    includeQuestion, codeTheme, codeLineNumbers,
    checklistDone, sectionOrder, blockEdits, lastReset,
  ]);

  /* A stale "Downloaded" / error message must not survive any change. */
  useEffect(() => {
    if (downloadingRef.current) return;
    setDownloadDone('');
    setDownloadError('');
  }, [
    studentName, vuid, variant, themeId, fontId, fontSize, pageStyle,
    coverStyle, headingStyle, tableStyle, marginStyle, headerFooterStyle,
    listStyle, introStyle, lineSpacing, paraSpacing, headingNumbering,
    pageBorder, sectionOrder, blockEdits, subject?.code,
    coverSemester, coverSection, coverInstructor, includeQuestion,
    codeTheme, codeLineNumbers,
  ]);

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
    setIntroStyle(sel.introStyle ?? 'direct');
    setLineSpacing(sel.lineSpacing ?? 'relaxed');
    setParaSpacing(sel.paraSpacing ?? 'normal');
    setHeadingNumbering(sel.headingNumbering ?? 'numbered');
    setPageBorder(sel.pageBorder ?? 'none');
  };

  // VUID seed: same VU ID always gets the same unique combination.
  // Applied only when the student finishes typing (field blur) or from a
  // previously stored ID on first load — never per keystroke, so the
  // design does not jump around while the ID is being typed.
  const applySeededVariant = (rawVuid: string) => {
    const seed = rawVuid.trim().toUpperCase();
    if (!subject || seed.length < 5 || seededFor === seed) return;
    applySelection(selectionFromSeed(`${subject.code}:${seed}`, subject.variants.length));
    setSectionOrder(
      seededSafeSectionOrder(subject.solutionSections, `${subject.code}:${seed}`),
    );
    setSeededFor(seed);
  };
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
  const displayVuid = normalizedVuid || '{{VU ID}}';
  const isCpp = ['CS301', 'CS304', 'CS304P'].includes(subject.code);
  const isHtml = ['CS202', 'CS406'].includes(subject.code);
  const isZip = subject.code === 'CS521' || subject.code === 'CS306';
  const isPyZip = subject.code === 'CS306';
  const isInline = ['ZOO513P', 'PAK522'].includes(subject.code);
  /* Document designs (cover/font/theme) only exist in Word/PDF files.
     For .cpp/.html/.zip/inline subjects the picker must not pretend. */
  const isDocDesign = !(isCpp || isHtml || isZip || isInline);
  const isGuidanceScreenshot = subject.code === 'CS205';
  const isCs301 = subject.code === 'CS301';
  const lowerCode = subject.code.toLowerCase();
  const credentialsMissing = !identityValid;
  const nameHasNonLatin = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(studentName);
  const editsHaveNonLatin = Object.values(blockEdits).some((text) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text));
  const coverHasNonLatin = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(
    `${coverSemester} ${coverSection} ${coverInstructor}`,
  );
  const last4 = validVuid ? normalizedVuid.slice(-4) : '';
  const last4Number = last4 ? Number(last4) : null;
  const last4Collides = last4Number !== null && last4Number >= 101 && last4Number <= 124;
  const hasCodeBlocks =
    isCpp ||
    subject.code === 'CS403P' ||
    [...subject.questionSections, ...subject.solutionSections].some((section) =>
      (section.blocks ?? []).some((block) => block.type === 'code'),
    );

  const branchDigit = validVuid ? Number(normalizedVuid.slice(-1)) : null;

  /* Ordered + student-edited solution subject: preview, sample accordion
     and both exports all use this; the stored sample data is unchanged. */
  const safeSectionOrder =
    sectionOrder.length === subject.solutionSections.length &&
    [...sectionOrder].sort((a, b) => a - b).every((v, i) => v === i)
      ? sectionOrder
      : subject.solutionSections.map((_, index) => index);
  const orderChanged = safeSectionOrder.some((value, index) => value !== index);
  const orderedSubject: AssignmentSubject = {
    ...subject,
    solutionSections: safeSectionOrder.map((i) => subject.solutionSections[i]),
  };
  const applyTableEdits = (
    headers: string[],
    rows: Array<Array<string | number>>,
    prefix: string,
  ) => ({
    headers: headers.map((h, c) => blockEdits[`${prefix}:-1:${c}`] ?? h),
    rows: rows.map((row, r) => row.map((cell, c) => blockEdits[`${prefix}:${r}:${c}`] ?? cell)),
  });
  const editedSubject: AssignmentSubject = {
    ...orderedSubject,
    solutionSections: orderedSubject.solutionSections.map((section, position) => {
      const originalIndex = safeSectionOrder[position];
      return {
        ...section,
        title: blockEdits[`h:${originalIndex}`] ?? section.title,
        tables: (section.tables ?? []).map((table, ti) =>
          applyTableEdits(table.headers, table.rows, `x:${originalIndex}:${ti}`),
        ),
        blocks: (section.blocks ?? []).map((block, blockIndex) => {
          const key = `${originalIndex}:${blockIndex}`;
          const edit = blockEdits[key];
          if (block.type === 'para') return edit === undefined ? block : { ...block, text: edit };
          if (block.type === 'list') {
            if (edit !== undefined) {
              return { ...block, items: edit.split('\n').map((l) => l.trim()).filter(Boolean) };
            }
            return {
              ...block,
              items: block.items.map((item, i) => blockEdits[`${key}:${i}`] ?? item),
            };
          }
          if (block.type === 'code') {
            const codeEdit = blockEdits[`c:${key}`];
            return codeEdit === undefined ? block : { ...block, text: codeEdit };
          }
          if (block.type === 'table') {
            return { ...block, ...applyTableEdits(block.headers, block.rows, `t:${key}`) };
          }
          return block;
        }),
      };
    }),
  };
  const originalBlockText = (originalIndex: number, blockIndex: number): string => {
    const block = subject.solutionSections[originalIndex]?.blocks?.[blockIndex];
    if (!block) return '';
    return block.type === 'para' ? block.text : block.type === 'list' ? block.items.join('\n') : '';
  };
  const isBlockEdited = (originalIndex: number, blockIndex: number): boolean => {
    const edit = blockEdits[`${originalIndex}:${blockIndex}`];
    return edit !== undefined && edit !== originalBlockText(originalIndex, blockIndex);
  };
  const editedCount = Object.keys(blockEdits).length;
  /* Edited answer texts in display order, for the export builders. */
  const editedTexts: string[] = Object.values(blockEdits);

  /* CS301: show ONE verified output — the student's own last-digit
     branch, computed from their VU ID — never both sample outputs. */
  const previewSubject: AssignmentSubject = (() => {
    if (!isCs301) return editedSubject;
    const branches = asRecord(subject.interactive.branches);
    const branch =
      branchDigit === null
        ? null
        : asRecord(branchDigit <= 5 ? branches.lessOrEqual5 : branches.greaterThan5);
    const verifiedOutput = branch
      ? asString(branch.verifiedOutput)
          .replace(/BC12345678\d/g, displayVuid)
          .replace(/last digit is \d/, `last digit is ${branchDigit}`)
      : '';
    return {
      ...editedSubject,
      solutionSections: editedSubject.solutionSections.map((section) => {
        const blocks = section.blocks ?? [];
        if (!blocks.some((block) => block.type === 'para' && /^verified output/i.test(block.text))) {
          return section;
        }
        const kept: AssignmentBlock[] = [];
        for (let i = 0; i < blocks.length; i += 1) {
          const block = blocks[i];
          if (block.type === 'para' && /^verified output/i.test(block.text)) {
            if (blocks[i + 1]?.type === 'code') i += 1;
            continue;
          }
          kept.push(block);
        }
        if (branchDigit === null || !verifiedOutput) {
          kept.push({
            type: 'para',
            text: 'Enter your VU ID above to see the verified output for your own last digit here.',
          } as AssignmentBlock);
        } else {
          kept.push({
            type: 'para',
            text:
              branchDigit <= 5
                ? `Your verified output (your last digit is ${branchDigit}, 5 or less — one extra job of 7 pages):`
                : `Your verified output (your last digit is ${branchDigit}, more than 5 — extra jobs of 7 and 12 pages):`,
          } as AssignmentBlock);
          kept.push({ type: 'code', text: verifiedOutput } as AssignmentBlock);
        }
        return { ...section, blocks: kept };
      }),
    };
  })();

  const handlePreviewEdit = (key: string, rawText: string) => {
    /* Undo snapshot refreshes when editing a different block or after a
       minute, so Undo reverts the latest edit session — never silently
       every edit since the first one. */
    if (
      !lastReset || lastReset.label !== 'your latest edit' ||
      lastReset.editKey !== key
    ) {
      setLastReset({ label: 'your latest edit', blockEdits: { ...blockEdits }, sectionOrder: [...safeSectionOrder], at: Date.now(), editKey: key });
    }
    const isCode = key.startsWith('c:') || key === 'cpp';
    let text = isCode ? rawText.replace(/\n+$/, '') : rawText.replace(/\n{3,}/g, '\n\n').trim();
    if (displayName && !displayName.startsWith('{{')) text = text.split(displayName).join('{{Student Name}}');
    if (displayVuid && !displayVuid.startsWith('{{')) text = text.split(displayVuid).join('{{VU ID}}');
    if (key.startsWith('h:')) {
      text = text.replace(/^(?:\d+[.)]\s+)+/, '').replace(/^(?:Section\s+\d+\s*[-—:.]?\s*)+/i, '');
    }
    /* Reverting to the original text (Escape) is not an edit: drop the
       entry so the Saved count never claims a stale edit. */
    const originalForKey = ((): string | null => {
      const sec = (i: number) => subject.solutionSections[i];
      let m: RegExpExecArray | null;
      if ((m = /^h:(\d+)$/.exec(key))) return sec(Number(m[1]))?.title.replace(/^\s*(?:section\s+)?\d+\s*[.)\-\u2014:]\s*/i, '') ?? null;
      if ((m = /^(\d+):(\d+)$/.exec(key))) {
        const b = sec(Number(m[1]))?.blocks?.[Number(m[2])];
        return b && 'text' in b ? b.text ?? null : null;
      }
      if ((m = /^(\d+):(\d+):(\d+)$/.exec(key))) {
        const b = sec(Number(m[1]))?.blocks?.[Number(m[2])];
        return b?.type === 'list' ? b.items[Number(m[3])] ?? null : null;
      }
      if ((m = /^c:(\d+):(\d+)$/.exec(key))) {
        const b = sec(Number(m[1]))?.blocks?.[Number(m[2])];
        return b?.type === 'code' ? b.text : null;
      }
      return null;
    })();
    const norm = (v: string) => v.replace(/\n{3,}/g, '\n\n').trim();
    if (originalForKey !== null && norm(text) === norm(originalForKey)) {
      setBlockEdits((prev) => {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
      return;
    }
    setBlockEdits((prev) => {
      if (prev[key] === text) return prev;
      const next = { ...prev, [key]: text.slice(0, 20000) };
      const itemMatch = /^(\d+:\d+):\d+$/.exec(key);
      if (itemMatch) delete next[itemMatch[1]];
      return next;
    });
    setEditSavedAt(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
  };
  const moveSection = (position: number, direction: -1 | 1) => {
    const target = position + direction;
    if (target < 0 || target >= safeSectionOrder.length) return;
    snapshotBeforeReset('move section');
    const next = [...safeSectionOrder];
    [next[position], next[target]] = [next[target], next[position]];
    setSectionOrder(next);
    setMoveAnnouncement(
      `Moved "${subject.solutionSections[safeSectionOrder[position]].title}" to position ${target + 1} of ${safeSectionOrder.length}.`,
    );
  };
  const snapshotBeforeReset = (label: string) =>
    setLastReset({ label, blockEdits: { ...blockEdits }, sectionOrder: [...safeSectionOrder], at: Date.now() });
  const undoReset = () => {
    if (!lastReset) return;
    if (Date.now() - (lastReset.at ?? 0) > 24 * 60 * 60 * 1000) { setLastReset(null); return; }
    setBlockEdits(lastReset.blockEdits);
    setSectionOrder(lastReset.sectionOrder);
    setMoveAnnouncement(`Undid: ${lastReset.label}.`);
    setLastReset(null);
  };

  /* Due banner from the ISO due date, when parseable. */
  const dueDaysLeft = (() => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(subject.dueDateIso ?? '');
    if (!match) return null;
    const due = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((due.getTime() - today.getTime()) / 86400000);
  })();
  const dueLabel =
    dueDaysLeft === null
      ? ''
      : dueDaysLeft > 1
        ? `Due in ${dueDaysLeft} days`
        : dueDaysLeft === 1
          ? 'Due tomorrow'
          : dueDaysLeft === 0
            ? 'Due today'
            : `Past due by ${Math.abs(dueDaysLeft)} day${Math.abs(dueDaysLeft) === 1 ? '' : 's'}`;

  const previewHeadingStyle: React.CSSProperties =
    headingStyle === 'plain'
      ? { color: '#0f172a', wordSpacing: '0.14em', letterSpacing: 'normal' }
      : headingStyle === 'underlined'
        ? { color: accent, textDecoration: 'underline', textUnderlineOffset: '4px', wordSpacing: '0.14em', letterSpacing: 'normal' }
        : { color: accent, wordSpacing: '0.14em', letterSpacing: 'normal' };
  const checklistCount = Object.values(checklistDone).filter(Boolean).length;

  // Link existence verified by the coordinator: CS403P has no course page,
  // no midterm-reviews page and no study guide — library fallback, Demo Exam
  // and finalterm reviews only. The other six subjects have every link type.
  const internalLinks: Array<{ label: string; href: string }> =
    subject.code === 'CS403P'
      ? [
          { label: 'CS403P in the course library', href: '/?course=CS403P' },
          { label: 'CS403P Demo Exam (midterm MCQs)', href: '/mcqs/cs403p-midterm/' },
          { label: 'CS403P finalterm reviews', href: '/finalterm-reviews/cs403p/' },
          { label: 'All assignments', href: '/assignments/' },
          { label: 'VU Assignment Solution 2026 guide', href: '/vu-assignment-solution-2026/' },
        ]
      : [
          { label: `${subject.code} ${subject.fullName} course page`, href: `/courses/${lowerCode}` },
          { label: `${subject.code} Demo Exam (midterm MCQs)`, href: `/mcqs/${lowerCode}-midterm` },
          { label: `${subject.code} midterm reviews`, href: `/midterm-reviews/${lowerCode}` },
          { label: `${subject.code} finalterm reviews`, href: `/finalterm-reviews/${lowerCode}` },
          { label: `${subject.code} study guide`, href: `/study-guide/${subject.code}/` },
          { label: 'All assignments', href: '/assignments/' },
          { label: 'VU Assignment Solution 2026 guide', href: '/vu-assignment-solution-2026/' },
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
    lineSpacing,
    paraSpacing,
    headingNumbering,
    pageBorder,
  };
  const variantCode = variantCodeFromSelection(currentSelection);
  const exportOptions = {
    name: studentName,
    vuid: normalizedVuid,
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
    lineSpacing,
    paraSpacing,
    headingNumbering,
    pageBorder,
    coverSemester: coverSemester.trim(),
    coverSection: coverSection.trim(),
    coverInstructor: coverInstructor.trim(),
    includeQuestion,
    codeTheme,
    codeLineNumbers,
    editedTexts,
  };

  // Download race guard: a student may type a VU ID and tap Download
  // before the field blur seeds the variant. Compute the seeded selection
  // synchronously from the current VU ID, apply it to state, and export
  // with it so the file always matches the seeded variant. If the current
  // ID was already seeded, keep the on-screen choices (including Shuffle).
  const resolveSeededExport = () => {
    const seed = vuid.trim().toUpperCase();
    if (seed.length < 5 || seededFor === seed) {
      return { options: exportOptions, code: variantCode };
    }
    const sel = selectionFromSeed(`${subject.code}:${seed}`, subject.variants.length);
    applySelection(sel);
    setSeededFor(seed);
    return {
      options: {
        name: studentName,
        vuid: normalizedVuid,
        variant:
          subject.variants[sel.variantIndex % subject.variants.length] ?? subject.variants[0],
        theme: sel.themeId,
        font: sel.fontId,
        fontSize: sel.fontSize,
        page: sel.page,
        cover: sel.cover,
        headingStyle: sel.headingStyle,
        tableStyle: sel.tableStyle,
        marginStyle: sel.marginStyle,
        headerFooterStyle: sel.headerFooterStyle,
        listStyle: sel.listStyle,
        introStyle: sel.introStyle,
        lineSpacing: sel.lineSpacing,
        paraSpacing: sel.paraSpacing,
        headingNumbering: sel.headingNumbering,
        pageBorder: sel.pageBorder,
        coverSemester: coverSemester.trim(),
        coverSection: coverSection.trim(),
        coverInstructor: coverInstructor.trim(),
        includeQuestion,
        codeTheme,
        codeLineNumbers,
        editedTexts,
      },
      code: variantCodeFromSelection(sel),
    };
  };

  const cleanCpp = () => {
    if (subject.code !== 'CS301') {
      const codeSection = previewSubject.solutionSections.find((sec) => /complete c\+\+ code/i.test(sec.title));
      const codeBlock = (codeSection?.blocks ?? []).find((b) => b.type === 'code');
      const raw = codeBlock && codeBlock.type === 'code' ? codeBlock.text : '';
      const header =
        `// ${subject.code} ${subject.fullName} — Assignment No. ${subject.assignmentNo} (${subject.semester})\n` +
        `// Student: ${displayName} | VU ID: ${displayVuid}\n\n`;
      return header + substituteIdentity(raw).replace(/^\n+/, '');
    }
    if (blockEdits.cpp !== undefined) {
      return blockEdits.cpp
        .split('{{Student Name}}').join(displayName)
        .split('{{VU ID}}').join(displayVuid)
        .split('BC123456789').join(normalizedVuid || 'BC123456789');
    }
    const header =
      `// ${subject.code} ${subject.fullName} — Assignment No. ${subject.assignmentNo} (${subject.semester})\n` +
      `// Student: ${displayName} | VU ID: ${displayVuid}\n\n`;
    const body = CS301_SAMPLE_CPP
      .split('BC123456789').join(normalizedVuid || 'BC123456789')
      .split('\n')
      .filter((line) => !/TODO|sample|template|identical|zero marks|studio|mihora/i.test(line))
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
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  };

  const requireIdentity = (): boolean => {
    if (identityValid) {
      setIdentityError('');
      return true;
    }
    setIdentityError(
      'Add your name and a valid VU ID first — your file is personalised with them, so no file was generated.',
    );
    const target = !studentName.trim() ? nameInputRef.current : vuidInputRef.current;
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target?.focus({ preventScroll: true });
    return false;
  };

  const beforeLmsLine = subject.code === 'CS306'
    ? 'Before LMS: run the .py file yourself in VS Code, match the expected output, then submit the .zip file containing your .py file.'
    : subject.code === 'CS406'
    ? 'Before LMS: open index.html in your browser and test it yourself, then submit only the single index.html file — do not zip it.'
    : subject.code === 'CS202'
    ? 'Before LMS: open index.html in your browser, test the bill and form yourself, then submit only index.html (zip it only if LMS rejects .html).'
    : isCpp
    ? 'Before LMS: compile and run the .cpp yourself in Dev-C++, check the final heap for your last digit, then submit only the .cpp file.'
    : isZip
      ? 'Before LMS: unzip, test index.html with process.php and style.css yourself, then submit the .zip file.'
      : isGuidanceScreenshot
        ? 'Before LMS: paste your own CyberChef screenshot into the Word file and delete the placeholder box — the file must contain only your screenshot.'
        : subject.code === 'PAK522'
          ? 'Before LMS: paste your text into the VULMS inline editor — no file upload for this assignment.'
          : subject.code === 'CS403P'
      ? 'Before LMS: run the .sql script yourself in SSMS, attach your own four screenshots, and submit the Word (.docx) file.'
      : subject.code === 'CS502'
        ? 'Before LMS: check the full answer table and all five results, then submit the Word (.docx) file.'
        : subject.code === 'CS601'
          ? 'Before LMS: check each wave choice is used once and the XOR working is shown, then submit the Word (.docx) file.'
          : subject.code === 'CS614'
            ? 'Before LMS: check the 16 terms, bitmaps and run-length encoding, then submit the Word (.docx) file.'
            : subject.code === 'CS615'
              ? 'Before LMS: submit only the Word (.docx) file — no PDF.'
              : subject.code === 'ZOO513P'
                ? 'Before LMS: paste your text into the VULMS inline editor — no file upload is accepted for this assignment.'
                : subject.code === 'CS605' || subject.code === 'CS636'
                  ? 'Format is not stated in the question file — check your course/LMS before submitting; this Word file is your study copy.'
                  : subject.code === 'CS625'
                ? 'Before LMS: check both answer sequences and every justification, then submit the Word (.docx) file.'
                : 'Before LMS: submit the Word (.docx) file.';
  const webviewLine =
    'If the file did not save, open this page in Chrome and download again.';

  const download = async () => {
    if (!requireIdentity()) return;
    setDownloadError('');
    setDownloadDone('');
    downloadingRef.current = true;
    setDownloading(true);
    try {
      const seeded = resolveSeededExport();
      const fileId = normalizedVuid;
      let blob: Blob;
      let filename: string;
      if (isCpp) {
        blob = new Blob([cleanCpp()], { type: 'text/plain;charset=utf-8' });
        filename = `${subject.code}-Assignment2-${fileId}.cpp`;
      } else if (isHtml) {
        const codeBlock = previewSubject.solutionSections.flatMap((sec) => sec.blocks ?? []).find((b) => b.type === 'code');
        const html = substituteIdentity(codeBlock && codeBlock.type === 'code' ? codeBlock.text : '');
        blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        filename = 'index.html';
      } else if (isPyZip) {
        const { default: JSZip } = await import('jszip');
        const zip = new JSZip();
        const codeBlock = previewSubject.solutionSections.flatMap((sec) => sec.blocks ?? []).find((b) => b.type === 'code');
        const header = `# ${subject.code} ${subject.fullName} — Assignment No. ${subject.assignmentNo} (${subject.semester})\n# Student: ${displayName} | VU ID: ${displayVuid}\n\n`;
        zip.file(`${subject.code}-Assignment2-${fileId}.py`, header + substituteIdentity(codeBlock && codeBlock.type === 'code' ? codeBlock.text : ''));
        blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
        filename = `${subject.code}-Assignment2-${fileId}.zip`;
      } else if (isZip) {
        const { default: JSZip } = await import('jszip');
        const zip = new JSZip();
        for (const name of ['index.html', 'process.php', 'style.css']) {
          const sec = previewSubject.solutionSections.find((entry) => entry.title.toLowerCase().includes(name));
          const block = (sec?.blocks ?? []).find((b) => b.type === 'code');
          zip.file(name, substituteIdentity(block && block.type === 'code' ? block.text : ''));
        }
        blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
        filename = `${subject.code}-Assignment2-${fileId}.zip`;
      } else if (isGuidanceScreenshot) {
        const screenshotSection = previewSubject.solutionSections[previewSubject.solutionSections.length - 1];
        blob = await buildAssignmentDocx(
          { ...previewSubject, questionSections: [], solutionSections: screenshotSection ? [screenshotSection] : [] },
          { ...seeded.options, includeQuestion: false },
        );
        filename = `${subject.code}-Assignment2-${fileId}.docx`;
      } else {
        blob = await buildAssignmentDocx(previewSubject, seeded.options);
        filename = `${subject.code}-Assignment2-${fileId}.docx`;
      }
      saveBlob(blob, filename);
      setDownloadDone(
        isCpp
          ? `Downloaded ${filename}. ${beforeLmsLine} ${webviewLine}`
          : `Downloaded ${filename}. ${beforeLmsLine} ${webviewLine}`,
      );
    } catch {
      setDownloadError('The download could not be created in this browser. Please try again, or use a desktop browser.');
    } finally {
      downloadingRef.current = false;
      setDownloading(false);
    }
  };

  const downloadPdf = async () => {
    if (!requireIdentity()) return;
    setDownloadError('');
    setDownloadDone('');
    downloadingRef.current = true;
    setDownloading(true);
    try {
      const seeded = resolveSeededExport();
      const fileId = normalizedVuid;
      const blob = await buildAssignmentPdf(previewSubject, {
        ...seeded.options,
        cppCode: isCpp ? cleanCpp() : undefined,
      });
      const filename = `${subject.code}-Assignment2-${fileId}.pdf`;
      saveBlob(blob, filename);
      setDownloadDone(`Downloaded ${filename} (reading only, not for LMS). ${beforeLmsLine} ${webviewLine}`);
    } catch {
      setDownloadError('The PDF could not be created in this browser. Please try again, or use a desktop browser.');
    } finally {
      downloadingRef.current = false;
      setDownloading(false);
    }
  };

  const buildSqlScript = (): string => {
    const interactive = subject.interactive;
    const queries = asRecord(interactive.queries);
    const queryA = asString(asRecord(queries.a).sql);
    const queryB = asString(asRecord(queries.b).sql);
    let ddl = asString(interactive.ddlSql);
    let inserts = asString(interactive.insertSql);
    if (!ddl || !inserts) {
      const codeBlocks = subject.solutionSections.flatMap((section) =>
        (section.blocks ?? []).filter((block) => block.type === 'code').map((block) => block.text),
      );
      ddl = ddl || codeBlocks[0] || '';
      inserts = inserts || codeBlocks.slice(1).join('\n\n') || '';
    }
    const dbName = studentName.trim() || asString(interactive.databaseNamePlaceholder, 'EmployeeManagementDB');
    /* Idempotent guards: safe to run again on the assignment database. */
    ddl = ddl.replace(
      new RegExp(`CREATE DATABASE \\[${dbName}\\];`, 'i'),
      `IF DB_ID(N'${dbName}') IS NULL\n    CREATE DATABASE [${dbName}];`,
    );
    ddl = ddl.replace(
      new RegExp(`(USE \\[${dbName}\\];\\s*GO)`, 'i'),
      `$1\n\n-- Re-run guard: drop the assignment tables if they already exist.\n-- WARNING: this deletes data inside ${dbName} only; use a fresh\n-- assignment database, never a database with real data.\nDROP TABLE IF EXISTS Employees;\nDROP TABLE IF EXISTS Departments;\nGO`,
    );
    let script = `${ddl}\n\n${inserts}`;
    if (last4Collides && last4Number !== null) {
      /* The student's EmployeeID collides with a sample row: renumber the
         sample row to 999 (department/salary unchanged, results same). */
      script = script.replace(
        new RegExp(`\\(\\s*${last4Number}\\s*,`),
        '(999, -- renumbered sample row: your EmployeeID uses this number\n    ',
      );
    }
    script = sqlSubstituteIdentity(script);
    const tail: string[] = [];
    if (!/SELECT \* FROM Employees/i.test(script)) {
      tail.push('-- All 25 employee rows (Screenshot b)\nSELECT * FROM Employees ORDER BY EmployeeID;\nGO');
    }
    if (queryA && !/DepartmentID = 10/i.test(script)) {
      tail.push(`-- Question (a) (Screenshot c)\n${queryA}\nGO`);
    }
    if (queryB && !/Salary \* 1\.10/i.test(script)) {
      tail.push(`-- Question (b) (Screenshot d)\n${queryB}\nGO`);
    }
    const header =
      `-- ${subject.code} ${subject.fullName} — Assignment No. ${subject.assignmentNo} (${subject.semester})\n` +
      `-- Student: ${studentName.trim()} | VU ID: ${normalizedVuid} | EmployeeID: ${last4 || '{{VU_ID_LAST4}}'}\n` +
      `-- Database name: ${dbName}. Keep this name, or rename it in BOTH the\n` +
      `-- CREATE DATABASE and USE lines so Screenshot (a) matches your script.\n` +
      `-- Run the whole script in SSMS (F5), then take your own four screenshots.\n\n`;
    return `${header}${script.trim()}\n${tail.length ? `\n${tail.join('\n\n')}\n` : ''}`;
  };

  const copyInlineText = async () => {
    if (!requireIdentity()) return;
    const text = exportableSolutionSections(previewSubject).map((sec) => [sec.title, ...(sec.blocks ?? []).map((b) => substituteIdentity(b.type === 'table' ? (b.rows ?? []).map((r) => r.join(' — ')).join('\n') : b.type === 'list' ? (b.items ?? []).join('\n') : 'text' in b ? b.text ?? '' : ''))].join('\n\n')).join('\n\n');
    try { await navigator.clipboard.writeText(text); setDownloadDone('Copied. Paste it into the VULMS inline editor, read it once, then submit.'); }
    catch { setDownloadError('Copy failed in this browser — select the preview text and copy it manually.'); }
  };

  const downloadSql = () => {
    if (!requireIdentity()) return;
    setDownloadError('');
    const filename = `${subject.code}-Assignment2-${normalizedVuid}.sql`;
    saveBlob(new Blob([buildSqlScript()], { type: 'text/plain;charset=utf-8' }), filename);
    setDownloadDone(
      `Downloaded ${filename}. Run it yourself in SSMS and take your own screenshots — the .sql file itself is not submitted; the Word file with screenshots is. ${webviewLine}`,
    );
  };

  const flashPreview = () => {
    // Highlight only: tapping Shuffle / a variant / a style in the controls
    // must never yank the page down to the preview. We only nudge the
    // preview into alignment when it is already mostly on screen, and we
    // honour prefers-reduced-motion for that nudge.
    setStyleFlash(true);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setStyleFlash(false), 1400);
    const el = previewRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const visibleHeight =
        Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      const mostlyVisible =
        visibleHeight > Math.min(rect.height, window.innerHeight) * 0.6;
      if (mostlyVisible) {
        const reducedMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        el.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'nearest',
        });
      }
    }
  };

  const forgetDetails = () => {
    setStudentName('');
    setVuid('');
    setCoverSemester('');
    setCoverSection('');
    setCoverInstructor('');
    setSeededFor('');
    setDownloadDone('');
    setDownloadError('');
    setIdentityError('');
    setFlowStep(1);
    setDesignOptions([]);
    setChosenDesign(0);
    /* Identity-derived seeded style goes too: back to the first variant
       and default design. Section order, edits and checklist stay. */
    resetSelectionDefaults(subject);
    try {
      window.localStorage.removeItem(NAME_KEY);
      window.localStorage.removeItem(VUID_KEY);
      window.localStorage.removeItem(COVER_SEMESTER_KEY);
      window.localStorage.removeItem(COVER_SECTION_KEY);
      window.localStorage.removeItem(COVER_INSTRUCTOR_KEY);
    } catch {
      // Storage can be unavailable (private mode); state is already cleared.
    }
  };

  const shareStudio = async () => {
    /* Studio URL only — never the student's name or VU ID. */
    const url = `${window.location.origin}${window.location.pathname}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${subject.code} ${subject.fullName} — Assignment Studio`, url });
        setShareFeedback('');
        return;
      }
      throw new Error('share unavailable');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(url);
        setShareFeedback('Link copied — share it with your class fellows.');
      } catch {
        setShareFeedback(`Copy this link: ${url}`);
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
    setSectionOrder(
      seededSafeSectionOrder(
        subject.solutionSections,
        `${subject.code}:shuffle:${Date.now()}:${Math.random()}`,
      ),
    );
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

  const applyPreset = (preset: 'simple' | 'formal' | 'colourful' | 'print-safe') => {
    const combos = {
      simple: {
        themeId: 'slate', fontId: 'calibri', fontSize: 12, coverStyle: 'minimal' as DocCoverStyle,
        headingStyle: 'plain' as const, tableStyle: 'plain' as const, marginStyle: 'normal' as const,
        headerFooterStyle: 'minimal' as const, listStyle: 'bullet' as const,
        lineSpacing: 'relaxed' as DocLineSpacing, paraSpacing: 'normal' as DocParaSpacing,
        headingNumbering: 'numbered' as DocHeadingNumbering, pageBorder: 'none' as DocPageBorder,
        codeTheme: 'light' as CodeTheme, codeLineNumbers: false,
      },
      formal: {
        themeId: 'navy', fontId: 'times', fontSize: 12, coverStyle: 'classic' as DocCoverStyle,
        headingStyle: 'underlined' as const, tableStyle: 'plain' as const, marginStyle: 'wide' as const,
        headerFooterStyle: 'subject' as const, listStyle: 'numbered' as const,
        lineSpacing: 'double' as DocLineSpacing, paraSpacing: 'normal' as DocParaSpacing,
        headingNumbering: 'section' as DocHeadingNumbering, pageBorder: 'single' as DocPageBorder,
        codeTheme: 'light' as CodeTheme, codeLineNumbers: true,
      },
      colourful: {
        themeId: 'plum', fontId: 'georgia', fontSize: 12, coverStyle: 'banner' as DocCoverStyle,
        headingStyle: 'accent' as const, tableStyle: 'accent' as const, marginStyle: 'normal' as const,
        headerFooterStyle: 'subject' as const, listStyle: 'bullet' as const,
        lineSpacing: 'relaxed' as DocLineSpacing, paraSpacing: 'spacious' as DocParaSpacing,
        headingNumbering: 'numbered' as DocHeadingNumbering, pageBorder: 'double' as DocPageBorder,
        codeTheme: 'dark' as CodeTheme, codeLineNumbers: true,
      },
      'print-safe': {
        themeId: 'slate', fontId: 'arial', fontSize: 11, coverStyle: 'minimal' as DocCoverStyle,
        headingStyle: 'plain' as const, tableStyle: 'plain' as const, marginStyle: 'narrow' as const,
        headerFooterStyle: 'minimal' as const, listStyle: 'bullet' as const,
        lineSpacing: 'single' as DocLineSpacing, paraSpacing: 'compact' as DocParaSpacing,
        headingNumbering: 'plain' as DocHeadingNumbering, pageBorder: 'none' as DocPageBorder,
        codeTheme: 'light' as CodeTheme, codeLineNumbers: false,
      },
    }[preset];
    setThemeId(combos.themeId);
    setFontId(combos.fontId);
    setFontSize(combos.fontSize);
    setCoverStyle(combos.coverStyle);
    setHeadingStyle(combos.headingStyle);
    setTableStyle(combos.tableStyle);
    setMarginStyle(combos.marginStyle);
    setHeaderFooterStyle(combos.headerFooterStyle);
    setListStyle(combos.listStyle);
    setLineSpacing(combos.lineSpacing);
    setParaSpacing(combos.paraSpacing);
    setHeadingNumbering(combos.headingNumbering);
    setPageBorder(combos.pageBorder);
    setCodeTheme(combos.codeTheme);
    setCodeLineNumbers(combos.codeLineNumbers);
    flashPreview();
  };

  const selectClass =
    'min-h-[44px] w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-base text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm';
  const inputClass = selectClass;
  const labelClass = 'mb-1 block text-sm font-semibold text-slate-700';

  return (
    <IdentityContext.Provider value={substituteIdentity}>
    <SqlIdentityContext.Provider value={sqlSubstituteIdentity}>
    <PreviewStyleContext.Provider
      value={{
        headingStyle, tableStyle, listStyle, paraSpacing,
        codeTheme, codeLineNumbers, sqlCode: subject.code === 'CS403P',
      }}
    >
    <div className={`mx-auto w-full space-y-6 bg-[#F7F9FC] px-4 pb-28 pt-6 shadow-[0_0_0_100vmax_#F7F9FC] [clip-path:inset(0_-100vmax)] sm:px-6 sm:py-12 lg:px-8 lg:pb-12 ${flowStep === 3 ? 'max-w-7xl' : 'max-w-3xl'}`}>
      {flowStep === 1 && (
        <div className="pt-4 text-center sm:pt-10">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#1D4ED8]">{subject.code} {subject.fullName} · Assignment {subject.assignmentNo}</p>
          <h1 className="mt-3 font-serif text-4xl font-black leading-tight text-slate-900 sm:text-6xl">Make your assignment</h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Write your name and student ID. Then pick a design, edit your assignment, and download it.
          </p>
          <p className="mt-3 text-sm font-semibold text-slate-500">Due {subject.dueDateDisplay} · {subject.marks} marks</p>
          <p className="mx-auto mt-3 max-w-xl rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">Sample for learning — rewrite it in your own words. Identical submissions can receive zero marks.</p>
        </div>
      )}
      {flowStep === 2 && (
        <div className="pt-4 text-center sm:pt-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#1D4ED8]">Step 2 of 3</p>
          <h1 className="mt-3 font-serif text-4xl font-black leading-tight text-slate-900 sm:text-5xl">{isDocDesign ? 'Choose your design' : 'Your file format'}</h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-slate-600">{['CS301','CS304','CS304P','CS202','CS406','CS521','CS306','ZOO513P','PAK522'].includes(subject.code) ? 'Your file format is fixed by your instructor, so there is no document design to pick. Continue to edit and download.' : 'Tap a design to preview it on your assignment, then continue.'}</p>
        </div>
      )}
      {/* Header */}
      <header className="hidden">
        <a
          href="/assignments/"
          onClick={(event) => {
            if (isPlainLeftClick(event)) {
              event.preventDefault();
              onNavigateHub();
            }
          }}
          className="hidden min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline sm:inline-flex"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All assignments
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
          {dueLabel && (
            <span className={`inline-flex items-center rounded-full px-3 py-1.5 ${dueDaysLeft !== null && dueDaysLeft < 0 ? 'bg-red-100 text-red-900' : dueDaysLeft === 0 ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>
              {dueLabel}
            </span>
          )}
          <button
            type="button"
            onClick={shareStudio}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E5E0D5] bg-white px-3 py-1.5 text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" /> Share this studio
          </button>
        </p>
        {shareFeedback && (
          <p role="status" className="mt-2 text-sm font-semibold text-slate-700">{shareFeedback}</p>
        )}
        {dueDaysLeft !== null && dueDaysLeft < 0 && (
          <p role="alert" className="mt-2 text-sm font-semibold text-red-900">
            This assignment is past its due date. A 24-hour grace period may apply — submit as soon as possible.
          </p>
        )}
        {isCs301 && branchDigit !== null && (
          <p role="status" className="mt-3 rounded-xl bg-blue-50 p-3 text-sm leading-relaxed text-blue-900">
            Your VU ID ends in {branchDigit}.{' '}
            {branchDigit <= 5
              ? 'Because that digit is 5 or less, your program adds one extra job of 7 pages at the end.'
              : 'Because that digit is more than 5, your program adds extra jobs of 7 and then 12 pages at the end.'}
          </p>
        )}
      </header>

      <p role="alert" className="hidden">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span><strong>Sample for learning only.</strong> Rewrite it in your own words — identical submissions can receive zero marks.</span>
      </p>

      {saveWarning && (
        <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
          {saveWarning}
        </p>
      )}

      {flowStep !== 3 && (
        <button type="button" onClick={onNavigateHub} className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All assignments
        </button>
      )}
      <ol className={`${flowStep === 3 ? 'hidden' : 'grid'} grid-cols-3 gap-1.5 text-xs font-semibold text-slate-700 sm:gap-2 sm:text-sm`} aria-label="How to use this studio">
        {['Your name & student ID', isDocDesign ? 'Choose a design' : 'Your file format', 'Edit & download'].map((step, index) => (
          <li key={step} className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-2 py-2 shadow-xs sm:gap-2 sm:px-3">
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${flowStep === index + 1 ? 'bg-[#1D4ED8]' : 'bg-slate-300'}`}>{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>

      {flowStep === 3 && (
        <div className="sticky top-0 z-20 mx-auto w-full max-w-4xl rounded-b-2xl border border-t-0 border-[#124a96] bg-[#185ABD] px-3 py-2 shadow-lg sm:px-4">
          <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2">
            <button type="button" aria-label="Back to designs" onClick={() => { openDesignPicker(); setFlowStep(2); }} className="inline-flex h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-white px-2.5 text-sm font-bold text-slate-700 hover:text-[#1D4ED8] sm:px-3">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">Designs</span>
            </button>
            <div className="hidden min-w-0 flex-1 px-0.5 sm:block">
              <p className="truncate text-sm font-black leading-tight tracking-normal [word-spacing:0.08em] text-white sm:text-base">{subject.code} <span className="hidden font-bold sm:inline">{subject.fullName}</span></p>
              <p className="truncate text-xs leading-tight text-blue-100 sm:text-sm"><span className="hidden sm:inline">{theme.name} · </span>{editedCount > 0 ? `✓ Saved${editSavedAt ? ` ${editSavedAt}` : ''} · ${editedCount} edit${editedCount > 1 ? 's' : ''}` : 'Tap text to edit'}</p>
            </div>
            <button type="button" aria-label="Shuffle design" onClick={shuffleVariant} className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-2.5 text-sm font-bold text-[#1D4ED8] hover:bg-blue-50 sm:px-3">
              <Sparkles className="h-4 w-4" aria-hidden="true" /> <span className="hidden md:inline">Shuffle design</span><span className="md:hidden">Shuffle</span>
            </button>
            <button type="button" onClick={isInline ? copyInlineText : download} disabled={downloading} className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#FFC107] px-3 text-sm font-black text-[#102A43] shadow-sm hover:bg-[#FFD54F] disabled:bg-slate-300 sm:px-4 sm:text-base">
              <Download className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" /> {downloading ? 'Preparing…' : isInline ? 'Copy inline text' : isCpp ? 'Download .cpp' : isHtml ? 'Download index.html' : isZip ? 'Download .zip' : <><span className="sm:hidden">Word</span><span className="hidden sm:inline">Download Word</span></>}
            </button>
            <button type="button" aria-label="Download extra PDF, not instructor format" onClick={downloadPdf} disabled={downloading} className="inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-lg bg-white/15 px-2.5 text-sm font-bold text-white ring-1 ring-white/50 hover:bg-white/25 disabled:bg-slate-100">
              PDF
            </button>
            {subject.code === 'CS403P' && (
              <button type="button" onClick={downloadSql} disabled={downloading} className="inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-lg bg-white px-3 text-sm font-bold text-[#1D4ED8] hover:bg-blue-50">
                <span className="sm:hidden">.sql</span><span className="hidden sm:inline">.sql for SSMS</span>
              </button>
            )}
          </div>
          {isInline ? <p className="mt-1.5 text-center text-xs tracking-normal [word-spacing:0.08em] text-blue-100">Inline text only in VULMS — Word/PDF here are study copies, not accepted for submission. Rewrite in your own words.</p> : subject.code === 'CS605' || subject.code === 'CS636' ? <p className="mt-1.5 text-center text-xs tracking-normal [word-spacing:0.08em] text-blue-100">Format not stated in the question file — check LMS. Sample for learning: rewrite in your own words.</p> : <p className="mt-1.5 text-center text-xs tracking-normal [word-spacing:0.08em] text-blue-100">PDF is <strong>not</strong> the instructor format — submit the {isCpp ? '.cpp' : isHtml ? 'index.html' : isZip ? '.zip' : 'Word (.docx)'} file. Rewrite in your own words, identical submissions can receive zero marks.</p>}
        </div>
      )}
      {flowStep === 3 && (downloadError || downloadDone || identityError) && createPortal(
        <div className="pointer-events-none fixed inset-x-3 bottom-3 z-50 mx-auto w-auto max-w-xl space-y-2 sm:inset-x-0">
          {downloadError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-900 shadow-xl">{downloadError}</p>}
          {downloadDone && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-900 shadow-xl">{downloadDone}</p>}
          {identityError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-900 shadow-xl">{identityError}</p>}
        </div>,
        document.body,
      )}
      {/* Controls + preview */}
      <div className={flowStep === 3 ? "flex flex-col gap-6" : "grid items-start gap-6"}>
        <section
          aria-label="Customise your file"
          className={`rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs sm:p-6 ${flowStep === 3 ? 'order-2 mx-auto w-full max-w-3xl' : ''}`}
        >
          <h2 className="text-xl font-bold text-slate-900">{flowStep === 1 ? 'Your name and student ID' : flowStep === 2 ? (isDocDesign ? 'Pick one design' : 'Your file format') : 'Your details & more choices (optional)'}</h2>
          <p className="mt-1 flex items-start gap-1.5 text-sm leading-relaxed text-slate-600">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
Stored only in this browser, never sent anywhere. They appear in your preview and file.
            </span>
          </p>

          <div className={`mt-5 space-y-4 ${flowStep === 2 ? 'hidden' : ''}`}>
            <div>
              <label htmlFor="studio-name" className={labelClass}>Student name</label>
              <input
                id="studio-name"
                ref={nameInputRef}
                type="text"
                autoComplete="name"
                maxLength={80}
                value={studentName}
                onChange={(event) => { setStudentName(event.target.value); setIdentityError(''); }}
                onKeyDown={(event) => { if (event.key === 'Enter' && flowStep === 1) { if (!identityValid) { requireIdentity(); return; } applySeededVariant(vuid); openDesignPicker(); setFlowStep(2); window.scrollTo({ top: 0, behavior: 'smooth' }); } }}
                placeholder="e.g. Ali Ahmed"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="studio-vuid" className={labelClass}>VU ID</label>
              <input
                id="studio-vuid"
                ref={vuidInputRef}
                aria-invalid={normalizedVuid.length > 0 && !validVuid}
                aria-describedby="studio-vuid-hint"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                maxLength={20}
                value={vuid}
                onChange={(event) => { setVuid(event.target.value.replace(/\s+/g, '').toUpperCase()); setIdentityError(''); }}
                onKeyDown={(event) => { if (event.key === 'Enter' && flowStep === 1) { if (!identityValid) { requireIdentity(); return; } applySeededVariant(vuid); openDesignPicker(); setFlowStep(2); window.scrollTo({ top: 0, behavior: 'smooth' }); } }}
                onBlur={(event) => {
                  const normalized = event.target.value.trim().toUpperCase();
                  setVuid(normalized);
                  if (flowStep === 3) { if (normalized.length >= 5) setSeededFor(normalized); }
                  else applySeededVariant(normalized);
                }}
                placeholder="e.g. BC123456789"
                className={inputClass}
              />
              <p id="studio-vuid-hint" className={`mt-1 text-sm ${normalizedVuid.length > 0 && !validVuid ? 'font-semibold text-red-700' : 'text-slate-500'}`}>
                {normalizedVuid.length > 0 && !validVuid
                  ? 'This VU ID does not look complete — use 2 letters followed by 9 digits, like BC123456789.'
                  : 'Format: 2 letters followed by 9 digits, like BC123456789.'}
              </p>
            </div>
            {subject.code === 'CS403P' && validVuid && (last4.startsWith('0') || last4Collides) && (
              <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
                {last4.startsWith('0') && (
                  <>
                    Your EmployeeID (last four digits) is {last4}. SQL stores it as a number, so the
                    leading zero drops and it will show as {last4Number} in your screenshots — that is
                    correct, do not add quotes around it.{' '}
                  </>
                )}
                {last4Collides && (
                  <>
                    Your EmployeeID {last4Number} is also used by a sample employee row. The downloaded
                    .sql script renumbers that sample row to 999 (same department and salary, same
                    results) so your script runs without a duplicate-key error.
                  </>
                )}
              </p>
            )}
            {flowStep === 1 && (
              <button type="button" onClick={() => {
                if (!identityValid) { requireIdentity(); return; }
                applySeededVariant(vuid);
                openDesignPicker();
                setFlowStep(2);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }} className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1D4ED8] px-4 py-3 text-lg font-bold text-white hover:bg-[#1E40AF]">
                Continue <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
            {flowStep === 1 && identityError && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm leading-relaxed text-red-900">{identityError}</p>
            )}
            {flowStep === 3 && (
              <button type="button" onClick={() => { openDesignPicker(); setFlowStep(2); }} className="min-h-[44px] text-sm font-bold text-[#1D4ED8] hover:underline">← Change design</button>
            )}
          </div>
          {flowStep === 2 && (
            <div className="mt-5">
              {!isDocDesign && (
                <div className="rounded-2xl border border-[#E5E0D5] bg-white p-5 text-center">
                  <p className="text-base font-bold text-slate-900">
                    {isCpp ? 'You will download one .cpp file.' : isHtml ? 'You will download one index.html file.' : isZip ? 'You will download one .zip file.' : 'You will copy plain text into the VULMS inline editor.'}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {isInline
                      ? 'There is no file design for inline text. Your name and VU ID are already filled in — continue, edit the answer in your own words, then copy it.'
                      : 'This file has no cover, font or colour design, so there is nothing to pick here. Your name and VU ID are already filled in — continue to edit and download.'}
                  </p>
                </div>
              )}
              {isDocDesign && (<>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Choose a design">
                {designOptions.map((sel, i) => {
                  const t = resolveTheme(sel.themeId);
                  const f = resolveFont(sel.fontId);
                  const active = chosenDesign === i;
                  return (
                    <button key={i} type="button" role="radio" aria-checked={active}
                      onClick={() => { setChosenDesign(i); applySelection(sel); }}
                      className={`min-h-[150px] rounded-2xl border-2 bg-white p-3 text-left transition-all ${active ? 'border-[#1D4ED8] ring-4 ring-[#1D4ED8]/20' : 'border-[#E5E0D5] hover:border-[#1D4ED8]/50'}`}>
                      {sel.cover === 'banner' ? (
                        <span className="block rounded-lg px-3 py-4 text-center text-white" style={{ backgroundColor: `#${t.accent}`, fontFamily: f.css }}>
                          <span className="block text-sm font-black leading-tight">{subject.code}</span>
                          <span className="block text-[11px] font-semibold">Assignment {subject.assignmentNo}</span>
                        </span>
                      ) : sel.cover === 'minimal' ? (
                        <span className="block px-1 py-2 text-left" style={{ fontFamily: f.css }}>
                          <span className="block text-sm font-black leading-tight" style={{ color: `#${t.accent}` }}>{subject.code}</span>
                          <span className="block text-[11px] font-semibold text-slate-500">Assignment {subject.assignmentNo}</span>
                        </span>
                      ) : (
                        <span className="block px-3 py-4 text-center" style={{ fontFamily: f.css }}>
                          <span className="block text-sm font-black leading-tight" style={{ color: `#${t.accent}` }}>{subject.code}</span>
                          <span className="block text-[11px] font-bold text-slate-700">Assignment {subject.assignmentNo}</span>
                        </span>
                      )}
                      <span className="mt-3 block space-y-1.5" aria-hidden="true" style={{ paddingLeft: sel.marginStyle === 'wide' ? 14 : sel.marginStyle === 'narrow' ? 0 : 7, paddingRight: sel.marginStyle === 'wide' ? 14 : sel.marginStyle === 'narrow' ? 0 : 7 }}>
                        <span className="block h-2.5 w-1/2 rounded" style={sel.headingStyle === 'plain' ? { backgroundColor: '#334155' } : sel.headingStyle === 'underlined' ? { backgroundColor: 'transparent', borderBottom: `2px solid #${t.accent}` } : { backgroundColor: `#${t.accent}` }} />
                        <span className="block h-2 rounded bg-slate-100" />
                        <span className="block overflow-hidden rounded border border-slate-200">
                          <span className="block h-2" style={{ backgroundColor: sel.tableStyle === 'plain' ? '#E2E8F0' : sel.tableStyle === 'tint' ? `#${t.tint}` : `#${t.accent}` }} />
                          <span className="block h-2 bg-white" />
                        </span>
                      </span>
                      <span className="mt-3 block text-sm font-bold text-slate-900">{active ? 'Selected ✓' : 'Tap to use'}</span>
                      <span className="block text-xs text-slate-500">{t.name} · {f.name.split(' (')[0]} · {sel.cover === 'banner' ? 'Colour banner' : sel.cover === 'minimal' ? 'Minimal left' : 'Classic centred'}</span>
                    </button>
                  );
                })}
              </div>
              <button type="button" onClick={() => {
                  const current: VariantSelection = {
                    variantIndex: Math.max(0, subject.variants.indexOf(variant)),
                    themeId, fontId, fontSize, page: pageStyle, cover: coverStyle,
                    headingStyle, tableStyle, marginStyle, headerFooterStyle, listStyle,
                    introStyle, lineSpacing, paraSpacing, headingNumbering, pageBorder,
                  } as VariantSelection;
                  const rest = makeDesignOptions(9, subject.variants.length).filter(
                    (sel) => !(sel.themeId === current.themeId && sel.cover === current.cover && sel.fontId === current.fontId),
                  );
                  setDesignOptions([current, ...rest]);
                  setChosenDesign(0);
                }}
                className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1D4ED8] bg-white px-4 py-3 text-base font-bold text-[#1D4ED8] hover:bg-[#1D4ED8]/5">
                <Sparkles className="h-5 w-5" aria-hidden="true" /> Show different designs
              </button>
              </>)}
              <div className="mt-3 rounded-2xl bg-white/95 p-2 shadow-lg backdrop-blur sm:sticky sm:bottom-2 sm:z-20">
              <p className="pb-1 text-center text-sm font-semibold text-slate-600">{!isDocDesign ? 'Continue to edit your assignment.' : chosenDesign >= 0 ? 'Design selected — Continue, or pick another.' : 'Tap a design to use it, or Continue to keep your current design.'}</p>
              <button type="button" onClick={() => { const sel = designOptions[chosenDesign]; if (sel && isDocDesign) applySelection(sel); if (normalizedVuid.length >= 5) setSeededFor(normalizedVuid); setFlowStep(3); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="mt-3 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1D4ED8] px-4 py-3 text-lg font-bold text-white hover:bg-[#1E40AF]">
                Continue <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setFlowStep(1)} className="mt-1 min-h-[44px] w-full text-sm font-bold text-slate-500 hover:text-[#1D4ED8]">← Back</button>
              </div>
            </div>
          )}
          <div className={`mt-5 space-y-4 ${flowStep === 3 ? '' : 'hidden'}`}>
            <div className="hidden">
              <button type="button" onClick={() => { shuffleVariant(); previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#1D4ED8] bg-white px-4 py-3 text-base font-bold text-[#1D4ED8] hover:bg-[#1D4ED8]/5">
                <Sparkles className="h-5 w-5" aria-hidden="true" /> Shuffle design
              </button>
              <p aria-live="polite" className="text-center text-sm text-slate-500">
                Tap to try another look — the preview below updates.
              </p>
              <button type="button" onClick={download} disabled={downloading} className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-3 text-base font-bold text-white hover:bg-[#1E40AF] disabled:cursor-wait disabled:bg-slate-300">
                <Download className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
                {downloading ? 'Preparing your file…' : !identityValid ? 'Add your name & VU ID' : isCpp ? 'Download my .cpp file' : isHtml ? 'Download my index.html file' : 'Download my Word file'}
              </button>
              <button type="button" onClick={downloadPdf} disabled={downloading} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5E0D5] bg-white px-4 py-3 text-base font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:bg-slate-100">
                <Download className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" /> Also download PDF (reading only)
              </button>
              <p className="text-center text-sm leading-relaxed text-slate-500">
                PDF is <strong>not</strong> the instructor format. Submit the {isCpp ? '.cpp' : isHtml ? 'index.html' : 'Word (.docx)'} file on the LMS.
              </p>
              {subject.code === 'CS403P' && (
                <button type="button" onClick={downloadSql} disabled={downloading} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#1D4ED8] bg-[#1D4ED8]/5 px-4 py-3 text-base font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8]/10 disabled:bg-slate-100">
                  <Download className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" /> Download my .sql script (for SSMS)
                </button>
              )}
              {downloadError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm leading-relaxed text-red-900">{downloadError}</p>}
              {downloadDone && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-900">{downloadDone}</p>}
              {identityError && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm leading-relaxed text-red-900">{identityError}</p>
              )}
            </div>

            <details className="rounded-2xl border border-[#E5E0D5] px-4 py-2">
              <summary className="flex min-h-[52px] cursor-pointer items-center justify-between text-base font-bold text-slate-800">
                More options <span className="text-sm font-semibold text-slate-400">optional</span>
              </summary>
              <div className="space-y-5 pb-4 pt-2">
            <fieldset>
              <legend className={labelClass}>Cover page extras (optional)</legend>
              <div className="space-y-3">
                {[
                  { id: 'studio-cover-semester', label: 'Semester (e.g. Fall 2026)', value: coverSemester, set: setCoverSemester },
                  { id: 'studio-cover-section', label: 'Section (e.g. Section A)', value: coverSection, set: setCoverSection },
                  { id: 'studio-cover-instructor', label: 'Instructor name', value: coverInstructor, set: setCoverInstructor },
                ].map((field) => (
                  <div key={field.id}>
                    <label htmlFor={field.id} className={labelClass}>{field.label}</label>
                    <input
                      id={field.id}
                      type="text"
                      maxLength={80}
                      value={field.value}
                      onChange={(event) => field.set(event.target.value)}
                      placeholder="Leave blank to hide"
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Shown on the cover only when filled in. Saved in this browser for every subject.
              </p>
            </fieldset>
            {identityError && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm leading-relaxed text-red-900">
                {identityError}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={forgetDetails}
                className="min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-[#1D4ED8]"
              >
                Forget my details
              </button>
            </div>

            <div>
              <span className={labelClass}>One-tap looks</span>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="One-tap design presets">
                {(
                  [
                    { id: 'simple', name: 'Simple', hint: 'Clean and plain' },
                    { id: 'formal', name: 'Formal', hint: 'Classic academic' },
                    { id: 'colourful', name: 'Colourful', hint: 'Banner and colour' },
                    { id: 'print-safe', name: 'Print-safe', hint: 'Black-and-white friendly' },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className="min-h-[44px] rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-left hover:border-[#1D4ED8]"
                  >
                    <span className="block text-sm font-bold text-slate-900">{preset.name}</span>
                    <span className="block text-xs text-slate-500">{preset.hint}</span>
                  </button>
                ))}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                One tap sets colour, font, cover, spacing, border and code look together. You can still
                fine-tune everything below.
              </p>
            </div>

            <div>
              <label htmlFor="studio-variant" className={labelClass}>
                Design style
              </label>
              <select
                id="studio-variant"
                value={variant}
                onChange={(event) => chooseVariant(event.target.value)}
                className={selectClass}
              >
                {subject.variants.map((entry, index) => {
                  const sel = selectionFromSeed(`${subject.code}:style:${index}`, subject.variants.length);
                  const t = resolveTheme(sel.themeId);
                  const label = variantDisplayName(entry, subject.code);
                  return (
                    <option key={`${entry}-${index}`} value={entry}>
                      {label === 'Classic' ? `${t.name} · ${sel.cover === 'banner' ? 'Colour banner' : sel.cover === 'minimal' ? 'Minimal left' : 'Classic centred'}` : label}
                    </option>
                  );
                })}
              </select>
              <p className="mt-1 text-sm text-slate-500">
                Answers are the same in all styles — edit the answers to make the file your own.
                Your style is picked from your VU ID, or tap Shuffle design above.
              </p>
              {isCpp && (
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  These styles change only the PDF look. The C++ code is identical in every style,
                  and the .cpp file you submit is plain code with no styling at all.
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span aria-live="polite" className={`rounded-full px-3 py-1.5 text-sm font-bold transition-colors ${styleFlash ? 'bg-[#1D4ED8] text-white' : 'bg-slate-100 text-slate-700'}`}>Your style: {theme.name}</span>
              </div>
            </div>

            <details className="rounded-xl border border-[#E5E0D5] px-3 py-2">
              <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-slate-700">
                More design choices (optional)
              </summary>
              <div className="space-y-4 pb-2 pt-2">
            <fieldset>
              <legend className={labelClass}>Colour theme</legend>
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
                { id: 'studio-heading', label: 'Heading look', value: headingStyle, set: setHeadingStyle, options: DOC_HEADING_STYLES },
                { id: 'studio-table', label: 'Table look', value: tableStyle, set: setTableStyle, options: DOC_TABLE_STYLES },
                { id: 'studio-margin', label: 'Blank space at page edges', value: marginStyle, set: setMarginStyle, options: DOC_MARGIN_STYLES },
                { id: 'studio-header-footer', label: 'Top & bottom line of each page', value: headerFooterStyle, set: setHeaderFooterStyle, options: DOC_HEADER_FOOTER_STYLES },
                { id: 'studio-list', label: 'List markers (bullets or numbers)', value: listStyle, set: setListStyle, options: DOC_LIST_STYLES },
                { id: 'studio-line-spacing', label: 'Space between lines', value: lineSpacing, set: setLineSpacing, options: DOC_LINE_SPACINGS },
                { id: 'studio-para-spacing', label: 'Space between paragraphs', value: paraSpacing, set: setParaSpacing, options: DOC_PARA_SPACINGS },
                { id: 'studio-heading-numbering', label: 'Numbers on headings', value: headingNumbering, set: setHeadingNumbering, options: DOC_HEADING_NUMBERINGS },
                { id: 'studio-page-border', label: 'Border around each page', value: pageBorder, set: setPageBorder, options: DOC_PAGE_BORDERS },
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

              <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-sm text-slate-800">
                <input
                  type="checkbox"
                  checked={includeQuestion}
                  onChange={(event) => setIncludeQuestion(event.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#1D4ED8]"
                />
                <span>
                  <strong>Include the assignment question</strong> in the preview and downloaded file.
                  Untick to submit answers only.
                </span>
              </label>

              {hasCodeBlocks && (
                <fieldset>
                  <legend className={labelClass}>Code blocks</legend>
                  <div className="grid grid-cols-2 gap-2" role="group" aria-label="Code block colour">
                    {(
                      [
                        { id: 'dark', name: 'Dark code' },
                        { id: 'light', name: 'Light code' },
                      ] as const
                    ).map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={codeTheme === option.id}
                        onClick={() => setCodeTheme(option.id)}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold ${
                          codeTheme === option.id
                            ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-slate-900'
                            : 'border-[#E5E0D5] bg-white text-slate-600 hover:border-[#1D4ED8]'
                        }`}
                      >
                        {option.name}
                      </button>
                    ))}
                  </div>
                  <label className="mt-2 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-sm text-slate-800">
                    <input
                      type="checkbox"
                      checked={codeLineNumbers}
                      onChange={(event) => setCodeLineNumbers(event.target.checked)}
                      className="h-5 w-5 shrink-0 accent-[#1D4ED8]"
                    />
                    <span>Show line numbers on code blocks</span>
                  </label>
                </fieldset>
              )}
              </div>
            </details>

            {/* Section order — reorder solution sections */}
            <section aria-label="Section order" className="rounded-xl border border-[#E5E0D5] px-3 py-3">
              <h3 className="text-sm font-bold text-slate-900">Section order</h3>
              <p className="mt-1 text-sm text-slate-500">
                Move solution sections up or down. The preview and your downloaded file follow this order.
              </p>
              {isCpp && (
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  Reordering applies to the PDF preview; the .cpp code itself is unchanged.
                </p>
              )}
              {orderChanged && (
                <p role="alert" className="mt-2 rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
                  Section order changed — section references in the text (for example “see Section 2”)
                  may not match the new order. Read through once before submitting.
                </p>
              )}
              <p aria-live="polite" className="sr-only">{moveAnnouncement}</p>
              <ol className="mt-2 space-y-2">
                {safeSectionOrder.map((originalIndex, position) => {
                  const title = subject.solutionSections[originalIndex].title;
                  return (
                    <li key={originalIndex} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                      <span className="min-w-0 flex-1 text-sm font-semibold text-slate-800">
                        {substituteIdentity(title.replace(/^\s*(?:section\s+)?\d+\s*[.)\-—:]\s*/i, ''))}
                      </span>
                      <button
                        type="button"
                        aria-label={`Move ${title} up`}
                        title="Move up"
                        disabled={position === 0}
                        onClick={() => moveSection(position, -1)}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5E0D5] bg-white px-2 py-2 text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:text-slate-300"
                      >
                        <ArrowUp className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${title} down`}
                        title="Move down"
                        disabled={position === safeSectionOrder.length - 1}
                        onClick={() => moveSection(position, 1)}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5E0D5] bg-white px-2 py-2 text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:text-slate-300"
                      >
                        <ArrowDown className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!orderChanged}
                  onClick={() => {
                    snapshotBeforeReset('reset section order');
                    setSectionOrder(subject.solutionSections.map((_, index) => index));
                    setMoveAnnouncement('Section order reset to the original order.');
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:text-slate-300"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset order
                </button>
                {lastReset && (
                  <button
                    type="button"
                    onClick={undoReset}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#1D4ED8] bg-[#1D4ED8]/5 px-3 py-2 text-sm font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8]/10"
                  >
                    Undo ({lastReset.label})
                  </button>
                )}
              </div>
            </section>

            {/* Edit answers — student's own wording for para/list blocks */}
            <section aria-label="Edit answers" className="rounded-xl border border-[#E5E0D5] px-3 py-3">
              <h3 className="text-sm font-bold text-slate-900">Edit answers (or tap text in the preview)</h3>
              <p className="mt-1 text-sm text-slate-500">
                Rewrite any answer in your own words. Your edits appear in the preview and downloaded file; the sample itself is unchanged.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                You can also tap any text, heading, table cell or code in the preview to edit it there. Your name/VU ID placeholders fill
                automatically — you do not need to type them into the answers.
              </p>
              {isCpp && (
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  Code edits in the preview are kept in the .cpp download.
                </p>
              )}
              <div className="mt-2 space-y-2">
                {safeSectionOrder.map((originalIndex, position) => {
                  const section = subject.solutionSections[originalIndex];
                  const editableBlocks = (section.blocks ?? [])
                    .map((block, blockIndex) => ({ block, blockIndex }))
                    .filter(({ block }) => block.type === 'para' || block.type === 'list');
                  const edited =
                    editableBlocks.some(({ blockIndex }) =>
                      isBlockEdited(originalIndex, blockIndex),
                    ) ||
                    Object.keys(blockEdits).some(
                      (key) =>
                        key === `h:${originalIndex}` ||
                        key.startsWith(`c:${originalIndex}:`) ||
                        key.startsWith(`t:${originalIndex}:`) ||
                        key.startsWith(`x:${originalIndex}:`) ||
                        key.startsWith(`${originalIndex}:`),
                    );
                  return (
                    <details key={originalIndex} className="rounded-xl bg-slate-50 px-3 py-2">
                      <summary className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-slate-800">
                        <span className="min-w-0 flex-1">
                          {substituteIdentity(section.title.replace(/^\s*(?:section\s+)?\d+\s*[.)\-—:]\s*/i, ''))}
                        </span>
                        {edited && (
                          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">
                            Edited
                          </span>
                        )}
                      </summary>
                      <div className="space-y-3 pb-2 pt-1">
                        {editableBlocks.length === 0 && (
                          <p className="text-sm text-slate-500">No editable paragraphs or lists in this section.</p>
                        )}
                        {editableBlocks.map(({ block, blockIndex }, editableIndex) => {
                          const key = `${originalIndex}:${blockIndex}`;
                          const originalText = originalBlockText(originalIndex, blockIndex);
                          const value = blockEdits[key] ?? originalText;
                          const fieldId = `edit-${originalIndex}-${blockIndex}`;
                          return (
                            <div key={key}>
                              <label htmlFor={fieldId} className={labelClass}>
                                {block.type === 'list'
                                  ? `List ${editableIndex + 1} (one item per line)`
                                  : `Paragraph ${editableIndex + 1}`}
                                {isBlockEdited(originalIndex, blockIndex) ? ' · edited' : ''}
                              </label>
                              <textarea
                                id={fieldId}
                                value={value}
                                maxLength={20000}
                                placeholder="Write this answer in your own words. Your name/VU ID placeholders fill automatically."
                                rows={Math.min(8, Math.max(3, Math.ceil(originalText.length / 70)))}
                                onFocus={() => {
                                  if (!lastReset || lastReset.label !== 'your latest edit' || lastReset.editKey !== key) {
                                    setLastReset({ label: 'your latest edit', blockEdits: { ...blockEdits }, sectionOrder: [...safeSectionOrder], at: Date.now(), editKey: key });
                                  }
                                }}
                                onChange={(event) => {
                                  const nextValue = event.target.value;
                                  setBlockEdits((prev) => {
                                    if (nextValue === originalText) {
                                      const { [key]: _removed, ...rest } = prev;
                                      return rest;
                                    }
                                    return { ...prev, [key]: nextValue };
                                  });
                                }}
                                className="w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-base leading-relaxed text-slate-900 shadow-xs outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/30 sm:text-sm"
                              />
                              {value.trim() === '' && (
                                <p role="status" className="mt-1 text-sm font-semibold text-amber-800">
                                  This {block.type === 'list' ? 'list' : 'paragraph'} is empty — it will be
                                  blank in your downloaded file. Reset the section to bring the sample text back.
                                </p>
                              )}
                            </div>
                          );
                        })}
                        {edited && (
                          <button
                            type="button"
                            onClick={() => {
                              snapshotBeforeReset(`reset edits in "${section.title}"`);
                              setBlockEdits((prev) =>
                                Object.fromEntries(
                                  Object.entries(prev).filter(
                                    ([key]) =>
                                      !key.startsWith(`${originalIndex}:`) &&
                                      key !== `h:${originalIndex}` &&
                                      !key.startsWith(`c:${originalIndex}:`) &&
                                      !key.startsWith(`t:${originalIndex}:`) &&
                                      !key.startsWith(`x:${originalIndex}:`),
                                  ),
                                ),
                              );
                            }}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                          >
                            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset section
                          </button>
                        )}
                      </div>
                    </details>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={editedCount === 0}
                  onClick={() => {
                    snapshotBeforeReset('reset all edits');
                    setBlockEdits({});
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:text-slate-300"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset all edits
                  {editedCount > 0 ? ` (${editedCount})` : ''}
                </button>
                {lastReset && (
                  <button
                    type="button"
                    onClick={undoReset}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#1D4ED8] bg-[#1D4ED8]/5 px-3 py-2 text-sm font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8]/10"
                  >
                    Undo ({lastReset.label})
                  </button>
                )}
              </div>
            </section>


              </div>
            </details>
            {subject.checklist.length > 0 && (
              <p role="status" className="rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">
                Checklist: <strong>{checklistCount}/{subject.checklist.length} done</strong>
                {checklistCount < subject.checklist.length
                  ? ' — finish it below before you submit.'
                  : ' — all done.'}{' '}
                The checklist is for you only; it is <strong>not</strong> included in your downloaded file.{' '}
                <a href="#studio-checklist" className="font-semibold text-[#1D4ED8] hover:underline">
                  Open checklist
                </a>
              </p>
            )}
            {(nameHasNonLatin || editsHaveNonLatin || coverHasNonLatin) && (
              <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
                {[
                  nameHasNonLatin ? 'your name' : '',
                  coverHasNonLatin ? 'your cover extras' : '',
                  editsHaveNonLatin ? 'your edited answers' : '',
                ]
                  .filter(Boolean)
                  .join(', ')
                  .replace(/^./, (letter) => letter.toUpperCase())}{' '}
                contain Urdu or other non-Latin script. The PDF font cannot show it, so that text may
                be missing in the PDF — the Word file keeps it correctly.
              </p>
            )}
          </div>
        </section>

        {/* Word-like preview — document theme is scoped to this page only. */}
        <section aria-label="Document preview" className={flowStep === 3 ? "order-1 mx-auto w-full max-w-4xl min-w-0 scroll-mt-32" : "hidden"} ref={previewRef}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h2 className="sr-only">Your file preview</h2>
            {editedCount > 0 && (
              <>
                <span role="status" className="rounded-full bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-900">
                  Saved in this browser{editSavedAt ? ` · ${editSavedAt}` : ''} · {editedCount} edit{editedCount > 1 ? 's' : ''}
                </span>
                <button type="button" onClick={() => { snapshotBeforeReset('reset all edits'); setBlockEdits({}); setEditSavedAt(''); }} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E5E0D5] bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset my edits
                </button>
              </>
            )}
            {lastReset && (
              <button type="button" onClick={undoReset} className="inline-flex min-h-[44px] items-center rounded-full border border-[#1D4ED8] bg-[#1D4ED8]/5 px-3 py-1.5 text-sm font-semibold text-[#1D4ED8]">
                Undo ({lastReset.label})
              </button>
            )}
          </div>
          {isGuidanceScreenshot && (
            <p role="note" className="mb-2 rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
              The sections below are your study guide. Your Word download contains only the cover and
              the “Your Screenshot” box, because the instructor asked for a Word file containing only
              your own CyberChef screenshot. Edits to the screenshot heading are kept in the Word file;
              guide edits are kept in the extra PDF.
            </p>
          )}
          <p className="hidden">
            Your edits save automatically in this browser and appear in your download exactly as shown.
            The sample answers are checked — if you change an answer, that change is yours, so read it once before submitting.
          </p>
          <div className={`rounded-2xl border bg-slate-100 p-2 shadow-xs transition-shadow sm:p-6 ${styleFlash ? 'border-[#1D4ED8] ring-4 ring-[#1D4ED8]/30' : 'border-[#E5E0D5]'}`}>
            <article
              className="mx-auto shadow-md"
              style={{
                backgroundColor: '#fff',
                color: '#0f172a',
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
                lineHeight:
                  lineSpacing === 'single' ? 1.15 : lineSpacing === 'double' ? 2 : 1.55,
                border:
                  pageBorder === 'single'
                    ? `2px solid ${accent}`
                    : pageBorder === 'double'
                      ? `6px double ${accent}`
                      : undefined,
              }}
            >
              {headerFooterStyle !== 'minimal' && (
                <div
                  className="mb-6 border-b pb-2 text-center text-[0.78em] italic"
                  style={{ borderColor: tint, color: accent }}
                >
                  {headerFooterLine(headerFooterStyle, subject, displayName, displayVuid)}
                </div>
              )}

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
                  <dd className="inline">{subject.marks} Marks · Due {subject.dueDateDisplay}</dd>
                </div>
                {coverSemester.trim() && (
                  <div>
                    <dt className="inline font-bold">Semester: </dt>
                    <dd className="inline">{coverSemester.trim()}</dd>
                  </div>
                )}
                {coverSection.trim() && (
                  <div>
                    <dt className="inline font-bold">Section: </dt>
                    <dd className="inline">{coverSection.trim()}</dd>
                  </div>
                )}
                {coverInstructor.trim() && (
                  <div>
                    <dt className="inline font-bold">Instructor: </dt>
                    <dd className="inline">{coverInstructor.trim()}</dd>
                  </div>
                )}
              </dl>

              {includeQuestion && (
                <>
                  <h2 className="mt-8 text-[1.45em] font-bold" style={previewHeadingStyle}>
                    Assignment Question
                  </h2>
                  {subject.questionSections.map((section, index) => (
                    <div key={index} className="mt-5">
                      {!/^assignment question/i.test(section.title.trim()) && (
                      <h3 className="text-[1.18em] font-bold" style={previewHeadingStyle}>
                        {substituteIdentity(section.title)}
                      </h3>
                      )}
                      <div className="mt-2">
                        <SectionBody section={section} accent={theme.accent} />
                      </div>
                    </div>
                  ))}
                </>
              )}

              <h2 className="mt-10 text-[1.45em] font-bold" style={previewHeadingStyle}>
                Solution
              </h2>
              <PreviewEditContext.Provider value={handlePreviewEdit}>
              {previewSubject.solutionSections.map((section, index) => (
                <div key={index} className="mt-5">
                  <h3 className="text-[1.18em] font-bold" style={previewHeadingStyle}>
                    {headingNumbering !== 'plain' && (
                      <span aria-hidden="true">{headingNumbering === 'section' ? `Section ${index + 1} — ` : `${index + 1}. `}</span>
                    )}
                    <EditableText
                      editKey={`h:${safeSectionOrder[index]}`}
                      text={substituteIdentity(section.title.replace(/^\s*(?:section\s+)?\d+\s*[.)\-—:]\s*/i, ''))}
                    />
                  </h3>
                  <div className="mt-2">
                    <SectionBody section={section} accent={theme.accent} editSectionIndex={isCs301 && (subject.solutionSections[safeSectionOrder[index]].blocks ?? []).some((b) => b.type === 'para' && /^verified output/i.test(b.text)) ? undefined : safeSectionOrder[index]} />
                  </div>
                </div>
              ))}
              </PreviewEditContext.Provider>

              {isCs301 && (
                <div className="mt-8">
                  <h3 className="text-[1.18em] font-bold" style={previewHeadingStyle}>
                    Complete C++ code listing (.cpp file)
                  </h3>
                  {branchDigit !== null && (
                    <p className="mt-2 text-[0.85em] italic text-slate-600">
                      Your VU ID ends in {branchDigit},{' '}
                      {branchDigit <= 5
                        ? 'so the program adds one extra job of 7 pages at the end.'
                        : 'so the program adds extra jobs of 7 and then 12 pages at the end.'}{' '}
                      The code below is exactly what the .cpp download contains (TODO comments removed).
                    </p>
                  )}
                  <div className="mt-2">
                    <PreviewEditContext.Provider value={handlePreviewEdit}>
                    <CodeBlock text={cleanCpp()} editKey="cpp" />
                  </PreviewEditContext.Provider>
                  </div>
                </div>
              )}

              {headerFooterStyle !== 'minimal' && (
                <div
                  className="mt-10 border-t pt-2 text-center text-[0.78em] italic text-slate-500"
                  style={{ borderColor: tint }}
                >
                  {headerFooterLine(headerFooterStyle, subject, displayName, displayVuid)}
                </div>
              )}
            </article>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Preview only — {isDocDesign
              ? 'the downloaded Word file uses the same style, colour, font, size, page and cover choices.'
              : isCpp
                ? 'the downloaded .cpp file contains the code shown, with no document styling.'
                : isInline
                  ? 'the copied inline text is plain text with no document styling.'
                  : `the downloaded ${isZip ? '.zip' : 'index.html'} file contains the code shown, with no document styling.`}{' '}
            {editedCount > 0
              ? `Your ${editedCount} edited answer${editedCount > 1 ? 's are' : ' is'} kept in the download. `
              : 'Any answers you edit are kept in the download. '}
            {orderChanged ? 'Your section order is kept too. ' : ''}
            {!includeQuestion ? 'The assignment question is left out, as you chose. ' : ''}
            In the downloaded file, sample and studio notes are cleaned out.
          </p>
        </section>
      </div>

      <div className={flowStep === 3 ? 'space-y-6' : 'hidden'}>
      <SectionAccordion heading="Assignment question (exact)" sections={subject.questionSections} defaultOpenFirst />
      <SectionAccordion
        heading="Sample solution (explained)"
        sections={previewSubject.solutionSections.map((section, index) => ({
          ...section,
          title: applyHeadingNumbering(section.title, index, headingNumbering),
        }))}
      />

      <InteractiveSection subject={subject} vuid={normalizedVuid} />

      {subject.checklist.length > 0 && (
        <section
          id="studio-checklist"
          aria-label="Pre-submission checklist"
          className="scroll-mt-24 rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs sm:p-6"
        >
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <CheckCircle2 className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
            Pre-submission checklist ({checklistCount}/{subject.checklist.length})
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            For your eyes only — this checklist is not included in your downloaded file.
          </p>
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
                <span>{checklistItemText(item)}</span>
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

      </div>
      <div className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E0D5] bg-white/95 px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur hidden`}>
        <button
          type="button"
          onClick={download}
          disabled={downloading}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-3 text-base font-semibold text-white hover:bg-[#1E40AF] disabled:bg-slate-300"
        >
          <Download className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
          {downloading ? 'Preparing your file…' : !identityValid ? 'Add your name & VU ID' : isCpp ? 'Download my .cpp file' : isHtml ? 'Download my index.html file' : 'Download my Word file'}
        </button>
      </div>
    </div>
    </PreviewStyleContext.Provider>
    </SqlIdentityContext.Provider>
    </IdentityContext.Provider>
  );
};
