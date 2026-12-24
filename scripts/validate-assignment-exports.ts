// Validator for the assignments-studio variant-engine export layer.
// Run: npx tsx scripts/validate-assignment-exports.ts
// Sampled matrix per subject: dimension extremes + every value of every
// dimension varied from a seeded base + seeded selections from 5 fake
// VU IDs (>=24 DOCX combos/subject), plus 2 PDFs per subject.
// Asserts credentials, exact key answers, absence of warning wording,
// presence of Conclusion sections (preview=download), no unsubstituted placeholders, seed determinism/distinctness.

import JSZip from 'jszip';
import { ASSIGNMENTS } from '../src/data/assignments';
import type { AssignmentSubject } from '../src/data/assignments';
import { CS301_SAMPLE_CPP } from '../src/data/assignments/cs301Code';
import {
  DOC_COVER_STYLES,
  DOC_FONTS,
  DOC_FONT_SIZES,
  DOC_HEADER_FOOTER_STYLES,
  DOC_HEADING_STYLES,
  DOC_INTRO_STYLES,
  DOC_LIST_STYLES,
  DOC_MARGIN_STYLES,
  DOC_PAGE_STYLES,
  DOC_TABLE_STYLES,
  DOC_THEMES,
  VARIANT_COMBINATION_COUNT,
  buildAssignmentDocx,
  cleanExportText,
  optionsFromSelection,
  selectionFromSeed,
  variantCodeFromSelection,
} from '../src/utils/assignmentDocx';
import type { VariantSelection } from '../src/utils/assignmentDocx';
import { assignmentPdfTextLines, buildAssignmentPdf } from '../src/utils/assignmentPdf';

const TEST_NAME = 'Test Student';
const stripSsms = (t: string) => t.replace(/SQL\s+Server\s+Management\s+Studio/gi, 'SSMS');
const FORBIDDEN = /\b(sample|template|studio|mihora|identical)\b|zero\s+marks|following pages address|address the task set|requirements stated in the question|this document first restates|presents the required work/i;
const STANDALONE_CONCLUSION = /(^|\n)\s*(\d+\s*[.)]\s*)?conclusion\s*(\n|$)/i;
const NO_CONCLUSION_SUBJECTS = new Set(['CS601','CS614','CS625','CS403','CS504','CS605','CS636','ZOO513P','CS407','CS304','CS304P','CS406','CS508','CS521','CS205']);

/** Exact key answers that must survive every export, per subject. */
const KEY_ANSWERS: Record<string, string[]> = {
  CS614: ['D1', '10101010', '01000100', '00010001', '11011100', '00100011'],
  CS502: ['48', '220', 'Item 1', 'Item 3', 'Item 7', 'Item 8', 'Item 10'],
  CS601: ['AM', 'FM', 'PM', 'Wi-Fi', 'Bluetooth', '11011', 'Hamming distance = 4'],
  CS403P: ['Mariam Iqbal', '80000', 'Ayesha Khan', '72000', '66000'],
  CS202: ['Chicken Biryani','1125'], CS403: ['TotalEmployees','HighestSalary'], CS504: ['Citizen','Complaint','Department'], CS605: ['SQA'], CS636: ['evenNumbers'], ZOO513P: ['sparrows'],
  CS301: ['7 18 12 28 23 35', '7 18 35 28 23'],
  CS625: ['Certification', 'Licensing', 'Computer Hacking', 'Eavesdropping'],
  CS615: ['Incremental Model'],
  CS304: ['1500', '2400'], CS304P: ['33.85'], CS508: ['104'], CS407: ['ARP'],
  CS627: ['Masquerader', 'Misfeasor', 'Clandestine'], PAK522: ['Pakistan Movement'],
  CS406: ['Workshop'], CS521: ['Warehouse'], CS205: ['CyberChef'],
};

let passes = 0;
let failures = 0;
const failureMessages: string[] = [];

function check(condition: boolean, label: string): void {
  if (condition) {
    passes += 1;
  } else {
    failures += 1;
    if (failureMessages.length < 40) failureMessages.push(label);
  }
}

