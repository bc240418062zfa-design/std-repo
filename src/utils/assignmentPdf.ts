// Client-side PDF builder for the MIHORA Assignments Studio.
// Mirrors assignmentDocx.ts: same options, same variant dimensions, same
// cleanExportText sanitizer, no variant label / warning note / checklist
// (standalone Conclusion included). Uses the already-bundled jspdf via dynamic
// import so the studio page chunk stays light until download.

import type { AssignmentBlock, AssignmentSection, AssignmentSubject } from '../data/assignments';
import type { AssignmentDocxOptions, ExportIdentity } from './assignmentDocx';
import {
  DOC_LINE_SPACING_SCALE,
  DOC_MARGIN_POINTS,
  DOC_PARA_SPACING_SCALE,
  applyHeadingNumbering,
  cleanExportText,
  cs301BranchNote,
  exportableSolutionSections,
  headerFooterLine,
  resolveFont,
  resolveTheme,
  substituteExportPlaceholders,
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
 * overflow/clipping). Transliterate every string fed to the PDF to safe
 * ASCII equivalents. DOCX keeps full Unicode (Word handles it).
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
    .replace(/[^\x09\x0a\x20-\x7e]/g, '');
}

/**
 * Single choke point for exported PDF text: sanitise, substitute identity
 * placeholders, then transliterate to jsPDF-safe ASCII.
 */
