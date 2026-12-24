// Client-side DOCX builder + combinatorial variant engine for the
// MIHORA Assignments Studio. Produces a minimal, valid OOXML package with
// the already-bundled jszip (dynamic import so the studio page chunk stays
// light until download).
//
// Variant dimensions (all presentation-only; locked answers, numbers and
// code are never altered):
//   variant name 15 (UI label only — never written into the file)
//   theme 7 x font 5 x fontSize 9 x page 2 x cover 3 x headingStyle 3
//   x tableStyle 3 x marginStyle 3 x headerFooterStyle 3 x listStyle 2
//   =  VARIANT_COMBINATION_COUNT combinations. (introStyle was removed
//   from the variant engine: no intro sentence is exported.)
// Manual export customisation (not variant dimensions): lineSpacing,
// paraSpacing, headingNumbering, pageBorder.

import type { AssignmentBlock, AssignmentSection, AssignmentSubject } from '../data/assignments';

export interface DocTheme {
  id: string;
  name: string;
  /** Accent colour as 6-digit hex without '#'. */
  accent: string;
  /** Soft tint of the accent, for cover/banner backgrounds. */
  tint: string;
}

export const DOC_THEMES: DocTheme[] = [
  { id: 'navy', name: 'Navy Classic', accent: '1E3A8A', tint: 'DBEAFE' },
  { id: 'teal', name: 'Teal Modern', accent: '0F766E', tint: 'CCFBF1' },
  { id: 'maroon', name: 'Maroon Academic', accent: '7F1D1D', tint: 'FEE2E2' },
  { id: 'emerald', name: 'Emerald Fresh', accent: '047857', tint: 'D1FAE5' },
  { id: 'plum', name: 'Plum Scholar', accent: '6D28D9', tint: 'EDE9FE' },
  { id: 'amber', name: 'Amber Warm', accent: 'B45309', tint: 'FEF3C7' },
  { id: 'slate', name: 'Slate Minimal', accent: '334155', tint: 'E2E8F0' },
];

export interface DocFont {
  id: string;
  name: string;
  /** CSS stack for the on-screen preview. */
  css: string;
  /** Font name written into the DOCX run properties. */
  docx: string;
}

export const DOC_FONTS: DocFont[] = [
  { id: 'calibri', name: 'Calibri (modern)', css: 'Calibri, "Segoe UI", Arial, sans-serif', docx: 'Calibri' },
  { id: 'georgia', name: 'Georgia (serif)', css: 'Georgia, "Times New Roman", serif', docx: 'Georgia' },
  { id: 'times', name: 'Times New Roman', css: '"Times New Roman", Times, serif', docx: 'Times New Roman' },
  { id: 'arial', name: 'Arial (clean)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
  { id: 'cambria', name: 'Cambria (book)', css: 'Cambria, Georgia, serif', docx: 'Cambria' },
];

/** The 9 selectable body font sizes (points). */
export const DOC_FONT_SIZES: number[] = [10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14];

export type DocPageStyle = 'a4' | 'letter';
export type DocCoverStyle = 'classic' | 'banner' | 'minimal';
export type DocHeadingStyle = 'accent' | 'plain' | 'underlined';
export type DocTableStyle = 'accent' | 'tint' | 'plain';
export type DocMarginStyle = 'narrow' | 'normal' | 'wide';
export type DocHeaderFooterStyle = 'subject' | 'student' | 'minimal';
export type DocListStyle = 'bullet' | 'numbered';
export type DocIntroStyle = 'direct' | 'context' | 'method';
export type DocLineSpacing = 'single' | 'relaxed' | 'double';
export type DocParaSpacing = 'compact' | 'normal' | 'spacious';
export type DocHeadingNumbering = 'numbered' | 'plain' | 'section';
export type DocPageBorder = 'none' | 'single' | 'double';
export type DocCodeTheme = 'light' | 'dark';

export interface DocStyleOption<T extends string = string> {
  id: T;
  name: string;
}

export const DOC_PAGE_STYLES: Array<DocStyleOption<DocPageStyle>> = [
  { id: 'a4', name: 'A4' },
  { id: 'letter', name: 'US Letter' },
];

export const DOC_COVER_STYLES: Array<DocStyleOption<DocCoverStyle>> = [
  { id: 'classic', name: 'Classic centred' },
  { id: 'banner', name: 'Colour banner' },
  { id: 'minimal', name: 'Minimal left' },
];

export const DOC_HEADING_STYLES: Array<DocStyleOption<DocHeadingStyle>> = [
  { id: 'accent', name: 'Accent colour' },
  { id: 'plain', name: 'Plain dark' },
  { id: 'underlined', name: 'Underlined accent' },
];

export const DOC_TABLE_STYLES: Array<DocStyleOption<DocTableStyle>> = [
  { id: 'accent', name: 'Accent header' },
  { id: 'tint', name: 'Tint header' },
  { id: 'plain', name: 'Plain grid' },
];

export const DOC_MARGIN_STYLES: Array<DocStyleOption<DocMarginStyle>> = [
  { id: 'narrow', name: 'Narrow margins' },
  { id: 'normal', name: 'Normal margins' },
  { id: 'wide', name: 'Wide margins' },
];

export const DOC_HEADER_FOOTER_STYLES: Array<DocStyleOption<DocHeaderFooterStyle>> = [
  { id: 'subject', name: 'Subject line' },
  { id: 'student', name: 'Student line' },
  { id: 'minimal', name: 'Minimal' },
];

export const DOC_LIST_STYLES: Array<DocStyleOption<DocListStyle>> = [
  { id: 'bullet', name: 'Bullets' },
  { id: 'numbered', name: 'Numbered' },
];

/** @deprecated No intro sentence is exported; kept only so older page state compiles. Not a variant dimension. */
export const DOC_INTRO_STYLES: Array<DocStyleOption<DocIntroStyle>> = [
  { id: 'direct', name: 'Direct opening' },
  { id: 'context', name: 'Context opening' },
  { id: 'method', name: 'Method opening' },
];

export const DOC_LINE_SPACINGS: Array<DocStyleOption<DocLineSpacing>> = [
  { id: 'single', name: 'Single spacing' },
  { id: 'relaxed', name: 'Relaxed spacing' },
  { id: 'double', name: 'Double spacing' },
];

export const DOC_PARA_SPACINGS: Array<DocStyleOption<DocParaSpacing>> = [
  { id: 'compact', name: 'Compact paragraphs' },
  { id: 'normal', name: 'Normal paragraphs' },
  { id: 'spacious', name: 'Spacious paragraphs' },
];

export const DOC_HEADING_NUMBERINGS: Array<DocStyleOption<DocHeadingNumbering>> = [
  { id: 'numbered', name: 'Numbered headings' },
  { id: 'plain', name: 'Plain headings' },
  { id: 'section', name: 'Section headings' },
];

export const DOC_PAGE_BORDERS: Array<DocStyleOption<DocPageBorder>> = [
  { id: 'none', name: 'No page border' },
  { id: 'single', name: 'Single page border' },
  { id: 'double', name: 'Double page border' },
];

/**
 * DOCX paragraph line spacing (w:spacing w:line, w:lineRule="auto";
 * 240 = single). 'relaxed' is 300, the builder's original spacing, so
 * the default output is unchanged.
 */
export const DOC_LINE_SPACING_TWIPS: Record<DocLineSpacing, number> = {
  single: 240,
  relaxed: 300,
  double: 384,
};

/** Line-height scale relative to the original ('relaxed') spacing, for PDF/preview. */
export const DOC_LINE_SPACING_SCALE: Record<DocLineSpacing, number> = {
  single: DOC_LINE_SPACING_TWIPS.single / DOC_LINE_SPACING_TWIPS.relaxed,
  relaxed: 1,
  double: DOC_LINE_SPACING_TWIPS.double / DOC_LINE_SPACING_TWIPS.relaxed,
};

/** Paragraph space-after scale per para-spacing style. */
export const DOC_PARA_SPACING_SCALE: Record<DocParaSpacing, number> = {
  compact: 0.5,
  normal: 1,
  spacious: 1.8,
};

/**
 * Apply a heading-numbering style to a solution section title.
 * `index` is the section's 0-based position, so numbering stays correct
 * after reordering. Any existing "N." / "N)" or "Section N -" / "Section
 * N —" prefix is stripped first.
 */
export function applyHeadingNumbering(
  title: string,
  index: number,
  style: DocHeadingNumbering,
): string {
  const rest = (title || '')
    .replace(/^\s*section\s+\d+\s*(?:[-\u2014\u2013:.]\s*)?/i, '')
    .replace(/^\s*\d+\s*[.)]\s*/, '')
    .replace(/^\s*\d+\s*[-\u2014\u2013]\s+/, '')
    .trim();
  const body = rest || (title || '').trim();
  const n = Math.max(0, Math.floor(index) || 0) + 1;
  if (style === 'plain') return body;
  if (style === 'section') return `Section ${n} \u2014 ${body}`;
  return `${n}. ${body}`;
}

