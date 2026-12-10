import { jsPDF } from 'jspdf';
import type { MidtermMcqItem, MidtermSubjectiveItem } from '../types/midterm';

export interface SimulatorData {
  courseCode: string;
  courseTitle: string;
  schemeName: string;
  passingThreshold: number; // 40 or 50
  quizzes: { total: number; obtained: number; weight: number };
  assignments: { total: number; obtained: number; weight: number };
  gdb: { total: number; obtained: number; weight: number };
  midterm: { total: number; obtained: number; weight: number };
  finalTerm: { total: number; weight: number };
  earnedWeightedPercent: number;
  firstHalfObtainedPercent: number; // % of first half collective
  firstHalfPassed: boolean;
  finalWeightPercent: number;
  simulatedFinalMarks?: number;
  simulatedTotalPercent?: number;
  simulatedGrade?: string;
  simulatedGpa?: number;
  gradeTargets: Array<{
    grade: string;
    label: string;
    minPercent: number;
    gpa: number;
    requiredFinalPercent: number;
    requiredFinalRawMarks: number;
    status: 'attainable' | 'moderate' | 'challenging' | 'impossible';
  }>;
}

export function generatePassingReportPDF(data: SimulatorData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // 1. Executive Top Header Banner (Deep Navy Gradient representation)
  doc.setFillColor(11, 25, 44); // #0B192C deep navy
  doc.rect(0, 0, pageWidth, 32, 'F');

  // Cyan & Gold Accent Lines
  doc.setFillColor(37, 99, 235); // Blue-600
  doc.rect(0, 32, pageWidth, 1.5, 'F');
  doc.setFillColor(217, 119, 6); // Amber-600 gold accent
  doc.rect(pageWidth * 0.7, 32, pageWidth * 0.3, 1.5, 'F');

  // Header Title & Branding
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('MIHORA TECH ACADEMIC INTELLIGENCE LAB', margin, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text('Virtual University of Pakistan — Official Examination & Grade Feasibility Report', margin, 18);

  const reportId = `VU-SIM-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(147, 197, 253); // blue-300
  doc.text(`REPORT ID: ${reportId}   ·   DATE: ${dateStr}   ·   PORTAL: study.mihora.tech`, margin, 24);

  // Official Evaluation Badge (Top Right)
  doc.setFillColor(30, 41, 59);
  doc.roundedRect(pageWidth - margin - 45, 7, 45, 18, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(226, 232, 240);
  doc.text('ACADEMIC AUDIT', pageWidth - margin - 37, 13);
  doc.setFontSize(9);
  doc.setTextColor(52, 211, 153); // emerald-400
  doc.text('VERIFIED LOGIC', pageWidth - margin - 40, 20);

  let currentY = 40;

  // 2. Course Meta Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, currentY, contentWidth, 23, 2, 2, 'FD');

  // Left accent bar
  doc.setFillColor(37, 99, 235);
  doc.rect(margin, currentY, 3, 23, 'F');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`${data.courseCode} — ${data.courseTitle}`, margin + 7, currentY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Grading Policy: ${data.schemeName}`, margin + 7, currentY + 14);
  doc.text(`Final Term Total: ${data.finalTerm.total} Marks (${data.finalTerm.weight}% Weightage)`, margin + 7, currentY + 19);

  doc.text(`Passing Criteria: ${data.passingThreshold}% Course Aggregate + 20% Component Rule`, margin + 95, currentY + 14);
  doc.text(`Target Minimum Grade: ${data.passingThreshold === 40 ? 'E/D (40% Floor)' : 'D Grade (50% Standard)'}`, margin + 95, currentY + 19);

  currentY += 28;

  // 3. Two-Half Evaluation Compliance Box
  doc.setFillColor(data.firstHalfPassed ? 240 : 254, data.firstHalfPassed ? 253 : 242, data.firstHalfPassed ? 244 : 242);
  doc.setDrawColor(data.firstHalfPassed ? 187 : 254, data.firstHalfPassed ? 247 : 202, data.firstHalfPassed ? 208 : 202);
  doc.roundedRect(margin, currentY, contentWidth, 18, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(data.firstHalfPassed ? 22 : 153, data.firstHalfPassed ? 101 : 27, data.firstHalfPassed ? 52 : 27);
  doc.text(
    data.firstHalfPassed
      ? '✓ OFFICIAL VU TWO-HALF EVALUATION: FIRST-HALF REQUIREMENT MET'
      : '⚠ OFFICIAL VU TWO-HALF EVALUATION: FIRST-HALF REQUIREMENT AT RISK',
    margin + 6,
    currentY + 6
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `First Half Sessional Score: ${data.firstHalfObtainedPercent.toFixed(1)}% (VU requirement is >= 20% collective sessional marks). Final Term requires at least 20% (${Math.ceil(data.finalTerm.total * 0.2)} / ${data.finalTerm.total} marks).`,
    margin + 6,
    currentY + 12
  );

  currentY += 23;

  // 4. Sessional Assessment Breakdown Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('I. Sessional Assessment & Midterm Breakdown', margin, currentY);

  currentY += 4;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, currentY, contentWidth, 6.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text('COMPONENT', margin + 4, currentY + 4.5);
  doc.text('OBTAINED', margin + 65, currentY + 4.5);
  doc.text('TOTAL', margin + 95, currentY + 4.5);
  doc.text('WEIGHT (%)', margin + 125, currentY + 4.5);
  doc.text('WEIGHTED CONTRIBUTION', margin + 152, currentY + 4.5);

  currentY += 6.5;

  const rows = [
    {
      name: 'Quizzes (Cumulative)',
      ob: data.quizzes.obtained,
      tot: data.quizzes.total,
      weight: data.quizzes.weight,
      contrib: (data.quizzes.obtained / (data.quizzes.total || 1)) * data.quizzes.weight
    },
    {
      name: 'Assignments (Cumulative)',
      ob: data.assignments.obtained,
      tot: data.assignments.total,
      weight: data.assignments.weight,
      contrib: (data.assignments.obtained / (data.assignments.total || 1)) * data.assignments.weight
    },
    {
      name: 'Graded Discussion Board (GDB)',
      ob: data.gdb.obtained,
      tot: data.gdb.total,
      weight: data.gdb.weight,
      contrib: (data.gdb.obtained / (data.gdb.total || 1)) * data.gdb.weight
    },
    {
      name: 'Midterm Examination',
      ob: data.midterm.obtained,
      tot: data.midterm.total,
      weight: data.midterm.weight,
      contrib: (data.midterm.obtained / (data.midterm.total || 1)) * data.midterm.weight
    }
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);

  rows.forEach((r, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, currentY, contentWidth, 6, 'F');
    }
    doc.setTextColor(30, 41, 59);
    doc.text(r.name, margin + 4, currentY + 4.2);
    doc.text(r.ob.toString(), margin + 65, currentY + 4.2);
    doc.text(r.tot.toString(), margin + 95, currentY + 4.2);
    doc.text(`${r.weight}%`, margin + 125, currentY + 4.2);
    doc.text(`${r.contrib.toFixed(2)}%`, margin + 152, currentY + 4.2);
    currentY += 6;
  });

  // Total Sessional Summary Bar
  doc.setFillColor(224, 231, 255);
  doc.rect(margin, currentY, contentWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 58, 138);
  doc.text('TOTAL SESSIONAL MARKS SECURED IN HAND:', margin + 4, currentY + 4.8);
  doc.text(`${data.earnedWeightedPercent.toFixed(2)}% (out of ${100 - data.finalWeightPercent}% available)`, margin + 142, currentY + 4.8);

  currentY += 13;

  // 5. Target Grade Matrix Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('II. Required Final Term Exam Scores For Every Grade Tier', margin, currentY);

  currentY += 4;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, currentY, contentWidth, 6.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text('TARGET GRADE', margin + 4, currentY + 4.5);
  doc.text('GPA', margin + 45, currentY + 4.5);
  doc.text('MIN AGGREGATE', margin + 65, currentY + 4.5);
  doc.text(`REQUIRED MARKS (/${data.finalTerm.total})`, margin + 100, currentY + 4.5);
  doc.text('FINAL EXAM %', margin + 140, currentY + 4.5);
  doc.text('FEASIBILITY', margin + 165, currentY + 4.5);

  currentY += 6.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);

  data.gradeTargets.forEach((tgt, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, currentY, contentWidth, 5.8, 'F');
    }

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(tgt.grade, margin + 4, currentY + 4);

    doc.setFont('helvetica', 'normal');
    doc.text(tgt.gpa.toFixed(2), margin + 45, currentY + 4);
    doc.text(`${tgt.minPercent}%`, margin + 65, currentY + 4);

    if (tgt.status === 'impossible') {
      doc.setTextColor(185, 28, 28);
      doc.text('Exceeds 100%', margin + 100, currentY + 4);
      doc.text('N/A', margin + 140, currentY + 4);
      doc.text('Unattainable', margin + 165, currentY + 4);
    } else {
      doc.setTextColor(15, 23, 42);
      doc.text(`${tgt.requiredFinalRawMarks} / ${data.finalTerm.total}`, margin + 100, currentY + 4);
      doc.text(`${tgt.requiredFinalPercent.toFixed(1)}%`, margin + 140, currentY + 4);

      if (tgt.status === 'attainable') {
        doc.setTextColor(16, 122, 60);
        doc.text('Highly Attainable', margin + 165, currentY + 4);
      } else if (tgt.status === 'moderate') {
        doc.setTextColor(29, 78, 216);
        doc.text('Moderate Effort', margin + 165, currentY + 4);
      } else {
        doc.setTextColor(180, 83, 9);
        doc.text('High Focus Target', margin + 165, currentY + 4);
      }
    }

    currentY += 5.8;
  });

  currentY += 8;

  // 6. Official VU Regulations Notice Box
  doc.setFillColor(254, 252, 232); // amber-50
  doc.setDrawColor(254, 240, 138); // amber-200
  doc.roundedRect(margin, currentY, contentWidth, 23, 1.5, 1.5, 'FD');

  doc.setTextColor(146, 64, 14); // amber-800
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('OFFICIAL VIRTUAL UNIVERSITY ACADEMIC POLICIES & REGULATIONS:', margin + 4, currentY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(120, 53, 15);
  doc.text('1. Two-Half Rule: Students must secure >= 20% marks in the First Half (Sessional) and >= 20% in the Final Term exam.', margin + 4, currentY + 10.5);
  doc.text('2. Course Passing Aggregate: Minimum overall score must be 40% (Conditional Pass/Floor) or 50% (Standard D Grade).', margin + 4, currentY + 15);
  doc.text('3. Missed Exams: Unattended Midterms receive 0 marks unless rescheduled through official VULMS procedures.', margin + 4, currentY + 19.5);

  currentY += 29;

  // 7. Executive Verification & Signature Block
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, currentY, contentWidth, 16, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text('ACADEMIC VERIFICATION & DATA INTEGRITY DISCLOSURE', margin + 5, currentY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  doc.text('Calculated using authentic Virtual University assessment weighting logic and client-side verifiable mathematical formulas.', margin + 5, currentY + 10);
  doc.text('Issued by MIHORA TECH (www.mihora.tech) · Access full course study handouts at study.mihora.tech', margin + 5, currentY + 13.5);

  // Digital Stamp Box
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.4);
  doc.roundedRect(pageWidth - margin - 42, currentY + 2.5, 38, 11, 1, 1, 'D');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.setTextColor(37, 99, 235);
  doc.text('OFFICIALLY AUDITED', pageWidth - margin - 38, currentY + 6.5);
  doc.setFontSize(5.5);
  doc.setTextColor(71, 85, 105);
  doc.text('SECURE · ZERO-LEAK', pageWidth - margin - 38, currentY + 10.5);

  currentY += 21;

  // Bottom Line & Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, pageHeight - 10, pageWidth - margin, pageHeight - 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('MIHORA STUDY LIBRARY · Pakistan\'s Premier Academic Resource Archive for Distance Learning', margin, pageHeight - 6);
  doc.text('Official System Audit · Page 1 of 1', pageWidth - margin - 38, pageHeight - 6);

  // Save PDF
  const filename = `VU_${data.courseCode}_Official_Exam_Passing_Report.pdf`;
  doc.save(filename);
}

