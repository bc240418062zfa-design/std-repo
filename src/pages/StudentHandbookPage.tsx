import React, { useState, useMemo, useEffect } from 'react';
import { NextSteps, youtubeNextStep } from '../components/Retention';
import { 
  GraduationCap, 
  Search, 
  Calendar, 
  RotateCcw, 
  Award, 
  BookOpen, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Globe, 
  FileText, 
  Layers, 
  Clock, 
  HelpCircle, 
  Phone, 
  ShieldCheck, 
  Calculator,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Zap,
  Sparkles,
  Info,
  MessageSquare,
  CheckCircle,
  Lightbulb,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  SpotlightCard,
  AnimatedButton,
  AnimatedCounter,
  EASE_OUT_EXPO
} from '../components/MotionPrimitives';
import { CelestialOrbitalRings, CelestialPageHeader } from '../components/CelestialBackdrop';
import coursesData from '../data/courses.json';
import { UNIQUE_RESOURCES_FALLBACK } from '../utils/libraryStats';
import { TOP_VU_FAQS, buildHandbookFaqJsonLd } from '../data/handbookFaqs';

interface GuideItem {
  id: string;
  category: 'exams' | 'reschedule' | 'grading' | 'course-selection' | 'sessional' | 'overseas' | 'services' | 'portals';
  title: string;
  shortDesc: string;
  details: string[];
  tips?: string;
  officialLinks?: Array<{ label: string; url: string }>;
  tags: string[];
  isImportant?: boolean;
}