/** Page margins in twips (DOCX) per margin style. */
export const DOC_MARGIN_TWIPS: Record<DocMarginStyle, number> = {
  narrow: 720, // 0.50 inch
  normal: 1134, // 0.79 inch (2 cm) — the original builder margin
  wide: 1440, // 1.00 inch
};

/** Page margins in points (PDF) per margin style. */
export const DOC_MARGIN_POINTS: Record<DocMarginStyle, number> = {
  narrow: 36,
  normal: 57,
  wide: 72,
};

/** Variant-name dimension size (presentation label only, never exported). */
export const DOC_VARIANT_NAME_COUNT = 15;

/**
 * Total presentation combinations:
 * variants x 7 themes x 5 fonts x 9 sizes x 2 pages x 3 covers
 * x 3 heading x 3 table x 3 margin x 3 header/footer x 2 list.
 */
export const VARIANT_COMBINATION_COUNT: number =
  DOC_VARIANT_NAME_COUNT *
  DOC_THEMES.length *
  DOC_FONTS.length *
  DOC_FONT_SIZES.length *
  DOC_PAGE_STYLES.length *
  DOC_COVER_STYLES.length *
  DOC_HEADING_STYLES.length *
  DOC_TABLE_STYLES.length *
  DOC_MARGIN_STYLES.length *
  DOC_HEADER_FOOTER_STYLES.length *
  DOC_LIST_STYLES.length;

export interface VariantSelection {
  variantIndex: number;
  themeId: string;
  fontId: string;
  fontSize: number;
  page: DocPageStyle;
  cover: DocCoverStyle;
  headingStyle: DocHeadingStyle;
  tableStyle: DocTableStyle;
  marginStyle: DocMarginStyle;
  headerFooterStyle: DocHeaderFooterStyle;
  listStyle: DocListStyle;
  /** @deprecated Dead dimension: not seeded, not encoded, not exported. Kept optional so page state compiles. */
  introStyle?: DocIntroStyle;
  lineSpacing?: DocLineSpacing;
  paraSpacing?: DocParaSpacing;
  headingNumbering?: DocHeadingNumbering;
  pageBorder?: DocPageBorder;
  coverSemester?: string;
  coverSection?: string;
  coverInstructor?: string;
  includeQuestion?: boolean;
  codeTheme?: DocCodeTheme;
  codeLineNumbers?: boolean;
  editedTexts?: string[];
}