export interface MidtermNotesInput {
  dataKey: string;
  courseCode: string;
  courseTitle: string;
  headerTitle: string;
  subtitle: string;
  kind: 'mcqs' | 'subjective';
  /** Exam term. Absent = midterm (all legacy packs). */
  term?: 'midterm' | 'finalterm';
  topicFilter: string | null;
  pageUrl?: string;
  mcqs?: MidtermMcqItem[];
  subjective?: MidtermSubjectiveItem[];
}

// jsPDF's built-in helvetica only covers WinAnsi Latin-1, so map the
// punctuation our data actually contains to ASCII equivalents. The words
// themselves are never changed — only the glyph used to draw them.
const PDF_TEXT_REPLACEMENTS: Array<[RegExp, string]> = [
  [/[\u2018\u2019]/g, "'"],
  [/[\u201C\u201D]/g, '"'],
  [/[\u2013\u2014]/g, '-'],
  [/\u2026/g, '...'],
  [/\u2022/g, '-'],
  [/\u00D7/g, 'x'],
  [/\u00F7/g, '/'],
  [/\u00B1/g, '+/-'],
  [/\u2264/g, '<='],
  [/\u2265/g, '>='],
  [/\u2192/g, '->'],
  [/\u00B2/g, '2'],
  [/\u00B3/g, '3'],
  [/\u00B0/g, 'deg'],
  [/\u25A0/g, '#'],
  [/\u00A0/g, ' ']
];

