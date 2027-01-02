// University handbook registry (data-driven).
//
// Structure approved by the owner: handbooks are organised university-wise.
// Each university is one entry in HANDBOOK_UNIVERSITIES; the page and the
// prerenderer render whatever entries exist, generically. Only Virtual
// University is present today. When another university's data is ready, add
// one entry here — no page rewrite, and no empty placeholder section is ever
// shown for a university that has no data yet.
//
// Content rules (owner + audit, 2 Jan 2027): Roman Urdu body; no fee or
// charge amounts, no static dates/deadlines, no phone numbers, no
// third-party/lookalike domains, no bypass how-to, no ready-made
// assignment/project supply, no unverified scheme promises, and no rule
// percentages/limits stated as current fact — those are always pointed to
// the current official handbook. Official sources are vu.edu.pk only.

export interface HandbookLink {
  label: string;
  href: string;
}

export interface HandbookTable {
  head: string[];
  rows: string[][];
}

export interface HandbookSection {
  id: string;
  /** English keyword phrase — Roman Urdu student question. */
  title: string;
  /** 2–3 sentence direct answer (AEO extractable unit). */
  directAnswer: string;
  points: string[];
  table?: HandbookTable;
  links: HandbookLink[];
}

export interface HandbookFaq {
  id: string;
  question: string;
  answer: string;
  /** Anchor id of the section that carries the full answer. */
  sectionId: string;
}

export interface UniversityHandbook {
  id: string;
  name: string;
  shortName: string;
  anchor: string;
  lastUpdated: string;
  intro: string;
  sections: HandbookSection[];
  faqs: HandbookFaq[];
}

const OFFICIAL = {
  vu: { label: 'Official VU website (vu.edu.pk)', href: 'https://www.vu.edu.pk/' },
  handbook: { label: 'Official Student Handbook (handbook.vu.edu.pk)', href: 'https://handbook.vu.edu.pk/' },
  vulms: { label: 'VULMS login (vulms.vu.edu.pk)', href: 'https://vulms.vu.edu.pk/' },
  datesheet: { label: 'Official datesheet interface (datesheet.vu.edu.pk)', href: 'https://datesheet.vu.edu.pk/' },
  ocw: { label: 'VU Open Courseware (ocw.vu.edu.pk)', href: 'https://ocw.vu.edu.pk/' },
  bookshop: { label: 'VU Bookshop (bookshop.vu.edu.pk)', href: 'https://bookshop.vu.edu.pk/' }
} satisfies Record<string, HandbookLink>;

