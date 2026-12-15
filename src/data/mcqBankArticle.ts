/**
 * VU MCQs Bank article — single source of truth for /vu-mcqs-bank.
 * Imported by the React page (src/pages/McqBankArticlePage.tsx), the
 * runtime SEO manager and the prerender script, so the article text,
 * FAQ schema and no-JS HTML can never drift apart.
 * Numbers are verified site facts only (15 Dec 2026): Demo Exam
 * 269,224 MCQs / 435 subjects; site packs 161,090 MCQs / 975 packs;
 * midterm reviews 1,842+. Do not invent figures here.
 */

export const MCQ_BANK_TITLE =
  'VU MCQs Bank — 269,224 Solved MCQs, Demo Exam & 7-Day Plan | MIHORA VU';
export const MCQ_BANK_DESCRIPTION =
  'The complete Virtual University MCQs Bank explained: 269,224 MCQs across 435 subjects, a timed VUTES-style Demo Exam, Full Practice and Instant Feedback modes, midterm vs finalterm coverage, per-subject links and a 7-day preparation plan. Free, no sign-up.';

export interface McqBankSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export const MCQ_BANK_SECTIONS: McqBankSection[] = [
  {
    id: 'what-is',
    heading: 'What is the VU MCQs Bank?',
    paragraphs: [
      'The VU MCQs Bank on MIHORA VU is a free, subject-wise collection of 269,224 multiple-choice questions covering 435 Virtual University subjects. Instead of downloading scattered PDF files and guessing which questions matter, you open your subject, choose Midterm or Finalterm, and start practising immediately in your browser — on phone or laptop, with no sign-up and no payment.',
      'Most MCQ files circulating on WhatsApp and random websites are old, duplicated, or mixed with the wrong term. This bank is organised the way your paper is organised: every subject has its own pool, split into a midterm half and a finalterm half, so the questions you practise are the questions your upcoming paper can actually ask. Alongside the interactive bank, the site also holds 975 solved packs (161,090 MCQs) in the Prep Hub for students who prefer reading solved packs before testing themselves.',
    ],
  },
  {
    id: 'three-modes',
    heading: 'Three ways to practise: Demo Exam, Full Practice and Instant Feedback',
    paragraphs: [
      'One bank, three training modes — because revision, endurance and exam simulation are different skills, and each one needs a different tool.',
    ],
    bullets: [
      'Demo Exam — the real-paper simulation. A timed paper of 28 MCQs in 28 minutes, presented in screens modelled on the actual VUTES exam software: login screen, conduct instructions, summary palette, Save and Flag, and a results review at the end. This is the mode to use in the final days before your paper, when pressure handling matters as much as knowledge.',
      'Full Practice — the complete pool, untimed. Every MCQ available for your subject and term, not a 28-question sample. Use it early in your preparation to cover the whole syllabus systematically and find your weak topics before they find you in the exam hall.',
      'Instant Feedback — tap an answer and immediately see whether it is right or wrong, with no countdown running. This is the fastest way to learn from mistakes while revising, because the correction lands while the question is still fresh in your mind.',
    ],
  },
  {
    id: 'midterm-finalterm',
    heading: 'Midterm MCQs vs Finalterm MCQs: what actually changes?',
    paragraphs: [
      'Virtual University splits most courses into two halves. The midterm paper is drawn from roughly the first half of the course, and the finalterm paper covers the full course with weight on the second half. Practising finalterm questions before your midterm wastes your scarcest resource — time — on material that cannot appear yet.',
      'That is why every subject in the bank has a Mid/Final toggle. Before midterms, keep it on Midterm and your pool stays focused on the first-half lectures. After midterms, switch to Finalterm and the pool expands to the complete course. The same subject, the same bank — but always the right half at the right time.',
    ],
  },
  {
    id: 'per-subject-links',
    heading: 'Direct links for every subject',
    paragraphs: [
      'Every one of the 435 subjects has its own direct demo-exam link in the pattern /mcqs/<code>-midterm — for example, CS201 students can bookmark their subject and land straight in the exam room with the subject already selected. Share your subject link in your class group and nobody has to search, scroll or guess. A matching -finalterm link exists for the finalterm pool.',
      'Popular starting points are listed below this article: computer science, mathematics, English, management and general-education subjects that thousands of VU students sit every semester.',
    ],
  },
  {
    id: 'seven-day-plan',
    heading: 'The 7-day MCQ preparation plan',
    paragraphs: [
      'Seven days is enough to convert a shaky subject into a safe one, if the days are spent in the right order. This is the sequence the bank was designed around:',
    ],
    bullets: [
      'Days 1–2 — Cover: work through Full Practice for your subject and term. Do not memorise; mark every topic where you guess. Your wrong answers are a map of exactly what to revise.',
      'Days 3–4 — Correct: switch to Instant Feedback and re-attack the weak topics. Read the handout pages for those topics only — targeted reading beats re-reading the whole course.',
      'Day 5 — Check the paper pattern: read the latest midterm reviews for your subject to see what the current paper actually emphasised, then adjust your revision list.',
      'Days 6–7 — Simulate: sit at least two timed Demo Exams per subject per day, in one sitting, phone on silent. Review every flagged and wrong question afterwards. By paper day, the VUTES screens, the palette and the clock should feel boring — boring is good.',
    ],
  },
  {
    id: 'how-to-use',
    heading: 'How to start in under a minute',
    paragraphs: [
      'Open the Demo Exam, pick your subject from the list (or use your direct subject link), confirm the Mid/Final toggle matches your upcoming paper, and choose a mode. In Demo Exam mode you will see the same style of login and instruction screens as the real exam software, then your 28 questions with a running clock. Answer, flag the doubtful ones, check the summary palette before finishing, and study the results review — the review is where the marks are.',
      'Your progress and streaks are tracked on the dashboard so returning students can see improvement across attempts. Nothing to install, although the site can be added to your phone home screen like an app for one-tap access during exam week.',
    ],
  },
  {
    id: 'beyond-mcqs',
    heading: 'MCQs are half the paper — prepare the other half too',
    paragraphs: [
      'Objective questions carry a large share of your marks, but subjective questions decide the grade boundary. Pair this bank with the solved subjective packs in the Prep Hub, the current midterm reviews written by students who just sat the paper, and the VU Student Handbook for rules, grading and exam-day procedures. Students who combine MCQ speed with subjective structure consistently outperform students who only drill one half.',
      'And before you pay full price for any software or subscription this semester, check the Student Offers directory — hundreds of verified student discounts collected in one place.',
    ],
  },
];