function pdfSafeText(value: string): string {
  let out = value;
  for (const [pattern, replacement] of PDF_TEXT_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  // Drop any remaining non-WinAnsi character rather than printing a blank box.
  return out.replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

const MCQ_LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];

// Links printed on every midterm-notes PDF. The website link, the WhatsApp
// channel link and the WhatsApp number are all clickable in the PDF —
// jsPDF textWithLink makes them open in the reader's browser / WhatsApp.
const SITE_URL = 'https://study.mihora.tech';
const SITE_LABEL = 'study.mihora.tech';
const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029Vb83G6IDJ6GttVZeEA3A';
const WHATSAPP_NUMBER_DISPLAY = '+92 329 7115355';
const WHATSAPP_CHAT_URL = 'https://wa.me/923297115355';

// The REAL Mihora Tech logo, rasterized at runtime from the site's own
// /logo-white.svg (jsPDF cannot embed SVG). The FULL 600×600 artwork is used
// — the 3D "M" mark, the constellation and the MIHORA / TECH wordmark —
// never a crop, never a redraw. Cached after the first load; any failure
// returns null and the header falls back to text only — the download must
// never fail because of the logo.
let realLogoCache: string | null | undefined;
async function loadRealLogo(): Promise<string | null> {
  if (realLogoCache !== undefined) return realLogoCache;
  try {
    const res = await fetch('/logo-white.svg');
    if (!res.ok) throw new Error('logo fetch failed');
    const svgText = (await res.text()).replace('width="100%" height="100%"', 'width="600" height="600"');
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('logo image failed'));
        image.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 600;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no canvas');
      ctx.drawImage(img, 0, 0, 600, 600);
      realLogoCache = canvas.toDataURL('image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    realLogoCache = null;
  }
  return realLogoCache;
}

/**
 * A proper reading serif (Source Serif 4, regular + bold) for the question
 * and answer text, fetched at generation time from the Google Fonts CDN.
 * The TTF files are CORS-open (Access-Control-Allow-Origin: *) and ~190 KB
 * per weight, verified 30 Nov 2026. The bytes are cached after the first
 * load; registration on each jsPDF document happens in
 * generateMidtermNotesPDF. On ANY failure this returns null and the PDF
 * falls back silently to helvetica — the download must never fail because
 * of the font.
 */
const SERIF_FONT_URLS = {
  normal: 'https://fonts.gstatic.com/s/sourceserif4/v15/vEFy2_tTDB4M7-auWDN0ahZJW3IX2ih5nk3AucvUHf6OAVIJmeUDygwjihdqrhw.ttf',
  bold: 'https://fonts.gstatic.com/s/sourceserif4/v15/vEFy2_tTDB4M7-auWDN0ahZJW3IX2ih5nk3AucvUHf6OAVIJmeUDygwjivBtrhw.ttf'
};

let serifFontDataCache: { normal: string; bold: string } | null | undefined;
async function loadReadingFontData(): Promise<{ normal: string; bold: string } | null> {
  if (serifFontDataCache !== undefined) return serifFontDataCache;
  try {
    const toBase64 = async (res: Response): Promise<string> => {
      const bytes = new Uint8Array(await res.arrayBuffer());
      let binary = '';
      const CHUNK = 0x8000;
      for (let i = 0; i < bytes.length; i += CHUNK) {
        binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + CHUNK)));
      }
      return btoa(binary);
    };
    const [normalRes, boldRes] = await Promise.all([fetch(SERIF_FONT_URLS.normal), fetch(SERIF_FONT_URLS.bold)]);
    if (!normalRes.ok || !boldRes.ok) throw new Error('font fetch failed');
    serifFontDataCache = { normal: await toBase64(normalRes), bold: await toBase64(boldRes) };
  } catch {
    serifFontDataCache = null;
  }
  return serifFontDataCache;
}

