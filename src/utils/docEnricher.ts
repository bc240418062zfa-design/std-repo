import { Course, Resource } from '../types';
import coursesData from '../data/courses.json';
import { cleanDocumentDisplayTitle, getDocSlug } from './docSlug';

// File-grounded /doc/* metadata (21 Dec 2026).
//
// Every fact shown on a doc page must come from the file record itself:
// its name, course code, format, type, tags, and a contributor named in
// the filename. The previous version generated a generic 8-module
// "syllabus roadmap" per faculty (pointers/memory/OOP for every CS file,
// Lectures 1–45, invented page counts and exam weightages) that was
// identical across unrelated subjects and contradicted the actual files.
// That template is removed: no invented modules, lecture ranges, page
// counts, topics, or weightages. Where the filename itself states a
// lecture/week range, that exact range is surfaced; otherwise nothing
// about coverage is claimed beyond the file's own type/tags.

export interface EnrichedDocMetadata {
  displayName: string;
  courseCode: string;
  courseTitle: string;
  faculty: string;
  format: string;
  type: string;
  typeLabel: string;
  termScope: string;
  contributor: string | null;
  canonicalUrl: string;
  fileFacts: string[];
  targetKeywords: string[];
  examTips: string;
  overviewSummary: string;
  syllabusHighlights: string[];
  faqs: Array<{ question: string; answer: string }>;
}

const KNOWN_CONTRIBUTORS: Array<{ match: RegExp; name: string }> = [
  { match: /moaaz/i, name: 'Moaaz Siddhu' },
  { match: /waqar(\s*sidd?hu)?/i, name: 'Waqar Siddhu' },
  { match: /team\s*hadi|hadi/i, name: 'Team Hadi' },
  { match: /rana(\s*abubakar)?/i, name: 'Rana Abubakar Khan' },
  { match: /mehwish/i, name: 'Miss Mehwish' },
  { match: /zaman/i, name: 'Muhammad Zaman' },
  { match: /sulman/i, name: 'Sulman Ali' },
  { match: /arshad|zainab/i, name: 'Zainab Arshad' },
  { match: /amina/i, name: 'Amina Zee' },
  { match: /kainat/i, name: 'Kainat Alvi' },
  { match: /vuanswer/i, name: 'VUAnswer' },
  { match: /vupapers/i, name: 'VUPapers' },
  { match: /vulmshelp/i, name: 'VULMSHelp' },
  { match: /virtualustaad/i, name: 'Virtual Ustaad' },
  { match: /jiya(\s*ali)?/i, name: 'Jiya Ali' },
  { match: /mishi/i, name: 'Innocent Mishi' }
];

const COURSES_BY_CODE = new Map<string, Course>();
for (const c of coursesData as Course[]) {
  COURSES_BY_CODE.set(c.code.toUpperCase(), c);
}

// Lecture/week range explicitly stated in the filename, e.g.
// "Lecture 1 to 22", "Lectures 23-45", "Week 1-15", "Lec 1_22".
// Returns null when the filename states no range — never guessed.
function statedLectureRange(name: string): string | null {
  const m = name.match(
    /\b(lectures?|lecs?|weeks?)\s*\.?\s*(\d{1,2})\s*(?:to|-|–|_|&|and)\s*(\d{1,2})\b/i
  );
  if (!m) return null;
  const unit = /^week/i.test(m[1]) ? 'Weeks' : 'Lectures';
  return `${unit} ${m[2]} to ${m[3]} (as stated in the file name)`;
}