export const MCQ_BANK_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: 'How many MCQs are in the VU MCQs Bank?',
    answer:
      'The interactive bank holds 269,224 MCQs across 435 Virtual University subjects, split into midterm and finalterm pools. The site additionally holds 975 solved packs with 161,090 MCQs in the Prep Hub.',
  },
  {
    question: 'Is the VU MCQs Bank free?',
    answer:
      'Yes. The Demo Exam, Full Practice and Instant Feedback modes are completely free with no sign-up. Open your subject and start practising.',
  },
  {
    question: 'What is the difference between Demo Exam and Full Practice?',
    answer:
      'Demo Exam is a timed simulation: 28 MCQs in 28 minutes in VUTES-style screens with a summary palette and results review. Full Practice is untimed and contains every MCQ for your subject and term, for complete syllabus coverage.',
  },
  {
    question: 'How do I practise only midterm MCQs?',
    answer:
      'Keep the Mid/Final toggle on Midterm, or use your direct subject link in the pattern /mcqs/<code>-midterm. The pool then stays limited to roughly the first half of the course, matching the midterm paper.',
  },
  {
    question: 'Can I practise on my phone?',
    answer:
      'Yes. The exam room is designed separately for phone screens with large tap targets and a compact progress bar, and the site can be installed to your home screen like an app.',
  },
  {
    question: 'Do these MCQs repeat in the real VU paper?',
    answer:
      'Virtual University papers draw heavily from the course question pools, and repeated questions are common across semesters. No bank can guarantee exact questions, which is why the bank trains you on the full pool and the real exam format instead of promising a leaked paper.',
  },
];

/** Popular subjects with verified direct demo links (/mcqs/<code>-midterm). */
export const MCQ_BANK_POPULAR_SUBJECTS: Array<{ code: string; label: string }> = [
  { code: 'cs101', label: 'CS101 — Introduction to Computing' },
  { code: 'cs201', label: 'CS201 — Introduction to Programming' },
  { code: 'cs301', label: 'CS301 — Data Structures' },
  { code: 'cs401', label: 'CS401 — Computer Architecture' },
  { code: 'cs403', label: 'CS403 — Database Management Systems' },
  { code: 'cs604', label: 'CS604 — Operating Systems' },
  { code: 'cs610', label: 'CS610 — Computer Networks' },
  { code: 'eng101', label: 'ENG101 — English Comprehension' },
  { code: 'mth101', label: 'MTH101 — Calculus and Analytical Geometry' },
  { code: 'mth202', label: 'MTH202 — Discrete Mathematics' },
  { code: 'mgt101', label: 'MGT101 — Financial Accounting' },
  { code: 'mgt211', label: 'MGT211 — Introduction to Business' },
  { code: 'eco401', label: 'ECO401 — Introduction to Economics' },
  { code: 'sta301', label: 'STA301 — Statistics and Probability' },
  { code: 'acc501', label: 'ACC501 — Business Finance' },
  { code: 'pak301', label: 'PAK301 — Pakistan Studies' },
  { code: 'isl201', label: 'ISL201 — Islamic Studies' },
  { code: 'psy101', label: 'PSY101 — Introduction to Psychology' },
];

export function buildMcqBankFaqJsonLd(): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': 'https://study.mihora.tech/vu-mcqs-bank#faqs',
    mainEntity: MCQ_BANK_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function buildMcqBankArticleJsonLd(): Record<string, unknown> {
  return {
    '@type': 'Article',
    '@id': 'https://study.mihora.tech/vu-mcqs-bank#article',
    headline: 'VU MCQs Bank — 269,224 Solved MCQs, Demo Exam and 7-Day Preparation Plan',
    description: MCQ_BANK_DESCRIPTION,
    inLanguage: 'en-PK',
    author: { '@type': 'Organization', name: 'MIHORA VU', url: 'https://study.mihora.tech/' },
    publisher: { '@type': 'Organization', name: 'MIHORA VU', url: 'https://study.mihora.tech/' },
    mainEntityOfPage: 'https://study.mihora.tech/vu-mcqs-bank',
    about: 'Virtual University MCQs Bank and Demo Exam',
  };
}