// A stalled font fetch must never hang the download: give up after 8s and
// let this PDF fall back to helvetica (the bytes may still land in the cache
// for the next download).
function withFontTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([promise, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);
}
/**
 * Build the midterm notes as a PDF and download it straight to the visitor's
 * PC (doc.save triggers a plain file download). This replaced window.print(),
 * which opened the Windows print dialog instead of giving the visitor a file.
 * Questions and answers are rendered verbatim from the data — only the layout
 * and the correct-answer marker are presentation.
 *
 * A proper branded file: the real Mihora Tech logo in the header, clickable
 * links to the website and the WhatsApp channel, the WhatsApp number in the
 * Stay Connected card, question chips, a highlighted correct answer, shaded
 * answer boxes, and a footer with page numbers on every page.
 *
 * Reading typography: question and answer text is set in the Source Serif 4
 * reading font at ~1.5 leading when it loads (helvetica fallback otherwise),
 * with a hairline rule between questions and the correct answer on a green
 * band with a bold label.
 */
export async function generateMidtermNotesPDF(input: MidtermNotesInput): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 16;
  let pageNumber = 1;
  let currentY = 0;
  // Logo and reading font load in parallel; either may fail without
  // affecting the other or the download.
  const [realLogo, serifFonts] = await Promise.all([
    loadRealLogo(),
    withFontTimeout(loadReadingFontData(), 8000)
  ]);
  // Register the reading serif on this document only when both weights
  // loaded cleanly — any failure falls back silently to helvetica.
  let bodyFontLoaded = false;
  if (serifFonts) {
    try {
      doc.addFileToVFS('SourceSerif4-Regular.ttf', serifFonts.normal);
      doc.addFileToVFS('SourceSerif4-Bold.ttf', serifFonts.bold);
      doc.addFont('SourceSerif4-Regular.ttf', 'SourceSerif', 'normal');
      doc.addFont('SourceSerif4-Bold.ttf', 'SourceSerif', 'bold');
      bodyFontLoaded = true;
    } catch {
      bodyFontLoaded = false;
    }
  }
  // Question and answer text: the reading serif when it loaded, helvetica
  // otherwise. Headings, cover, chips and footer always stay helvetica.
  const bodyFont = (style: 'normal' | 'bold') => {
    if (bodyFontLoaded) doc.setFont('SourceSerif', style);
    else doc.setFont('helvetica', style);
  };
  // Reading typography: ~1.5 leading (10.5pt questions on a 5.6mm line,
  // 10pt body on a 5.3mm line), and a clear gap between questions — the
  // hairline separator sits in the middle of it.
  const Q_FONT_SIZE = 10.5;
  const Q_LINE = 5.6;
  const BODY_FONT_SIZE = 10;
  const BODY_LINE = 5.3;
  const Q_GAP = 4.5;
  const generatedDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  // Placeholder the footer prints as "Page N of M" — jsPDF replaces it with
  // the real total just before saving (see putTotalPages at the end).
  const TOTAL_PAGES = '{total_pages}';

  // A clickable link: blue text + a thin underline, exactly like the web.
  const drawLink = (text: string, x: number, y: number, url: string, size = 9, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(147, 197, 253);
    doc.textWithLink(text, x, y, { url });
    doc.setDrawColor(147, 197, 253);
    doc.setLineWidth(0.2);
    doc.line(x, y + 0.8, x + doc.getTextWidth(text), y + 0.8);
  };

  const drawFooter = () => {
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.textWithLink(SITE_LABEL, margin, pageHeight - 8, { url: SITE_URL });
    doc.textWithLink('WhatsApp Channel', pageWidth / 2, pageHeight - 8, { url: WHATSAPP_CHANNEL_URL, align: 'center' });
    doc.setTextColor(100, 116, 139);
    doc.text(`Page ${pageNumber} of ${TOTAL_PAGES}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  };

  // Slim branded strip on continuation pages.
  const drawPageHeader = () => {
    doc.setFillColor(11, 25, 44);
    doc.rect(0, 0, pageWidth, 11, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text('MIHORA TECH', margin, 7.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(147, 197, 253);
    doc.text(input.courseCode, pageWidth - margin, 7.5, { align: 'right' });
    currentY = 17;
  };

  const newPage = () => {
    doc.addPage();
    pageNumber += 1;
    drawPageHeader();
    drawFooter();
  };

  // How many wrapped lines a string needs at the current font, without drawing.
  const countLines = (text: string, width: number) =>
    doc.splitTextToSize(pdfSafeText(text), width).length;

  const ensureSpace = (height: number) => {
    if (currentY + height > bottomLimit) newPage();
  };


  const items = input.kind === 'mcqs' ? input.mcqs ?? [] : input.subjective ?? [];
  const countLine = `${items.length} ${input.kind === 'mcqs' ? 'multiple-choice questions' : 'solved subjective questions'}${input.topicFilter ? `  ·  Topic: ${input.topicFilter}` : ''}`;

  // COVER PAGE — a full navy cover so the file opens like a premium
  // publication, not a printout. No header/footer chrome on the cover; the
  // notes themselves start on page 2 with the usual band + title card.
  // A vertical navy gradient, faked with thin horizontal bands (jsPDF has
  // no gradient fill): deep navy at the top, a touch lighter toward the
  // bottom so the page feels lit rather than flat.
  const GRADIENT_BANDS = 24;
  const bandHeight = pageHeight / GRADIENT_BANDS;
  for (let i = 0; i < GRADIENT_BANDS; i++) {
    const t = i / (GRADIENT_BANDS - 1);
    doc.setFillColor(
      Math.round(11 + (26 - 11) * t),
      Math.round(25 + (43 - 25) * t),
      Math.round(44 + (71 - 44) * t)
    );
    doc.rect(0, i * bandHeight, pageWidth, bandHeight + 0.2, 'F');
  }
  // Decorative geometry, drawn under the frame: two thin gold rings
  // drifting off the top-right corner and a dotted arc rising from the
  // bottom-left.
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.6);
  doc.circle(pageWidth + 12, 6, 40, 'D');
  doc.setDrawColor(120, 105, 70);
  doc.setLineWidth(0.35);
  doc.circle(pageWidth + 12, 6, 52, 'D');
  // Dotted arc, bottom-left: dots on a circle centred on the corner itself.
  doc.setFillColor(217, 119, 6);
  for (let a = -85; a <= -31; a += 9) {
    const rad = (a * Math.PI) / 180;
    const dx = 10 + 55 * Math.cos(rad);
    const dy = 297 + 55 * Math.sin(rad);
    doc.circle(dx, dy, 0.8, 'F');
  }
  // Double frame: outer gold, inner hairline slate.
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.5);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20, 'D');
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.25);
  doc.rect(13.5, 13.5, pageWidth - 27, pageHeight - 27, 'D');
  const coverLogoSize = 58;
  if (realLogo) {
    doc.addImage(realLogo, 'PNG', (pageWidth - coverLogoSize) / 2, 34, coverLogoSize, coverLogoSize);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(255, 255, 255);
    doc.text('MIHORA TECH', pageWidth / 2, 68, { align: 'center' });
  }
  // Gold rule under the logo.
  doc.setFillColor(217, 119, 6);
  doc.rect((pageWidth - 40) / 2, 102, 40, 1, 'F');
  // Tracked-out eyebrow, then the course code as the hero — huge and
  // white — with the course title in gold beneath it.
  const drawTracked = (text: string, y: number, size: number, tracking: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(252, 211, 77);
    const chars = [...text];
    const widths = chars.map((c) => doc.getTextWidth(c));
    const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
    let x = (pageWidth - total) / 2;
    for (let i = 0; i < chars.length; i++) {
      doc.text(chars[i], x, y);
      x += widths[i] + tracking;
    }
  };
  const termLabel = input.term === 'finalterm' ? 'Finalterm' : 'Midterm';
  drawTracked(`${termLabel.toUpperCase()} STUDY NOTES`, 118, 10, 1.4);
  // Hero course code; shrink only if a code is unusually long.
  let heroSize = 38;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(heroSize);
  const heroWidth = doc.getTextWidth(input.courseCode);
  if (heroWidth > contentWidth - 20) {
    heroSize = Math.max(26, Math.floor((heroSize * (contentWidth - 20)) / heroWidth));
    doc.setFontSize(heroSize);
  }
  doc.setTextColor(255, 255, 255);
  doc.text(input.courseCode, pageWidth / 2, 140, { align: 'center' });
  let coverY = 152;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(252, 211, 77);
  for (const line of doc.splitTextToSize(pdfSafeText(input.courseTitle), contentWidth - 30)) {
    doc.text(line, pageWidth / 2, coverY, { align: 'center' });
    coverY += 6.5;
  }
  coverY += 5;
  // "Solved Past Papers · Midterm" pill under the course line.
  const badgeText = `Solved Past Papers · ${termLabel}`;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  const badgeWidth = doc.getTextWidth(pdfSafeText(badgeText)) + 12;
  const badgeX = (pageWidth - badgeWidth) / 2;
  doc.setFillColor(30, 41, 59);
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.4);
  doc.roundedRect(badgeX, coverY, badgeWidth, 7, 3.5, 3.5, 'FD');
  doc.setTextColor(252, 211, 77);
  doc.text(pdfSafeText(badgeText), pageWidth / 2, coverY + 4.8, { align: 'center' });
  coverY += 7 + 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(203, 213, 225);
  for (const line of doc.splitTextToSize(pdfSafeText(input.subtitle), contentWidth - 30)) {
    doc.text(line, pageWidth / 2, coverY, { align: 'center' });
    coverY += 5.5;
  }
  coverY += 10;
  // A slim gold hairline sets the count block apart, like a chapter mark.
  doc.setFillColor(217, 119, 6);
  doc.rect((pageWidth - 40) / 2, coverY, 40, 0.5, 'F');
  coverY += 16;
  // The question count as a large gold figure, with the label beneath it.
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(30);
  doc.setTextColor(252, 211, 77);
  doc.text(String(items.length), pageWidth / 2, coverY, { align: 'center' });
  coverY += 9;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(147, 197, 253);
  doc.text(pdfSafeText(input.kind === 'mcqs' ? 'multiple-choice questions' : 'solved subjective questions'), pageWidth / 2, coverY, { align: 'center' });
  coverY += 6;
  if (input.topicFilter) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text(pdfSafeText(`Topic: ${input.topicFilter}`), pageWidth / 2, coverY, { align: 'center' });
    coverY += 6;
  }
  // One inviting line under the count, then the quiet bottom block.
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10.5);
  doc.setTextColor(203, 213, 225);
  doc.text(pdfSafeText('Solved past papers — ready to revise.'), pageWidth / 2, coverY, { align: 'center' });
  // Bottom block, fixed positions so it always sits cleanly above the frame.
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated on ${generatedDate}`, pageWidth / 2, 242, { align: 'center' });
  // Thin gold divider above the links.
  doc.setFillColor(217, 119, 6);
  doc.rect((pageWidth - 40) / 2, 250, 40, 0.6, 'F');
  // Centered clickable links on the cover.
  let coverLinkY = 259;
  const coverLink = (text: string, url: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    const linkWidth = doc.getTextWidth(text);
    drawLink(text, (pageWidth - linkWidth) / 2, coverLinkY, url, 10, true);
    coverLinkY += 7;
  };
  coverLink(SITE_LABEL, SITE_URL);
  coverLink('WhatsApp Channel', WHATSAPP_CHANNEL_URL);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('MIHORA TECH', pageWidth / 2, 282, { align: 'center' });

  // Notes start on page 2.
  doc.addPage();
  pageNumber = 2;

  // First-page header: navy band with the REAL Mihora Tech logo (full artwork
  // — M mark + constellation + MIHORA / TECH wordmark), the tagline, and the
  // clickable website link beside it. No separate text wordmark: the logo
  // already carries it.
  doc.setFillColor(11, 25, 44);
  doc.rect(0, 0, pageWidth, 40, 'F');
  const logoSize = 28;
  if (realLogo) doc.addImage(realLogo, 'PNG', margin, 6, logoSize, logoSize);
  const headTextX = realLogo ? margin + logoSize + 6 : margin;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('Virtual University of Pakistan', headTextX, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`${termLabel} Study Notes  ·  Solved Past Papers`, headTextX, 21.5);
  drawLink(SITE_LABEL, headTextX, 28, SITE_URL, 9, true);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated on ${generatedDate}`, headTextX, 34);
  // Blue + gold accent lines under the band, matching the site's report style.
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 40, pageWidth, 1, 'F');
  doc.setFillColor(217, 119, 6);
  doc.rect(pageWidth * 0.7, 40, pageWidth * 0.3, 1, 'F');
  currentY = 48;
  drawFooter();

  // Notes title block — a card with a blue accent bar.
  const pageUrl = input.pageUrl ?? SITE_URL;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const titleLines = doc.splitTextToSize(pdfSafeText(input.headerTitle), contentWidth - 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const courseLines = doc.splitTextToSize(pdfSafeText(`${input.courseCode}  —  ${input.courseTitle}`), contentWidth - 14);
  doc.setFontSize(9);
  const subtitleLines = doc.splitTextToSize(pdfSafeText(input.subtitle), contentWidth - 14);
  const cardHeight =
    5 + titleLines.length * 6 + 1 + courseLines.length * 5 + 1 + subtitleLines.length * 4.5 + 1 + 4.5 + 1 + 4.5 + 5;
  ensureSpace(cardHeight + 4);
  const cardY = currentY;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, cardY, contentWidth, cardHeight, 2, 2, 'FD');
  doc.setFillColor(37, 99, 235);
  doc.rect(margin, cardY, 3, cardHeight, 'F');
  let ty = cardY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(11, 25, 44);
  for (const line of titleLines) {
    doc.text(line, margin + 7, ty);
    ty += 6;
  }
  ty += 1;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  for (const line of courseLines) {
    doc.text(line, margin + 7, ty);
    ty += 5;
  }
  ty += 1;
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  for (const line of subtitleLines) {
    doc.text(line, margin + 7, ty);
    ty += 4.5;
  }
  ty += 1;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 64, 175);
  doc.text(pdfSafeText(countLine), margin + 7, ty);
  ty += 5.5;
  // The page these notes came from — a clickable link that opens the website.
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const sourceLabel = 'View this page online:  ';
  doc.text(sourceLabel, margin + 7, ty);
  const linkX = margin + 7 + doc.getTextWidth(sourceLabel);
  drawLink(pageUrl, linkX, ty, pageUrl, 8.5);
  currentY = cardY + cardHeight + 5;

  // One small line for first-time readers (MCQs only): how to spot the
  // correct answer.
  if (input.kind === 'mcqs' && items.length > 0) {
    ensureSpace(7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Correct answers are shown on a green band.', margin, currentY);
    currentY += 6;
  }

  // Section heading for the questions.
  const sectionTitle = input.kind === 'mcqs' ? 'Multiple Choice Questions' : 'Subjective Questions';
  ensureSpace(10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(11, 25, 44);
  doc.text(sectionTitle, margin, currentY);
  currentY += 2;
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.6);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  // Short gold segment over the blue rule, matching the header accent.
  doc.setFillColor(217, 119, 6);
  doc.rect(margin, currentY - 0.5, 30, 1, 'F');
  currentY += 5;

  // A small navy chip with the question number, drawn before the question text.
  const drawQuestionChip = (number: number) => {
    const label = `Q${number}`;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    const chipWidth = doc.getTextWidth(label) + 4;
    doc.setFillColor(11, 25, 44);
    doc.roundedRect(margin, currentY - 3.8, chipWidth, 5.5, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(label, margin + 2, currentY + 0.2);
    return chipWidth + 3;
  };

  if (input.kind === 'mcqs') {
    for (const [idx, item] of (input.mcqs ?? []).entries()) {
      // Measure the whole block first so a question never splits across pages.
      bodyFont('bold');
      doc.setFontSize(Q_FONT_SIZE);
      const qLines = countLines(item.question, contentWidth - 16);
      bodyFont('normal');
      doc.setFontSize(BODY_FONT_SIZE);
      let optLines = 0;
      item.options.forEach((option, optIdx) => {
        optLines += countLines(`${MCQ_LETTERS[optIdx] ?? String(optIdx + 1)}) ${option}`, contentWidth - 16);
      });
      let correctLines = 0;
      let correctPrefix = '';
      let correctText = '';
      if (item.correctIndex !== null && item.options[item.correctIndex] !== undefined) {
        bodyFont('bold');
        correctPrefix = `Correct answer: ${MCQ_LETTERS[item.correctIndex]}) `;
        correctText = item.options[item.correctIndex];
        correctLines = countLines(correctPrefix + correctText, contentWidth - 6);
      }
      const pageBefore = pageNumber;
      ensureSpace(qLines * Q_LINE + optLines * BODY_LINE + (correctLines ? correctLines * BODY_LINE + 3.5 : 0) + Q_GAP);
      // Hairline separator between questions, in the middle of the gap —
      // only when this question continues on the same page as the previous
      // one, never at the top of a new page.
      if (idx > 0 && pageNumber === pageBefore) {
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.25);
        doc.line(margin, currentY - Q_GAP / 2, pageWidth - margin, currentY - Q_GAP / 2);
      }

      const textX = margin + drawQuestionChip(item.number);
      bodyFont('bold');
      doc.setFontSize(Q_FONT_SIZE);
      doc.setTextColor(15, 23, 42);
      for (const line of doc.splitTextToSize(pdfSafeText(item.question), contentWidth - (textX - margin))) {
        if (currentY + Q_LINE > bottomLimit) newPage();
        doc.text(line, textX, currentY);
        currentY += Q_LINE;
      }
      bodyFont('normal');
      doc.setFontSize(BODY_FONT_SIZE);
      doc.setTextColor(51, 65, 85);
      item.options.forEach((option, optIdx) => {
        for (const line of doc.splitTextToSize(pdfSafeText(`${MCQ_LETTERS[optIdx] ?? String(optIdx + 1)}) ${option}`), contentWidth - (textX - margin))) {
          if (currentY + BODY_LINE > bottomLimit) newPage();
          doc.text(line, textX, currentY);
          currentY += BODY_LINE;
        }
      });
      if (correctLines > 0 && item.correctIndex !== null && item.options[item.correctIndex] !== undefined) {
        // Highlighted correct answer on a soft green band, with a thin
        // darker-green left border. The "Correct answer:" label and the
        // option letter are bold; the answer text itself is regular weight
        // so it reads easily.
        const bandHeight = correctLines * BODY_LINE + 2;
        doc.setFillColor(220, 252, 231);
        doc.roundedRect(margin, currentY - 1, contentWidth, bandHeight, 1.5, 1.5, 'F');
        doc.setFillColor(34, 197, 94);
        doc.rect(margin, currentY - 1 + 1.5, 1, bandHeight - 3, 'F');
        const fullLines = doc.splitTextToSize(pdfSafeText(correctPrefix + correctText), contentWidth - 6);
        let lineY = currentY + 3.2;
        fullLines.forEach((line: string, lineIdx: number) => {
          if (lineIdx === 0) {
            bodyFont('bold');
            doc.setFontSize(BODY_FONT_SIZE);
            const prefixWidth = doc.getTextWidth(pdfSafeText(correctPrefix));
            doc.setTextColor(21, 101, 52);
            doc.text(pdfSafeText(correctPrefix), margin + 3, lineY);
            bodyFont('normal');
            doc.setFontSize(BODY_FONT_SIZE);
            doc.setTextColor(21, 101, 52);
            doc.text(line.slice(correctPrefix.length), margin + 3 + prefixWidth, lineY);
          } else {
            bodyFont('normal');
            doc.setFontSize(BODY_FONT_SIZE);
            doc.setTextColor(21, 101, 52);
            doc.text(line, margin + 3, lineY);
          }
          lineY += BODY_LINE;
        });
        currentY += correctLines * BODY_LINE + 2;
      }
      currentY += Q_GAP;
    }
  } else {
    for (const [idx, item] of (input.subjective ?? []).entries()) {
      bodyFont('bold');
      doc.setFontSize(Q_FONT_SIZE);
      const marks = item.marks ? ` (${item.marks})` : '';
      const qLines = countLines(`${item.question}${marks}`, contentWidth - 16);
      bodyFont('normal');
      doc.setFontSize(BODY_FONT_SIZE);
      const answer = item.answer.trim() ? item.answer : 'Answer not available for this question yet.';
      const answerLines = doc.splitTextToSize(pdfSafeText(answer), contentWidth - 6);
      const pageBefore = pageNumber;
      ensureSpace(qLines * Q_LINE + BODY_LINE + (answerLines.length * BODY_LINE + 4) + Q_GAP);
      // Hairline separator between questions — only when this question
      // continues on the same page as the previous one.
      if (idx > 0 && pageNumber === pageBefore) {
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.25);
        doc.line(margin, currentY - Q_GAP / 2, pageWidth - margin, currentY - Q_GAP / 2);
      }

      const textX = margin + drawQuestionChip(item.number);
      bodyFont('bold');
      doc.setFontSize(Q_FONT_SIZE);
      doc.setTextColor(15, 23, 42);
      for (const line of doc.splitTextToSize(pdfSafeText(`${item.question}${marks}`), contentWidth - (textX - margin))) {
        if (currentY + Q_LINE > bottomLimit) newPage();
        doc.text(line, textX, currentY);
        currentY += Q_LINE;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(BODY_FONT_SIZE);
      doc.setTextColor(30, 64, 175);
      doc.text('Answer:', textX, currentY);
      currentY += BODY_LINE;
      // The answer sits in a shaded box.
      const boxHeight = answerLines.length * BODY_LINE + 4;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, currentY - 1, contentWidth, boxHeight, 1.5, 1.5, 'FD');
      bodyFont('normal');
      doc.setFontSize(BODY_FONT_SIZE);
      doc.setTextColor(51, 65, 85);
      let ay = currentY + 3.2;
      for (const line of answerLines) {
        doc.text(line, margin + 3, ay);
        ay += BODY_LINE;
      }
      currentY += boxHeight + Q_GAP;
    }
  }

  // Stay Connected — the closing card with the website, the WhatsApp channel
  // and the WhatsApp number. The number sits in special text: bold, gold,
  // and clickable straight into a WhatsApp chat.
  const stayCardHeight = 38;
  ensureSpace(stayCardHeight + 4);
  const stayCardY = currentY;
  doc.setFillColor(11, 25, 44);
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, stayCardY, contentWidth, stayCardHeight, 2, 2, 'FD');
  doc.setFillColor(217, 119, 6);
  doc.rect(margin, stayCardY, contentWidth, 1.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('STAY CONNECTED', margin + 6, stayCardY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const contactLines: Array<{ label: string; value: string; url: string; valueBold?: boolean; valueColor?: [number, number, number] }> = [
    { label: 'Website:', value: SITE_LABEL, url: SITE_URL },
    { label: 'WhatsApp Channel:', value: 'Join the MIHORA TECH channel', url: WHATSAPP_CHANNEL_URL },
    { label: 'WhatsApp:', value: WHATSAPP_NUMBER_DISPLAY, url: WHATSAPP_CHAT_URL, valueBold: true, valueColor: [252, 211, 77] }
  ];
  let cy = stayCardY + 16;
  for (const row of contactLines) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(203, 213, 225);
    doc.text(row.label, margin + 6, cy);
    const valueX = margin + 6 + doc.getTextWidth(row.label) + 3;
    doc.setFont('helvetica', row.valueBold ? 'bold' : 'normal');
    doc.setTextColor(...(row.valueColor ?? [147, 197, 253]));
    doc.textWithLink(row.value, valueX, cy, { url: row.url });
    doc.setDrawColor(...(row.valueColor ?? [147, 197, 253]));
    doc.setLineWidth(0.2);
    doc.line(valueX, cy + 0.8, valueX + doc.getTextWidth(row.value), cy + 0.8);
    cy += 7;
  }
  currentY = stayCardY + stayCardHeight + 4;

  // Fill in the real total in every "Page N of M" footer, then save.
  doc.putTotalPages(TOTAL_PAGES);
  doc.save(`${input.dataKey}.pdf`);
}