export const HANDBOOK_UNIVERSITIES: UniversityHandbook[] = [
  {
    id: 'virtual-university',
    name: 'Virtual University of Pakistan',
    shortName: 'VU',
    anchor: 'virtual-university',
    lastUpdated: '2027-01-02',
    intro:
      'Ye guide MIHORA ki taraf se hai, Virtual University ki official website nahi. Is mein admission se degree tak ka pura safar asaan Roman Urdu mein samjhaya gaya hai taake naya aur purana, dono tarah ka student apna jawab ek hi jagah dhoond sake. Dates, fee aur rules har semester badal sakte hain, is liye kisi bhi qadam se pehle final confirmation hamesha official vu.edu.pk aur current Student Handbook se karein.',
    sections: [
      {
        id: 'vu-kya-hai',
        title: 'Virtual University Kya Hai — Parhai Kaise Hoti Hai?',
        directAnswer:
          'Virtual University of Pakistan ek online aur distance-learning university hai jahan lectures, handouts, assignments aur announcements LMS yani VULMS par milte hain. Exams aam tor par exam center par hote hain, ghar se nahi; overseas students ke liye alag proctored setup hota hai. Degree ki value ka koi wada koi nahi kar sakta — attestation aur equivalence ka official route HEC se hota hai.',
        points: [
          'Parhai ka markaz VULMS hai: recorded lectures, handouts, graded activities aur teacher announcements sab wahin milte hain, is liye roz LMS check karna aadat bana lein.',
          'Semester ka aam flow ye hota hai: course selection, lectures aur handouts, assignments/GDB/quizzes, midterm, phir final term exam aur result.',
          'Apne campus aur private campus mein farq samajh lein: campus madad aur exam center ke liye hota hai, lekin parhai aur submission online hi hoti hai.',
          'Koi bhi website jo admission, degree ya marks ki guarantee de, wo official nahi hai. Sirf vu.edu.pk aur us ke official subdomains par bharosa karein.',
          'Program chunne se pehle apni study scheme, eligibility aur fee ka model official program page se parhein; doston ki baaton par faisla na karein.',
          'Job ke sath parhai mumkin hai, lekin VU mein teacher aap ko roz nahi jagata — self-discipline hi asal kamyabi hai, jis ki tafseel practical tips wale section mein hai.'
        ],
        table: {
          head: ['Cheez', 'Kahan hoti hai', 'Student ko kya karna hai'],
          rows: [
            ['Lectures aur handouts', 'VULMS course page', 'Roz parhein, notes banayein'],
            ['Assignments, GDB, quiz', 'VULMS', 'Schedule dekh kar waqt par submit karein'],
            ['Midterm / final term', 'Exam center (overseas: proctored online)', 'Khud datesheet banayein, slip le kar jayein'],
            ['Result aur transcript', 'VULMS / student services', 'Dues clear rakhein, official route se apply karein']
          ]
        },
        links: [OFFICIAL.vu, OFFICIAL.handbook, { label: 'MCQ practice aur Demo Exam', href: '/mcqs/' }]
      },
      {
        id: 'admission',
        title: 'VU Admission — Admission Kab Open Hotay Hain Aur Apply Kaise Karein?',
        directAnswer:
          'VU mein saal mein do admission intakes hote hain, Spring aur Fall, aur exact opening aur last dates har semester official Admission Schedule page par aati hain. Apply online hota hai: official website se form bharein, sahi CNIC likhein aur clear scanned documents upload karein. Incomplete form ya due date ke baad ki submission aam tor par accept nahi hoti, is liye static dates par nahi, current official schedule par chalein.',
        points: [
          'Pehle official website par apne program ki eligibility aur study scheme parhein, phir hi account bana kar form shuru karein.',
          'Form mein naam, CNIC aur pehli qualification ki maloomat bilkul documents ke mutabiq likhein; ghalti baad mein correction ka lamba process ban jati hai.',
          'Documents clear scan karke upload karein aur upload ke baad har file khol kar confirm karein ke sahi file lagi hai.',
          'Fee voucher official portal se le kar due date se pehle pay karein aur payment proof sambhal kar rakhein.',
          'Agar result awaiting hai ya documents adhoore hain to current admission notice ki shartein parhein; umeed par form adhoora na chhorein.',
          'Application status official portal se check karein. Extension ya re-opening ki khabar sirf official notice se manain, social media posts se nahi.',
          'Kisi agent ko admission ke naam par paisay na dein; apply, pay aur confirm, teeno qadam khud official portal se hote hain.'
        ],
        table: {
          head: ['Qadam', 'Kya karein', 'Aam ghalti'],
          rows: [
            ['Program chunein', 'Eligibility aur study scheme official page se parhein', 'Dost ke kehne par program le lena'],
            ['Form bharein', 'CNIC aur naam documents jaisa likhein', 'Spelling ya number ki ghalti'],
            ['Documents upload', 'Clear scan, upload ke baad khol kar check', 'Blur ya ghalat file lag jana'],
            ['Fee voucher', 'Official portal se le kar waqt par pay karein', 'Due date miss kar dena'],
            ['Confirmation', 'Status portal par check karein, proof rakhein', 'Sirf SMS ya post par bharosa karna']
          ]
        },
        links: [OFFICIAL.vu, OFFICIAL.handbook, { label: 'Student offers aur discounts', href: '/student-offers/' }]
      },
      {
        id: 'programs-eligibility',
        title: 'VU Programs Aur Eligibility — Konsa Program, Kitne Marks Chahiye?',
        directAnswer:
          'VU mein BS, Associate Degree (ADP), B.Ed, diploma/certificate, Masters aur MS/MPhil/PhD level ke programs hote hain, aur har program ki eligibility alag hoti hai. Minimum marks, subject background aur Zero Semester ki shart program ke hisab se badalti hai. Apply se pehle apne program ki current eligibility aur study scheme official program page se lazmi confirm karein.',
        points: [
          'Eligibility ke number har program aur har intake mein confirm karne wali cheez hain; purani posts ya doston ke numbers par apply na karein.',
          'Zero Semester kuch programs mein un students ke liye hota hai jin ki pehli qualification ya subject background kamzor ho; ye har program mein nahi hota.',
          'Computing ya maths background ki kami ke liye deficiency routes ho sakte hain; apne program page par ye shart khaas tor par parhein.',
          'A-Level ya foreign qualification walon ko equivalence ka official route pehle samajhna chahiye, taake admission ke baad rukawat na aaye.',
          'Gap year, age ya second division jaisay sawalon ka jawab bhi current eligibility se milta hai; andaza laga kar khud ko reject na karein.',
          'BS lateral entry aur professional exemptions jaisay routes ki apni shartein hoti hain; ye admission ke waqt hi confirm hoti hain.',
          'Program badalna ya BS se ADP conversion baad mein mumkin ho sakta hai, lekin passed courses aur scholarship par asar pehle confirm karein.'
        ],
        table: {
          head: ['Program category', 'Aam tor par kis ke liye', 'Pehle kya confirm karein'],
          rows: [
            ['BS (4 saal)', 'Intermediate ke baad bachelor', 'Subject background aur minimum marks'],
            ['ADP (Associate Degree)', 'Shorter degree chahne walon ke liye', 'BS mein aage barhne ka route'],
            ['B.Ed / diploma / certificate', 'Teaching ya skill-based study', 'Entry qualification ki shart'],
            ['Masters / MS / MPhil / PhD', 'Graduate students', 'Pehli degree, CGPA aur research shartein']
          ]
        },
        links: [OFFICIAL.vu, OFFICIAL.handbook, { label: 'Blog: scholarships aur study guides', href: '/blog/' }]
      },
      {
        id: 'fees',
        title: 'VU Fee Structure — Fee Kitni Hai Aur Kaise Pay Karein?',
        directAnswer:
          'VU tuition aam tor par per credit hour charge hoti hai: jitne credit hours ke courses lein ge, tuition usi hisab se bane gi. Is ke ilawa kuch one-time charges aur per-semester enrollment/exam fee hoti hai. Current rates hamesha official Fee Structure page se confirm karein, kyun ke University fee change kar sakti hai; is guide mein koi amount is liye nahi diya gaya taake purana number aap ko ghalat raaste par na le jaye.',
        points: [
          'Fee ka hisab samajhne ka tareeqa ye hai: pehle apne selected courses ke credit hours dekhein, phir official fee page ke current rate se andaza lagayein.',
          'Challan ya voucher admission ke waqt admission portal par aur baad mein LMS ke account section mein milta hai; voucher hamesha official jagah se lein.',
          'Payment official channels se karein jo voucher par likhe hon, aur payment ke baad receipt ya screenshot proof ke tor par sambhal lein.',
          'Installment, late fee aur refund ki policy hoti hai, lekin shartein semester ke hisab se confirm karni hoti hain; pehle notice parhein, phir qadam uthayein.',
          'Fee pay ho jaye lekin LMS mein update na ho to ghabrayein nahi: payment proof ke sath official support route se rabta karein.',
          'Dues reh jayen to LMS access, datesheet ya result ruk sakta hai, is liye har semester ke shuru mein apna account lazmi check karein.',
          'Overseas ya special category students ki fee ka model alag ho sakta hai; apni category ka official page hi parhein.'
        ],
        table: {
          head: ['Fee component', 'Kab lagta hai', 'Note'],
          rows: [
            ['Tuition', 'Per credit hour, selected courses ke hisab se', 'Load zyada to tuition zyada'],
            ['Admission / registration / security', 'Aam tor par one-time', 'Refundable hissa policy se confirm karein'],
            ['Enrollment / exam fee', 'Per semester', 'Dues clear na hon to rukawat aa sakti hai'],
            ['Lab / thesis / project charges', 'Sirf mutalliq courses mein', 'Apni study scheme se confirm karein']
          ]
        },
        links: [OFFICIAL.vu, OFFICIAL.handbook, OFFICIAL.vulms]
      },
      {
        id: 'lms-login',
        title: 'VULMS Login — Student ID, Password Aur Pehla Login Kaise Ho?',
        directAnswer:
          'Admission confirm honay ke baad student ID aur LMS login details registered email par milti hain, aur parhai ka asal markaz vulms.vu.edu.pk hai. Password bhool jayen to official reset route use karein aur password kisi ke sath share na karein. ID milne ki exact timing semester ke hisab se ho sakti hai, is liye official notice aur apna registered email dono check karte rahein.',
        points: [
          'Pehla login karte hi apna profile, selected courses aur announcements wala hissa lazmi check karein; yahin se har deadline ki khabar milti hai.',
          'Student ID aur password kisi dost, group ya ghair-official website ko na dein; account aap ki degree ka darwaza hai.',
          'Password bhool jaye ya account lock ho jaye to official reset aur support route use karein, koi shortcut tool ya website nahi.',
          'Course nazar na aaye to pehle course selection aur fee status check karein, phir support ticket mein course code ke sath masla likhein.',
          'VU email bhi regular check karein; kai official khabrein wahan aati hain aur purani email par bharosa karna nuqsan deta hai.',
          'Mobile par LMS use ho sakta hai, lekin assignment upload aur quiz jaisay kaam stable internet aur bari screen par zyada mehfooz hote hain.',
          'Fake apps aur lookalike websites se bachein: app ya link hamesha official VU page se lein.'
        ],
        links: [OFFICIAL.vulms, OFFICIAL.vu, { label: 'Prep Hub: solved packs aur practice', href: '/prep-hub/' }]
      },
      {
        id: 'course-selection',
        title: 'Course Selection — Subjects Kaise Chunein, Credit Hours Kitne Lein?',
        directAnswer:
          'Har semester course selection LMS par hoti hai aur aap apni study scheme ke mutabiq courses chunte hain; prerequisite poora kiye baghair agla course aam tor par nahi milta. Credit-hour load apni job aur waqt ke hisab se rakhein: kam courses degree lambi karte hain aur zyada load GPA gira sakta hai. Load ki current limits aur windows current handbook aur semester calendar se confirm karein.',
        points: [
          'Pehle apni study scheme parhein aur dekhein konsa course kis semester mein tajweez hai; andha dhund selection baad mein prerequisite ka masla banati hai.',
          'First semester mein scheme ke courses hi lein; apni marzi se mushkil ya aagay ke courses uthana aam ghalti hai.',
          'Theory course ke sath us ka practical ho to dono ka taluq samajh kar select karein, warna ek adhoora reh sakta hai.',
          'Elective chunte waqt apne interest aur aagay ke plan ko dekhein, sirf asaan samajh kar na lein.',
          'Course drop ya change ki window hoti hai; window guzar jaye to tabdeeli mushkil ho jati hai, is liye calendar par nazar rakhein.',
          'Repeat ya improve ke liye course select karne se pehle apna CGPA aur degree requirement check karein.',
          'Course select hi na karna status ko inactive kar sakta hai; agar parhai rukni hai to freeze ka official route pehle parhein.',
          'Final year project jaisay course ki selection ki apni shartein hoti hain; us section ko alag se parhein.'
        ],
        links: [OFFICIAL.vulms, OFFICIAL.handbook, { label: 'GPA aur CGPA calculator', href: '/gpa-calculator/' }]
      }
      ,
      {
        id: 'assignments-gdb-quiz',
        title: 'Assignments, GDB, Quiz Aur MDB — Graded Activities Kaise Hoti Hain?',
        directAnswer:
          'Semester work mein assignments, GDB (Graded Discussion Board), quizzes aur kuch courses mein MDB shamil hote hain, aur ye sab LMS par diye gaye schedule ke mutabiq submit ya attempt hote hain. Deadline miss ya ghalat/corrupt file par zero mil sakta hai, is liye upload ke baad file dobara khol kar confirm karna lazmi aadat hai. Weightage aur timer jaisi tafseel current course announcement aur handbook se confirm karein.',
        points: [
          'Har activity ki question file, format aur deadline LMS par hoti hai; kisi group se mili hui file par bharosa karne ke bajaye apne course page se lein.',
          'Assignment apne alfaaz mein khud likhein. Copy-paste ya kisi aur ka kaam submit karna plagiarism hai aur zero ke sath disciplinary karwai bhi ho sakti hai.',
          'File format aur size ki shart pehle parhein; ghalat format, corrupt file ya password lagi file aam tor par check nahi hoti.',
          'Quiz se pehle syllabus aur announcement parhein, stable internet rakhein aur attempt ke doran refresh ya tab-switch jaisi harkat se bachein.',
          'GDB mein apna point mukhtasar aur wazeh likhein; submit ke baad tabdeeli aam tor par nahi hoti, is liye pehle draft bana lein.',
          'Marks LMS par check karein aur agar koi activity miss ho jaye to foran official route dekhein; umeed par agla semester na guzarein.',
          'Deadline wali raat LMS slow ho sakta hai, ye student tajurba hai, policy nahi; is liye upload ek din pehle karne ki aadat sab se mehfooz hai.'
        ],
        table: {
          head: ['Activity', 'Kya hai', 'Aam ghalti'],
          rows: [
            ['Assignment', 'Likha hua kaam file ki surat mein upload', 'Copy-paste, ghalat format, corrupt file'],
            ['GDB', 'Discussion topic par apna jawab LMS mein', 'Dusron ka jawab copy karna, jaldi submit'],
            ['Quiz', 'Waqt ke andar MCQs attempt karna', 'Kamzor internet, syllabus na parhna'],
            ['MDB', 'Kuch courses mein discussion-based activity', 'Announcement miss kar dena']
          ]
        },
        links: [OFFICIAL.vulms, { label: 'Assignments Studio: guided practice', href: '/assignments/' }, OFFICIAL.handbook]
      },
      {
        id: 'study-material',
        title: 'Study Material — Handouts, Lecture Videos Aur Books Kahan Milti Hain?',
        directAnswer:
          'Har course ke handouts aur lecture videos LMS par milte hain, aur yehi asal syllabus hai; handout parhna aur lecture dekhna dono sath rakhein. Printed handouts aur books VU Bookshop se order ho sakti hain, aur kuch material OCW (Open Courseware) par bhi available hai. Ghair-official sites se material download karne mein ghalat content aur data ka risk hai, is liye official LMS, OCW aur bookshop hi use karein.',
        points: [
          'Handout ko asal syllabus samjhein: exam ka daira aam tor par wahin se banta hai, is liye har topic handout se lazmi guzarein.',
          'Lecture video concept samajhne ke liye hai aur handout revision ke liye; sirf ek par rukna adhoori tayari hai.',
          'Recommended book har course ke liye zaroori nahi hoti; pehle handout aur lecture mukammal karein, phir zaroorat par book dekhein.',
          'Soft-copy PDF aur slides LMS course page se lein taake version purana na ho.',
          'Printed material chahiye to official VU Bookshop se order karein; lookalike naam wali websites se bachein aur payment se pehle domain check karein.',
          'Offline parhai ke liye handouts pehle se download karke rakhein, khaas tor par safar ya load-shedding walay dinon ke liye.',
          'HEC Digital Library jaisi sahulaton ki current availability official announcement se confirm karein.'
        ],
        table: {
          head: ['Material', 'Kaam', 'Kahan se lein'],
          rows: [
            ['Handout', 'Asal syllabus aur revision', 'LMS course page'],
            ['Lecture video', 'Concept samajhna', 'LMS / official channels'],
            ['Slides / PPT', 'Quick revision', 'LMS course page'],
            ['Printed book', 'Offline gehri parhai', 'Official VU Bookshop'],
            ['OCW material', 'Extra open learning', 'ocw.vu.edu.pk']
          ]
        },
        links: [OFFICIAL.ocw, OFFICIAL.bookshop, { label: 'Subjective solved Q&A bank', href: '/subjective/' }]
      },
      {
        id: 'exam-tayari',
        title: 'Exam Tayari Aur MCQ Practice — Tayari Ka Sahi Tareeqa Kya Hai?',
        directAnswer:
          'Tayari ka behtareen tareeqa handout aur lecture ke baad topic-wise MCQ practice aur purane papers se pattern samajhna hai, ratta nahi. Aakhri dinon mein revision aur apni ghaltiyon ki list par focus karein, naye topics shuru na karein. Koi past paper ya solved file is baat ki guarantee nahi deti ke paper wahin se aayega.',
        points: [
          'Semester ke doran har lecture ke baad chhote notes banayein; exam week mein poora handout pehli dafa parhna sab se bari ghalti hai.',
          'Topic parhne ke foran baad usi topic ke MCQs practice karein aur ghalat sawalon ko error-log mein likhein.',
          'Purane papers pattern aur sawal ki type samajhne ke liye hain; un ke jawabon mein ghalti ho sakti hai, is liye handout se verify karein.',
          'Subjective tayari ke liye jawab likh kar practice karein, sirf parhna kaafi nahi hota.',
          'Midterm aur final term ka syllabus alag hota hai; announcement se confirm karke hi revision plan banayein.',
          'English kamzor ho ya job ke sath waqt kam ho to roz ka chhota lekin regular study hour, haftay bhar ki ek lambi bethak se behtar hai.',
          'Practice resources jo bhi use karein, unhein handout ka badal na samjhein; asal syllabus hamesha official material hai.'
        ],
        links: [
          { label: 'MCQ practice aur Demo Exam', href: '/mcqs/' },
          { label: 'Prep Hub: solved packs', href: '/prep-hub/' },
          { label: 'Subjective solved Q&A bank', href: '/subjective/' }
        ]
      },
      {
        id: 'datesheet-exams',
        title: 'Midterm, Final Term Aur Datesheet — Datesheet Kaise Banayein?',
        directAnswer:
          'Har semester midterm aur final term exams hote hain, aur datesheet aap khud official datesheet interface par apna exam center aur slots chun kar banate hain. Slot confirm honay ke baad change aam tor par nahi hota, is liye pehle din hi plan bana kar slot lein; der karne par achay center aur slot full ho jate hain. Exam windows aur deadlines har semester official notice se confirm karein, static dates par na chalein.',
        points: [
          'Datesheet interface khulne ki khabar LMS announcement se milti hai; us din se pehle apne courses aur pasandeeda center ka plan bana lein.',
          'Ek din mein zyada papers rakhna thaka deta hai; papers ke darmiyan revision ka waqt rakh kar slots chunein.',
          'Center select karte waqt safar ka waqt aur pohanchne ki asani dekhein, sirf qareeb hona hi kaafi nahi hota.',
          'Entrance slip download karke print kar lein aur exam wale din original CNIC ya student card lazmi sath le jayein.',
          'Paper pattern MCQ aur subjective ka mix ho sakta hai aur course ke hisab se badalta hai; current pattern announcement se confirm karein.',
          'Paper miss ho jaye to rescheduling ka official route foran dekhein; is ki shartein aur window notice mein hoti hain.',
          'Dues ya fee block ho to datesheet ruk sakti hai, is liye interface khulne se pehle account clear rakhein.'
        ],
        table: {
          head: ['Qadam', 'Kya karein', 'Kyun'],
          rows: [
            ['Plan banayein', 'Courses aur center pehle se tay karein', 'Slot jaldi full hote hain'],
            ['Slot chunein', 'Papers ke darmiyan waqfa rakhein', 'Revision aur araam dono milein'],
            ['Slip print karein', 'Entrance slip aur CNIC tayar rakhein', 'Baghair in ke entry mushkil hai'],
            ['Waqt par pohanchain', 'Center ka rasta pehle dekh lein', 'Der se paper miss ho sakta hai']
          ]
        },
        links: [OFFICIAL.datesheet, OFFICIAL.vulms, { label: 'Passing marks simulator', href: '/simulator/' }]
      },
      {
        id: 'overseas-exams',
        title: 'Overseas Students Ke Exams — Proctored Paper Kaise Hota Hai?',
        directAnswer:
          'Overseas students exam center ke bajaye proctored online setup se paper dete hain, jis ke liye pehle demo test aur system setup lazmi hota hai. Exam wale din waqt se pehle check-in aur stable internet/webcam setup na ho to paper miss ya reschedule ka risk hota hai. Software aur requirements har semester badal sakti hain, is liye current official guidelines hi follow karein.',
        points: [
          'Demo test ko halka na lein: wahi setup asal paper mein kaam aayega, is liye demo mein hi camera, mic aur internet test kar lein.',
          'Exam wali jagah khamosh aur roshan rakhein aur check-in ke liye waqt se pehle beth jayein.',
          'Backup internet aur power ka bandobast pehle se rakhein; connection tootna paper ka sab se bara risk hai.',
          'Paper miss ho jaye to rescheduling ka official route aur us ki window foran check karein.',
          'Agar exam ke dinon mein Pakistan aana par jaye to status change aur center exam ka route pehle se confirm karein; andazay se paper na dein.',
          'Setup ki tafseeli steps is guide mein freeze nahi ki gayi hain kyun ke wo badalti rehti hain; current official guidelines ka link hamesha sath rakhein.'
        ],
        links: [OFFICIAL.vu, OFFICIAL.datesheet, OFFICIAL.handbook]
      },
      {
        id: 'result-rechecking',
        title: 'Result, Passing Marks Aur Paper Rechecking — Fail Ho Jayen To Kya Karein?',
        directAnswer:
          'Result LMS par announce hota hai aur wahi official result hai; result wale din rush ki wajah se LMS slow ho sakta hai, thoda intezar karke dobara check karein. Passing ka rule course ke assessment scheme se jura hota hai, is liye current passing criteria current handbook aur course announcement se confirm karein. Rechecking ke liye result ke baad di gayi window mein apply karna hota hai.',
        points: [
          'Result sirf LMS par dekhein; social media par ghoomti hui lists aur screenshots par bharosa na karein.',
          'Passing ko sirf total marks se na samjhein: semester work aur final paper, dono hisson ki apni shartein ho sakti hain, jo current handbook se confirm karni hain.',
          'Fail ho jayen to pehle ye samjhein ke kami kis hisse mein rahi, phir repeat ka plan banayein; wahi ghalti dohrana sab se mehnga parta hai.',
          'Rechecking tab sochna chahiye jab waqai totalling ya unmarked sawal ka shak ho; ye poora paper dobara check karwana nahi hota.',
          'Rechecking ki window chhoti hoti hai aur fee ki policy official notice mein hoti hai; window guzarne ke baad apply nahi hota.',
          'Paper miss honay aur fail honay ke rules alag hain; apni surat ke mutabiq section parhein.',
          'CGPA improve karne ka mauqa repeat se mil sakta hai, lekin pehle grading wala section parh kar hisab lagayein.'
        ],
        links: [OFFICIAL.vulms, OFFICIAL.handbook, { label: 'Passing marks simulator', href: '/simulator/' }]
      },
      {
        id: 'grading-gpa',
        title: 'Grading, GPA Aur CGPA — CGPA Kaise Banta Aur Improve Hota Hai?',
        directAnswer:
          'Har course ka grade grade-points mein badalta hai; semester ka GPA usi semester ke courses se aur CGPA tamam semesters ke cumulative record se banta hai. Repeat ya improve kiya gaya course CGPA mein rules ke mutabiq count hota hai, is liye repeat se pehle apna current CGPA aur degree requirement lazmi check karein. Grading matrix aur thresholds current handbook se confirm karein, purane charts par hisab na lagayein.',
        points: [
          'GPA ek semester ki tasveer hai aur CGPA poori degree ki; ek acha semester CGPA ko ahista ahista upar le jata hai.',
          'Credit hours zyada walay course ka grade CGPA par zyada asar dalta hai, is liye un courses ko khaas tawajjo dein.',
          'Kam grade wala course repeat karne se pehle ye confirm karein ke naya grade CGPA mein kaise count hoga.',
          'Probation ka matlab hai ke CGPA required level se neeche hai; aisi surat mein course load aur repeat plan soch samajh kar banayein.',
          'Degree ke liye minimum CGPA ki shart hoti hai; aakhri semester tak intezar karne ke bajaye har semester apna CGPA track karein.',
          'CGPA ko percentage mein badalne ka koi bhi formula tab hi use karein jab wo official ho; warna VU se confirm karein.',
          'Grace marks ya merit list jaisi cheezon ki umeed par plan na banayein; apne marks ko hi buniyad rakhein.'
        ],
        table: {
          head: ['Term', 'Matlab', 'Student ke liye note'],
          rows: [
            ['Grade points', 'Har grade ki numeric value', 'Current grading matrix handbook se lein'],
            ['Semester GPA', 'Sirf is semester ke courses ka average', 'Har semester ke baad check karein'],
            ['CGPA', 'Tamam semesters ka cumulative average', 'Degree requirement se compare karein'],
            ['Probation', 'CGPA required level se neeche', 'Load kam aur repeat plan wazeh rakhein']
          ]
        },
        links: [{ label: 'GPA aur CGPA calculator', href: '/gpa-calculator/' }, OFFICIAL.handbook, OFFICIAL.vulms]
      },
      {
        id: 'semester-freeze-rules',
        title: 'Semester Freeze, Drop, Inactive Aur Readmission — Parhai Rokni Par Jaye To?',
        directAnswer:
          'Agar kisi semester parhai mumkin na ho to semester freeze ka official route hai, lekin freeze ki limits, fee par asar aur scholarship par asar rules ke mutabiq hote hain; freeze se pehle ye teenon confirm karein. Course select na karne ya dues rehne se status inactive ya block ho sakta hai, aur lambi ghair-hazri ke baad readmission ki shartein lagti hain. Purane saalon ke rules ko current rule samajh kar qadam na uthayein.',
        points: [
          'Freeze ka faisla semester ke shuru mein karein; darmiyan mein rukna aam tor par zyada nuqsan deta hai.',
          'Freeze se pehle fee, scholarship aur degree ki maximum duration par asar official route se confirm karein.',
          'Course drop karna aur poora semester freeze karna do alag cheezein hain; apni surat ke mutabiq sahi route chunein.',
          'Inactive status aur dropped-out status mein farq hai; apna current status LMS se check karke hi agla qadam tay karein.',
          'Readmission ki shartein ghair-hazri ki muddat par munhasir hoti hain; purani maloomat par bharosa na karein.',
          'Program change ya campus/status change (home, campus, overseas) ke apne routes hain; har tabdeeli se pehle passed courses par asar confirm karein.',
          'Academic calendar ki dates har semester ki hoti hain; freeze/unfreeze ki window notice se lein, is guide se nahi.'
        ],
        links: [OFFICIAL.handbook, OFFICIAL.vulms, OFFICIAL.vu]
      }
      ,
      {
        id: 'migration-credit-transfer',
        title: 'Migration, Credit Transfer Aur Course Exemption — Dusri University Se Aana Ho To?',
        directAnswer:
          'Dusri university se VU aanay par credit transfer ya course exemption admission ke waqt manga jata hai aur har course ki matching aur eligibility University check karti hai; har purana course automatically exempt nahi hota. VU se bahar migration ke liye NOC ya migration certificate ka route student services se hota hai. Matching ki current shartein admission se pehle official route se confirm karein.',
        points: [
          'Exemption ki darkhwast admission ke waqt hi dein; baad mein purane courses manwana aam tor par mumkin nahi hota.',
          'Har course ka syllabus aur result sath rakhein taake matching check asaan ho.',
          'Exemption milne ki koi guarantee nahi hoti; faisla University ki checking ke baad hota hai.',
          'Lateral entry aur exemption do alag routes hain; apni surat ke mutabiq sahi route pehle confirm karein.',
          'Program change par passed courses aur scholarship par asar pehle pooch lein.',
          'VU chor kar dusri university jana ho to migration certificate ka official process student services se lein, agent se nahi.'
        ],
        links: [OFFICIAL.vu, OFFICIAL.handbook, { label: 'Blog: study guides', href: '/blog/' }]
      },
      {
        id: 'scholarships',
        title: 'Scholarships Aur Fee Concessions — Scholarship Kaise Milti Hai?',
        directAnswer:
          'VU ki apni merit-based aur need-based scholarships hain; naye aur continuing students ke criteria alag hote hain aur shartein poori na honay par scholarship khatam bhi ho sakti hai. Bahar ki schemes har phase mein badalti hain, is liye sirf current official elaan par apply karein aur kisi agent ko paisay na dein. Jo concession official elaan mein verify na ho, usay available samajh kar budget na banayein.',
        points: [
          'Merit scholarship ka taluq aap ke result aur study scheme ke courses se hota hai; criteria current elaan se confirm karein.',
          'Need-based scholarship ke liye documents pehle se tayar rakhein taake window khulne par der na ho.',
          'Scholarship kya cover karti hai aur kab khatam hoti hai, ye shartein apply se pehle parh lein.',
          'Bahar ki schemes, laptop ya relief programs ki eligibility phase ke hisab se badalti hai; purani khabar par apply na karein.',
          'Sibling, orphan ya alumni concession jaisi baatein jab tak official elaan mein na hon, unhein wada na samjhein.',
          'Scholarship ke naam par fee mangne wala hamesha fraud hota hai; apply sirf official portal se karein.',
          'Award list aur deadline ki khabar LMS announcement aur official website se lein.'
        ],
        table: {
          head: ['Scholarship type', 'Kis ke liye', 'Apply route'],
          rows: [
            ['Merit (naye students)', 'Pehli qualification ke result par', 'Admission ke sath evaluation'],
            ['Merit (continuing)', 'Semester result aur CGPA par', 'Criteria elaan se confirm karein'],
            ['Need-based', 'Maali zaroorat walay students', 'Window khulne par documents ke sath apply'],
            ['External schemes', 'Phase par munhasir', 'Sirf current official elaan par']
          ]
        },
        links: [OFFICIAL.vu, OFFICIAL.vulms, { label: 'Student offers aur discounts', href: '/student-offers/' }]
      },
      {
        id: 'fyp-internship-thesis',
        title: 'Final Year Project (FYP / CS619), Internship Aur Thesis — Aakhri Saal Kaise Guzre?',
        directAnswer:
          'Final year project selection se viva tak phases mein chalta hai aur har phase ki deliverable aur deadline supervisor aur LMS se confirm hoti hai. Ready-made project khareed kar submit karna plagiarism aur disciplinary case ban sakta hai, is liye project apna khud banayein. Internship, field experience aur MS thesis ke rules program ke mutabiq hote hain.',
        points: [
          'Project selection ke waqt topic apni samajh aur waqt ke hisab se chunein; bara topic aadha reh jaye to viva mushkil ho jata hai.',
          'Group project ho to kaam ki taqseem pehle din wazeh karein aur har member apna hissa samajh kar rakhe.',
          'Har phase ki deliverable waqt par bhejein; supervisor ka jawab na aaye to official escalation route use karein, intezar mein deadline na guzarein.',
          'Viva ki tayari project ki samajh se hoti hai: jo banaya hai, us ka har hissa apne alfaaz mein samjha sakna lazmi hai.',
          'Internship ya job-holder exemption ka sawal program rules se confirm karein; andazay se khud ko exempt na samjhein.',
          'MS mein thesis aur coursework tracks ke rules alag hote hain; synopsis ka process pehle semester se samajh lein.',
          'Purane project reports sirf format samajhne ke liye dekhein, copy karna plagiarism hai.'
        ],
        links: [{ label: 'CS619 Final Year Project guide', href: '/cs619-guide/' }, OFFICIAL.vulms, OFFICIAL.handbook]
      },
      {
        id: 'student-services',
        title: 'Student Services — Card, Certificates, Correction Aur Complaint Kaise Ho?',
        directAnswer:
          'Student card, bonafide ya character certificate, NOC/migration, profile ya naam ki correction aur complaint, ye sab official student-services routes se hote hain, kisi agent ke zariye nahi. Har service ki current fee aur process official charges list aur page se confirm karein. Screenshot aur tafseel ke sath ticket bhejne se jawab aam tor par tez milta hai.',
        points: [
          'Har service ka route pehle confirm karein: kuch kaam LMS se, kuch support ticket se aur kuch campus se hote hain.',
          'Duplicate card ya certificate ke liye pehle official charges aur required documents check karein.',
          'Naam ya CNIC ki correction documents ki buniyad par hoti hai; admission ke waqt ki ghalti jitni jaldi pakrein, utna asaan hai.',
          'Apna qareebi campus official website se confirm karein; purane address par baghair check kiye na jayein.',
          'Complaint hamesha official route se karein aur ticket number sambhal kar rakhein taake follow-up ho sake.',
          'Forms aur proforma official downloads se lein; purana form reject ho sakta hai.'
        ],
        table: {
          head: ['Service', 'Route', 'Kya chahiye'],
          rows: [
            ['Student card / duplicate', 'Student services', 'ID tafseel aur official charges confirm karein'],
            ['Bonafide / character certificate', 'Student services', 'Maqsad aur documents'],
            ['NOC / migration', 'Student services', 'Wajah aur required record'],
            ['Profile / naam correction', 'Official correction route', 'Supporting documents'],
            ['Complaint', 'Support ticket', 'Tafseel, screenshot, ticket number']
          ]
        },
        links: [OFFICIAL.vu, OFFICIAL.vulms, OFFICIAL.handbook]
      },
      {
        id: 'degree-transcript',
        title: 'Degree, Transcript Aur Convocation — Degree Kaise Milti Hai?',
        directAnswer:
          'Degree complete honay ki shartein, required credit hours, CGPA aur dues clear, poori honay ke baad transcript aur degree ke liye official route se apply hota hai. Partial transcript degree se pehle bhi manga ja sakta hai. Convocation registration aur degree-in-absentia ke elaan har saal official notice se aate hain, is liye static dates par plan na banayein.',
        points: [
          'Aakhri semester se pehle apni completion checklist bana lein: courses, CGPA aur dues, teeno clear hon.',
          'Transcript aur degree ki darkhwast official route se dein aur charges current list se confirm karein.',
          'Partial transcript job ya aagay admission ke liye degree se pehle manga ja sakta hai.',
          'Degree ya transcript mein correction ho to supporting documents ke sath foran apply karein.',
          'Kisi aur ko degree collect karwana ho to nominee wala official process pehle confirm karein.',
          'Convocation mein shirkat ya in-absentia degree, dono ke elaan official notice se aate hain; guest aur registration ki shartein wahin parhein.',
          'HEC attestation aur equivalence ka route degree milne ke baad ka qadam hai; us ki current shartein HEC se confirm karein.'
        ],
        links: [OFFICIAL.vu, OFFICIAL.handbook, { label: 'Blog: aagay ki study aur scholarships', href: '/blog/' }]
      },
      {
        id: 'common-problems',
        title: 'Aam Masail Aur Un Ka Hal — LMS, Fee Ya Deadline Phans Jaye To?',
        directAnswer:
          'Zyada tar masail teen jagah phanstay hain: LMS login ya block, fee update na hona, aur deadline ya datesheet rush. Teeno ka pehla hal official route hai: password reset ya support ticket, payment proof ke sath fee section se rabta, aur deadline se pehle upload ya slot. Screenshot aur wazeh tafseel ke sath ticket bhejne se jawab tez milta hai.',
        points: [
          'Login locked ho to official reset route use karein; bar bar ghalat password lagana masla barha sakta hai.',
          'Fee pay ho kar update na ho to payment proof, voucher number aur date ke sath ticket bhejein.',
          'Assignment upload error aaye to file size, format aur internet check karke dobara try karein, aur error ka screenshot rakhein.',
          'Quiz start na ho ya darmiyan mein ruk jaye to waqt aur error note karke foran official route par report karein; extension ki koi guarantee nahi hoti.',
          'Datesheet fee-block ki wajah se ruke to pehle dues clear karein, phir slot ki koshish karein.',
          'Result wale din LMS slow hona aam student tajurba hai; thoda intezar karke dobara check karein.',
          'Teacher ya MDB reply mein der ho to polite follow-up official route se karein; groups mein shikayat se masla hal nahi hota.',
          'Campus visit tab faidemand hai jab online route se jawab na mile; jane se pehle documents aur ticket number sath rakhein.'
        ],
        table: {
          head: ['Masla', 'Pehla qadam', 'Sath kya rakhein'],
          rows: [
            ['Login locked', 'Official password reset', 'Student ID aur registered email'],
            ['Fee update nahi hui', 'Payment proof ke sath ticket', 'Receipt aur voucher tafseel'],
            ['Upload error', 'Format/size check, dobara try', 'Error screenshot'],
            ['Quiz ruk gaya', 'Foran official report', 'Waqt aur error note'],
            ['Datesheet block', 'Dues clear karein', 'Account status screenshot']
          ]
        },
        links: [OFFICIAL.vulms, OFFICIAL.vu, { label: 'Prep Hub aur practice', href: '/prep-hub/' }]
      },
      {
        id: 'practical-tips',
        title: 'Practical Tips — Job Ke Sath Parhai, Time Aur Self-Discipline Kaise Ho?',
        directAnswer:
          'VU mein kamyabi ka asal formula self-discipline hai: kam lekin regular courses, fixed roz ka study hour, calendar reminders aur deadline se ek din pehle upload. Job ke sath parhne walon ke liye course load halka rakhna aur offline notes ka istemal sab se zyada kaam karta hai. Ye tips student tajurbe par hain, official policy nahi.',
        points: [
          'Roz ka ek fixed study hour tay karein aur usay mobile se door rakhein; regularity, lambai se zyada ahm hai.',
          'Lectures miss ho jayen to weekend par recovery plan banayein; adhoora syllabus exam week par na chhorein.',
          'Har deadline calendar mein reminder ke sath likhein aur upload hamesha ek din pehle karein.',
          'Group study aur notes sharing achi aadat hai, lekin kisi aur ka kaam apne naam se submit karna bilkul mana hai.',
          'Copy-paste, plagiarism aur quiz ya lecture-log ko dhoka dene walay tools bilkul mana hain; in ka istemal disciplinary case ban sakta hai.',
          'Mobile data par parhai ho to handouts pehle download karein aur videos kam quality par dekhein taake data bache.',
          'Load-shedding ya bijli ke masle ke liye quiz aur upload ka backup plan, charged laptop aur dusra internet, pehle se rakhein.',
          'Neend aur sehat ko nazarandaz na karein; thaka hua zehen revision yaad nahi rakhta.'
        ],
        links: [{ label: 'MCQ practice aur Demo Exam', href: '/mcqs/' }, { label: 'Subjective solved Q&A bank', href: '/subjective/' }, OFFICIAL.vulms]
      },
      {
        id: 'official-sources-help',
        title: 'Official Sources Aur Madad — Final Tasdeeq Kahan Se Ho?',
        directAnswer:
          'Har date, fee aur rule ki final tasdeeq sirf official VU sources se hoti hai: vu.edu.pk, Student Handbook, Academic Rules aur LMS announcements. MIHORA guide samajhne ke liye hai; apply, pay aur submit hamesha official page se karein. Jo baat official source par na mile, usay wada ya rule na samjhein.',
        points: [
          'Admission, fee aur scholarship ki khabar official website aur LMS announcement se lein; social media sirf ishara ho sakti hai, saboot nahi.',
          'Student Handbook, Academic Rules aur regulations teen alag documents hain; apne sawal ke mutabiq sahi document parhein.',
          'Plagiarism par zero tolerance hai aur disciplinary karwai ho sakti hai; similarity ki current limits regulations se confirm karein.',
          'News aur announcements regular check karein; zyada tar masail khabar miss karne se bante hain.',
          'Research, alumni, careers aur societies ki maloomat official pages se lein; faide ka koi wada koi nahi kar sakta.',
          'Admission ya degree ki guarantee, fake app aur agent ko paisay, ye teenon scam ki nishaniyan hain.',
          'Madad chahiye to official support ticket route use karein aur ticket number sambhal kar rakhein.'
        ],
        table: {
          head: ['Zaroorat', 'Official jagah', 'Note'],
          rows: [
            ['Admission aur programs', 'vu.edu.pk', 'Current schedule aur eligibility wahin'],
            ['Rules aur handbook', 'handbook.vu.edu.pk', 'Current version hi parhein'],
            ['Parhai aur submission', 'vulms.vu.edu.pk', 'Announcements roz check karein'],
            ['Datesheet', 'datesheet.vu.edu.pk', 'Slot khud banana hota hai'],
            ['Books aur material', 'bookshop.vu.edu.pk / ocw.vu.edu.pk', 'Lookalike domains se bachein']
          ]
        },
        links: [OFFICIAL.vu, OFFICIAL.handbook, { label: 'MIHORA blog aur guides', href: '/blog/' }]
      }
    ],
    faqs: [
      { id: 'faq-admission-kab', question: 'Admission kab open hotay hain?', answer: 'Saal mein do intakes hote hain, Spring aur Fall, aur exact dates har semester official Admission Schedule page par aati hain. Static date par bharosa na karein, current official schedule dekhein.', sectionId: 'admission' },
      { id: 'faq-fee-kitni', question: 'VU ki fee kitni hai?', answer: 'Tuition per credit hour hoti hai, is liye total aap ke selected courses par munhasir hai. Current rates official Fee Structure page se confirm karein; purane amounts par budget na banayein.', sectionId: 'fees' },
      { id: 'faq-exam-ghar-se', question: 'Kya exam ghar se hota hai?', answer: 'Aam tor par nahi: exams exam center par hote hain aur datesheet aap khud banate hain. Overseas students ke liye proctored online setup hota hai.', sectionId: 'vu-kya-hai' },
      { id: 'faq-lms-login', question: 'Student ID aur password kab milega?', answer: 'Admission confirm honay ke baad login details registered email par milti hain. Timing semester ke hisab se ho sakti hai, is liye email aur official notice dono check karte rahein.', sectionId: 'lms-login' },
      { id: 'faq-course-kitne', question: 'Ek semester mein kitne courses lein?', answer: 'Load apni job aur waqt ke hisab se rakhein aur study scheme follow karein. Load ki current limits current handbook aur semester calendar se confirm karein.', sectionId: 'course-selection' },
      { id: 'faq-assignment-miss', question: 'Assignment deadline miss ho jaye to kya hoga?', answer: 'Deadline miss ya ghalat file par zero mil sakta hai. Upload ek din pehle karein aur upload ke baad file khol kar confirm karein.', sectionId: 'assignments-gdb-quiz' },
      { id: 'faq-handout-kahan', question: 'Handouts aur lecture videos kahan milte hain?', answer: 'Har course ke handouts aur lectures LMS par milte hain aur yehi asal syllabus hai. Printed material official VU Bookshop se aur kuch material OCW se mil sakta hai.', sectionId: 'study-material' },
      { id: 'faq-datesheet', question: 'Datesheet kaise banti hai?', answer: 'Datesheet aap khud official interface par center aur slots chun kar banate hain. Slot confirm honay ke baad change aam tor par nahi hota, is liye pehle din plan bana kar slot lein.', sectionId: 'datesheet-exams' },
      { id: 'faq-fail', question: 'Paper fail ho jaye to kya karein?', answer: 'Pehle samjhein kami kis hisse mein rahi, phir repeat ka plan banayein. Passing criteria current handbook se confirm karein aur rechecking ki window miss na karein.', sectionId: 'result-rechecking' },
      { id: 'faq-cgpa', question: 'CGPA kaise improve hota hai?', answer: 'Har semester ke grades CGPA banate hain aur zyada credit hours walay courses ka asar zyada hota hai. Repeat se pehle confirm karein ke naya grade kaise count hoga.', sectionId: 'grading-gpa' },
      { id: 'faq-freeze', question: 'Semester freeze kar sakte hain?', answer: 'Freeze ka official route hai, lekin limits, fee aur scholarship par asar pehle confirm karein. Purane rules ko current samajh kar qadam na uthayein.', sectionId: 'semester-freeze-rules' },
      { id: 'faq-scholarship', question: 'Scholarship kaise milti hai?', answer: 'VU ki merit-based aur need-based scholarships hain aur criteria naye aur continuing students ke liye alag hote hain. Sirf current official elaan par apply karein aur agent ko paisay na dein.', sectionId: 'scholarships' },
      { id: 'faq-fyp', question: 'Final year project ready-made le sakte hain?', answer: 'Nahi. Ready-made project submit karna plagiarism aur disciplinary case ban sakta hai. Project apna khud banayein taake viva mein samjha bhi sakein.', sectionId: 'fyp-internship-thesis' },
      { id: 'faq-degree', question: 'Degree aur transcript kaise milte hain?', answer: 'Completion ki shartein poori honay ke baad official route se apply hota hai aur partial transcript pehle bhi manga ja sakta hai. Charges current official list se confirm karein.', sectionId: 'degree-transcript' },
      { id: 'faq-fee-update', question: 'Fee pay kar di lekin LMS mein update nahi hui, kya karein?', answer: 'Payment proof aur voucher tafseel ke sath official support route se rabta karein. Dues clear na hon to datesheet ya result ruk sakta hai.', sectionId: 'common-problems' },
      { id: 'faq-official', question: 'Kisi date, fee ya rule ki final tasdeeq kahan se ho?', answer: 'Sirf official VU sources se: vu.edu.pk, Student Handbook, Academic Rules aur LMS announcements. Guide samajhne ke liye hai, apply aur pay official page se karein.', sectionId: 'official-sources-help' }
    ]
  }
];

