// MIHORA Assignments Studio — LIGHT metadata only (bundle discipline).
// No JSON imports here: App / Navbar / seoManager / prerender / hub import
// this module without dragging the full studio content into their chunks.
// Full content lives in ./index.ts and is imported by the studio page only.
// Values mirror the content JSONs (due dates normalised to "28 Dec 2026").

export interface AssignmentMeta {
  code: string;
  fullName: string;
  /** Assignment-file title, e.g. "CS614 Data Warehousing". */
  title: string;
  assignmentNo: number;
  semester: string;
  marks: number;
  /** Normalised display form, e.g. "28 Dec 2026". */
  dueDateDisplay: string;
  /** ISO form (YYYY-MM-DD) for sorting / due-date filtering. */
  dueDateIso: string;
  subtitle: string;
  route: string;
  slug: string;
}

/** All studio subjects, sorted by due date, then subject code. */
export const ASSIGNMENT_STUDIOS: AssignmentMeta[] = [
  {
    code: 'CS502',
    fullName: 'Design and Analysis of Algorithms',
    title: 'CS502 Design and Analysis of Algorithms',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 15,
    dueDateDisplay: '28 Dec 2026',
    dueDateIso: '2026-12-28',
    subtitle: '0/1 Knapsack Problem Using Dynamic Programming',
    route: '/assignments/cs502-assignment-2-fall-2026/',
    slug: 'cs502-assignment-2-fall-2026',
  },
  {
    code: 'CS601',
    fullName: 'Data Communication',
    title: 'CS601 Data Communication',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 15,
    dueDateDisplay: '28 Dec 2026',
    dueDateIso: '2026-12-28',
    subtitle: 'Hamming distance, types of waves, radio waves, microwaves',
    route: '/assignments/cs601-assignment-2-fall-2026/',
    slug: 'cs601-assignment-2-fall-2026',
  },
  {
    code: 'CS614',
    fullName: 'Data Warehousing',
    title: 'CS614 Data Warehousing',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 20,
    dueDateDisplay: '28 Dec 2026',
    dueDateIso: '2026-12-28',
    subtitle: 'Inverted Index Construction • Bitmap Indexing & Run-Length Encoding',
    route: '/assignments/cs614-assignment-2-fall-2026/',
    slug: 'cs614-assignment-2-fall-2026',
  },
  {
    code: 'CS301',
    fullName: 'Data Structures',
    title: 'CS301 Data Structures',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 20,
    dueDateDisplay: '29 Dec 2026',
    dueDateIso: '2026-12-29',
    subtitle: 'Print Job Scheduling System using a Min-Heap',
    route: '/assignments/cs301-assignment-2-fall-2026/',
    slug: 'cs301-assignment-2-fall-2026',
  },
  {
    code: 'CS403P',
    fullName: 'Database Management System (Practical)',
    title: 'CS403P Database Management System',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 20,
    dueDateDisplay: '29 Dec 2026',
    dueDateIso: '2026-12-29',
    subtitle: 'SQL Server: Departments and Employees tables, SELECT with WHERE, UPDATE own salary +10%',
    route: '/assignments/cs403p-assignment-2-fall-2026/',
    slug: 'cs403p-assignment-2-fall-2026',
  },
  {
    code: 'CS615',
    fullName: 'Software Project Management',
    title: 'CS615 Software Project Management',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 20,
    dueDateDisplay: '31 Dec 2026',
    dueDateIso: '2026-12-31',
    subtitle: 'Selecting the most appropriate SDLC model for MediCare Solutions',
    route: '/assignments/cs615-assignment-2-fall-2026/',
    slug: 'cs615-assignment-2-fall-2026',
  },
  {
    code: 'CS625',
    fullName: 'Professional Practices',
    title: 'CS625 Professional Practices',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 20,
    dueDateDisplay: '31 Dec 2026',
    dueDateIso: '2026-12-31',
    subtitle: 'Certification vs Licensing; Computer Hacking vs Eavesdropping',
    route: '/assignments/cs625-assignment-2-fall-2026/',
    slug: 'cs625-assignment-2-fall-2026',
  },
  {
    code: 'CS605',
    fullName: 'Software Engineering-II',
    title: 'CS605 Software Engineering-II',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 20,
    dueDateDisplay: '31 Dec 2026',
    dueDateIso: '2026-12-31',
    subtitle: 'Is Software Quality Assurance necessary for the Copy Pencil website? Two reasons and five advantages',
    route: '/assignments/cs605-assignment-2-fall-2026/',
    slug: 'cs605-assignment-2-fall-2026',
  },
  {
    code: 'CS636',
    fullName: 'Formal Methods',
    title: 'CS636 Formal Methods',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 20,
    dueDateDisplay: '31 Dec 2026',
    dueDateIso: '2026-12-31',
    subtitle: 'VDM-SL set comprehension, union, intersection and difference, membership and subset relations',
    route: '/assignments/cs636-assignment-2-fall-2026/',
    slug: 'cs636-assignment-2-fall-2026',
  },
  {
    code: 'ZOO513P',
    fullName: 'Animal Diversity',
    title: 'ZOO513P Animal Diversity',
    assignmentNo: 2,
    semester: 'Fall 2026',
    marks: 10,
    dueDateDisplay: '31 Dec 2026',
    dueDateIso: '2026-12-31',
    subtitle: 'Bird adaptations: beak shape, feet structure and feather types for identification, feeding habits and habitats',
    route: '/assignments/zoo513p-assignment-2-fall-2026/',
    slug: 'zoo513p-assignment-2-fall-2026',
  },
  {
    code: 'CS403',
    fullName: 'Database Management System',
    title: 'CS403 Database Management System',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '29 Dec 2026', dueDateIso: '2026-12-29',
    subtitle: 'Employee Management System in MS SQL Server: COUNT, MAX, GROUP BY and AVG',
    route: '/assignments/cs403-assignment-2-fall-2026/', slug: 'cs403-assignment-2-fall-2026',
  },
  {
    code: 'CS202',
    fullName: 'Fundamentals of Front End Development',
    title: 'CS202 Fundamentals of Front End Development',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '30 Dec 2026', dueDateIso: '2026-12-30',
    subtitle: 'CampusBite cafeteria pre-order webpage: cart, bill calculation and form validation',
    route: '/assignments/cs202-assignment-2-fall-2026/', slug: 'cs202-assignment-2-fall-2026',
  },
  {
    code: 'CS504',
    fullName: 'Software Engineering-I',
    title: 'CS504 Software Engineering-I',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '31 Dec 2026', dueDateIso: '2026-12-31',
    subtitle: 'UML class diagram — Municipal Complaint Management System',
    route: '/assignments/cs504-assignment-2-fall-2026/', slug: 'cs504-assignment-2-fall-2026',
  },
  {
    code: 'CS304', fullName: 'Object Oriented Programming', title: 'CS304 Object Oriented Programming',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '28 Dec 2026', dueDateIso: '2026-12-28',
    subtitle: 'University transport fare system: abstract TransportPass, StudentPass and StaffPass with runtime polymorphism — complete .cpp solution',
    route: '/assignments/cs304-assignment-2-fall-2026/', slug: 'cs304-assignment-2-fall-2026',
  },
  {
    code: 'CS407', fullName: 'Routing and Switching', title: 'CS407 Routing and Switching',
    assignmentNo: 2, semester: 'Fall 2026', marks: 10,
    dueDateDisplay: '28 Dec 2026', dueDateIso: '2026-12-28',
    subtitle: 'How ARP discovers a MAC address on a switched LAN, and what happens when there is no reply',
    route: '/assignments/cs407-assignment-2-fall-2026/', slug: 'cs407-assignment-2-fall-2026',
  },
  {
    code: 'CS508', fullName: 'Modern Programming Languages', title: 'CS508 Modern Programming Languages',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '28 Dec 2026', dueDateIso: '2026-12-28',
    subtitle: 'IBM mainframe instruction trace: final register and memory values',
    route: '/assignments/cs508-assignment-2-fall-2026/', slug: 'cs508-assignment-2-fall-2026',
  },
  {
    code: 'CS627', fullName: 'Cyber Security', title: 'CS627 Cyber Security',
    assignmentNo: 2, semester: 'Fall 2026', marks: 10,
    dueDateDisplay: '28 Dec 2026', dueDateIso: '2026-12-28',
    subtitle: 'Types of intruders: classify five scenarios as Masquerader, Misfeasor or Clandestine User',
    route: '/assignments/cs627-assignment-2-fall-2026/', slug: 'cs627-assignment-2-fall-2026',
  },
  {
    code: 'CS205', fullName: 'Information Security', title: 'CS205 Information Security',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '29 Dec 2026', dueDateIso: '2026-12-29',
    subtitle: 'Triage a suspicious portal email in CyberChef and submit your own screenshot',
    route: '/assignments/cs205-assignment-2-fall-2026/', slug: 'cs205-assignment-2-fall-2026',
  },
  {
    code: 'CS304P', fullName: 'Object Oriented Programming Practical', title: 'CS304P Object Oriented Programming Practical',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '29 Dec 2026', dueDateIso: '2026-12-29',
    subtitle: 'City Temperature System: abstract CityTempSensor with HousingSensor and IndustrialSensor — complete .cpp solution',
    route: '/assignments/cs304p-assignment-2-fall-2026/', slug: 'cs304p-assignment-2-fall-2026',
  },
  {
    code: 'CS406', fullName: 'Web Based Database Applications', title: 'CS406 Web Based Database Applications',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '29 Dec 2026', dueDateIso: '2026-12-29',
    subtitle: 'University Workshop Registration form with custom JavaScript validation (single .html file)',
    route: '/assignments/cs406-assignment-2-fall-2026/', slug: 'cs406-assignment-2-fall-2026',
  },
  {
    code: 'PAK522', fullName: 'Ideology and Constitution of Pakistan', title: 'PAK522 Ideology and Constitution of Pakistan',
    assignmentNo: 2, semester: 'Fall 2026', marks: 10,
    dueDateDisplay: '30 Dec 2026', dueDateIso: '2026-12-30',
    subtitle: 'Women and students in the Pakistan Movement, 1940-1947: an evaluation',
    route: '/assignments/pak522-assignment-2-fall-2026/', slug: 'pak522-assignment-2-fall-2026',
  },
  {
    code: 'CS521', fullName: 'Web Systems and Technologies', title: 'CS521 Web Systems and Technologies',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '31 Dec 2026', dueDateIso: '2026-12-31',
    subtitle: 'Warehouse Stock Check — PHP form, session classification and responsive tables',
    route: '/assignments/cs521-assignment-2-fall-2026/', slug: 'cs521-assignment-2-fall-2026',
  },
  {
    code: 'CS401', fullName: 'Computer Architecture and Assembly Language Programming', title: 'CS401 Computer Architecture and Assembly Language Programming',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '28 Dec 2026', dueDateIso: '2026-12-28',
    subtitle: 'Fill in the blanks: compare storedCode with enteredCode using repe cmpsb — segment registers, SI/DI pointers and the result flag',
    route: '/assignments/cs401-assignment-2-fall-2026/', slug: 'cs401-assignment-2-fall-2026',
  },
  {
    code: 'CS306', fullName: 'Programming Using Python', title: 'CS306 Programming Using Python',
    assignmentNo: 2, semester: 'Fall 2026', marks: 20,
    dueDateDisplay: '30 Dec 2026', dueDateIso: '2026-12-30',
    subtitle: 'SwiftMart order log and warehouse auditor: strings, lists, tuples and sets — complete .py solution in ZIP',
    route: '/assignments/cs306-assignment-2-fall-2026/', slug: 'cs306-assignment-2-fall-2026',
  },
].sort((a, b) => a.dueDateIso.localeCompare(b.dueDateIso) || a.code.localeCompare(b.code));