/** FNV-1a 32-bit hash of a seed string (e.g. a VU ID). */
function fnv1a(seed: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Deterministic selection from a seed (typically the student's VU ID):
 * the same seed always yields the same selection, different seeds spread
 * across the whole combination space. Successive dimension indices are
 * drawn from a splitmix-style stream seeded by the FNV-1a hash so the
 * dimensions do not correlate with each other.
 */
export function selectionFromSeed(seed: string, variantCount: number): VariantSelection {
  let state = fnv1a((seed || '').trim().toUpperCase()) || 0x9e3779b9;
  const next = (modulo: number): number => {
    state = (state + 0x9e3779b9) >>> 0;
    let z = state;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    z = (z ^ (z >>> 15)) >>> 0;
    return modulo > 0 ? z % modulo : 0;
  };
  const pick = <T,>(options: T[]): T => options[next(options.length)];
  return {
    variantIndex: next(Math.max(1, variantCount || DOC_VARIANT_NAME_COUNT)),
    themeId: pick(DOC_THEMES).id,
    fontId: pick(DOC_FONTS).id,
    fontSize: pick(DOC_FONT_SIZES),
    page: pick(DOC_PAGE_STYLES).id,
    cover: pick(DOC_COVER_STYLES).id,
    headingStyle: pick(DOC_HEADING_STYLES).id,
    tableStyle: pick(DOC_TABLE_STYLES).id,
    marginStyle: pick(DOC_MARGIN_STYLES).id,
    headerFooterStyle: pick(DOC_HEADER_FOOTER_STYLES).id,
    listStyle: pick(DOC_LIST_STYLES).id,
  };
}

function optionIndex<T extends { id: string }>(options: T[], id: string): number {
  const index = options.findIndex((option) => option.id === id);
  return index < 0 ? 0 : index;
}

/**
 * Deterministic short code for a selection, e.g. "V03-21401002102":
 * variant number, then one base-36 digit per remaining dimension in
 * theme/font/size/page/cover/heading/table/margin/header-footer/list/
 * list order. Same selection -> same code; different selection ->
 * different code.
 */
export function variantCodeFromSelection(sel: VariantSelection): string {
  const sizeIndex = Math.max(0, DOC_FONT_SIZES.indexOf(sel.fontSize));
  const digits = [
    optionIndex(DOC_THEMES, sel.themeId),
    optionIndex(DOC_FONTS, sel.fontId),
    sizeIndex,
    optionIndex(DOC_PAGE_STYLES, sel.page),
    optionIndex(DOC_COVER_STYLES, sel.cover),
    optionIndex(DOC_HEADING_STYLES, sel.headingStyle),
    optionIndex(DOC_TABLE_STYLES, sel.tableStyle),
    optionIndex(DOC_MARGIN_STYLES, sel.marginStyle),
    optionIndex(DOC_HEADER_FOOTER_STYLES, sel.headerFooterStyle),
    optionIndex(DOC_LIST_STYLES, sel.listStyle),
  ]
    .map((n) => n.toString(36))
    .join('');
  return `V${String(sel.variantIndex + 1).padStart(2, '0')}-${digits}`;
}

export interface AssignmentDocxOptions {
  name: string;
  vuid: string;
  /** Variant name — presentation label for the UI only, never exported. */
  variant: string;
  theme: string;
  font: string;
  fontSize: number;
  page: DocPageStyle;
  cover: DocCoverStyle;
  headingStyle?: DocHeadingStyle;
  tableStyle?: DocTableStyle;
  marginStyle?: DocMarginStyle;
  headerFooterStyle?: DocHeaderFooterStyle;
  listStyle?: DocListStyle;
  /** @deprecated Kept for compatibility; no intro sentence is exported. */
  introStyle?: DocIntroStyle;
  /** Default 'relaxed' (the original spacing). */
  lineSpacing?: DocLineSpacing;
  /** Default 'normal'. */
  paraSpacing?: DocParaSpacing;
  /** Default 'numbered': solution titles renumbered by position. */
  headingNumbering?: DocHeadingNumbering;
  /** Default 'none'. */
  pageBorder?: DocPageBorder;
  /** Extra cover line "Semester: ..." — only when non-empty. */
  coverSemester?: string;
  /** Extra cover line "Section: ..." — only when non-empty. */
  coverSection?: string;
  /** Extra cover line "Instructor: ..." — only when non-empty. */
  coverInstructor?: string;
  /** Default true; false omits the Assignment Question sections. */
  includeQuestion?: boolean;
  /** Code block shading/text colour. Default 'light'. */
  codeTheme?: DocCodeTheme;
  /** Prefix code lines with line numbers. Default false. */
  codeLineNumbers?: boolean;
  /**
   * Exact raw block texts the student edited themselves. Those blocks are
   * exempt from warning-wording removal (their wording is kept verbatim);
   * identity-placeholder substitution still applies.
   */
  editedTexts?: string[];
}

/** Optional cover lines (Semester/Section/Instructor), non-empty only. */
export function coverExtraLines(
  options: Pick<AssignmentDocxOptions, 'coverSemester' | 'coverSection' | 'coverInstructor'>,
): string[] {
  const lines: string[] = [];
  if (options.coverSemester?.trim()) lines.push(`Semester: ${options.coverSemester.trim()}`);
  if (options.coverSection?.trim()) lines.push(`Section: ${options.coverSection.trim()}`);
  if (options.coverInstructor?.trim()) lines.push(`Instructor: ${options.coverInstructor.trim()}`);
  return lines;
}

/**
 * Table body font size scaled by column count, so wide tables (e.g. the
 * 27-column CS502 DP tables) stay inside the page. Shared DOCX + PDF.
 */
export function tableFontSizePt(baseSize: number, columns: number): number {
  if (columns <= 4) return Math.max(8.5, baseSize - 1);
  if (columns <= 6) return Math.max(8, baseSize - 2);
  if (columns <= 9) return Math.min(9, Math.max(7, baseSize - 3));
  if (columns <= 14) return Math.min(8, Math.max(6.5, baseSize - 4));
  if (columns <= 20) return Math.min(7.5, Math.max(6, baseSize - 5));
  return Math.min(6.5, Math.max(5, baseSize - 6));
}

/** Line-number prefix for a code line ('' when numbering is off). */
export function codeLinePrefix(index: number, total: number, enabled?: boolean): string {
  if (!enabled) return '';
  return `${String(index + 1).padStart(String(Math.max(1, total)).length)} | `;
}

/** Map a variant selection onto builder options (UI integration helper). */
export function optionsFromSelection(
  sel: VariantSelection,
  identity: { name: string; vuid: string; variant: string },
): AssignmentDocxOptions {
  return {
    name: identity.name,
    vuid: identity.vuid,
    variant: identity.variant,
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
    coverSemester: sel.coverSemester,
    coverSection: sel.coverSection,
    coverInstructor: sel.coverInstructor,
    includeQuestion: sel.includeQuestion,
    codeTheme: sel.codeTheme,
    codeLineNumbers: sel.codeLineNumbers,
    editedTexts: sel.editedTexts,
  };
}

export function resolveTheme(id: string): DocTheme {
  return DOC_THEMES.find((theme) => theme.id === id) ?? DOC_THEMES[0];
}

export function resolveFont(id: string): DocFont {
  return DOC_FONTS.find((font) => font.id === id) ?? DOC_FONTS[0];
}

// ---------------------------------------------------------------------------
// Export text sanitizer
// ---------------------------------------------------------------------------
// Exported files are the student's own submission document: they must never
// carry studio/sample/warning wording. cleanExportText is applied to ALL
// exported text (cover, headings, paragraphs, lists, table cells, code).
// Warning sentences are removed; where removal would gut required content
// (given records, the provided C++ file, SSMS steps, instructor rules) the
// wording is neutralised instead. Locked answers, numbers and code are
// otherwise untouched. Final exports contain none of: sample, template,
// studio, mihora, identical, "zero marks" (case-insensitive).

const FORBIDDEN_RE = /\b(sample|template|studio|mihora|identical)\b|zero\s+marks/i;

/** Sentences that are pure warning/meta wording and are removed whole. */
const WARNING_SENTENCE_RES: RegExp[] = [
  /\bidentical\b/i,
  /zero\s+marks/i,
  /\bsample\s+(solution|notice|prepared|for|is|was)\b/i,
  /\b(this|it)\s+is\s+a\s+sample\b/i,
  /\bdocument\s+is\s+a\s+sample\b/i,
  /\bsample\b[^.]*\b(study aid|learning|guidance|customi[sz]e|rewrite|personali[sz]e)\b/i,
  /\b(customi[sz]e|rewrite|personali[sz]e)\b[^.]*\b(own words|own work)\b/i,
  /\bnot\s+for\s+exact\s+copying\b/i,
  /\bfor\s+learning\s+only\b/i,
  /\bintegrity\s+note\b/i,
  /\bno\s+sample\s+can\s+supply\b/i,
  /\bsupplied\s+by\s+this\s+sample\b/i,
  /\bmihora\b/i,
  /\bstudio\b/i,
];

/** Warning clauses embedded inside otherwise-required sentences. */
const WARNING_CLAUSE_RES: RegExp[] = [
  /,\s*rewrite[^,.;]*\bown words\b/gi,
  /,\s*delete\s+the\s+sample\s+notice[^,.;]*/gi,
  /,\s*customi[sz]e[^,.;]*\bown words\b/gi,
];

function neutraliseWords(text: string): string {
  return text
    // SSMS is required content (CS403P screenshot steps), not studio wording.
    .replace(/SQL Server Management Studio/gi, '\u0001SSMSFULL\u0001')
    // Instructor rule phrasing keeps its meaning without the banned phrase.
    .replace(/\bZero\s+marks\b/g, 'No credit')
    .replace(/\bzero\s+marks\b/gi, 'no credit')
    .replace(/\bidentical\b/gi, 'similar')
    .replace(/\bIn this sample\b/g, 'Here')
    .replace(/\bin this sample\b/g, 'here')
    .replace(/\bSample\b/g, 'Given')
    .replace(/\bsamples\b/gi, 'given entries')
    .replace(/\bsample\b/gi, 'given')
    .replace(/\bTemplate('s)\b/g, "Provided file$1")
    .replace(/\btemplate('s)\b/g, "provided file$1")
    .replace(/\bTemplates\b/g, 'Provided files')
    .replace(/\btemplates\b/gi, 'provided files')
    .replace(/\bTemplate\b/g, 'Provided file')
    .replace(/\btemplate\b/gi, 'provided file')
    .replace(/\bstudio\b\s*/gi, '')
    .replace(/\bmihora\b\s*/gi, '')
    .replace(/\u0001SSMSFULL\u0001/g, 'SQL Server Management Studio');
}

function cleanLine(line: string): string {
  // Drop pure comment lines carrying warning wording (code files).
  if (/^\s*(\/\/|--|#|\/\*|\*)/.test(line) && FORBIDDEN_RE.test(line)) return '';
  let text = line;
  for (const re of WARNING_CLAUSE_RES) text = text.replace(re, '');
  // Sentence-level removal. Splitting requires whitespace + a capital/digit
  // after terminal punctuation, so decimals (78333.33) and code survive.
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/);
  const kept = sentences.filter((sentence) => {
    if (!FORBIDDEN_RE.test(sentence)) return true;
    // Instructor rule ("Zero marks if: late, ...") is required content:
    // keep the sentence, neutraliseWords rephrases it below.
    if (/^\s*zero\s+marks\s+if\b/i.test(sentence)) return true;
    // SSMS steps are required content.
    if (/Management Studio/i.test(sentence)) return true;
    return !WARNING_SENTENCE_RES.some((re) => re.test(sentence));
  });
  text = kept.join(' ');
  return neutraliseWords(text);
}

/**
 * Sanitise any text destined for an exported file. Multi-line input (code)
 * is processed line-wise: warning comment lines are stripped, code lines
 * keep their indentation and content.
 */
export function cleanExportText(text: string, editedTexts?: Iterable<string>): string {
  if (!text) return '';
  // Student-edited block, exact match: keep their wording verbatim (no
  // warning removal / neutralising). Placeholder substitution happens in
  // the builders after this, so it still applies.
  if (editedTexts) {
    for (const edited of editedTexts) {
      if (edited === text) return text;
      // Edited heading with numbering prefix added by the builder.
      if (text.endsWith(edited) && /^\s*(\d+\s*[.)]|section\s+\d+[:.]?)\s*$/i.test(text.slice(0, text.length - edited.length))) return text;
    }
  }
  const cleaned = String(text)
    .split('\n')
    .map(cleanLine)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
  return cleaned.trim() ? cleaned : '';
}

/** True for a standalone conclusion heading ("Conclusion", "5. Conclusion"). */
export function isStandaloneConclusionTitle(title: string): boolean {
  return /^\s*(\d+\s*[.)]\s*)?conclusion\s*$/i.test(title || '');
}

/** Study-only instruction section (CS403P screenshot steps): never exported. */
export function isStudentStepsSection(section: AssignmentSection): boolean {
  return /^\s*(section\s*\d+\s*[-\u2014\u2013:.]?\s*)?student steps\b/i.test(section.title || '');
}

/**
 * Solution sections that belong in an export: all of them, including a
 * standalone "Conclusion" section (preview = download; audit 24 Dec 2026),
 * except study-only "Student Steps ..." instruction sections, which are
 * replaced in exports by labelled screenshot placeholder boxes.
 */
export function exportableSolutionSections(subject: AssignmentSubject): AssignmentSection[] {
  return subject.solutionSections
    .filter((section) => !isStudentStepsSection(section))
    .map((section) => {
      const blocks: AssignmentBlock[] = [];
      for (const block of section.blocks ?? []) {
        // Screenshot instructions are UI-only; exports get labelled boxes.
        // They may start a paragraph or follow a real sentence (CS403 (a)/(d)).
        if (block.type === 'para' && /^\s*(submission note|student steps)\b/i.test(block.text)) continue;
        if (block.type === 'para') {
          const cut = block.text.search(/\bScreenshot\s*\([a-d]\)\s*[\u2014\u2013-]/i);
          if (cut === 0) continue;
          if (cut > 0) {
            const kept = block.text.slice(0, cut).trim();
            if (kept) blocks.push({ ...block, text: kept });
            continue;
          }
        }
        blocks.push(block);
      }
      return { ...section, blocks };
    });
}

export interface ScreenshotPlaceholder {
  label: string;
  /** Marks from the subject data, when stated there; never invented. */
  marks?: number;
  description?: string;
  /** Full labelled placeholder line for the export box. */
  text: string;
}

function sectionTexts(section: AssignmentSection): string[] {
  const texts: string[] = [section.title];
  for (const block of section.blocks ?? []) {
    if (block.type === 'para' || block.type === 'code') texts.push(block.text);
    else if (block.type === 'list') texts.push(...block.items);
    else if (block.type === 'table') {
      texts.push(...block.headers, ...block.rows.flat().map(String));
    }
  }
  if (section.bodyMarkdown) texts.push(section.bodyMarkdown);
  return texts;
}

/**
 * The four CS403P screenshot placeholder boxes (a-d) for exports, in
 * place of the excluded student-steps instructions. Marks/descriptions
 * are parsed from the subject data ("a - ... [Marks: 3]" question list,
 * checklist "(a) ... [3]" fallback); when no marks are stated in the
 * data the label carries none. Empty for subjects without a
 * student-steps section.
 */
export function screenshotPlaceholders(subject: AssignmentSubject): ScreenshotPlaceholder[] {
  const hasScreenshotParas = subject.solutionSections.some((sec) => (sec.blocks ?? []).some((b) => b.type === 'para' && /^\s*Screenshot\s*\([a-d]\)/i.test(b.text)));
  if (!hasScreenshotParas) return [];
  const found = new Map<string, { marks?: number; description?: string }>();
  const questionTexts = subject.questionSections.flatMap(sectionTexts);
  for (const text of questionTexts) {
    const match = text.match(
      /^\s*\(?([a-d])\)?\s*[-\u2014\u2013:.]\s*(.+?)\s*\[\s*marks?\s*:\s*(\d+(?:\.\d+)?)\s*\]\s*$/i,
    );
    if (match) {
      found.set(match[1].toLowerCase(), {
        description: match[2].trim(),
        marks: Number(match[3]),
      });
    }
  }
  for (const text of subject.checklist ?? []) {
    const m = text.match(/^Screenshot\s*\(([a-d])\)\s*\[?(\d+(?:\.\d+)?)\s*marks?\]?\s*:\s*(.+)$/i);
    if (m) found.set(m[1].toLowerCase(), { marks: Number(m[2]), description: m[3].trim() });
  }
  return ['a', 'b', 'c', 'd'].map((label) => {
    const info = found.get(label);
    const parts = [`Screenshot (${label})`];
    if (info?.description) parts.push(info.description);
    if (info?.marks !== undefined) parts.push(`[${info.marks} Marks]`);
    return {
      label,
      marks: info?.marks,
      description: info?.description,
      text: `${parts.join(' \u2014 ')} \u2014 paste your screenshot here`,
    };
  });
}

function heapFromKeyAnswers(subject: AssignmentSubject, key: string): string | null {
  const value = subject.keyAnswers?.[key];
  if (!Array.isArray(value) || !value.length) return null;
  if (!value.every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
  return value.join(' ');
}

/**
 * CS301 branch note for exports, or null when the ID has no digit. Both
 * branches are stated positively with the student's own final heap
 * (from keyAnswers when present): digit > 5 inserts 7 then 12, digit
 * <= 5 inserts 7 only.
 */
export function cs301BranchNote(subject: AssignmentSubject, vuid: string): string | null {
  if (subject.code !== 'CS301') return null;
  const digits = (vuid || '').replace(/\D/g, '');
  if (!digits) return null;
  const digit = Number(digits[digits.length - 1]);
  if (digit > 5) {
    const heap = heapFromKeyAnswers(subject, 'finalHeapLastDigitGreaterThan5');
    return (
      `Note: Your student ID ends in ${digit}, so the code takes the branch ` +
      'for a last digit greater than 5 (insert 7, then 12).' +
      (heap ? ` Your final heap (array order) is ${heap}.` : '')
    );
  }
  const heap = heapFromKeyAnswers(subject, 'finalHeapLastDigitLessOrEqual5');
  return (
    `Note: Your student ID ends in ${digit}, so the code takes the branch ` +
    'for a last digit of 5 or less (insert 7 only).' +
    (heap ? ` Your final heap (array order) is ${heap}.` : '')
  );
}

export interface ExportIdentity {
  name: string;
  vuid: string;
}

/**
 * Substitute student-identity placeholders in exported body text (sections,
 * blocks, table cells, code): {{STUDENT_NAME}}, {{VU_ID}}, {{VU_ID_LAST4}}
 * (last 4 digits of the VU ID; kept as-is when the ID has fewer than 4
 * digits), [Your Name] / [Your Full Name], [Your Student ID] /
 * [Your VU Student ID], and the CS301 placeholder ID BC123456789.
 * An empty name/ID leaves its placeholders untouched. A name placeholder
 * already inside SQL single quotes gets its apostrophes doubled so the
 * substituted SQL string literal stays valid.
 */
export function substituteExportPlaceholders(text: string, identity: ExportIdentity): string {
  if (!text) return text;
  const name = identity.name.trim();
  const vuid = identity.vuid.trim();
  let out = text;
  if (name) {
    const sqlName = name.replace(/'/g, "''");
    out = out.replace(/'(\{\{STUDENT_NAME\}\}|\{\{Student Name\}\}|\[Your (?:Full )?Name\])'/g, () => `'${sqlName}'`);
    out = out
      .split('{{STUDENT_NAME}}').join(name)
      .split('{{Student Name}}').join(name)
      .split('[Your Full Name]').join(name)
      .split('[Your Name]').join(name)
      .replace(/\bAli Ahmed\b/g, name);
  }
  if (vuid) {
    const digits = vuid.replace(/\D/g, '');
    if (digits.length >= 4) {
      out = out.split('{{VU_ID_LAST4}}').join(digits.slice(-4)).replace(/\b6789\b/g, digits.slice(-4));
    }
    if (digits.length >= 3) out = out.replace(/\b(ST|SF)789\b/g, `$1${digits.slice(-3)}`);
    out = out
      .split('{{VU_ID}}').join(vuid)
      .split('{{VU ID}}').join(vuid)
      .split('[Your VU Student ID]').join(vuid)
      .split('[Your Student ID]').join(vuid)
      .replace(/BC12345678\d/g, vuid);
  }
  return out;
}

function esc(value: string): string {
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

interface RunStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  sizePt?: number;
  color?: string;
  font?: string;
}

interface ParaStyle extends RunStyle {
  align?: 'left' | 'center' | 'right' | 'both';
  spaceAfterPt?: number;
  spaceBeforePt?: number;
  shading?: string;
  keepNext?: boolean;
  borderBottom?: string;
  /** Border colour on all four sides (screenshot placeholder boxes). */
  borderAll?: string;
}

interface BuilderStyles {
  headingStyle: DocHeadingStyle;
  tableStyle: DocTableStyle;
  listStyle: DocListStyle;
  lineSpacing: DocLineSpacing;
  paraSpacing: DocParaSpacing;
  pageBorder: DocPageBorder;
  tint: string;
  codeTheme: DocCodeTheme;
  codeLineNumbers: boolean;
  editedTexts: ReadonlySet<string>;
  /** Text width in twips (page width minus both margins), for table grids. */
  contentWidthTwips: number;
}

class DocumentBuilder {
  private parts: string[] = [];
  private readonly baseFont: string;
  private readonly baseSize: number;
  private readonly accent: string;
  private readonly styles: BuilderStyles;
  private readonly identity: ExportIdentity;

  constructor(font: string, sizePt: number, accent: string, styles: BuilderStyles, identity: ExportIdentity) {
    this.baseFont = font;
    this.baseSize = sizePt;
    this.accent = accent;
    this.styles = styles;
    this.identity = identity;
  }

  /** Single choke point for exported text: sanitise, then substitute identity placeholders. */
  private clean(text: string): string {
    // Exact student-edited block text skips warning removal inside
    // cleanExportText; placeholder substitution still applies here.
    return substituteExportPlaceholders(
      cleanExportText(text, this.styles.editedTexts),
      this.identity,
    );
  }

  private run(text: string, style: RunStyle): string {
    const font = style.font ?? this.baseFont;
    const halfPoints = Math.round((style.sizePt ?? this.baseSize) * 2);
    const props = [
      `<w:rFonts w:ascii="${esc(font)}" w:hAnsi="${esc(font)}" w:cs="${esc(font)}"/>`,
      style.bold ? '<w:b/>' : '',
      style.italic ? '<w:i/>' : '',
      style.underline ? '<w:u w:val="single"/>' : '',
      style.color ? `<w:color w:val="${esc(style.color)}"/>` : '',
      `<w:sz w:val="${halfPoints}"/><w:szCs w:val="${halfPoints}"/>`,
    ].join('');
    // Preserve line breaks as <w:br/> and tabs as <w:tab/> (code
    // indentation must survive Word's whitespace handling).
    const body = text
      .split('\n')
      .map((segment, index) => {
        const inner = segment
          .split('\t')
          .map((part) => `<w:t xml:space="preserve">${esc(part)}</w:t>`)
          .join('<w:tab/>');
        return `${index > 0 ? '<w:br/>' : ''}${inner}`;
      })
      .join('');
    return `<w:r><w:rPr>${props}</w:rPr>${body}</w:r>`;
  }

  para(rawText: string, style: ParaStyle = {}, alreadyCleaned = false): void {
    const text = rawText ? (alreadyCleaned ? rawText : this.clean(rawText)) : '';
    if (rawText && !text) return; // pure warning wording: omit entirely
    const borderEdge = (edge: string, color: string) =>
      `<w:${edge} w:val="single" w:sz="6" w:space="8" w:color="${esc(color)}"/>`;
    const pPr = [
      style.keepNext ? '<w:keepNext/>' : '',
      style.borderAll
        ? `<w:pBdr>${['top', 'left', 'bottom', 'right'].map((e) => borderEdge(e, style.borderAll as string)).join('')}</w:pBdr>`
        : style.borderBottom
          ? `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="${esc(style.borderBottom)}"/></w:pBdr>`
          : '',
      `<w:spacing w:before="${Math.round((style.spaceBeforePt ?? 0) * 20)}" w:after="${Math.round((style.spaceAfterPt ?? 6) * DOC_PARA_SPACING_SCALE[this.styles.paraSpacing] * 20)}" w:line="${DOC_LINE_SPACING_TWIPS[this.styles.lineSpacing]}" w:lineRule="auto"/>`,
      style.shading ? `<w:shd w:val="clear" w:color="auto" w:fill="${esc(style.shading)}"/>` : '',
      style.align ? `<w:jc w:val="${style.align}"/>` : '',
    ].join('');
    this.parts.push(`<w:p><w:pPr>${pPr}</w:pPr>${text ? this.run(text, style) : ''}</w:p>`);
  }

  heading(text: string, level: 1 | 2): void {
    const style = this.styles.headingStyle;
    this.para(text, {
      bold: true,
      color: style === 'plain' ? '1F2937' : this.accent,
      underline: style === 'underlined',
      borderBottom: style === 'underlined' ? this.accent : undefined,
      sizePt: level === 1 ? this.baseSize + 5 : this.baseSize + 2.5,
      spaceBeforePt: level === 1 ? 16 : 12,
      spaceAfterPt: 6,
      keepNext: true,
    });
  }

  list(items: string[], ordered: boolean): void {
    // listStyle applies to non-ordered lists only; ordered steps are
    // always numbered and never renumbered by the variant.
    const numbered = ordered || this.styles.listStyle === 'numbered';
    items
      .map((item) => this.clean(item))
      .filter(Boolean)
      .forEach((item, index) => {
        this.para(`${numbered ? `${index + 1}.` : '•'}  ${item}`, { spaceAfterPt: 3 }, true);
      });
  }

  code(rawText: string): void {
    const text = this.clean(rawText);
    if (!text) return;
    const dark = this.styles.codeTheme === 'dark';
    const lines = text.split('\n');
    // Tab stops every 0.25 inch so <w:tab/> indentation (one tab per
    // 4 leading spaces) lands at a code-like depth, not Word's 0.5".
    const tabStops = Array.from(
      { length: Math.max(1, Math.floor(this.styles.contentWidthTwips / 360)) },
      (_, i) => `<w:tab w:val="left" w:pos="${(i + 1) * 360}"/>`,
    ).join('');
    lines.forEach((line, index) => {
      // Lines already sanitised; write directly so code spacing survives.
      const pPr = `<w:tabs>${tabStops}</w:tabs>` +
        `<w:spacing w:before="0" w:after="0" w:line="${DOC_LINE_SPACING_TWIPS[this.styles.lineSpacing]}" w:lineRule="auto"/>` +
        `<w:shd w:val="clear" w:color="auto" w:fill="${dark ? '1F2937' : 'F1F5F9'}"/>`;
      // Leading indentation -> tabs (4 spaces or one tab each), remainder kept.
      const indentMatch = line.match(/^[\t ]*/)?.[0] ?? '';
      const indentTabs = '\t'.repeat(
        (indentMatch.match(/\t/g)?.length ?? 0) +
          Math.floor((indentMatch.match(/ /g)?.length ?? 0) / 4),
      );
      const indentRemainder = ' '.repeat((indentMatch.match(/ /g)?.length ?? 0) % 4);
      const body = indentTabs + indentRemainder + line.slice(indentMatch.length);
      const prefix = codeLinePrefix(index, lines.length, this.styles.codeLineNumbers);
      const run = this.run(prefix + (body || ' '), {
        font: 'Consolas',
        color: dark ? 'F9FAFB' : '1F2937',
        sizePt: Math.max(8, this.baseSize - 1.5),
      });
      this.parts.push(`<w:p><w:pPr>${pPr}</w:pPr>${run}</w:p>`);
    });
    this.para('', { spaceAfterPt: 6 });
  }

  /** Labelled screenshot placeholder box (CS403P a-d). */
  screenshotBox(text: string): void {
    this.para(`${text}\n\n`, {
      bold: true,
      color: this.accent,
      shading: this.styles.tint,
      borderAll: this.accent,
      spaceBeforePt: 6,
      spaceAfterPt: 12,
    });
  }

  table(headers: string[], rows: Array<Array<string | number>>): void {
    const style = this.styles.tableStyle;
    const borderColor = style === 'plain' ? '9CA3AF' : this.accent;
    const border = (edge: string) =>
      `<w:${edge} w:val="single" w:sz="6" w:space="0" w:color="${borderColor}"/>`;
    const borders = `<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(border).join('')}</w:tblBorders>`;
    const headerFill = style === 'accent' ? this.accent : style === 'tint' ? this.styles.tint : '';
    const headerColor = style === 'accent' ? 'FFFFFF' : style === 'tint' ? this.accent : '1F2937';
    const columns = Math.max(headers.length, ...rows.map((row) => row.length), 1);
    const wide = columns >= 8;
    // Grid from the real content width (page minus margins), columns
    // weighted by their longest cell; widths sum exactly to content.
    const contentTwips = this.styles.contentWidthTwips;
    const weights = Array.from({ length: columns }, (_, i) => {
      const longest = Math.max(
        String(headers[i] ?? '').length,
        ...rows.map((row) => String(row[i] ?? '').length),
        2,
      );
      return Math.min(24, Math.max(2, longest));
    });
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    const colTwips = weights.map((w) => Math.max(60, Math.floor((contentTwips * w) / totalWeight)));
    colTwips[columns - 1] += contentTwips - colTwips.reduce((sum, w) => sum + w, 0);
    const fontSize = tableFontSizePt(this.baseSize, columns);
    const cell = (value: string | number, header: boolean, column: number): string => {
      const shading = header && headerFill
        ? `<w:shd w:val="clear" w:color="auto" w:fill="${headerFill}"/>`
        : '';
      const pad = wide ? 10 : 40;
      const pPr = `<w:pPr><w:spacing w:before="${pad}" w:after="${pad}"/></w:pPr>`;
      const run = this.run(this.clean(String(value)), {
        bold: header,
        color: header ? headerColor : undefined,
        sizePt: fontSize,
      });
      return `<w:tc><w:tcPr><w:tcW w:w="${colTwips[column]}" w:type="dxa"/>${shading}<w:vAlign w:val="center"/></w:tcPr><w:p>${pPr}${run}</w:p></w:tc>`;
    };
    const headerRow = headers.length
      ? `<w:tr><w:trPr><w:tblHeader w:val="true"/></w:trPr>${headers.map((h, i) => cell(h, true, i)).join('')}</w:tr>`
      : '';
    const bodyRows = rows
      .map((row) => `<w:tr>${Array.from({ length: columns }, (_, i) => cell(row[i] ?? '', false, i)).join('')}</w:tr>`)
      .join('');
    const grid = `<w:tblGrid>${colTwips.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`;
    // Wide tables: zero cell margins so every twip goes to the numbers.
    const cellMar = wide
      ? '<w:tblCellMar>' +
        ['top', 'left', 'bottom', 'right']
          .map((edge) => `<w:${edge} w:w="0" w:type="dxa"/>`)
          .join('') +
        '</w:tblCellMar>'
      : '';
    this.parts.push(
      `<w:tbl><w:tblPr><w:tblW w:w="${contentTwips}" w:type="dxa"/><w:tblLayout w:type="fixed"/>${borders}${cellMar}</w:tblPr>${grid}${headerRow}${bodyRows}</w:tbl>`,
    );
    this.para('', { spaceAfterPt: 6 });
  }

  markdown(markdown: string): void {
    const lines = markdown.split('\n');
    let bullets: string[] = [];
    let numbered: string[] = [];
    const flush = () => {
      if (bullets.length) this.list(bullets, false);
      if (numbered.length) this.list(numbered, true);
      bullets = [];
      numbered = [];
    };
    for (const rawLine of lines) {
      const line = rawLine.replace(/\*\*/g, '').trim();
      if (!line) {
        flush();
      } else if (/^[-*]\s+/.test(line)) {
        if (numbered.length) flush();
        bullets.push(line.replace(/^[-*]\s+/, ''));
      } else if (/^\d+[.)]\s+/.test(line)) {
        if (bullets.length) flush();
        numbered.push(line.replace(/^\d+[.)]\s+/, ''));
      } else {
        flush();
        this.para(line, { align: 'left' });
      }
    }
    flush();
  }

  section(section: AssignmentSection, titleOverride?: string): void {
    if (titleOverride !== '') this.heading(titleOverride ?? section.title, 2);
    for (const block of section.blocks ?? []) this.block(block);
    if (section.bodyMarkdown) this.markdown(section.bodyMarkdown);
    for (const table of section.tables ?? []) this.table(table.headers, table.rows);
  }

  private block(block: AssignmentBlock): void {
    switch (block.type) {
      case 'para':
        this.para(block.text, { align: 'left' });
        break;
      case 'list':
        this.list(block.items, Boolean(block.ordered));
        break;
      case 'table':
        this.table(block.headers, block.rows);
        break;
      case 'code':
        this.code(block.text);
        break;
      case 'image':
        this.para('[Class diagram image — paste your own UML-tool export here]', { align: 'center' });
        break;
      case 'image-placeholder':
        this.para(block.label, { align: 'center' });
        if (block.text) this.para(block.text, { align: 'left' });
        break;
      default:
        break;
    }
  }

  build(page: DocPageStyle, marginStyle: DocMarginStyle): string {
    // Page size in twentieths of a point (twips): A4 210x297mm, Letter 8.5x11in.
    const size = page === 'letter'
      ? '<w:pgSz w:w="12240" w:h="15840"/>'
      : '<w:pgSz w:w="11906" w:h="16838"/>';
    const margin = DOC_MARGIN_TWIPS[marginStyle] ?? DOC_MARGIN_TWIPS.normal;
    const border = this.styles.pageBorder;
    // Border inset respects the chosen margins: offset from the text
    // area by up to 18pt inside the margin (never a fixed page offset
    // that ignores narrow/wide margins). w:space is in points, max 31.
    const borderSpace = Math.max(6, Math.min(18, margin / 20 - 18));
    const pgBorders = border === 'none'
      ? ''
      : '<w:pgBorders w:offsetFrom="text">' +
        ['top', 'left', 'bottom', 'right']
          .map((edge) => `<w:${edge} w:val="${border}" w:sz="6" w:space="${Math.round(borderSpace)}" w:color="${esc(this.accent)}"/>`)
          .join('') +
        '</w:pgBorders>';
    const sectPr = `<w:sectPr>${size}<w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}" w:header="567" w:footer="567" w:gutter="0"/>${pgBorders}</w:sectPr>`;
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      `<w:body>${this.parts.join('')}${sectPr}</w:body></w:document>`
    );
  }
}

const CONTENT_TYPES =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
  '<Default Extension="xml" ContentType="application/xml"/>' +
  '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
  '</Types>';

const ROOT_RELS =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
  '</Relationships>';

/** Header/footer line text for a style (shared with the PDF builder). */
export function headerFooterLine(
  style: DocHeaderFooterStyle,
  subject: AssignmentSubject,
  studentName: string,
  vuid: string,
): string {
  switch (style) {
    case 'subject':
      return `${subject.code} ${subject.fullName} · Assignment No. ${subject.assignmentNo} · ${subject.semester}`;
    case 'student':
      return `${studentName} · ${vuid} · ${subject.code} Assignment ${subject.assignmentNo} (${subject.semester})`;
    case 'minimal':
    default:
      return `${subject.code} Assignment ${subject.assignmentNo}`;
  }
}

/**
 * Build the student's own DOCX: cover (chosen style/theme/font), then
 * straight to question sections and solution sections (no generic intro
 * sentence; standalone Conclusion included). No variant label, no warning
 * note, no checklist, and every exported string passes through
 * cleanExportText plus identity-placeholder substitution.
 */
export async function buildAssignmentDocx(
  subject: AssignmentSubject,
  options: AssignmentDocxOptions,
): Promise<Blob> {
  const theme = resolveTheme(options.theme);
  const font = resolveFont(options.font);
  const size = Math.min(16, Math.max(9, options.fontSize || 12));
  const studentName = options.name.trim() || '{{Student Name}}';
  const vuid = options.vuid.trim() || '{{VU ID}}';
  const marginStyle = options.marginStyle ?? 'normal';

  const pageWidthTwips = options.page === 'letter' ? 12240 : 11906;
  const doc = new DocumentBuilder(font.docx, size, theme.accent, {
    headingStyle: options.headingStyle ?? 'accent',
    tableStyle: options.tableStyle ?? 'accent',
    listStyle: options.listStyle ?? 'bullet',
    lineSpacing: options.lineSpacing ?? 'relaxed',
    paraSpacing: options.paraSpacing ?? 'normal',
    pageBorder: options.pageBorder ?? 'none',
    tint: theme.tint,
    codeTheme: options.codeTheme ?? 'light',
    codeLineNumbers: options.codeLineNumbers ?? false,
    editedTexts: new Set(options.editedTexts ?? []),
    contentWidthTwips: pageWidthTwips - 2 * (DOC_MARGIN_TWIPS[marginStyle] ?? DOC_MARGIN_TWIPS.normal),
  }, { name: options.name, vuid: options.vuid });

  // ---- Header line (first paragraph) -------------------------------------
  if (options.headerFooterStyle && options.headerFooterStyle !== 'minimal') {
    doc.para(headerFooterLine(options.headerFooterStyle, subject, studentName, vuid), {
      italic: true, color: theme.accent, sizePt: Math.max(9, size - 2),
      align: 'center', spaceAfterPt: 10,
    });
  }

  // ---- Cover -------------------------------------------------------------
  if (options.cover === 'banner') {
    doc.para(`${subject.code} — ${subject.fullName}`, {
      bold: true, color: 'FFFFFF', shading: theme.accent,
      sizePt: size + 8, align: 'center', spaceBeforePt: 18, spaceAfterPt: 0,
    });
    doc.para(`Assignment No. ${subject.assignmentNo} — ${subject.semester}`, {
      bold: true, color: 'FFFFFF', shading: theme.accent,
      sizePt: size + 3, align: 'center', spaceAfterPt: 18,
    });
  } else if (options.cover === 'minimal') {
    doc.para(`${subject.code} ${subject.fullName}`, {
      bold: true, color: theme.accent, sizePt: size + 7, spaceAfterPt: 2,
    });
    doc.para(`Assignment No. ${subject.assignmentNo} · ${subject.semester} · ${subject.marks} Marks`, {
      color: theme.accent, sizePt: size + 1, spaceAfterPt: 12,
    });
  } else {
    // classic centred cover
    doc.para('', { spaceAfterPt: 36 });
    doc.para(`${subject.code} — ${subject.fullName}`, {
      bold: true, color: theme.accent, sizePt: size + 9, align: 'center', spaceAfterPt: 8,
    });
    doc.para(`Assignment No. ${subject.assignmentNo}`, {
      bold: true, sizePt: size + 5, align: 'center', spaceAfterPt: 4,
    });
    doc.para(subject.semester, { sizePt: size + 2, align: 'center', spaceAfterPt: 16 });
  }

  doc.para(subject.subtitle, { italic: true, align: options.cover === 'minimal' ? 'left' : 'center', spaceAfterPt: 18 });
  doc.para(`Student Name: ${studentName}`, { bold: true, sizePt: size + 1, spaceAfterPt: 4 });
  doc.para(`VU ID: ${vuid}`, { bold: true, sizePt: size + 1, spaceAfterPt: 4 });
  const extraCoverLines = coverExtraLines(options);
  doc.para(`${subject.marks} Marks · Due ${subject.dueDateDisplay}`, {
    spaceAfterPt: extraCoverLines.length ? 4 : 14,
  });
  extraCoverLines.forEach((line, index) => {
    doc.para(line, { spaceAfterPt: index === extraCoverLines.length - 1 ? 14 : 2 });
  });

  const branchNote = cs301BranchNote(subject, options.vuid);
  if (branchNote) doc.para(branchNote, { italic: true, spaceAfterPt: 12 });

  // ---- Body (straight after cover; no generic intro sentence) ------------

  if (options.includeQuestion !== false) {
    doc.heading('Assignment Question', 1);
    for (const section of subject.questionSections) doc.section(section, /^assignment question/i.test(section.title.trim()) ? '' : undefined);
  }

  doc.heading('Solution', 1);
  const numbering = options.headingNumbering ?? 'numbered';
  const placeholders = screenshotPlaceholders(subject);
  let displayIndex = 0;
  let placeholdersDone = false;
  const emitPlaceholders = () => {
    if (!placeholders.length || placeholdersDone) return;
    placeholdersDone = true;
    doc.heading(applyHeadingNumbering('Screenshots', displayIndex, numbering), 2);
    displayIndex += 1;
    for (const box of placeholders) doc.screenshotBox(box.text);
  };
  for (const section of exportableSolutionSections(subject)) {
    // Screenshot boxes take the excluded student-steps section's place,
    // i.e. before a standalone Conclusion.
    if (isStandaloneConclusionTitle(section.title)) emitPlaceholders();
    doc.section(section, applyHeadingNumbering(section.title, displayIndex, numbering));
    displayIndex += 1;
  }
  emitPlaceholders();

  // ---- Footer line (last paragraph; 'minimal' means no footer) ----------
  if (options.headerFooterStyle !== 'minimal') doc.para(
    headerFooterLine(options.headerFooterStyle ?? 'subject', subject, studentName, vuid),
    {
      italic: true, sizePt: Math.max(9, size - 2), align: 'center', spaceBeforePt: 18,
    },
  );

  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  zip.file('[Content_Types].xml', CONTENT_TYPES);
  zip.file('_rels/.rels', ROOT_RELS);
  zip.file('word/document.xml', doc.build(options.page, marginStyle));
  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    compression: 'DEFLATE',
  });
}