const HANDBOOK_URL = 'https://study.mihora.tech/handbook';

/** Truthful structured data built from the same registry the page renders. */
export function buildHandbookJsonLd(): object[] {
  const universities = HANDBOOK_UNIVERSITIES;
  const lastUpdated = universities.reduce(
    (latest, u) => (u.lastUpdated > latest ? u.lastUpdated : latest),
    universities[0]?.lastUpdated ?? ''
  );
  const names = universities.map((u) => u.name).join(', ');
  const article = {
    '@type': 'Article',
    '@id': `${HANDBOOK_URL}#article`,
    headline: `Student Handbook — ${names}`,
    description:
      'University-wise student handbook in Roman Urdu: admission, programs, fee model, LMS, course selection, assignments, exams, grading, scholarships, degree aur official sources.',
    inLanguage: 'ur-Latn',
    dateModified: lastUpdated,
    mainEntityOfPage: HANDBOOK_URL,
    author: { '@type': 'Organization', name: 'MIHORA VU Study', url: 'https://study.mihora.tech/' },
    publisher: { '@type': 'Organization', name: 'MIHORA VU Study', url: 'https://study.mihora.tech/' },
    about: universities.map((u) => ({ '@type': 'CollegeOrUniversity', name: u.name }))
  };
  const faqPage = {
    '@type': 'FAQPage',
    '@id': `${HANDBOOK_URL}#faqs`,
    inLanguage: 'ur-Latn',
    mainEntity: universities.flatMap((u) =>
      u.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer }
      }))
    )
  };
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${HANDBOOK_URL}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://study.mihora.tech/' },
      { '@type': 'ListItem', position: 2, name: 'Student Handbook', item: HANDBOOK_URL }
    ]
  };
  return [article, faqPage, breadcrumb];
}