export const ASSIGNMENT_STUDIO_SLUGS: ReadonlySet<string> = new Set(
  ASSIGNMENT_STUDIOS.map((subject) => subject.slug),
);

/** Aliases kept for the studio page / hub. */
export const ASSIGNMENTS_META: AssignmentMeta[] = ASSIGNMENT_STUDIOS;
export const ASSIGNMENT_SLUGS: string[] = ASSIGNMENT_STUDIOS.map((subject) => subject.slug);

/** Route segment for a subject, e.g. "cs614-assignment-2-fall-2026". */
export function assignmentSlug(subject: { route: string }): string {
  return subject.route.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean).pop() ?? '';
}

export function getAssignmentMetaBySlug(slug: string): AssignmentMeta | undefined {
  const wanted = (slug || '').trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  return ASSIGNMENT_STUDIOS.find((subject) => subject.slug === wanted);
}

export interface AssignmentSeo {
  title: string;
  description: string;
  keywords: string;
  canonicalPath: string;
}

export const ASSIGNMENTS_HUB_SEO: AssignmentSeo = {
  title: 'VU Assignment 2 Fall 2026 Studios | MIHORA',
  description:
    'Fall 2026 assignment studios: write name and student ID, choose a design, edit the preview and download. Solvable subjects plus honest guidance-only checklists.',
  keywords:
    'VU assignment 2 fall 2026, Virtual University assignment solution, CS614 assignment, CS502 assignment, CS601 assignment, CS403P assignment, CS301 assignment, CS625 assignment, CS615 assignment, MIHORA',
  canonicalPath: '/assignments/',
};