const GUIDE_ITEMS: GuideItem[] = [
  // 1. Examinations & Date Sheet
  {
    id: 'datesheet-creation',
    category: 'exams',
    title: 'Datesheet Creation & "First-Come, First-Served" Rule',
    shortDesc: 'How to make your exam date sheet on datesheet.vu.edu.pk without paying late fees.',
    details: [
      'VU does not assign fixed exam dates automatically; students must build their own datesheet through datesheet.vu.edu.pk using their VULMS credentials.',
      'Seats at each campus/exam center and time slot are strictly allocated on a first-come, first-served basis. Popular slots fill up within minutes of the link opening.',
      'All exam times are in Pakistan Standard Time (PST), applicable to both local and overseas students.',
      'Late Fee Policy: Missing the announced datesheet deadline incurs a late fee of PKR 500 (Local) / $20 (Overseas). Missing the secondary deadline incurs a double late fee of PKR 1,000 (Local) / $25 (Overseas).'
    ],
    tips: 'Log in within the first 30 minutes of datesheet link activation to secure your preferred morning/afternoon time slots at your nearest campus.',
    officialLinks: [
      { label: 'Official Datesheet Portal', url: 'https://datesheet.vu.edu.pk/' }
    ],
    tags: ['datesheet', 'exams', 'late fee', 'slots', 'center'],
    isImportant: true
  },
  {
    id: 'exam-slip-mandatory',
    category: 'exams',
    title: 'Mandatory Exam Hall Documents & Unfair Means (UFM)',
    shortDesc: 'Original CNIC/Passport + Printed Exam Entrance Slip are compulsory.',
    details: [
      'You MUST bring your printed Exam Entrance Slip (Roll No Slip) downloaded from datesheet.vu.edu.pk.',
      'Original CNIC, B-Form (for minors), Passport, or original VU Student ID card is mandatory for identity verification at the entrance gate.',
      'Strictly Prohibited: Mobile phones, smartwatches, recording devices, Bluetooth headphones, notes, and handbags are strictly banned inside the exam hall.',
      'Critical Warning: Writing any calculations, notes, or scribbles on the back or margins of your printed Exam Entrance Slip is classified as an official Unfair Means (UFM) case and can lead to semester cancellation.'
    ],
    tips: 'Use the scratch paper / rough sheet provided by the center invigilator for rough work, never your roll no slip.',
    officialLinks: [
      { label: 'VU Examination Rules', url: 'https://www.vu.edu.pk/' }
    ],
    tags: ['entrance slip', 'cnic', 'ufm', 'exam hall', 'scratch paper'],
    isImportant: true
  },

  // 2. Paper Rescheduling
  {
    id: 'rescheduling-procedure',
    category: 'reschedule',
    title: 'Missed Exam Rescheduling Policy & Fee',
    shortDesc: 'PKR 2,000 per paper fee, 24-hour window, and application on VULMS.',
    details: [
      'If you miss a Midterm or Final Term exam due to illness, travel, or unavoidable emergency, you can apply for rescheduling ONLY ONCE.',
      'Where to Apply: VULMS > Student Services > Examinations Department > "Apply for Rescheduling of Papers".',
      'Availability: A missed paper becomes available in the rescheduling portal approximately 24 hours after its scheduled time slot has passed.',
      'Prescribed Fee: PKR 2,000 per paper for local students, and $25 per paper for overseas students. The fee is non-refundable whether you sit for the rescheduled exam or not.',
      'Payment Deadline: The generated rescheduling fee voucher must be paid before the official semester result announcement.',
      'Death of Immediate Relative: Rescheduled completely free of charge upon submitting a death certificate within 7 days of the missed paper.'
    ],
    tips: 'Rescheduled exams are always conducted on the final days of the overall university examination schedule.',
    officialLinks: [
      { label: 'VULMS Student Services', url: 'https://vulms.vu.edu.pk/' }
    ],
    tags: ['reschedule', 'missed paper', 'fee', '2000 pkr', 'death certificate'],
    isImportant: true
  },

  // 3. Grading, GPA & Academic Probation
  {
    id: 'two-half-rule',
    category: 'grading',
    title: 'The Official "Two-Half" 20% Evaluation Method',
    shortDesc: 'Must score >= 20% in First Half, >= 20% in Final Term, and >= 50% / 40% aggregate.',
    details: [
      'First Half Requirement: You must score at least 20% of collective marks in sessional work (Quizzes + Assignments + GDB + Midterm).',
      'Second Half Requirement: You must score at least 20% marks in the Final Term examination paper independently (e.g., minimum 12 marks in a 60-mark paper).',
      'Overall Course Aggregate: Total combined weighted score must equal or exceed 50% (Standard D-Grade) or 40% (VU Passing Floor).',
      'Violating ANY single condition results in an automatic "F" grade, even if your total percentage is numerically high!'
    ],
    tips: 'Use our Exam Passing Simulator tool (/simulator) to calculate your exact required final paper marks in real time.',
    officialLinks: [
      { label: 'Open Passing Simulator', url: '/simulator' }
    ],
    tags: ['two half rule', '20 percent', 'passing marks', 'final term', 'sessional'],
    isImportant: true
  },
  {
    id: 'cgpa-probation-rules',
    category: 'grading',
    title: 'Academic Warning & CGPA Probation Thresholds',
    shortDesc: '1st Semester minimum CGPA 1.50, 2nd+ Semester minimum CGPA 2.00.',
    details: [
      'First Semester Threshold: CGPA below 1.50 places the student on Academic Warning / First Probation.',
      'Second & Subsequent Semesters: CGPA below 2.00 triggers Academic Probation.',
      'Workload Reduction Penalty: A student on academic probation is restricted to a maximum of 12 credit hours (instead of 18) during course selection to focus on improving low grades.',
      'Dismissal Notice: Two consecutive probations result in a serious academic review. To graduate, a minimum cumulative CGPA of 2.00 (out of 4.00) is mandatory across all BS/Associate Degree programs.'
    ],
    tips: 'Always repeat low "D" or "D+" grades in initial semesters because early courses have the biggest mathematical impact on your CGPA.',
    tags: ['probation', 'cgpa', 'warning', '1.50', '2.00', 'dismissal'],
    isImportant: true
  },

  // 4. Course Selection & Workload
  {
    id: 'course-selection-limits',
    category: 'course-selection',
    title: 'Course Selection Credit Hours Policy',
    shortDesc: 'Max credit hours allowed based on your current cumulative CGPA.',
    details: [
      'CGPA >= 3.00 (High Achievers): Permitted to select an overload of up to 21 credit hours (usually 7 subjects).',
      'CGPA 2.00 to 2.99 (Standard Standing): Permitted standard workload of up to 18 credit hours (6 subjects).',
      'CGPA < 2.00 (Academic Probation): Restricted to a maximum of 12 credit hours (4 subjects).',
      'Prerequisites: You cannot enroll in advanced courses until prerequisite courses are passed (e.g., CS201 must be passed before CS301; MTH101 before MTH202).',
      'Repeating Passed Courses: Any course passed with a "D" grade (1.00 GPA) can be repeated once to improve your CGPA.'
    ],
    tips: 'Never take maximum overload if you are working a full-time job. 5 well-prepared subjects give a much higher CGPA than 7 rushed subjects.',
    officialLinks: [
      { label: 'VULMS Course Selection', url: 'https://vulms.vu.edu.pk/' }
    ],
    tags: ['course selection', 'credit hours', 'prerequisites', 'cgpa overload', 'repeating']
  },

  // 5. Sessional Activities (Assignments, Quizzes, GDB)
  {
    id: 'assignments-grace-period',
    category: 'sessional',
    title: 'Assignment Submissions & 24-Hour Grace Period',
    shortDesc: 'The 24-hour grace window, MS Word format, and anti-plagiarism MOSS rules.',
    details: [
      '24-Hour Grace Period: Almost all assignments feature a 24-hour grace period after the official due date (unless specifically disabled in the announcement).',
      'Format Standards: Submissions must be uploaded as .doc or .docx (MS Word) or .cpp/.zip as specified. Never submit corrupted or password-protected files.',
      'Plagiarism & MOSS Check: Virtual University employs automated code similarity checkers (MOSS) and Turnitin. If your assignment matches another student or YouTube/WhatsApp group files, you will receive ZERO marks without appeal.',
      'MathType for Mathematics: Courses like MTH101, MTH202, and PHY101 require equations formatted via MathType or MS Word Equation Editor.'
    ],
    tips: 'Submit during regular hours. If you submit during the 24-hour grace period and experience a power outage, no further extension will be given.',
    tags: ['assignment', 'grace period', 'plagiarism', 'moss', 'mathtype', 'zero marks']
  },
  {
    id: 'quiz-and-gdb-guidelines',
    category: 'sessional',
    title: 'Quizzes (90 Seconds Rule) & Graded Discussion Boards (GDB)',
    shortDesc: 'Timer rules, no-tab-switching advice, and 200-word GDB limits.',
    details: [
      'Quiz Timer: Each MCQ question has a strict 90-second countdown timer. Once the timer expires, the question submits automatically.',
      'Browser Stability: Do not refresh, press the back button, or switch tabs excessively during a quiz; doing so may force-submit your session.',
      'Grand Quizzes: During semesters where physical midterms are replaced, a Grand Quiz comprising 30 MCQs in 24 hours covers Lectures 1 to 22.',
      'GDB Word Limit: Graded Discussion Boards carry 3-5% weightage. The answer must be posted directly in the LMS text box (no attachments) within 150-200 words.',
      'One-Time Submission: GDB cannot be edited, deleted, or re-posted once submitted.'
    ],
    tags: ['quiz', 'gdb', '90 seconds', 'grand quiz', 'word limit']
  },

  // 6. Overseas Students Policy
  {
    id: 'overseas-exam-setup',
    category: 'overseas',
    title: 'Overseas Student Online Examination Regulations',
    shortDesc: 'External webcam mandate, VUTES software, and Pakistan travel rules.',
    details: [
      'External Webcam Mandatory: Built-in laptop webcams are strictly prohibited. You must connect a standalone USB external webcam positioned to show your hands, face, screen, and surrounding room.',
      'Monitoring Software: Remote proctoring is conducted via VUTES and remote assistance tools (e.g. AnyViewer or RustDesk).',
      'Internet Redundancy: Overseas candidates must maintain an uninterrupted high-speed internet connection and power backup throughout the exam duration.',
      'Travel to Pakistan Rule: If an overseas student travels to Pakistan during scheduled examination dates, they CANNOT sit for the online overseas exam from Pakistan. They must apply for study status change and appear physically at a local VU campus.'
    ],
    tips: 'Test your external webcam angle and microphone 48 hours prior to exam day with the overseas support team.',
    officialLinks: [
      { label: 'VU Overseas Directorate', url: 'https://overseas.vu.edu.pk/' }
    ],
    tags: ['overseas', 'webcam', 'vutes', 'proctoring', 'anyviewer', 'travel to pakistan']
  },

  // 7. VULMS Student Services
  {
    id: 'campus-change-freeze',
    category: 'services',
    title: 'Campus Change & Semester Freeze Procedures',
    shortDesc: 'How to switch your assigned campus or freeze a semester safely.',
    details: [
      'Campus Change: Applied via VULMS > Student Services > Campus Change. You can transfer freely between any Virtual University campus in Pakistan without losing academic records.',
      'Semester Freeze: If you cannot continue studies due to personal/work reasons, apply to freeze the semester before the announced mid-term deadline.',
      'Maximum Freeze Limit: You are allowed to freeze a maximum of 2 consecutive semesters. Freezing beyond 2 consecutive semesters without permission leads to cancellation of admission.',
      'De-freeze: You must apply for "Unfreeze / De-freeze" before the commencement of the subsequent semester during the course selection window.'
    ],
    officialLinks: [
      { label: 'VULMS Student Services', url: 'https://vulms.vu.edu.pk/' }
    ],
    tags: ['campus change', 'semester freeze', 'defreeze', 'student services']
  },

  // 8. Official Portals & Contact Directory
  {
    id: 'official-contacts-helpdesk',
    category: 'portals',
    title: 'Official VU Support Ticketing System & Helpdesk',
    shortDesc: 'Official ticketing portal, fee payment channels, and central helpline.',
    details: [
      'Support System: VU does not handle student queries via general email anymore. All complaints and inquiries must be submitted as tickets via support.vu.edu.pk.',
      'Categorized Ticket Routing: Select the exact department (Examinations, Finance/Accounts, Registrar Admissions, Course Selection, or IT Helpdesk) for fast 24-48 hour resolution.',
      'Fee Payment Channels: VU fees can be paid 24/7 without extra charges via 1Link 1Bill, EasyPaisa, JazzCash, KUICKPAY, ATM, and designated banks (HBL, Bank Alfalah).',
      'Central Helpline: UAN (042) 111-880-880 (Monday to Friday, 9:00 AM - 5:00 PM PST).',
      'Head Office Address: Virtual University of Pakistan, M.A. Jinnah Campus, Defence Road, Off Raiwind Road, Lahore.'
    ],
    officialLinks: [
      { label: 'Official VU Support Ticket Portal', url: 'https://www.vu.edu.pk/SupportSystem/login.aspx' },
      { label: 'VU Official Main Website', url: 'https://www.vu.edu.pk/' }
    ],
    tags: ['support', 'ticket', 'helpdesk', 'fee payment', '1link', 'helpline', 'uan']
  },

  // 9. Paper Rechecking & Result Verification
  {
    id: 'paper-rechecking-policy',
    category: 'reschedule',
    title: 'Paper Rechecking Policy, Fee & 5–7 Day Application Window',
    shortDesc: 'PKR 500 per paper fee, result announcement window, and what rechecking actually covers.',
    details: [
      'Application Window: Students must apply within the strict announced window (typically 5 to 7 days) immediately following Midterm or Final-Term result declaration.',
      'Portal Path: VULMS > Student Services > Examinations Department > "Apply for Paper(s) Rechecking".',
      'Prescribed Fee: PKR 500 per paper for local students and $20 USD per paper for overseas students (non-refundable).',
      'Verification Scope: Rechecking verifies addition/totalling of marks and ensures no answered question was left unmarked; complete subjective re-evaluation is not performed.'
    ],
    tips: 'Always pay the generated rechecking voucher before its due date; unpaid requests are automatically rejected.',
    officialLinks: [
      { label: 'VULMS Student Services', url: 'https://vulms.vu.edu.pk/' }
    ],
    tags: ['rechecking', '500 pkr', 'result', 'marks verification', 'examinations'],
    isImportant: true
  },

  // 10. Official VU Grading Scale Table
  {
    id: 'vu-grading-scale-2026',
    category: 'grading',
    title: 'Official VU Letter Grades, Percentage Brackets & 4.00 GPA Scale',
    shortDesc: 'Exact mapping from A+ (90–100%, 4.00) down to D (50–60%, 1.00–1.99) and F (<50%).',
    details: [
      'A+ (4.00 GPA): 90% – 100% | A (4.00 GPA): 85% – 89% | A- (3.66 – 3.99 GPA): 80% – 84%.',
      'B+ (3.33 – 3.65 GPA): 75% – 79% | B (3.00 – 3.32 GPA): 71% – 74% | B- (2.66 – 2.99 GPA): 68% – 70%.',
      'C Grade Band (2.00 – 2.65 GPA): 61% – 67% (includes C+, C, C- brackets depending on official fractional GPA points).',
      'D Grade Band (1.00 – 1.99 GPA): 50% – 60% (Passing credit, unlocks prerequisite courses, eligible for optional repeat).',
      'F Grade (0.00 GPA): Below 50% OR violating the mandatory 20% First-Half / 20% Final-Term Two-Half threshold.'
    ],
    tips: 'Even 1–2% improvement across quizzes and assignments can push a 79% (B+) into an 80% (A-) and boost semester GPA noticeably.',
    officialLinks: [
      { label: 'Open VU GPA Calculator', url: '/gpa-calculator' }
    ],
    tags: ['grading scheme', 'gpa scale', 'a+', 'd grade', 'percentage', '4.0'],
    isImportant: true
  },

  // 11. Merit & Need-Based Scholarships
  {
    id: 'merit-need-scholarships',
    category: 'services',
    title: 'Merit-Based & Need-Based Scholarships Eligibility Guide',
    shortDesc: 'Automatic Merit lists (CGPA >= 3.00 & Sem GPA >= 3.25) and semester Need-Based aid.',
    details: [
      'Merit Scholarship (Continuing Students): Automatically evaluated (no application needed) for students maintaining CGPA >= 3.00 AND Semester GPA >= 3.25 while taking the full prescribed study-scheme credits.',
      'Merit Quota: Separate program-wise lists award 1 scholarship per 50 students (up to max 10 scholarships per degree program).',
      'Newly Admitted Merit: Minimum 65% marks or 3.00/4.00 CGPA in prior qualification makes freshmen eligible for initial merit evaluation.',
      'Need-Based Scholarship: Apply each semester when announced via VULMS > Student Services > Accounts > "Need Based Scholarship". Covers partial/full tuition fee only (valid for one semester).'
    ],
    tips: 'Keep supporting income/utility documents ready as PDF scans before the Need-Based Scholarship window opens on VULMS.',
    officialLinks: [
      { label: 'VULMS Accounts Portal', url: 'https://vulms.vu.edu.pk/' }
    ],
    tags: ['scholarship', 'merit', 'need based', 'cgpa 3.0', 'tuition waiver'],
    isImportant: true
  },

  // 12. Zero Semester & Credit Transfer
  {
    id: 'zero-semester-exemption',
    category: 'course-selection',
    title: 'Zero Semester Bridge Rules & Course Exemption / Credit Transfer',
    shortDesc: '18-week Zero Semester requirements and HEC credit transfer ("B" grade + 75% similarity).',
    details: [
      'Zero Semester: An 18-week foundational semester (typically MTH001, ENG001, CS001) for candidates slightly below regular admission percentage/CGPA cutoffs.',
      'Clearance Condition: Students MUST pass all prescribed Zero Semester courses in a single semester with at least 2.00 GPA to qualify for regular admission; zero course exemptions apply.',
      'Course Exemption / Credit Transfer: Prior courses from HEC-recognized universities require at least a "B" grade (71%+ annual) and >= 75% content similarity, approved by the Equivalence Committee.',
      'Non-Exemptible Areas: Core computing, specialization courses, and Final Year Projects cannot be exempted, and at least 2 years of VU resident study are mandatory.'
    ],
    tags: ['zero semester', 'credit transfer', 'exemption', 'equivalence', 'mth001', 'eng001']
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All Knowledge Base', icon: BookOpen },
  { id: 'faqs', label: 'Top Student FAQs', icon: MessageSquare },
  { id: 'exams', label: 'Exams & Date Sheet', icon: Calendar },
  { id: 'reschedule', label: 'Paper Rescheduling', icon: RotateCcw },
  { id: 'grading', label: 'Grading & 20% Rule', icon: Award },
  { id: 'sessional', label: 'Assignments & Quizzes', icon: Clock },
  { id: 'fee-freeze', label: 'Fee & Semester Freeze', icon: CreditCard },
  { id: 'overseas', label: 'Overseas Regulations', icon: Globe },
  { id: 'portals', label: 'Official Helpdesk', icon: Phone }
];

interface StudentHandbookPageProps {
  onNavigateToSimulator: () => void;
  onNavigateToCourses: () => void;
}

export const StudentHandbookPage: React.FC<StudentHandbookPageProps> = ({
  onNavigateToSimulator,
  onNavigateToCourses
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'both' | 'faqs' | 'guides'>('both');

  // Ensure the FAQPage structured data (all FAQs, verbatim) is present.
  // Direct loads carry it from the prerendered HTML; SPA navigation here
  // from another route does not, so add it to the route JSON-LD block.
  useEffect(() => {
    const faqNode = buildHandbookFaqJsonLd();
    let script = document.getElementById('mihora-route-jsonld') as HTMLScriptElement | null;
    let created = false;
    if (!script) {
      script = document.createElement('script');
      script.id = 'mihora-route-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
      created = true;
    }
    try {
      const existing = JSON.parse(script.textContent || '{}') as {
        '@graph'?: Array<Record<string, unknown>>;
      };
      const graph = (existing['@graph'] || []).filter(
        (n) => n['@type'] !== 'FAQPage'
      );
      graph.push(faqNode);
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph
      });
    } catch {
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [faqNode]
      });
    }
    return () => {
      // Leaving the handbook: remove only the FAQPage node we ensured, so
      // it never leaks onto another route. seoManager rewrites the whole
      // block on navigation; this covers the block we created ourselves.
      if (created && script) {
        script.remove();
      } else if (script) {
        try {
          const current = JSON.parse(script.textContent || '{}') as {
            '@graph'?: Array<Record<string, unknown>>;
          };
          const graph = (current['@graph'] || []).filter(
            (n) =>
              !(
                n['@type'] === 'FAQPage' &&
                n['@id'] === 'https://study.mihora.tech/handbook#faqs'
              )
          );
          script.textContent = JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': graph
          });
        } catch {
          // Block already rewritten by seoManager; nothing to clean.
        }
      }
    };
  }, []);
  
  // Expanded IDs for Guides and FAQs
  const [expandedGuides, setExpandedGuides] = useState<Set<string>>(
    new Set(['datesheet-creation', 'rescheduling-procedure', 'two-half-rule'])
  );
  const [expandedFAQs, setExpandedFAQs] = useState<Set<string>>(
    new Set(['faq-two-half-rule', 'faq-assignment-missed', 'faq-reschedule-procedure'])
  );

  const toggleGuideExpand = (id: string) => {
    setExpandedGuides((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleFAQExpand = (id: string) => {
    setExpandedFAQs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedGuides(new Set(GUIDE_ITEMS.map((g) => g.id)));
    setExpandedFAQs(new Set(TOP_VU_FAQS.map((f) => f.id)));
  };

  const collapseAll = () => {
    setExpandedGuides(new Set());
    setExpandedFAQs(new Set());
  };

  // Filtered FAQs
  const filteredFAQs = useMemo(() => {
    if (viewMode === 'guides') return [];
    const q = searchQuery.toLowerCase().trim();

    return TOP_VU_FAQS.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && selectedCategory !== 'faqs') {
        const catMap: Record<string, string[]> = {
          exams: ['exams'],
          reschedule: ['exams'],
          grading: ['grading'],
          sessional: ['sessional'],
          'fee-freeze': ['fee-freeze'],
          overseas: ['overseas']
        };
        const allowed = catMap[selectedCategory] || [];
        if (!allowed.includes(item.category)) return false;
      }

      // Search filter
      if (q) {
        const matchQ = item.question.toLowerCase().includes(q);
        const matchUrdu = item.urduQuestion.toLowerCase().includes(q);
        const matchAns = item.shortAnswer.toLowerCase().includes(q);
        const matchPoints = item.detailedPoints.some((p) => p.toLowerCase().includes(q));
        const matchAdvice = item.actionAdvice ? item.actionAdvice.toLowerCase().includes(q) : false;
        return matchQ || matchUrdu || matchAns || matchPoints || matchAdvice;
      }

      return true;
    });
  }, [selectedCategory, searchQuery, viewMode]);

  // Filtered Guides
  const filteredGuides = useMemo(() => {
    if (viewMode === 'faqs') return [];
    const q = searchQuery.toLowerCase().trim();

    return GUIDE_ITEMS.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'faqs') return false;
        if (item.category !== selectedCategory) return false;
      }

      // Search filter
      if (q) {
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = item.shortDesc.toLowerCase().includes(q);
        const matchTags = item.tags.some((t) => t.toLowerCase().includes(q));
        const matchDetails = item.details.some((d) => d.toLowerCase().includes(q));
        return matchTitle || matchDesc || matchTags || matchDetails;
      }

      return true;
    });
  }, [selectedCategory, searchQuery, viewMode]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* 1. Celestial Observatory Page Header */}
      <CelestialPageHeader
        kickerIcon={<GraduationCap className="w-4 h-4" />}
        kickerText="Virtual University Academic Handbook & Essentials"
        badgeText="Updated 2026 Policy Reference"
        title={
          <>
            Virtual University Academic Handbook &amp;{' '}
            <span className="text-amber-300">
              {TOP_VU_FAQS.length} Essential Student FAQs (2026)
            </span>
          </>
        }
        description={
          <>
            This VU student handbook has everything a Virtual University student normally needs to know: <strong className="text-white">{TOP_VU_FAQS.length} most important student FAQs</strong>, verified examination rules, the <strong className="text-white">20% Two-Half passing rule</strong>, missed paper rescheduling (PKR 2,000 policy), CGPA probation limits, and assignment grace periods.
          </>
        }
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-[#132238] border border-white/10 p-3.5 rounded-xl">
            <span className="text-xs font-bold text-slate-300 uppercase block mb-0.5">Top FAQs</span>
            <strong className="text-sm sm:text-base font-black text-amber-300 font-mono">
              <AnimatedCounter value={TOP_VU_FAQS.length} /> Questions
            </strong>
            <span className="text-xs text-slate-400 block">Crucial Student Answers</span>
          </div>

          <div className="bg-[#132238] border border-white/10 p-3.5 rounded-xl">
            <span className="text-xs font-bold text-slate-300 uppercase block mb-0.5">Two-Half Rule</span>
            <strong className="text-sm sm:text-base font-black text-emerald-300 font-mono">Min 20% + 20%</strong>
            <span className="text-xs text-slate-400 block">Sessional &amp; Final Term</span>
          </div>

          <div className="bg-[#132238] border border-white/10 p-3.5 rounded-xl">
            <span className="text-xs font-bold text-slate-300 uppercase block mb-0.5">Reschedule Fee</span>
            <strong className="text-sm sm:text-base font-black text-white font-mono">PKR 2,000</strong>
            <span className="text-xs text-slate-400 block">24-Hr Window on VULMS</span>
          </div>

          <div className="bg-[#132238] border border-white/10 p-3.5 rounded-xl">
            <span className="text-xs font-bold text-slate-300 uppercase block mb-0.5">Grace Period</span>
            <strong className="text-sm sm:text-base font-black text-sky-200 font-mono">24 Hours</strong>
            <span className="text-xs text-slate-400 block">Zero marks deduction</span>
          </div>
        </div>
      </CelestialPageHeader>

      {/* 2. Search & Filter Bar */}
      <ScrollReveal delay={0.05} className="bg-white rounded-2xl border border-[#E5E0D5] p-5 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Live Search Box */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assignment fail, reschedule, 20%..."
              className="w-full pl-10 pr-4 py-2.5 text-base sm:text-sm font-medium rounded-2xl celestial-input text-slate-900"
            />
          </div>

          {/* Section View Tabs & Expand All */}
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
            <div className="grid grid-cols-3 w-full sm:inline-flex sm:w-auto p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold">
              {(
                [
                  { id: 'both', label: 'All Content' },
                  { id: 'faqs', label: `FAQs Only (${TOP_VU_FAQS.length})` },
                  { id: 'guides', label: `Guides (${GUIDE_ITEMS.length})` }
                ] as const
              ).map((v) => {
                const active = viewMode === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setViewMode(v.id)}
                    className={`relative px-2 sm:px-3 min-h-[44px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      active ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="handbook-view-mode"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        className="absolute inset-0 bg-white rounded-lg shadow-2xs"
                      />
                    )}
                    <span className="relative z-10">{v.label}</span>
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={expandAll}
              className="px-3 min-h-[44px] inline-flex items-center rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Expand All
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={collapseAll}
              className="px-3 min-h-[44px] inline-flex items-center rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Collapse
            </motion.button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-nowrap gap-2 overflow-x-auto scrollbar-none -mx-5 px-5 pb-1 max-sm:[mask-image:linear-gradient(to_right,#000_88%,transparent)] max-sm:[-webkit-mask-image:linear-gradient(to_right,#000_88%,transparent)] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 pt-2 border-t border-slate-100">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;

            return (
              <motion.button
                key={cat.id}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  // 'Official Helpdesk' (portals) has guide chapters but no
                  // FAQs, and 'Top Student FAQs' has no guides — never leave
                  // the visitor on a blank view.
                  if (cat.id === 'portals' && viewMode === 'faqs') setViewMode('both');
                  if (cat.id === 'faqs' && viewMode === 'guides') setViewMode('both');
                }}
                className={`relative inline-flex shrink-0 items-center gap-2 px-3.5 min-h-[44px] rounded-xl text-xs font-bold transition-colors cursor-pointer border whitespace-nowrap ${
                  isSelected
                    ? 'border-blue-600 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="handbook-cat-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-blue-600"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5 shrink-0" />
                <span className="relative z-10">{cat.label}</span>
              </motion.button>
            );
          })}
        </div>
      </ScrollReveal>

      {/* 3. SECTION A: Top Important Student FAQs */}
      {(viewMode === 'both' || viewMode === 'faqs') && filteredFAQs.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                <MessageSquare className="w-4 h-4 text-blue-700" />
                <span>Frequently Asked Student Questions</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Most Important VU Questions & Direct Answers
              </h2>
            </div>
            <span className="shrink-0 whitespace-nowrap text-xs font-mono font-bold px-3 py-1 rounded-lg bg-[#F3EFE6] text-[#0D1B2A] border border-[#DDD6C8]">
              {filteredFAQs.length} Critical FAQs
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredFAQs.map((faq) => {
              const isExpanded = expandedFAQs.has(faq.id);

              return (
                <div
                  key={faq.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isExpanded ? 'border-blue-700 shadow-sm' : 'border-[#E5E0D5]'
                  }`}
                >
                  {/* FAQ Header Row */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleFAQExpand(faq.id)}
                    className="w-full min-h-[44px] text-left p-5 sm:p-6 flex items-start justify-between gap-4 cursor-pointer select-none"
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {faq.isHighFrequency && (
                          <span className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 font-bold text-xs uppercase tracking-wider">
                            Most Asked Question
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-lg bg-[#F3EFE6] text-[#0D1B2A] font-mono font-semibold text-xs uppercase tracking-wider">
                          {faq.category.replace('-', ' ')}
                        </span>
                      </div>

                      {/* Roman Urdu Question */}
                      <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                        {faq.urduQuestion}
                      </h3>

                      {/* English Translation Question */}
                      <p className="text-xs text-slate-500 font-medium italic">
                        &ldquo;{faq.question}&rdquo;
                      </p>

                      {/* Immediate Short Answer Callout */}
                      <div className="p-3 rounded-xl bg-[#FAF8F4] border border-[#DDD6C8] text-xs sm:text-sm text-slate-900 font-semibold leading-relaxed">
                        <strong className="text-blue-700 mr-1.5 font-bold">Answer:</strong>
                        <span>{faq.shortAnswer}</span>
                      </div>
                    </div>

                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-1"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </motion.div>
                  </button>

                  {/* Expanded Detailed Points */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 space-y-4">
                          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                            Detailed Explanation &amp; Rules:
                          </h4>

                          <div className="space-y-2">
                            {faq.detailedPoints.map((point, pIdx) => (
                              <div key={pIdx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-7">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{point}</span>
                              </div>
                            ))}
                          </div>

                          {faq.actionAdvice && (
                            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/60 flex items-start gap-3">
                              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <div className="text-xs text-amber-950 leading-relaxed">
                                <strong className="font-bold block text-amber-900 mb-0.5">Student Action Tip / Mashwara:</strong>
                                <span>{faq.actionAdvice}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. SECTION B: Comprehensive Guide Cards */}
      {(viewMode === 'both' || viewMode === 'guides') && filteredGuides.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>Official Academic &amp; Examination Rules</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                In-Depth Policy &amp; Procedure Encyclopedia
              </h2>
            </div>
            <span className="shrink-0 whitespace-nowrap text-xs font-bold px-3 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
              {filteredGuides.length} Guide Chapters
            </span>
          </div>

          <div className="space-y-4">
            {filteredGuides.map((item) => {
              const isExpanded = expandedGuides.has(item.id);

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isExpanded ? 'border-blue-700 shadow-sm' : 'border-[#E5E0D5]'
                  }`}
                >
                  {/* Header Row */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleGuideExpand(item.id)}
                    className="w-full min-h-[44px] text-left p-5 sm:p-6 flex items-start justify-between gap-4 cursor-pointer select-none"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {item.isImportant && (
                          <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 font-bold text-xs uppercase tracking-wider">
                            Must Know
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 font-mono font-semibold text-xs uppercase tracking-wider">
                          {item.category.replace('-', ' ')}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {item.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                        {item.shortDesc}
                      </p>
                    </div>

                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-1"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </motion.div>
                  </button>

                  {/* Expanded Details Body */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 space-y-5">
                          {/* Bullet Points */}
                          <div className="space-y-2.5">
                            {item.details.map((detail, idx) => (
                              <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-7">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{detail}</span>
                              </div>
                            ))}
                          </div>

                          {/* Pro Tip Box if available */}
                          {item.tips && (
                            <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200/60 flex items-start gap-3">
                              <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                              <div className="text-xs text-blue-900 leading-relaxed">
                                <strong className="font-bold block text-blue-950 mb-0.5">Student Advice / Pro-Tip:</strong>
                                <span>{item.tips}</span>
                              </div>
                            </div>
                          )}

                          {/* Links & Tags Footer */}
                          <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                            {/* Tags */}
                            <div className="flex flex-wrap gap-1.5">
                              {item.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>

                            {/* Official Links */}
                            {item.officialLinks && item.officialLinks.length > 0 && (
                              <div className="flex items-center gap-2">
                                {item.officialLinks.map((link) => (
                                  <a
                                    key={link.url}
                                    href={link.url}
                                    target={link.url.startsWith('http') ? '_blank' : '_self'}
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-2xs"
                                  >
                                    <span>{link.label}</span>
                                    <ExternalLink className="w-3 h-3 text-blue-300" />
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* No Results Fallback */}
      {filteredFAQs.length === 0 && filteredGuides.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-12 text-center space-y-3">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No matching handbook items or FAQs found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try searching with another keyword like &ldquo;assignment fail&rdquo;, &ldquo;reschedule&rdquo;, &ldquo;grace period&rdquo;, or reset filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setViewMode('both');
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* 4B. Official VU Grading Scale & Credit Thresholds Quick Reference */}
      <ScrollReveal className="bg-white rounded-2xl border border-[#E5E0D5] p-5 sm:p-8 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
              <Award className="w-4 h-4 text-blue-700" />
              <span>Official HEC / VU 4.0 Scale Reference</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              Virtual University Grading Scheme &amp; Academic Thresholds
            </h2>
          </div>
          <span className="text-xs font-mono font-semibold text-slate-500">
            Min Graduation CGPA: 2.00 / 4.00
          </span>
        </div>

        <div className="table-scroll overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[640px] text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#050B18] text-white font-mono text-xs uppercase tracking-wider">
                <th className="py-3 px-4">Letter Grade</th>
                <th className="py-3 px-4">Percentage</th>
                <th className="py-3 px-4">Grade Points (4.0)</th>
                <th className="py-3 px-4">Academic Standing / Policy Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {[
                { grade: 'A+', pct: '90% – 100%', gpa: '4.00', note: 'Distinction · Qualifies toward Merit List evaluation', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
                { grade: 'A', pct: '85% – 89%', gpa: '4.00', note: 'Excellent · Full 4.00 GPA credit value', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
                { grade: 'A-', pct: '80% – 84%', gpa: '3.66 – 3.99', note: 'High Honor · Strong Merit Scholarship range', badge: 'bg-sky-50 text-sky-800 border-sky-200' },
                { grade: 'B+', pct: '75% – 79%', gpa: '3.33 – 3.65', note: 'Very Good · Eligible for 21 credit overload (>=3.00 CGPA)', badge: 'bg-sky-50 text-sky-800 border-sky-200' },
                { grade: 'B', pct: '71% – 74%', gpa: '3.00 – 3.32', note: 'Good · Minimum benchmark for HEC Credit Transfer', badge: 'bg-blue-50 text-blue-800 border-blue-200' },
                { grade: 'B-', pct: '68% – 70%', gpa: '2.66 – 2.99', note: 'Above Average · Standard 18 credit hours standing', badge: 'bg-blue-50 text-blue-800 border-blue-200' },
                { grade: 'C+ / C / C-', pct: '61% – 67%', gpa: '2.00 – 2.65', note: 'Satisfactory Pass · Cannot be repeated for improvement', badge: 'bg-slate-100 text-slate-800 border-slate-300' },
                { grade: 'D+ / D', pct: '50% – 60%', gpa: '1.00 – 1.99', note: 'Passing Floor · Unlocks prerequisites · Optional Repeat allowed', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
                { grade: 'F', pct: 'Below 50% (or <20% Half)', gpa: '0.00', note: 'Fail · Mandatory Repeat · Triggered if either Half < 20%', badge: 'bg-rose-50 text-rose-800 border-rose-200' }
              ].map((row) => (
                <tr key={row.grade} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-4 font-mono font-bold">
                    <span className={`inline-block px-2 py-0.5 rounded-lg border text-xs ${row.badge}`}>
                      {row.grade}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-slate-800 tabular-nums">{row.pct}</td>
                  <td className="py-2.5 px-4 font-mono font-bold text-blue-700 tabular-nums">{row.gpa}</td>
                  <td className="py-2.5 px-4 text-slate-600">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScrollReveal>

      {/* 5. Interactive Callout Banners */}
      <ScrollReveal className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Banner 1: Passing Simulator */}
        <div className="relative overflow-hidden p-5 sm:p-8 rounded-2xl bg-[#0D1B2A] text-white space-y-4 shadow-xl flex flex-col justify-between border border-white/10">
          <CelestialOrbitalRings compact />
          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
              <Calculator className="w-4 h-4 text-amber-300" />
              <span>Two-Half 20% Rule Engine</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight">
              Test Your Exam Passing Marks Live
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Wondering how many marks you need in the Final Term exam to pass or hit an A grade? Use our real-time simulator to check your exact compliance status and download an executive PDF report.
            </p>
          </div>

          <AnimatedButton
            type="button"
            magnetic
            shimmer={false}
            onClick={onNavigateToSimulator}
            className="relative z-10 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-300 hover:bg-amber-200 text-[#0D1B2A] font-bold text-xs sm:text-sm transition-colors cursor-pointer shadow-sm whitespace-nowrap"
          >
            <span>Open Passing Marks Simulator</span>
            <ExternalLink className="w-4 h-4" />
          </AnimatedButton>
        </div>

        {/* Banner 2: 455 Course Library */}
        <SpotlightCard className="group p-5 sm:p-8 rounded-2xl bg-white border border-[#E5E0D5]">
          <div className="space-y-4 h-full flex flex-col justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>{UNIQUE_RESOURCES_FALLBACK.toLocaleString()} Unique Study Files</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Explore All {coursesData.length} Real VU Courses
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Access handouts, solved past papers, grand quiz files, and mid/final term preparation notes for CS101, MTH101, ENG101, MGT101, and 400+ other real courses with our in-browser reader.
              </p>
            </div>

            <AnimatedButton
              type="button"
              magnetic
              onClick={onNavigateToCourses}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer shadow-xs whitespace-nowrap"
            >
              <span>Browse {coursesData.length} Course Directory</span>
              <ExternalLink className="w-4 h-4 text-blue-400" />
            </AnimatedButton>
          </div>
        </SpotlightCard>
      </ScrollReveal>
      <NextSteps
            className="mt-8"
            links={[
              { label: '🎯 Practice All Subject MCQs', desc: 'Demo Exam · 269,224 questions · 435 subjects', href: '/mcqs/', highlight: true, practiceSource: 'handbook-next-steps' },
              { label: '🗣️ Current Reviews', desc: 'Fall 2026 midterm reviews — paper kaisa aaya tha', href: '/midterm-reviews/' },
              { label: '🧭 Study Guides', desc: 'Har subject ki midterm tayyari guide', href: '/study-guides/' },
              youtubeNextStep('handbook-next-steps'),
            ]}
          />
    </div>
  );
};