function normalise(text: string): string {
  return text.replace(/\s+/g, ' ');
}

function assertExportText(text: string, subject: AssignmentSubject, label: string): void {
  const flat = normalise(text);
  check(flat.includes(TEST_NAME), `${label}: student name missing`);
  check(flat.includes('BC240499001'), `${label}: VU ID missing`);
  check(!FORBIDDEN.test(stripSsms(text)), `${label}: forbidden wording leaked: ${text.match(FORBIDDEN)?.[0]}`);
  check(!/pre-submission checklist/i.test(text), `${label}: checklist leaked`);
  check(!/presentation variant/i.test(text), `${label}: variant line leaked`);
  check(!/\{\{|BC123456789|\[Your (Full )?Name\]|\[Your (VU )?Student ID\]/.test(text), `${label}: unsubstituted placeholder leaked`);
  if (NO_CONCLUSION_SUBJECTS.has(subject.code)) {
    check(!STANDALONE_CONCLUSION.test(text), `${label}: standalone Conclusion should not be in export`);
  }
  check((text.match(/Assignment Question/g) ?? []).length <= 1, `${label}: duplicate Assignment Question heading`);
  for (const answer of KEY_ANSWERS[subject.code] ?? []) {
    check(flat.includes(answer), `${label}: key answer missing: ${answer}`);
  }
}

/** Selections to exercise for one subject: extremes + full dimension sweep. */
function sampledSelections(subject: AssignmentSubject): VariantSelection[] {
  const variantCount = subject.variants.length || 15;
  const base = selectionFromSeed('BC240499001', variantCount);
  const seen = new Map<string, VariantSelection>();
  const add = (sel: VariantSelection) => seen.set(variantCodeFromSelection(sel), sel);

  add(base);
  // Dimension extremes: every dimension at first / last value.
  add({
    variantIndex: 0, themeId: DOC_THEMES[0].id, fontId: DOC_FONTS[0].id,
    fontSize: DOC_FONT_SIZES[0], page: DOC_PAGE_STYLES[0].id, cover: DOC_COVER_STYLES[0].id,
    headingStyle: DOC_HEADING_STYLES[0].id, tableStyle: DOC_TABLE_STYLES[0].id,
    marginStyle: DOC_MARGIN_STYLES[0].id, headerFooterStyle: DOC_HEADER_FOOTER_STYLES[0].id,
    listStyle: DOC_LIST_STYLES[0].id, introStyle: DOC_INTRO_STYLES[0].id,
  });
  add({
    variantIndex: variantCount - 1, themeId: DOC_THEMES.at(-1)!.id, fontId: DOC_FONTS.at(-1)!.id,
    fontSize: DOC_FONT_SIZES.at(-1)!, page: DOC_PAGE_STYLES.at(-1)!.id, cover: DOC_COVER_STYLES.at(-1)!.id,
    headingStyle: DOC_HEADING_STYLES.at(-1)!.id, tableStyle: DOC_TABLE_STYLES.at(-1)!.id,
    marginStyle: DOC_MARGIN_STYLES.at(-1)!.id, headerFooterStyle: DOC_HEADER_FOOTER_STYLES.at(-1)!.id,
    listStyle: DOC_LIST_STYLES.at(-1)!.id, introStyle: DOC_INTRO_STYLES.at(-1)!.id,
  });
  // Every value of every dimension, varied one at a time from the base.
  for (let i = 0; i < variantCount; i += 1) add({ ...base, variantIndex: i });
  for (const t of DOC_THEMES) add({ ...base, themeId: t.id });
  for (const f of DOC_FONTS) add({ ...base, fontId: f.id });
  for (const s of DOC_FONT_SIZES) add({ ...base, fontSize: s });
  for (const p of DOC_PAGE_STYLES) add({ ...base, page: p.id });
  for (const c of DOC_COVER_STYLES) add({ ...base, cover: c.id });
  for (const h of DOC_HEADING_STYLES) add({ ...base, headingStyle: h.id });
  for (const t of DOC_TABLE_STYLES) add({ ...base, tableStyle: t.id });
  for (const m of DOC_MARGIN_STYLES) add({ ...base, marginStyle: m.id });
  for (const h of DOC_HEADER_FOOTER_STYLES) add({ ...base, headerFooterStyle: h.id });
  for (const l of DOC_LIST_STYLES) add({ ...base, listStyle: l.id });
  for (const i of DOC_INTRO_STYLES) add({ ...base, introStyle: i.id });
  // Seeded selections from 5 fake VU IDs.
  for (const vuid of ['BC240400001', 'BC240400002', 'BC240411111', 'BC240499999', 'BC240455555']) {
    add(selectionFromSeed(vuid, variantCount));
  }
  return [...seen.values()];
}

async function docxText(blob: Blob): Promise<{ xml: string; text: string }> {
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const file = zip.file('word/document.xml');
  if (!file) throw new Error('word/document.xml missing from DOCX');
  const xml = await file.async('string');
  const text = xml
    .replace(/<\/w:p>/g, '\n')
    .replace(/<w:br\/>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
  return { xml, text };
}

async function pdfExtractedText(blob: Blob): Promise<string | null> {
  try {
    const { PDFParse } = await import('pdf-parse');
    const parser = new PDFParse({ data: new Uint8Array(await blob.arrayBuffer()) });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
  } catch {
    return null;
  }
}

async function main(): Promise<void> {
  console.log('Variant dimension math:');
  console.log(
    `  variants x ${DOC_THEMES.length} themes x ${DOC_FONTS.length} fonts x ` +
    `${DOC_FONT_SIZES.length} sizes x ${DOC_PAGE_STYLES.length} pages x ${DOC_COVER_STYLES.length} covers x ` +
    `${DOC_HEADING_STYLES.length} heading x ${DOC_TABLE_STYLES.length} table x ${DOC_MARGIN_STYLES.length} margin x ` +
    `${DOC_HEADER_FOOTER_STYLES.length} header/footer x ${DOC_LIST_STYLES.length} list x ` +
    `intro removed = ${VARIANT_COMBINATION_COUNT.toLocaleString('en-US')} combinations`,
  );
  check(VARIANT_COMBINATION_COUNT === 15 * 7 * 5 * 9 * 2 * 3 * 3 * 3 * 3 * 3 * 2,
    'VARIANT_COMBINATION_COUNT math');

  // Sanitizer unit checks.
  check(cleanExportText('This is a sample solution. Identical copies get zero marks.') === '',
    'sanitizer removes warning sentences');
  check(cleanExportText('The 8 sample entries are given.') === 'The 8 given entries are given.',
    'sanitizer neutralises sample');
  check(cleanExportText('Open SQL Server Management Studio (SSMS) and connect.')
    === 'Open SQL Server Management Studio (SSMS) and connect.', 'sanitizer keeps SSMS steps');
  check(cleanExportText('Zero marks if: late or copied.') === 'No credit if: late or copied.',
    'sanitizer keeps instructor rule');
  check(!FORBIDDEN.test(cleanExportText(CS301_SAMPLE_CPP)), 'sanitizer cleans C++ source');
  check(cleanExportText(CS301_SAMPLE_CPP).includes('insertJob'), 'sanitizer keeps C++ code');

  // Seed determinism + distinctness.
  const a = selectionFromSeed('BC240499001', 15);
  const b = selectionFromSeed('BC240499001', 15);
  check(JSON.stringify(a) === JSON.stringify(b), 'same seed -> same selection');
  check(variantCodeFromSelection(a) === variantCodeFromSelection(b), 'same seed -> same code');
  const codes = new Set<string>();
  for (let i = 1; i <= 100; i += 1) {
    codes.add(variantCodeFromSelection(selectionFromSeed(`BC2404${String(i).padStart(5, '0')}`, 15)));
  }
  console.log(`  100 distinct VU ID seeds -> ${codes.size} distinct variant codes`);
  check(codes.size >= 95, `seed distinctness too low: ${codes.size}/100`);

  let docxCount = 0;
  let pdfCount = 0;
  let pdfExtracted = 0;

  for (const subject of ASSIGNMENTS) {
    const selections = sampledSelections(subject);
    check(selections.length >= 24, `${subject.code}: only ${selections.length} sampled combos`);
    for (const sel of selections) {
      const options = optionsFromSelection(sel, {
        name: TEST_NAME,
        vuid: 'BC240499001',
        variant: subject.variants[sel.variantIndex] ?? `variant-${sel.variantIndex + 1}`,
      });
      const blob = await buildAssignmentDocx(subject, options);
      docxCount += 1;
      const { xml, text } = await docxText(blob);
      const label = `${subject.code} DOCX ${variantCodeFromSelection(sel)}`;
      assertExportText(text, subject, label);
      check(!FORBIDDEN.test(stripSsms(xml)), `${label}: forbidden wording in document.xml`);
      check(!text.includes(options.variant), `${label}: variant name leaked into file`);
      // Dimension visibility spot checks.
      const marginTwips = { narrow: 720, normal: 1134, wide: 1440 }[sel.marginStyle];
      check(xml.includes(`w:left="${marginTwips}"`), `${label}: margin ${sel.marginStyle} not applied`);
      if (sel.headingStyle === 'underlined') {
        check(xml.includes('<w:u w:val="single"/>'), `${label}: underlined headings not applied`);
      }
      if (sel.tableStyle === 'tint' && xml.includes('<w:tbl>')) {
        const tint = DOC_THEMES.find((t) => t.id === sel.themeId)!.tint;
        check(xml.includes(`w:fill="${tint}"`), `${label}: tint table header not applied`);
      }
      if (sel.tableStyle === 'plain' && xml.includes('<w:tbl>')) {
        check(xml.includes('w:color="9CA3AF"'), `${label}: plain table borders not applied`);
      }
    }

    // 2 PDFs per subject: seeded selection + opposite extreme.
    const pdfSelections = [
      selectionFromSeed('BC240499001', subject.variants.length || 15),
      sampledSelections(subject).at(-1)!,
    ];
    for (const [index, sel] of pdfSelections.entries()) {
      const options = {
        ...optionsFromSelection(sel, {
          name: TEST_NAME,
          vuid: 'BC240499001',
          variant: subject.variants[sel.variantIndex] ?? 'variant-1',
        }),
        ...(subject.code === 'CS301' ? { cppCode: CS301_SAMPLE_CPP } : {}),
      };
      const blob = await buildAssignmentPdf(subject, options);
      pdfCount += 1;
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const label = `${subject.code} PDF#${index + 1} ${variantCodeFromSelection(sel)}`;
      check(new TextDecoder().decode(bytes.slice(0, 4)) === '%PDF', `${label}: missing %PDF header`);
      check(bytes.length > 5000, `${label}: suspiciously small (${bytes.length} bytes)`);
      const lines = assignmentPdfTextLines(subject, options).join('\n');
      assertExportText(lines, subject, `${label} (fed lines)`);
      // jsPDF WinAnsi safety: no non-ASCII (garbled minus/dash/bullet) and
      // no stray quote standing in for a minus sign between numbers.
      check(!/[^\x09\x0a\x20-\x7e]/.test(lines), `${label}: non-ASCII character fed to PDF`);
      check(!/\d\s"\s\d/.test(lines), `${label}: stray quote replacing minus sign`);
      if (subject.code === 'CS301') {
        check(lines.includes('insertJob') && lines.includes('displayHeap'),
          `${label}: C++ code missing from PDF lines`);
      }
      const extracted = await pdfExtractedText(blob);
      if (extracted) {
        pdfExtracted += 1;
        assertExportText(extracted, subject, `${label} (extracted)`);
        if (subject.code === 'CS301') {
          check(normalise(extracted).includes('insertJob'), `${label}: C++ code missing in extracted text`);
        }
      }
    }
    console.log(`  ${subject.code}: ${selections.length} DOCX combos + 2 PDFs checked`);
  }

  // Editable preview: student edits (heading, paragraph, table cell) must
  // appear in DOCX + PDF exactly; the unedited original must not contain
  // them (reset restores original).
  {
    const base = ASSIGNMENTS.find((x) => x.code === 'CS502')!;
    const edited: AssignmentSubject = JSON.parse(JSON.stringify(base));
    edited.solutionSections[0].title = 'EDITEDHEADINGMARKER';
    const para = edited.solutionSections.flatMap((x) => x.blocks ?? []).find((b) => b.type === 'para') as { text: string };
    para.text = 'EDITEDPARAGRAPHMARKER in my own words.';
    const table = edited.solutionSections.flatMap((x) => x.blocks ?? []).find((b) => b.type === 'table') as { rows: Array<Array<string | number>> };
    table.rows[0][0] = 'EDITEDCELLMARKER';
    const sel = selectionFromSeed('BC240499001', base.variants.length || 15);
    const options = optionsFromSelection(sel, { name: TEST_NAME, vuid: 'BC240499001', variant: base.variants[0] });
    const { text } = await docxText(await buildAssignmentDocx(edited, options));
    for (const m of ['EDITEDHEADINGMARKER', 'EDITEDPARAGRAPHMARKER', 'EDITEDCELLMARKER']) {
      check(text.includes(m), `edited preview: ${m} missing from DOCX`);
    }
    const lines = assignmentPdfTextLines(edited, options).join('\n');
    for (const m of ['EDITEDHEADINGMARKER', 'EDITEDPARAGRAPHMARKER', 'EDITEDCELLMARKER']) {
      check(lines.includes(m), `edited preview: ${m} missing from PDF lines`);
    }
    const { text: originalText } = await docxText(await buildAssignmentDocx(base, options));
    check(!originalText.includes('EDITEDPARAGRAPHMARKER'), 'reset: original unexpectedly contains edit marker');
    console.log('  editable-preview export checks done');
  }

  // Identity everywhere: entered name+ID on cover, header/footer, inner
  // mentions, SQL row (CS403P), cpp VUID (CS301); no placeholder remains.
  for (const subject of ASSIGNMENTS) {
    const sel = selectionFromSeed('BC240499001', subject.variants.length || 15);
    const options = { ...optionsFromSelection(sel, { name: TEST_NAME, vuid: 'BC240499001', variant: subject.variants[0] }), ...(subject.code === 'CS301' ? { cppCode: CS301_SAMPLE_CPP.split('BC123456789').join('BC240499001') } : {}) };
    const { text } = await docxText(await buildAssignmentDocx(subject, options));
    const nameCount = text.split(TEST_NAME).length - 1;
    const idCount = text.split('BC240499001').length - 1;
    console.log(`  identity ${subject.code}: name x${nameCount}, VU ID x${idCount} in DOCX`);
    check(nameCount >= 2, `${subject.code}: name not on cover+elsewhere (${nameCount})`);
    check(idCount >= 2, `${subject.code}: VU ID not on cover+elsewhere (${idCount})`);
    check(!/\{\{|BC123456789|Student Name\}|VU ID\}/.test(text), `${subject.code}: placeholder identity remains`);
    if (subject.code === 'CS403P') check(text.includes('99001') || text.includes('9001'), 'CS403P: student EmployeeID row missing');
    const lines = assignmentPdfTextLines(subject, options).join('\n');
    check(lines.includes(TEST_NAME) && lines.includes('BC240499001'), `${subject.code}: identity missing in PDF`);
  }

  console.log(`\nDOCX built: ${docxCount}, PDF built: ${pdfCount} (text extracted from ${pdfExtracted})`);
  console.log(`PASS ${passes} / FAIL ${failures}`);
  if (failureMessages.length) {
    console.log('First failures:');
    for (const message of failureMessages) console.log(`  - ${message}`);
  }
  if (failures > 0) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