export function assignmentStudioSeo(
  subject: Pick<
    AssignmentMeta,
    'code' | 'fullName' | 'assignmentNo' | 'semester' | 'marks' | 'dueDateDisplay' | 'subtitle' | 'route'
  >,
): AssignmentSeo {
  const head =
    `${subject.code} ${subject.fullName} Assignment ${subject.assignmentNo} ` +
    `(${subject.semester}, ${subject.marks} marks, due ${subject.dueDateDisplay}): `;
  // Longer tail where it fits, shorter for long subject names — either way
  // the description stays within ~150–160 characters and names the styles.
  const longTail = 'many variants you can use — edit a little, then download.';
  const shortTail = 'many variants you can use — edit a little.';
  return {
    title: `${subject.code} ${subject.fullName} Assignment ${subject.assignmentNo} — Sample | MIHORA`,
    description: head + (head.length + longTail.length <= 160 ? longTail : shortTail),
    keywords:
      `${subject.code} assignment ${subject.assignmentNo}, ${subject.code} ${subject.fullName} assignment solution, ` +
      `${subject.code} assignment ${subject.semester.toLowerCase()}, VU ${subject.code} solved assignment, MIHORA`,
    canonicalPath: subject.route.endsWith('/') ? subject.route : `${subject.route}/`,
  };
}

/** Aliases kept for the studio page / hub. */
export function assignmentHubSeo(): AssignmentSeo {
  return ASSIGNMENTS_HUB_SEO;
}
export const assignmentSeo = assignmentStudioSeo;
export const getAssignmentStudio = getAssignmentMetaBySlug;