function pdfExportText(text: string, identity: ExportIdentity): string {
  return pdfSafeText(substituteExportPlaceholders(cleanExportText(text), identity));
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
  const push = (text: string) => {
    const cleaned = pdfExportText(text, identity);
    if (cleaned) lines.push(...cleaned.split('\n'));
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
          .map((item) => pdfExportText(item, identity))
          .filter(Boolean)
          .forEach((item, index) => lines.push(`${numbered ? `${index + 1}.` : '-'}  ${item}`));
        break;
      }
      case 'table':
        push(block.headers.join(' | '));
        for (const row of block.rows) push(row.map(String).join(' | '));
        break;
      case 'code':
        push(block.text);
        break;
      default:
        break;
    }
  };

  push('Assignment Question');
  for (const section of subject.questionSections) sectionLines(section);
  push('Solution');
  exportableSolutionSections(subject).forEach((section, index) => {
    sectionLines(section, applyHeadingNumbering(section.title, index, options.headingNumbering ?? 'numbered'));
  });
  if (options.cppCode) {
    push('C++ Source Code');
    push(options.cppCode); // line-wise: warning comment lines stripped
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
  const { jsPDF } = await import('jspdf');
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

  const doc = new jsPDF({ unit: 'pt', format: options.page === 'letter' ? 'letter' : 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const footerText = pdfExportText(
    headerFooterLine(options.headerFooterStyle ?? 'student', subject, studentName, vuid), identity,
  );
  const headerText = options.headerFooterStyle && options.headerFooterStyle !== 'minimal'
    ? pdfExportText(headerFooterLine(options.headerFooterStyle, subject, studentName, vuid), identity)
    : '';

  const drawPageBorder = () => {
    if (pageBorder === 'none') return;
    doc.setDrawColor(...accent);
    doc.setLineWidth(0.75);
    doc.rect(24, 24, pageWidth - 48, pageHeight - 48);
    if (pageBorder === 'double') doc.rect(28.5, 28.5, pageWidth - 57, pageHeight - 57);
  };

  const drawHeaderFooter = (page: number) => {
    drawPageBorder();
    doc.setFont(family, 'italic');
    doc.setFontSize(Math.max(8, size - 2.5));
    doc.setTextColor(...accent);
    if (headerText) doc.text(headerText, pageWidth / 2, margin - 14, { align: 'center' });
    doc.setTextColor(...dark);
    doc.text(`${footerText} - Page ${doc.getNumberOfPages()}`, pageWidth / 2, pageHeight - margin + 22, {
      align: 'center',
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
  }

  const text = (raw: string, opts: TextOpts = {}) => {
    const cleaned = pdfExportText(raw, identity);
    if (!cleaned) return;
    const sizePt = opts.sizePt ?? size;
    doc.setFont(opts.fontFamily ?? family, opts.bold ? 'bold' : opts.italic ? 'italic' : 'normal');
    doc.setFontSize(sizePt);
    doc.setTextColor(...(opts.color ?? dark));
    const lineHeight = sizePt * 1.35 * lineScale;
    y += opts.spaceBefore ?? 0;
    for (const paragraph of cleaned.split('\n')) {
      const wrapped = doc.splitTextToSize(paragraph || ' ', contentWidth) as string[];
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
    ensureSpace(sizePt * 1.35 * lineScale + 22);
    const startY = y + (level === 1 ? 14 : 10);
    text(title, {
      bold: true,
      sizePt,
      color: headingStyle === 'plain' ? dark : accent,
      spaceBefore: level === 1 ? 14 : 10,
      spaceAfter: 6,
    });
    if (headingStyle === 'underlined') {
      doc.setDrawColor(...accent);
      doc.setLineWidth(1);
      doc.line(margin, startY + sizePt + 4, pageWidth - margin, startY + sizePt + 4);
      y += 4;
    }
  };

  const list = (items: string[], ordered: boolean) => {
    const numbered = ordered || listStyle === 'numbered';
    items
      .map((item) => pdfExportText(item, identity))
      .filter(Boolean)
      .forEach((item, index) => {
        text(`${numbered ? `${index + 1}.` : '-'}  ${item}`, { spaceAfter: 3 });
      });
  };

  const code = (raw: string) => {
    const cleaned = pdfExportText(raw, identity);
    if (!cleaned) return;
    const sizePt = Math.max(8, size - 1.5);
    doc.setFont('courier', 'normal');
    doc.setFontSize(sizePt);
    doc.setTextColor(...dark);
    const lineHeight = sizePt * 1.3 * lineScale;
    for (const rawLine of cleaned.split('\n')) {
      const wrapped = doc.splitTextToSize(rawLine || ' ', contentWidth) as string[];
      for (const line of wrapped) {
        ensureSpace(lineHeight);
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, y, contentWidth, lineHeight, 'F');
        doc.text(line, margin + 4, y + sizePt);
        y += lineHeight;
      }
    }
    y += 8 * paraScale;
  };

  const table = (headers: string[], rows: Array<Array<string | number>>) => {
    const columns = Math.max(headers.length, ...rows.map((row) => row.length), 1);
    // Weight columns by their longest cell so text stays inside borders.
    const weights = Array.from({ length: columns }, (_, i) => {
      const longest = Math.max(
        String(headers[i] ?? '').length,
        ...rows.map((row) => String(row[i] ?? '').length),
        4,
      );
      return Math.min(28, Math.max(6, longest));
    });
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    const colWidths = weights.map((w) => Math.max(34, (contentWidth * w) / totalWeight));
    const widthScale = contentWidth / colWidths.reduce((sum, w) => sum + w, 0);
    for (let i = 0; i < colWidths.length; i += 1) colWidths[i] *= widthScale;
    const sizePt = columns >= 6 ? Math.max(7.5, size - 3) : Math.max(8.5, size - 1);
    const lineHeight = sizePt * 1.3;
    const borderColor: Rgb = tableStyle === 'plain' ? [156, 163, 175] : accent;

    const renderRow = (cells: Array<string | number>, header: boolean) => {
      doc.setFont(family, header ? 'bold' : 'normal');
      doc.setFontSize(sizePt);
      const wrappedCells = Array.from({ length: columns }, (_, i) =>
        doc.splitTextToSize(pdfExportText(String(cells[i] ?? ''), identity), Math.max(24, colWidths[i] - 8)) as string[]);
      const rowHeight = Math.max(...wrappedCells.map((cell) => cell.length), 1) * lineHeight + 6;
      ensureSpace(rowHeight);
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
      doc.setTextColor(...textColor);
      wrappedCells.forEach((cellLines, i) => {
        const x = margin + colWidths.slice(0, i).reduce((sum, w) => sum + w, 0);
        if (i > 0) doc.line(x, y, x, y + rowHeight);
        cellLines.forEach((line, lineIndex) => {
          doc.text(line, x + 4, y + 4 + sizePt + lineIndex * lineHeight);
        });
      });
      y += rowHeight;
    };

    if (headers.length) renderRow(headers, true);
    for (const row of rows) renderRow(row, false);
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
    heading(titleOverride ?? s.title, 2);
    for (const b of s.blocks ?? []) block(b);
    if (s.bodyMarkdown) markdown(s.bodyMarkdown);
    for (const t of s.tables ?? []) table(t.headers, t.rows);
  };

  // ---- Cover -------------------------------------------------------------
  if (options.cover === 'banner') {
    const bannerHeight = (size + 8) * 1.5 + (size + 3) * 1.5 + 24;
    doc.setFillColor(...accent);
    doc.rect(margin, y, contentWidth, bannerHeight, 'F');
    y += 12;
    text(`${subject.code} — ${subject.fullName}`, {
      bold: true, color: [255, 255, 255], sizePt: size + 8, align: 'center', spaceAfter: 2,
    });
    text(`Assignment No. ${subject.assignmentNo} — ${subject.semester}`, {
      bold: true, color: [255, 255, 255], sizePt: size + 3, align: 'center', spaceAfter: 10,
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
  text(
    `Assignment: No. ${subject.assignmentNo} (${subject.semester}) · ${subject.marks} Marks · Due ${subject.dueDateDisplay}`,
    { spaceAfter: 14 },
  );

  const branchNote = cs301BranchNote(subject, options.vuid);
  if (branchNote) text(branchNote, { italic: true, spaceAfter: 12 });

  heading('Assignment Question', 1);
  for (const s of subject.questionSections) section(s);

  heading('Solution', 1);
  exportableSolutionSections(subject).forEach((s, index) => {
    section(s, applyHeadingNumbering(s.title, index, options.headingNumbering ?? 'numbered'));
  });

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
