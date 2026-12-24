// Client-side PDF builder for the MIHORA Assignments Studio.
// Mirrors assignmentDocx.ts: same options, same variant dimensions, same
// cleanExportText sanitizer, no variant label / warning note / checklist
// (standalone Conclusion included). Uses the already-bundled jspdf via dynamic
// import so the studio page chunk stays light until download.

import { jsPDF } from 'jspdf';
import type { AssignmentBlock, AssignmentSection, AssignmentSubject } from '../data/assignments';
import type { AssignmentDocxOptions, ExportIdentity } from './assignmentDocx';
import {
  DOC_LINE_SPACING_SCALE,
  DOC_MARGIN_POINTS,
  DOC_PARA_SPACING_SCALE,
  applyHeadingNumbering,
  cleanExportText,
  codeLinePrefix,
  coverExtraLines,
  cs301BranchNote,
  exportableSolutionSections,
  headerFooterLine,
  isStandaloneConclusionTitle,
  resolveFont,
  resolveTheme,
  screenshotPlaceholders,
  substituteExportPlaceholders,
  tableFontSizePt,
} from './assignmentDocx';

export interface AssignmentPdfOptions extends AssignmentDocxOptions {
  // lineSpacing / paraSpacing / headingNumbering / pageBorder are
  // inherited from AssignmentDocxOptions with the same defaults.
  /** Optional C++ source (CS301) appended as a code section. */
  cppCode?: string;
}

type Rgb = [number, number, number];

/**
 * jsPDF built-in fonts use WinAnsi encoding: Unicode minus/dashes/bullets/
 * maths symbols render as stray quotes and break width measurement (text
 * overflow/clipping). Transliterate those to safe ASCII equivalents, but
 * keep the Latin-1 supplement (\u00a1-\u00ff: à-ÿ, é, ü, ñ, ç ...) that
 * WinAnsi supports. DOCX keeps full Unicode (Word handles it).
 */
export function pdfSafeText(text: string): string {
  return text
    .replace(/\u2212/g, '-')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u00b7/g, '-')
    .replace(/\u00d7/g, 'x')
    .replace(/\u2229/g, ' intersect ')
    .replace(/\u222a/g, ' union ')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/\u2260/g, '!=')
    .replace(/\u2713|\u2714/g, 'Yes')
    .replace(/\u2717|\u2718/g, 'No')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00a0/g, ' ')
    .replace(/\u00b2/g, '2')
    .replace(/\u00b3/g, '3')
    .replace(/\u221e/g, 'infinity')
    .replace(/\u03b1/g, 'alpha')
    .replace(/\u03b2/g, 'beta')
    .replace(/\u03bb/g, 'lambda')
    .replace(/\u03c3/g, 'sigma')
    .replace(/\u2208/g, ' in ')
    .replace(/\u2205/g, '{}')
    .replace(/[^\x09\x0a\x20-\x7e\u00a1-\u00ff]/g, '');
}

/**
 * Single choke point for exported PDF text: sanitise, substitute identity
 * placeholders, then transliterate to jsPDF-safe ASCII.
 */
function pdfExportText(
  text: string,
  identity: ExportIdentity,
  editedTexts?: Iterable<string>,
): string {
  // Exact student-edited block text skips warning removal; placeholder
  // substitution and WinAnsi transliteration still apply.
  return pdfSafeText(
    substituteExportPlaceholders(cleanExportText(text, editedTexts), identity),
  );
}