export function enrichDocumentMetadata(resource: Resource): EnrichedDocMetadata {
  const code = (resource.course || 'VU').toUpperCase();
  const courseMatch = COURSES_BY_CODE.get(code);
  const courseTitle = courseMatch ? courseMatch.title : `${code} Academic Course`;
  const faculty = courseMatch ? courseMatch.faculty : 'Virtual University Academic Division';
  const rawDisplayName = cleanDocumentDisplayTitle(resource.name);
  const stem = rawDisplayName.replace(/\.[a-z0-9]+$/i, '').trim();
  const weakName = stem.length < 8 || !/[a-z]/i.test(stem) || new RegExp(`^${code}[-_ ]?\\d*$`, 'i').test(stem);
  const displayName = weakName ? `${code} Study Resource – ${courseTitle}` : rawDisplayName;
  const format = (resource.format || 'PDF').toUpperCase();
  const type = (resource.type || 'OTHER').toUpperCase();
  const slug = getDocSlug(resource.rlh);
  const canonicalUrl = `https://study.mihora.tech/doc/${slug}`;
  const tags = (resource.tags || []).map((t) => t.toUpperCase());

  let contributor: string | null = null;
  for (const c of KNOWN_CONTRIBUTORS) {
    if (c.match.test(resource.name)) {
      contributor = c.name;
      break;
    }
  }

  const nameLower = resource.name.toLowerCase();
  const isMid = type === 'MIDTERM' || tags.includes('MIDTERM') || /\bmid/.test(nameLower);
  const isFinal =
    type === 'FINALTERM' || tags.includes('FINALTERM') || nameLower.includes('final');
  const isHandout = type === 'HANDOUT' || nameLower.includes('handout');
  const isQuiz = type === 'QUIZ' || nameLower.includes('quiz');
  const isAssignment = type === 'ASSIGNMENT' || nameLower.includes('assignment');
  const lectureRange = statedLectureRange(resource.name);

  // Coverage label grounded in the file's own type/tags/name only.
  let termScope = 'Study Resource';
  if (isMid && isFinal) {
    termScope = 'Midterm & Final-Term';
  } else if (isMid) {
    termScope = 'Midterm';
  } else if (isFinal) {
    termScope = 'Final-Term';
  } else if (isHandout) {
    termScope = 'Course Handouts';
  } else if (isQuiz) {
    termScope = 'Quizzes';
  } else if (isAssignment) {
    termScope = 'Assignment / GDB';
  }
  if (lectureRange) {
    termScope = `${termScope} · ${lectureRange}`;
  }

  let typeLabel = 'Study Resource';
  if (isMid && isFinal) {
    typeLabel = 'Midterm & Final-Term File';
  } else if (isMid) {
    typeLabel = 'Midterm File';
  } else if (isFinal) {
    typeLabel = 'Final-Term File';
  } else if (isHandout) {
    typeLabel = 'Lecture Handouts';
  } else if (isQuiz) {
    typeLabel = 'Quiz File';
  } else if (type === 'MCQFILE') {
    typeLabel = 'MCQs File';
  } else if (isAssignment) {
    typeLabel = 'Assignment / GDB File';
  }

  const examTips =
    `Use this file together with the official ${code} handouts, and practise ` +
    `the same topics in the MIHORA VU MCQs Studio. Under Virtual University ` +
    `regulations you must score at least 20% in the first half (quizzes, ` +
    `assignments, GDBs and midterm combined) and independently at least 20% ` +
    `in the final-term exam paper to pass ${code}.`;

  // Facts about THIS file only — nothing templated per faculty.
  const fileFacts: string[] = [
    `Subject: ${code} – ${courseTitle}`,
    `Faculty: ${faculty}`,
    `File: ${displayName}`,
    `Format: ${format}`,
    `Category: ${typeLabel}`,
    `Coverage: ${termScope}`
  ];
  if (contributor) {
    fileFacts.push(`Compiled by: ${contributor} (named in the file name)`);
  }
  if (tags.length > 0) {
    fileFacts.push(`Tags: ${tags.join(', ')}`);
  }
  fileFacts.push('Free preview and download on MIHORA VU, no sign-up needed');

  const targetKeywords: string[] = [
    `${code.toLowerCase()} past papers`,
    `${code.toLowerCase()} solved past papers`,
    `${code.toLowerCase()} handouts pdf`,
    `${code.toLowerCase()} ${format.toLowerCase()}`,
    `${code.toLowerCase()} ${type.toLowerCase()}`,
    `${code.toLowerCase()} midterm solved papers`,
    `${code.toLowerCase()} final term solved papers`,
    `${code.toLowerCase()} mcqs bank`,
    `${code.toLowerCase()} virtual university`,
    `mihora ${code.toLowerCase()}`,
    displayName.toLowerCase()
  ];
  if (contributor) {
    targetKeywords.push(`${code.toLowerCase()} past papers by ${contributor.toLowerCase()}`);
    targetKeywords.push(`${code.toLowerCase()} ${contributor.toLowerCase()}`);
  }

  const contributorMention = contributor ? ` compiled by ${contributor}` : '';
  const overviewSummary =
    `${displayName} is a ${format} ${typeLabel.toLowerCase()}${contributorMention} ` +
    `for ${code} – ${courseTitle} (${faculty}) at Virtual University, ` +
    `covering ${termScope.toLowerCase()}. Preview it in your browser or download ` +
    `it free from the MIHORA VU Study Library, no sign-up needed.`;

  const syllabusHighlights: string[] = [...fileFacts];

  const faqs = [
    {
      question: `Where can I download ${displayName} for free?`,
      answer: `You can preview and download "${displayName}" (${code} ${format}) directly from the MIHORA VU Study Library (https://study.mihora.tech/doc/${slug}) with free downloads and no registration.`
    },
    {
      question: `What is this ${code} file?`,
      answer: `It is a ${format} ${typeLabel.toLowerCase()}${contributorMention} for ${code} – ${courseTitle}, covering ${termScope.toLowerCase()}. The file name is "${displayName}".`
    },
    {
      question: `What is the passing criteria for ${code} under the VU 20% Two-Half Rule?`,
      answer: `Under official Virtual University regulations, students must score at least 20% in the First Half (Quizzes, Assignments, GDBs, and Midterm combined) AND independently at least 20% in the Final-Term examination paper. Scoring under 20% in the final exam results in an automatic F grade regardless of earlier marks.`
    },
    {
      question: `How can I practice ${code} MCQs with a timed exam simulator?`,
      answer: `Visit MIHORA VU's Interactive MCQs Studio at https://study.mihora.tech/vu-mcqs-bank to practice ${code} objective questions with a timed exam countdown and instant answer checking.`
    }
  ];

  return {
    displayName,
    courseCode: code,
    courseTitle,
    faculty,
    format,
    type,
    typeLabel,
    termScope,
    contributor,
    canonicalUrl,
    fileFacts,
    targetKeywords,
    examTips,
    overviewSummary,
    syllabusHighlights,
    faqs
  };
}