function hexToRgb(hex: string): Rgb {
  const value = parseInt(hex, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** jsPDF built-in families: serif doc fonts -> times, sans -> helvetica. */
function pdfFontFamily(fontId: string): 'times' | 'helvetica' {
  return fontId === 'georgia' || fontId === 'times' || fontId === 'cambria' ? 'times' : 'helvetica';
}

/**
 * Every sanitised text line fed into the PDF, in document order. Exported
 * so validators (and tests) can assert on exact export content even where
 * PDF text extraction is unreliable.
 */
export function assignmentPdfTextLines(
  subject: AssignmentSubject,
  options: AssignmentPdfOptions,
): string[] {
  const lines: string[] = [];
  const identity: ExportIdentity = { name: options.name, vuid: options.vuid };
  const edited = new Set(options.editedTexts ?? []);
  const push = (text: string) => {
    const cleaned = pdfExportText(text, identity, edited);
    if (cleaned) lines.push(...cleaned.split('\n'));
  };
  const pushCode = (text: string) => {
    const cleaned = pdfExportText(text, identity, edited);
    if (!cleaned) return;
    const codeLines = cleaned.split('\n');
    codeLines.forEach((line, index) => {
      lines.push(codeLinePrefix(index, codeLines.length, options.codeLineNumbers) + line);
    });
  };
  const studentName = options.name.trim() || '{{Student Name}}';
  const vuid = options.vuid.trim() || '{{VU ID}}';

  if (options.headerFooterStyle && options.headerFooterStyle !== 'minimal') {
    push(headerFooterLine(options.headerFooterStyle, subject, studentName, vuid));
  }
  push(`${subject.code} — ${subject.fullName}`);
  push(`Assignment No. ${subject.assignmentNo} — ${subject.semester}`);
  push(subject.subtitle);
  push(`Student Name: ${studentName}`);
  push(`VU ID: ${vuid}`);
  push(`Subject: ${subject.code} ${subject.fullName}`);
  push(`Assignment: No. ${subject.assignmentNo} (${subject.semester}) · ${subject.marks} Marks · Due ${subject.dueDateDisplay}`);
  for (const line of coverExtraLines(options)) push(line);
  const branchNote = cs301BranchNote(subject, options.vuid);
  if (branchNote) push(branchNote);
  const sectionLines = (section: AssignmentSection, titleOverride?: string) => {
    push(titleOverride ?? section.title);
    for (const block of section.blocks ?? []) blockLines(block);
    if (section.bodyMarkdown) {
      for (const raw of section.bodyMarkdown.split('\n')) {
        push(raw.replace(/\*\*/g, '').replace(/^[-*]\s+/, '-  ').trim());
      }
    }
    for (const table of section.tables ?? []) {
      push(table.headers.join(' | '));
      for (const row of table.rows) push(row.map(String).join(' | '));
    }
  };
  const blockLines = (block: AssignmentBlock) => {
    switch (block.type) {
      case 'para':
        push(block.text);
        break;
      case 'list': {
        const numbered = Boolean(block.ordered) || options.listStyle === 'numbered';
        block.items
          .map((item) => pdfExportText(item, identity, edited))
          .filter(Boolean)
          .forEach((item, index) => lines.push(`${numbered ? `${index + 1}.` : '-'}  ${item}`));
        break;
      }
      case 'table':
        push(block.headers.join(' | '));
        for (const row of block.rows) push(row.map(String).join(' | '));
        break;
      case 'code':
        pushCode(block.text);
        break;
      case 'image':
        push('[Class diagram image — paste your own UML-tool export here]');
        break;
      case 'image-placeholder':
        push(block.label);
        if (block.text) push(block.text);
        break;
      default:
        break;
    }
  };

  if (options.includeQuestion !== false) {
    push('Assignment Question');
    for (const section of subject.questionSections) sectionLines(section, /^assignment question/i.test(section.title.trim()) ? '' : undefined);
  }
  push('Solution');
  const numbering = options.headingNumbering ?? 'numbered';
  const placeholders = screenshotPlaceholders(subject);
  let displayIndex = 0;
  let placeholdersDone = false;
  const emitPlaceholders = () => {
    if (!placeholders.length || placeholdersDone) return;
    placeholdersDone = true;
    push(applyHeadingNumbering('Screenshots', displayIndex, numbering));
    displayIndex += 1;
    for (const box of placeholders) push(box.text);
  };
  for (const section of exportableSolutionSections(subject)) {
    if (isStandaloneConclusionTitle(section.title)) emitPlaceholders();
    sectionLines(section, applyHeadingNumbering(section.title, displayIndex, numbering));
    displayIndex += 1;
  }
  emitPlaceholders();
  if (options.cppCode) {
    push('C++ Source Code');
    pushCode(options.cppCode); // line-wise: warning comment lines stripped
  }
  push(headerFooterLine(options.headerFooterStyle ?? 'student', subject, studentName, vuid));
  return lines;
}

/**
 * Build the student's own PDF: cover (chosen style/theme/font), then
 * straight to question sections, solution sections (standalone Conclusion
 * included), optional C++ code (no generic intro sentence). Multi-page
 * with margins per marginStyle;
 * tables render as wrapped rows; code renders in monospace.
 */
export async function buildAssignmentPdf(
  subject: AssignmentSubject,
  options: AssignmentPdfOptions,
): Promise<Blob> {
  const theme = resolveTheme(options.theme);
  const font = resolveFont(options.font);
  const family = pdfFontFamily(font.id);
  const size = Math.min(16, Math.max(9, options.fontSize || 12));
  const studentName = options.name.trim() || '{{Student Name}}';
  const vuid = options.vuid.trim() || '{{VU ID}}';
  const identity: ExportIdentity = { name: options.name, vuid: options.vuid };
  const margin = DOC_MARGIN_POINTS[options.marginStyle ?? 'normal'];
  const accent = hexToRgb(theme.accent);
  const tint = hexToRgb(theme.tint);
  const dark: Rgb = [31, 41, 55];
  const headingStyle = options.headingStyle ?? 'accent';
  const tableStyle = options.tableStyle ?? 'accent';
  const listStyle = options.listStyle ?? 'bullet';
  const lineScale = DOC_LINE_SPACING_SCALE[options.lineSpacing ?? 'relaxed'];
  const paraScale = DOC_PARA_SPACING_SCALE[options.paraSpacing ?? 'normal'];
  const pageBorder = options.pageBorder ?? 'none';
  const edited = new Set(options.editedTexts ?? []);
  const codeDark = options.codeTheme === 'dark';

  const doc = new jsPDF({ unit: 'pt', format: options.page === 'letter' ? 'letter' : 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const footerText = pdfExportText(
    headerFooterLine(options.headerFooterStyle ?? 'student', subject, studentName, vuid),
    identity, edited,
  );
  const headerText = options.headerFooterStyle && options.headerFooterStyle !== 'minimal'
    ? pdfExportText(
        headerFooterLine(options.headerFooterStyle, subject, studentName, vuid),
        identity, edited,
      )
    : '';

  const drawPageBorder = () => {
    if (pageBorder === 'none') return;
    // Inset respects the chosen margins (18pt inside the margin edge),
    // instead of a fixed 24pt that ignores narrow/wide margins.
    const inset = Math.max(18, margin - 18);
    doc.setDrawColor(...accent);
    doc.setLineWidth(0.75);
    doc.rect(inset, inset, pageWidth - inset * 2, pageHeight - inset * 2);
    if (pageBorder === 'double') {
      doc.rect(inset + 4.5, inset + 4.5, pageWidth - (inset + 4.5) * 2, pageHeight - (inset + 4.5) * 2);
    }
  };

  // Shrink, then wrap (max 2 lines), then truncate with "..." so a long
  // student name in the header/footer never runs off the page.
  const fitHeaderFooter = (raw: string): { lines: string[]; fontSize: number } => {
    let fontSize = Math.max(8, size - 2.5);
    doc.setFont(family, 'italic');
    doc.setFontSize(fontSize);
    while (fontSize > 6.5 && doc.getTextWidth(raw) > contentWidth) {
      fontSize -= 0.5;
      doc.setFontSize(fontSize);
    }
    let lines = doc.splitTextToSize(raw, contentWidth) as string[];
    if (lines.length > 2) lines = lines.slice(0, 2);
    lines = lines.map((line, index) => {
      const needsEllipsis = index === lines.length - 1 &&
        (doc.getTextWidth(line) > contentWidth ||
          (doc.splitTextToSize(raw, contentWidth) as string[]).length > 2);
      if (!needsEllipsis) return line;
      let trimmed = line;
      while (trimmed.length > 3 && doc.getTextWidth(`${trimmed}...`) > contentWidth) {
        trimmed = trimmed.slice(0, -1);
      }
      return `${trimmed.trimEnd()}...`;
    });
    return { lines, fontSize };
  };

  const drawHeaderFooter = (page: number) => {
    drawPageBorder();
    if (headerText) {
      const { lines, fontSize } = fitHeaderFooter(headerText);
      doc.setFont(family, 'italic');
      doc.setFontSize(fontSize);
      doc.setTextColor(...accent);
      lines.forEach((line, index) => {
        doc.text(line, pageWidth / 2, margin - 14 + index * fontSize * 1.15, { align: 'center' });
      });
    }
    const { lines, fontSize } = fitHeaderFooter(
      `${footerText} - Page ${page}`,
    );
    doc.setFont(family, 'italic');
    doc.setFontSize(fontSize);
    doc.setTextColor(...dark);
    const endY = pageHeight - margin + 22;
    lines.forEach((line, index) => {
      doc.text(line, pageWidth / 2, endY - (lines.length - 1 - index) * fontSize * 1.15, {
        align: 'center',
      });
    });
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  interface TextOpts {
    bold?: boolean;
    italic?: boolean;
    sizePt?: number;
    color?: Rgb;
    align?: 'left' | 'center';
    spaceAfter?: number;
    spaceBefore?: number;
    fontFamily?: string;
    /** Wrap width override (banner cover). Default content width. */
    width?: number;
    /** Text already passed pdfExportText; do not clean again. */
    alreadyCleaned?: boolean;
  }

  const text = (raw: string, opts: TextOpts = {}) => {
    const cleaned = opts.alreadyCleaned ? raw : pdfExportText(raw, identity, edited);
    if (!cleaned) return;
    const sizePt = opts.sizePt ?? size;
    doc.setFont(opts.fontFamily ?? family, opts.bold ? 'bold' : opts.italic ? 'italic' : 'normal');
    doc.setFontSize(sizePt);
    doc.setTextColor(...(opts.color ?? dark));
    const lineHeight = sizePt * 1.35 * lineScale;
    y += opts.spaceBefore ?? 0;
    for (const paragraph of cleaned.split('\n')) {
      const wrapped = doc.splitTextToSize(paragraph || ' ', opts.width ?? contentWidth) as string[];
      for (const line of wrapped) {
        ensureSpace(lineHeight);
        if (opts.align === 'center') doc.text(line, pageWidth / 2, y + sizePt, { align: 'center' });
        else doc.text(line, margin, y + sizePt);
        y += lineHeight;
      }
    }
    y += (opts.spaceAfter ?? 6) * paraScale;
  };

  const heading = (title: string, level: 1 | 2) => {
    const sizePt = level === 1 ? size + 5 : size + 2.5;
    const spaceBefore = level === 1 ? 14 : 10;
    const lineHeight = sizePt * 1.35 * lineScale;
    const cleaned = pdfExportText(title, identity, edited);
    if (!cleaned) return;
    doc.setFont(family, 'bold');
    doc.setFontSize(sizePt);
    const wrapped = doc.splitTextToSize(cleaned, contentWidth) as string[];
    // Keep the whole heading on one page so the underline position and
    // measured width below stay true even when the title wraps.
    ensureSpace(spaceBefore + wrapped.length * lineHeight + 6 * paraScale + 4);
    const firstBaseline = y + spaceBefore + sizePt;
    text(title, {
      bold: true,
      sizePt,
      color: headingStyle === 'plain' ? dark : accent,
      spaceBefore,
      spaceAfter: 6,
    });
    if (headingStyle === 'underlined') {
      const lastLine = wrapped[wrapped.length - 1] ?? '';
      doc.setFont(family, 'bold');
      doc.setFontSize(sizePt);
      const underlineWidth = Math.min(contentWidth, doc.getTextWidth(lastLine));
      const underlineY = firstBaseline + (wrapped.length - 1) * lineHeight + 4;
      doc.setDrawColor(...accent);
      doc.setLineWidth(1);
      doc.line(margin, underlineY, margin + underlineWidth, underlineY);
      if (y < underlineY + 4) y = underlineY + 4;
    }
  };

  const list = (items: string[], ordered: boolean) => {
    const numbered = ordered || listStyle === 'numbered';
    items
      .map((item) => pdfExportText(item, identity, edited))
      .filter(Boolean)
      .forEach((item, index) => {
        text(`${numbered ? `${index + 1}.` : '-'}  ${item}`, {
          spaceAfter: 3,
          alreadyCleaned: true,
        });
      });
  };

  const code = (raw: string) => {
    const cleaned = pdfExportText(raw, identity, edited);
    if (!cleaned) return;
    const lines = cleaned.split('\n').map((line) => line.replace(/\t/g, '    '));
    const prefixLength = codeLinePrefix(0, lines.length, options.codeLineNumbers).length;
    // Shrink the monospace font so the longest line fits before wrapping
    // (courier advance is 0.6 x font size); floor 6pt, then wrap.
    const longest = Math.max(...lines.map((line) => line.length), 1) + prefixLength;
    let sizePt = Math.max(8, size - 1.5);
    sizePt = Math.max(6, Math.min(sizePt, (contentWidth - 8) / (0.6 * longest)));
    const maxChars = Math.max(10, Math.floor((contentWidth - 8) / (0.6 * sizePt)));
    const lineHeight = sizePt * 1.3 * lineScale;
    const fill: Rgb = codeDark ? [31, 41, 55] : [241, 245, 249];
    const ink: Rgb = codeDark ? [249, 250, 251] : dark;
    lines.forEach((rawLine, index) => {
      const prefix = codeLinePrefix(index, lines.length, options.codeLineNumbers);
      const blankPrefix = ' '.repeat(prefix.length);
      const indent = rawLine.match(/^ */)?.[0].length ?? 0;
      // Hanging indent for wrapped continuations: original indent + 2,
      // capped so narrow pages still leave room for code.
      const hang = ' '.repeat(Math.min(indent + 2, Math.max(2, Math.floor(maxChars / 3))));
      let rest = rawLine;
      let first = true;
      do {
        const available = Math.max(4, maxChars - prefix.length - (first ? 0 : hang.length));
        const chunk = rest.slice(0, available);
        rest = rest.slice(chunk.length);
        ensureSpace(lineHeight);
        doc.setFont('courier', 'normal');
        doc.setFontSize(sizePt);
        doc.setFillColor(...fill);
        doc.rect(margin, y, contentWidth, lineHeight, 'F');
        doc.setTextColor(...ink);
        doc.text((first ? prefix : blankPrefix) + (first ? '' : hang) + (chunk || ' '),
          margin + 4, y + sizePt);
        y += lineHeight;
        first = false;
      } while (rest.length > 0);
    });
    y += 8 * paraScale;
  };

  /** Labelled screenshot placeholder box (CS403P a-d). */
  const screenshotBox = (boxText: string) => {
    const cleaned = pdfExportText(boxText, identity, edited);
    if (!cleaned) return;
    doc.setFont(family, 'bold');
    doc.setFontSize(size);
    const wrapped = doc.splitTextToSize(cleaned, contentWidth - 24) as string[];
    const lineHeight = size * 1.35 * lineScale;
    const boxHeight = Math.max(96, wrapped.length * lineHeight + 36);
    ensureSpace(boxHeight + 12 * paraScale);
    doc.setFillColor(...tint);
    doc.rect(margin, y, contentWidth, boxHeight, 'F');
    doc.setDrawColor(...accent);
    doc.setLineWidth(1);
    doc.rect(margin, y, contentWidth, boxHeight);
    doc.setFont(family, 'bold');
    doc.setFontSize(size);
    doc.setTextColor(...accent);
    wrapped.forEach((line, index) => {
      doc.text(line, margin + 12, y + 12 + size + index * lineHeight);
    });
    y += boxHeight + 12 * paraScale;
  };

  const table = (headers: string[], rows: Array<Array<string | number>>) => {
    const columns = Math.max(headers.length, ...rows.map((row) => row.length), 1);
    const wide = columns >= 8;
    const padX = wide ? 1 : 4;
    const padTop = wide ? 1 : 4;
    // Weight columns by their longest cell so text stays inside borders.
    // Wide tables use tighter weights; every column keeps a floor width
    // and the widths still sum exactly to the content width.
    const weights = Array.from({ length: columns }, (_, i) => {
      const longest = Math.max(
        String(headers[i] ?? '').length,
        ...rows.map((row) => String(row[i] ?? '').length),
        2,
      );
      return wide ? Math.min(12, Math.max(2, longest)) : Math.min(28, Math.max(6, longest));
    });
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    const minCol = Math.min(wide ? 10 : 34, contentWidth / columns);
    const colWidths = weights.map(
      (w) => minCol + ((contentWidth - minCol * columns) * w) / totalWeight,
    );
    const sizePt = tableFontSizePt(size, columns);
    const lineHeight = sizePt * 1.3;
    const borderColor: Rgb = tableStyle === 'plain' ? [156, 163, 175] : accent;

    interface MeasuredRow { wrappedCells: string[][]; rowHeight: number }
    const measureRow = (cells: Array<string | number>, header: boolean): MeasuredRow => {
      doc.setFont(family, header ? 'bold' : 'normal');
      doc.setFontSize(sizePt);
      const wrappedCells = Array.from({ length: columns }, (_, i) =>
        doc.splitTextToSize(
          pdfExportText(String(cells[i] ?? ''), identity, edited),
          // Wrap floor follows the real column width (wide DP columns are
          // ~17pt); a fixed 24pt floor overflowed the cell borders.
          Math.max(6, colWidths[i] - padX * 2),
        ) as string[]);
      const rowHeight = Math.max(...wrappedCells.map((cell) => cell.length), 1) * lineHeight +
        (wide ? 2 : 6);
      return { wrappedCells, rowHeight };
    };

    const drawRow = (measured: MeasuredRow, header: boolean) => {
      const { wrappedCells, rowHeight } = measured;
      if (header && tableStyle !== 'plain') {
        doc.setFillColor(...(tableStyle === 'accent' ? accent : tint));
        doc.rect(margin, y, contentWidth, rowHeight, 'F');
      }
      doc.setDrawColor(...borderColor);
      doc.setLineWidth(0.5);
      doc.rect(margin, y, contentWidth, rowHeight);
      const textColor: Rgb = header
        ? tableStyle === 'accent'
          ? [255, 255, 255]
          : tableStyle === 'tint'
            ? accent
            : dark
        : dark;
      doc.setFont(family, header ? 'bold' : 'normal');
      doc.setFontSize(sizePt);
      doc.setTextColor(...textColor);
      wrappedCells.forEach((cellLines, i) => {
        const x = margin + colWidths.slice(0, i).reduce((sum, w) => sum + w, 0);
        if (i > 0) doc.line(x, y, x, y + rowHeight);
        cellLines.forEach((line, lineIndex) => {
          doc.text(line, x + padX, y + padTop + sizePt + lineIndex * lineHeight);
        });
      });
      y += rowHeight;
    };

    const headerMeasured = headers.length ? measureRow(headers, true) : null;
    if (headerMeasured) {
      ensureSpace(headerMeasured.rowHeight);
      drawRow(headerMeasured, true);
    }
    for (const row of rows) {
      const measured = measureRow(row, false);
      if (y + measured.rowHeight > pageHeight - margin && y > margin) {
        // Page break inside the table: repeat the header row on the
        // new page before continuing with this row.
        doc.addPage();
        y = margin;
        if (headerMeasured) drawRow(headerMeasured, true);
      }
      drawRow(measured, false);
    }
    y += 8 * paraScale;
  };

  const markdown = (md: string) => {
    let bullets: string[] = [];
    let numbered: string[] = [];
    const flush = () => {
      if (bullets.length) list(bullets, false);
      if (numbered.length) list(numbered, true);
      bullets = [];
      numbered = [];
    };
    for (const rawLine of md.split('\n')) {
      const line = rawLine.replace(/\*\*/g, '').trim();
      if (!line) flush();
      else if (/^[-*]\s+/.test(line)) {
        if (numbered.length) flush();
        bullets.push(line.replace(/^[-*]\s+/, ''));
      } else if (/^\d+[.)]\s+/.test(line)) {
        if (bullets.length) flush();
        numbered.push(line.replace(/^\d+[.)]\s+/, ''));
      } else {
        flush();
        text(line);
      }
    }
    flush();
  };

  const block = (b: AssignmentBlock) => {
    switch (b.type) {
      case 'para':
        text(b.text);
        break;
      case 'list':
        list(b.items, Boolean(b.ordered));
        break;
      case 'table':
        table(b.headers, b.rows);
        break;
      case 'code':
        code(b.text);
        break;
      default:
        break;
    }
  };

  const section = (s: AssignmentSection, titleOverride?: string) => {
    if (titleOverride !== '') heading(titleOverride ?? s.title, 2);
    for (const b of s.blocks ?? []) block(b);
    if (s.bodyMarkdown) markdown(s.bodyMarkdown);
    for (const t of s.tables ?? []) table(t.headers, t.rows);
  };

  // ---- Cover -------------------------------------------------------------
  if (options.cover === 'banner') {
    const bannerTitle = `${subject.code} — ${subject.fullName}`;
    const bannerSub = `Assignment No. ${subject.assignmentNo} — ${subject.semester}`;
    // Banner height from the actual wrapped line counts at render width,
    // so a wrapping title never spills white text below the banner.
    const wrapCount = (raw: string, sizePt: number) => {
      doc.setFont(family, 'bold');
      doc.setFontSize(sizePt);
      return (doc.splitTextToSize(
        pdfExportText(raw, identity, edited), contentWidth - 24,
      ) as string[]).length;
    };
    const bannerHeight = 12 +
      wrapCount(bannerTitle, size + 8) * (size + 8) * 1.35 * lineScale +
      2 * paraScale +
      wrapCount(bannerSub, size + 3) * (size + 3) * 1.35 * lineScale +
      10 * paraScale + 10;
    ensureSpace(bannerHeight);
    doc.setFillColor(...accent);
    doc.rect(margin, y, contentWidth, bannerHeight, 'F');
    y += 12;
    text(bannerTitle, {
      bold: true, color: [255, 255, 255], sizePt: size + 8, align: 'center',
      spaceAfter: 2, width: contentWidth - 24,
    });
    text(bannerSub, {
      bold: true, color: [255, 255, 255], sizePt: size + 3, align: 'center',
      spaceAfter: 10, width: contentWidth - 24,
    });
    y += 10;
  } else if (options.cover === 'minimal') {
    text(`${subject.code} ${subject.fullName}`, { bold: true, color: accent, sizePt: size + 7, spaceAfter: 2 });
    text(`Assignment No. ${subject.assignmentNo} · ${subject.semester} · ${subject.marks} Marks`, {
      color: accent, sizePt: size + 1, spaceAfter: 12,
    });
  } else {
    y += 36;
    text(`${subject.code} — ${subject.fullName}`, {
      bold: true, color: accent, sizePt: size + 9, align: 'center', spaceAfter: 8,
    });
    text(`Assignment No. ${subject.assignmentNo}`, {
      bold: true, sizePt: size + 5, align: 'center', spaceAfter: 4,
    });
    text(subject.semester, { sizePt: size + 2, align: 'center', spaceAfter: 16 });
  }

  text(subject.subtitle, {
    italic: true, align: options.cover === 'minimal' ? 'left' : 'center', spaceAfter: 18,
  });
  text(`Student Name: ${studentName}`, { bold: true, sizePt: size + 1, spaceAfter: 4 });
  text(`VU ID: ${vuid}`, { bold: true, sizePt: size + 1, spaceAfter: 4 });
  text(`Subject: ${subject.code} ${subject.fullName}`, { spaceAfter: 2 });
  const extraCoverLines = coverExtraLines(options);
  text(
    `Assignment: No. ${subject.assignmentNo} (${subject.semester}) · ${subject.marks} Marks · Due ${subject.dueDateDisplay}`,
    { spaceAfter: extraCoverLines.length ? 4 : 14 },
  );
  extraCoverLines.forEach((line, index) => {
    text(line, { spaceAfter: index === extraCoverLines.length - 1 ? 14 : 2 });
  });

  const branchNote = cs301BranchNote(subject, options.vuid);
  if (branchNote) text(branchNote, { italic: true, spaceAfter: 12 });

  if (options.includeQuestion !== false) {
    heading('Assignment Question', 1);
    for (const s of subject.questionSections) section(s, /^assignment question/i.test(s.title.trim()) ? '' : undefined);
  }

  heading('Solution', 1);
  const numbering = options.headingNumbering ?? 'numbered';
  const placeholders = screenshotPlaceholders(subject);
  let displayIndex = 0;
  let placeholdersDone = false;
  const emitPlaceholders = () => {
    if (!placeholders.length || placeholdersDone) return;
    placeholdersDone = true;
    heading(applyHeadingNumbering('Screenshots', displayIndex, numbering), 2);
    displayIndex += 1;
    for (const box of placeholders) screenshotBox(box.text);
  };
  for (const s of exportableSolutionSections(subject)) {
    if (isStandaloneConclusionTitle(s.title)) emitPlaceholders();
    section(s, applyHeadingNumbering(s.title, displayIndex, numbering));
    displayIndex += 1;
  }
  emitPlaceholders();

  if (options.cppCode) {
    heading('C++ Source Code', 1);
    code(options.cppCode);
  }

  // Header/footer on every page (drawn last so page count is final).
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    drawHeaderFooter(page);
  }

  return doc.output('blob');
}
