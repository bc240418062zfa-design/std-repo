// Canonical VU Student Handbook FAQ data — single source of truth.
// Consumed by: src/pages/StudentHandbookPage.tsx (runtime UI),
// scripts/prerender-routes.ts (prerendered HTML + FAQPage JSON-LD).
// Words are verbatim student-facing content: do not reword.

export interface FAQItem {
  id: string;
  category: 'sessional' | 'exams' | 'grading' | 'fee-freeze' | 'overseas';
  question: string;
  urduQuestion: string;
  shortAnswer: string;
  detailedPoints: string[];
  actionAdvice?: string;
  isHighFrequency?: boolean;
}

export const TOP_VU_FAQS: FAQItem[] = [
  // 1. Sessional & Grace Period FAQs
  {
    id: 'faq-assignment-missed',
    category: 'sessional',
    question: 'If I miss an assignment or score zero, will I fail the course?',
    urduQuestion: 'Agar Assignment miss ho jaye ya zero marks milein to kya subject fail ho jata hai?',
    shortAnswer: 'Bilkul nahi! Sessional activities overall 15-20% weightage rakhti hain. Subject direct fail nahi hota, lekin CGPA par asar parta hai.',
    detailedPoints: [
      'Assignments, Quizzes aur GDBs course ke First Half ka hissa hain jinka total weightage aam tor par 15% se 20% hota hai.',
      'VU ke official 20% Two-Half rule ke mutabiq aapko First Half ke majmooyi (collective) marks mein se kam az kam 20% lene hotay hain, jo ke Midterm exam se asani se cover ho jatay hain.',
      'Kisi aik assignment mein 0 aane se subject fail nahi hota, bas aapki final percentage 3-5% drop hoti hai.'
    ],
    actionAdvice: 'Agar assignment miss ho jaye to bilkul pareshan na hon, aane walay Quizzes aur Midterm paper mein achhi tiyari karke marks cover karein.',
    isHighFrequency: true
  },
  {
    id: 'faq-grace-period',
    category: 'sessional',
    question: 'How does the 24-hour Assignment Grace Period work, and are marks deducted?',
    urduQuestion: 'Assignment mein 24-Hour Grace Period ka kya rule hai aur kya ispar marks kat-tay hain?',
    shortAnswer: 'Due date ke aglay 24 ghantay grace period hota hai aur is doran submit karnay par exact 100% marks miltay hain bina kisi penalty ke!',
    detailedPoints: [
      'Virtual University har regular assignment ke baad 24 ghantay ka grace period automatically enable karti hai.',
      'Grace period ke andar submit karne par koi marks deduction nahi hoti, aapko full evaluation milti hai.',
      'Grace period khatam hotay hi LMS par upload link foran gayab ho jata hai. Virtual University instructors email par assignments kabhi accept nahi karte.'
    ],
    actionAdvice: 'Grace period ko sirf bijli ya internet emergency ke liye reserve rakhein; regular due date par submit karne ko aadat banayein.',
    isHighFrequency: true
  },
  {
    id: 'faq-quiz-disconnect',
    category: 'sessional',
    question: 'Can I retake a quiz if electricity goes off or internet disconnects?',
    urduQuestion: 'Quiz ke doran agar bijli chali jaye ya internet band ho jaye to kya re-take mil sakta hai?',
    shortAnswer: 'Nahi! Virtual University mein quizzes ka koi re-take nahi hota.',
    detailedPoints: [
      'Har MCQ question par 90-second ka server-side countdown timer chalta hai jo browser band hone par bhi rukta nahi.',
      'Agar internet disconnect ho ya browser refresh kiya jaye to current question automatic submit ho jata hai aur baqi sawal skip ho saktay hain.',
      'VU IT department ya instructor ticket generate karne par bhi quiz dobara reset nahi karta.'
    ],
    actionAdvice: 'Quiz attempt karne se pehle laptop ko charge rakhein aur mobile data hotspot ka backup zaroor connectable rakhein.',
    isHighFrequency: true
  },
  {
    id: 'faq-gdb-plagiarism',
    category: 'sessional',
    question: 'What is the word limit for GDB and what happens if I copy-paste?',
    urduQuestion: 'GDB (Graded Discussion Board) mein copy-paste karne se kya hota hai aur word limit kitni hai?',
    shortAnswer: 'Strict 150 se 200 words limit hoti hai aur copy-paste karne par direct ZERO marks miltay hain.',
    detailedPoints: [
      'GDB LMS ke message box mein direct type karke post kiya jata hai (MS Word file upload nahi hoti).',
      'Agar aapka answer kisi doosre student ya internet / YouTube group solution se match ho jaye to automated Turnitin checker 0 marks deta hai.',
      'GDB sirf aik martaba post hota hai; post karne ke baad edit ya delete karne ka koi option nahi hota.'
    ],
    actionAdvice: 'Apne alfaz mein 3-4 mukhtasar conceptual points likhein. Original likhai par pure 3 se 5 marks mil jatay hain.'
  },

  // 2. Exam & Date Sheet FAQs
  {
    id: 'faq-reschedule-procedure',
    category: 'exams',
    question: 'If I miss an exam, when and how can I apply for rescheduling?',
    urduQuestion: 'Agar paper miss ho jaye to reschedule kab aur kaisay apply hota hai?',
    shortAnswer: 'Missed paper ke 24 ghantay baad VULMS Student Services se apply karein, fee PKR 2,000 per paper hai.',
    detailedPoints: [
      'Apply karne ka rasta: VULMS > Student Services > Examinations Department > "Apply for Rescheduling of Papers".',
      'Missed paper actual time slot guzarne ke taqreeban 24 ghantay baad portal par show hota hai.',
      'Rescheduling fee: PKR 2,000 (Local students) aur $25 (Overseas students) per paper hai, jo ke non-refundable hoti hai.',
      'Rescheduled exams semester exam schedule ke aakhri do dino mein conduct hotay hain.',
      'Direct relative ki death ki soorat mein 7 din ke andar death certificate submit karne par fee maaf hoti hai.'
    ],
    actionAdvice: 'Reschedule ki sahulat har paper ke liye sirf aik dafa milti hai, is liye rescheduled time par har soorat center pohnchein.',
    isHighFrequency: true
  },
  {
    id: 'faq-mandatory-documents',
    category: 'exams',
    question: 'What documents are mandatory to enter the VU Examination Hall?',
    urduQuestion: 'Exam Hall mein entry ke liye kaunse documents hona lazmi hain?',
    shortAnswer: 'Printed Exam Entrance Slip (Roll No Slip) + Original CNIC / B-Form / VU Student ID Card / Passport.',
    detailedPoints: [
      'datesheet.vu.edu.pk se print ki hui Exam Entrance Slip lazmi honi chahiye.',
      'Original CNIC ya Nadra B-Form (18 saal se kam umar ke liye) ya Original Passport ya Original VU Student Card.',
      'Mobile phone mein tasweer ya photocopy bilkul qabil-e-qabool nahi hoti.',
      'Mobile phones, smartwatches, handsfree, storage devices, aur bags exam hall ke andar strictly prohibited hain.'
    ],
    actionAdvice: 'Exam se aik din pehle slip ka hardcopy print nikal kar apne bag/wallet mein rakh lein taake subah time zaya na ho.',
    isHighFrequency: true
  },
  {
    id: 'faq-roll-no-slip-writing',
    category: 'exams',
    question: 'Why is rough work or writing strictly prohibited on the Roll No Slip?',
    urduQuestion: 'Roll Number Slip par rough work ya pencil se likhna kyun mana hai?',
    shortAnswer: 'Slip par kuch bhi likhna official Unfair Means (UFM) case banata hai jisse semester cancel ho sakta hai!',
    detailedPoints: [
      'VU Examination Rules ke mutabiq Roll No Slip ke aglay ya pichlay hissay par koi formula, calculation ya note likhna cheating consider hota hai.',
      'Rough work ke liye exam hall invigilator official plain sheet faraham karta hai.',
      'Paper khatam hone par rough sheet invigilator ko wapis jama karwana hoti hai.'
    ],
    actionAdvice: 'Rough work ke liye sirf invigilator se scratch sheet maangein, slip par aik lafz bhi na likhein.',
    isHighFrequency: true
  },
  {
    id: 'faq-datesheet-rush',
    category: 'exams',
    question: 'Why is it critical to create the Date Sheet within the first 1-2 hours of opening?',
    urduQuestion: 'Date Sheet khultay hi pehle 1-2 ghantay mein banana kyun itna ahem hai?',
    shortAnswer: 'First-come, first-served seat allocation rule ki wajah se preferred campus aur time slots foran bhar jatay hain!',
    detailedPoints: [
      'Har exam center mein computer labs ki seats limited hoti hain.',
      'Subah aur dopehar ke asan slots pehle 30 minutes mein book ho jatay hain.',
      'Late datesheet banane par aapko door ke campus ya mushkil timings (maslan shaam late) par paper select karna parta hai.',
      'Deadline guzarne par PKR 500 se PKR 1,000 late fee fine lagta hai.'
    ],
    actionAdvice: 'Date sheet opening notification aatay hi foran login karke apna schedule bana lein.',
    isHighFrequency: true
  },

  // 3. Grading & Probation FAQs
  {
    id: 'faq-two-half-rule',
    category: 'grading',
    question: 'What is the 20% Two-Half Rule and how does it cause unexpected failure?',
    urduQuestion: 'The 20% Two-Half Rule aakhir hai kya aur iski wajah se pass student fail kaisay hota hai?',
    shortAnswer: 'Sessional mein >= 20% aur Final Term paper mein independently >= 20% score karna lazmi hai!',
    detailedPoints: [
      'First Half: Quizzes + Assignments + GDB + Midterm (minimum 20% score hona chahiye).',
      'Second Half: Final Term Examination paper (minimum 20% score hona chahiye, maslan 60 marks mein se kam az kam 12 marks).',
      'Aggregate Condition: Dono halves ko mila kar total aggregate 50% (Standard D) ya 40% (Passing Floor) hona chahiye.',
      'Critical Case: Agar kisi student ke Sessional + Midterm mein 100% marks hon lekin Final paper mein sirf 11 marks (less than 20%) ayein, to wo automatic FAIL ("F" grade) ho jata hai!'
    ],
    actionAdvice: 'Hamara Exam Passing Simulator tool (/simulator) use karein jahan aap exact marks daal kar live status check kar saktay hain.',
    isHighFrequency: true
  },
  {
    id: 'faq-academic-probation',
    category: 'grading',
    question: 'When does Academic Probation trigger and what are its penalties?',
    urduQuestion: 'Academic Probation kab lagti hai aur iske nuqsanaat kya hain?',
    shortAnswer: '1st semester mein CGPA < 1.50 aur aagay CGPA < 2.00 par probation lagti hai, aur workload 12 credit hours tak mehdood ho jata hai.',
    detailedPoints: [
      'Normal student ko 18 credit hours (6 subjects) allowed hotay hain, jabke probation par sirf 12 credit hours (4 subjects).',
      'Student ko pehle fail ya low "D" grade subjects repeat karne ki hidayat di jati hai.',
      'Lagataar do probations aane par academic review aur dismissal notice issue hota hai.',
      'Graduation ke liye overall CGPA 2.00 / 4.00 hona qanooni taur par lazmi hai.'
    ],
    actionAdvice: 'Initial semesters mein low "D" grades ko foran repeat karein kyunke shuru ke courses ka CGPA par sab se zyada impact hota hai.',
    isHighFrequency: true
  },

  // 4. Fee & Freeze FAQs
  {
    id: 'faq-fee-installments',
    category: 'fee-freeze',
    question: 'Can semester fees be converted into easy installments?',
    urduQuestion: 'Kya semester fee ko installments mein convert karwaya ja sakta hai?',
    shortAnswer: 'Jee haan! VULMS Account Book se fee voucher ko 2 se 3 installments mein convert kiya ja sakta hai.',
    detailedPoints: [
      'Course selection ke baad generate hone wale semester fee voucher ke samne "Installment" ka button aata hai.',
      'Button click karke aap 2 ya 3 monthly installments choose kar saktay hain.',
      'Installment fee JazzCash, EasyPaisa, 1Link 1Bill, KUICKPAY, ya bank challan ke zariye 24/7 pay ho sakti hai bina kisi extra charges ke.'
    ],
    actionAdvice: 'Agar budget tight ho to voucher generate hotay hi installments bana lein taake late fee fine na lage.'
  },
  {
    id: 'faq-semester-freeze',
    category: 'fee-freeze',
    question: 'How many times and when can a student freeze a semester?',
    urduQuestion: 'Semester Freeze kitni baar aur kab tak karwa saktay hain?',
    shortAnswer: 'Maximum 2 consecutive semesters freeze kiye ja saktay hain, Midterm se pehle apply karna zaroori hai.',
    detailedPoints: [
      'Procedure: VULMS > Student Services > Semester Freeze.',
      'Midterm exam se pehle freeze ki request approve karwani hoti hai.',
      'Agar koi student lagataar 2 semesters se zyada baghair permission university chor de to admission cancel ho jata hai.',
      'Semester unfreeze karne ke liye aglay semester ke start par course selection window mein apply karein.'
    ],
    actionAdvice: 'Freeze karte waqt accounts department se clear karwayein ke koi pending dues na hon.'
  },

  // 5. Overseas & Degree Clearance FAQs
  {
    id: 'faq-overseas-pakistan',
    category: 'overseas',
    question: 'If an overseas student visits Pakistan during exams, can they sit online from Pakistan?',
    urduQuestion: 'Overseas student agar exams ke doran Pakistan aaye to kya wo online exam de sakta hai?',
    shortAnswer: 'Bilkul nahi! Pakistan ke andar baith kar overseas online exam dena strictly illegal hai.',
    detailedPoints: [
      'Agar overseas student exam ke doran Pakistan travel karta hai to usay foran overseas directorate se study status local campus mein convert karwana parta hai.',
      'Pakistan mein rehtay hue sirf physical VU exam center par paper diya ja sakta hai.',
      'IP address tracking se Pakistan IP detect hone par online paper cancel aur UFM case ban jata hai.'
    ],
    actionAdvice: 'Agar Pakistan aane ka plan ho to exam se kam az kam 2 haftay pehle campus conversion apply karein.'
  },
  {
    id: 'faq-hec-attestation',
    category: 'overseas',
    question: 'How to get VU degree and transcript attested by HEC after graduation?',
    urduQuestion: 'Degree aur Transcript complete hone par HEC Attestation kaisay hoti hai?',
    shortAnswer: 'Degree audit ke baad eservices.hec.gov.pk se online attestation apply karein.',
    detailedPoints: [
      'Degree completion criteria: Tamam required credit hours pass hon aur cumulative CGPA >= 2.00 ho.',
      'VULMS Student Services se Provisional Certificate ya Official Transcript apply karein.',
      'HEC E-Services portal par account bana kar VU registration number aur degree details enter karein.',
      'TCS courier service ya walk-in appointment ke zariye HEC stamp aur verification ticket lagta hai.'
    ],
    actionAdvice: 'Overseas job ya higher studies ke liye transcript aur provisional dono attest karwayein.'
  },

  // 6. Account, Calculators, Lecture Videos & Degree Rules FAQs
  {
    id: 'faq-account-blocked-fee',
    category: 'fee-freeze',
    question: 'Why does VULMS show "Account is blocked due to non-payment of fee" and how to unblock it immediately?',
    urduQuestion: 'Fee dues ki wajah se VULMS block ho jaye to foran unblock kaisay hota hai?',
    shortAnswer: 'Challan pay karne ke 15-30 minutes baad LMS auto-unblock ho jata hai. Agar delay ho to Support ticket send karein.',
    detailedPoints: [
      'Jab fee due date guzar jaye to VULMS auto-block mode mein chala jata hai aur lectures, assignments ya date sheet access suspend ho jati hai.',
      'Aap JazzCash, EasyPaisa, 1Link (1Bill), KUICKPAY ya bank challan ke zariye kisi bhi waqt fees pay kar saktay hain.',
      'Electronic payment (JazzCash / EasyPaisa / 1Link) ki confirmation aam tor par 15 se 30 minutes mein VU account system update karti hai.',
      'Agar 1 ghantay ke baad bhi LMS open na ho to support.vu.edu.pk par Accounts Department ko Challan Number aur transaction screenshot ke sath ticket open karein.'
    ],
    actionAdvice: 'Exams aur Datesheet se kam az kam 3 din pehle dues clear karein taake datesheet bananay mein koi rukawat na aye.',
    isHighFrequency: true
  },
  {
    id: 'faq-video-attendance-rule',
    category: 'sessional',
    question: 'Are watching LMS lecture videos and answering pop-up quizzes compulsory to appear in exams?',
    urduQuestion: 'Kya LMS par lecture videos dekhna aur pop-up quizzes solve karna exam dene ke liye lazmi hai?',
    shortAnswer: 'Jee haan! Designated courses mein kam az kam 80-100% lecture video progress lazmi hoti hai warna date sheet block ho jati hai.',
    detailedPoints: [
      'VU ne naye semesters mein Video Progress Enforcement lagai hui hai jisme har topic ki video poori dekhna shart hai.',
      'Video ke doran aane wale in-video reflection quizzes ka sahi jawab dena parta hai tab ja kar agla lecture unlock hota hai.',
      'Agar aap kisi subject ki required percentage complete nahi karte to datesheet banatay waqt wo subject disabled ya ineligible show hota hai.'
    ],
    actionAdvice: 'Aakhri hafte par bojh daalne ke bajaye har hafte ke lectures usi hafte cover karein taake end par rush na banay.',
    isHighFrequency: true
  },
  {
    id: 'faq-course-repeat-improvement',
    category: 'grading',
    question: 'Can I repeat a course to improve a "D" or "F" grade, and how does it calculate into the CGPA?',
    urduQuestion: 'Kya "D" ya "F" grade walay subject ko repeat karke CGPA improve kiya ja sakta hai?',
    shortAnswer: 'Jee haan! Behtar (higher) grade aapke CGPA mein add hota hai jabke puraana grade transcript par "I" (Improvement) ke sath rehta hai.',
    detailedPoints: [
      'Student kisi bhi "D" ya "F" grade walay course ko aglay semester ki Course Selection window mein dobara enroll kar sakta hai.',
      'Agar naye attempt mein behtar grade aye (maslan D se B ya A) to naya grade CGPA mein count hota hai aur puraana grade neutralize ho jata hai.',
      'Official transcript par dono attempts show hoti hain, lekin final CGPA hamesha highest obtained grade par calculate hota hai.',
      '"C" ya us se oopar ke grades ko repeat karne ki permission nahi hoti.'
    ],
    actionAdvice: 'Initial semesters ke "D" grades ko lazmi repeat karein kyunke wo CGPA ko girnay se bacha letay hain.',
    isHighFrequency: true
  },
  {
    id: 'faq-physical-calculator-exam',
    category: 'exams',
    question: 'Are physical scientific calculators allowed in the VU Exam Center, or must students use software calculators?',
    urduQuestion: 'Exam hall mein kya physical scientific calculator lay jana allowed hai ya computer software calculator use karna hota hai?',
    shortAnswer: 'Standard non-programmable physical scientific calculators allowed hain (e.g. Casio fx-82 / fx-991), programmable devices strictly banned hain.',
    detailedPoints: [
      'Invigilators entry gate par scientific calculator ko physically check karte hain; memory-storing ya graphic programmable calculators confiscated ho jatay hain.',
      'In addition, VU Examination Software ke andar built-in Scientific Calculator aur Windows Calculator har waqt available rehta hai.',
      'Mathematics aur programming courses ke liye MathType aur Dev-C++ exam computer par pre-installed hotay hain.'
    ],
    actionAdvice: 'Exam se pehle calculator ki battery check karein aur standard Casio non-programmable model carry karein.',
    isHighFrequency: true
  },
  {
    id: 'faq-exam-software-shortcuts',
    category: 'exams',
    question: 'How does copy-paste work in VU Exam Software, and can answers be copied from external files?',
    urduQuestion: 'VU Exam Software mein MathType aur Dev-C++ se answer copy-paste kaisay hota hai?',
    shortAnswer: 'MathType aur Dev-C++ se paper answer box mein Ctrl+V se paste hota hai, lekin question text copy karna disabled hota hai.',
    detailedPoints: [
      'Exam software mein question ka text copy karna intentionally block hota hai taake paper leak ya external search na ho sake.',
      'MathType equations ko select karke Ctrl+C karein aur Exam Software ke subjective box mein Ctrl+V daba kar asani se paste karein.',
      'Dev-C++ ya Notepad par likha gaya code direct paper software ke answer box mein paste kiya ja sakta hai.'
    ],
    actionAdvice: 'Shortcuts practice karne ke liye VU demo exam application ko exam se pehle chala kar check karein.'
  },
  {
    id: 'faq-cs619-final-project',
    category: 'grading',
    question: 'What happens if a student fails the Final Year Project (CS619 / MCM619) Viva Voce or SRS document?',
    urduQuestion: 'Final Year Project (CS619) ya Viva presentation mein fail honay par kya hota hai?',
    shortAnswer: 'Proposal/SRS reject hone par revision time milta hai; Final Viva fail hone par aglay semester project dobara register karna parta hai.',
    detailedPoints: [
      'CS619 teen main phases par mushtamil hota hai: Proposal & SRS, Design Document & Test Phase, aur Final Code & Viva Voce.',
      'Initial phases mein supervisor comments de kar resubmission ka chance faraham karta hai.',
      'Agar final external viva mein student viva committee ko satisfy na kar sake to project fail ho jata hai aur next semester course selection mein dobara fee ke sath enroll karna parta hai.'
    ],
    actionAdvice: 'Har phase ke supervisor deadlines ko strictly follow karein aur project ka working code khud likhein ya samjhein.'
  },
  {
    id: 'faq-grace-marks-policy',
    category: 'grading',
    question: 'Does Virtual University award Grace Marks if a student is failing by 1 or 2 marks?',
    urduQuestion: 'Kya Virtual University 1 ya 2 marks se fail honay par Grace Marks deti hai?',
    shortAnswer: 'Academic council board margin par 1-2 grace marks borderline pass karne ke liye auto-round off karti hai, lekin iska koi manual claim nahi hota.',
    detailedPoints: [
      'VU grading engine 49.5% ya 49% ko general passing threshold (50%) par push karne ke liye institutional rounding lagata hai.',
      'Lekin Two-Half 20% rule par koi grace marks nahi miltay; Final paper mein kam az kam 20% score hona strictly mandatory hai.',
      'Instructor ya Controller Examinations ko grace marks ke liye email karne se result change nahi hota.'
    ],
    actionAdvice: 'Kabhi bhi borderline 50% ka target na banayein; hamesha 65%+ ki tiyari karein taake risk zero rahay.'
  },
  {
    id: 'faq-max-degree-duration',
    category: 'fee-freeze',
    question: 'What is the maximum allowed duration to complete a BS or Master\'s degree in Virtual University?',
    urduQuestion: 'Virtual University mein 4-year BS ya 2-year Associate Degree complete karne ki maximum time limit kitni hoti hai?',
    shortAnswer: 'HEC aur VU policy ke mutabiq 4-year BS degree maximum 6 to 7 saal mein, aur 2-year degree maximum 3 to 4 saal mein complete karni hoti hai.',
    detailedPoints: [
      'Normal duration: BS (4 years / 8 semesters), ADP (2 years / 4 semesters).',
      'Maximum extension: HEC standard policy ke mutabiq actual duration se 50% zyada time allow hota hai (BS ke liye up to 6 or 7 years).',
      'Agar maximum duration ke andar degree requirements poori na hon to student status terminate ho jata hai.'
    ],
    actionAdvice: 'Semesters ko bila-wajah freeze na karein taake maximum time limit exceed na ho.'
  },

  // 7. Authentic Essential FAQs (Rechecking, Add/Drop, Scholarships, Zero Semester, Credit Transfer, Weightage, Transcript)
  {
    id: 'faq-paper-rechecking',
    category: 'exams',
    question: 'How can I apply for Paper Rechecking if my exam marks seem lower than expected?',
    urduQuestion: 'Agar exam marks umeed se kam ayein to Paper Rechecking kaisay aur kitni fee mein hoti hai?',
    shortAnswer: 'Result aane ke 5 se 7 din ke andar VULMS Student Services se apply karein; fee PKR 500 (Local) aur $20 USD (Overseas) per paper hai.',
    detailedPoints: [
      'Apply karne ka rasta: VULMS > Student Services > Examinations Department > "Apply for Paper(s) Rechecking".',
      'Time Window: Midterm ya Final-Term result announce honay ke baad sirf prescribed days (aam tor par 5 se 7 din) tak link open rehta hai.',
      'Fee Schedule: Local students ke liye PKR 500 per paper aur Overseas students ke liye $20 USD per paper non-refundable challan hota hai.',
      'Scope of Rechecking: Rechecking mein sirf marks totals aur un-checked/unmarked sawalon ki tasdeeq hoti hai; checked answers ki poori re-marking nahi hoti.'
    ],
    actionAdvice: 'Result notification par aakhri tareekh zaroor check karein; deadline guzarne par portal link automatic close ho jata hai.',
    isHighFrequency: true
  },
  {
    id: 'faq-add-drop-inactive',
    category: 'sessional',
    question: 'Can I add, drop, or replace a subject after semester classes start, and what happens if I select no courses?',
    urduQuestion: 'Classes shuru honay ke baad kya course add/drop ya change kar saktay hain, aur select na karne par kya hota hai?',
    shortAnswer: 'Jee haan! Semester ke shuru mein Add/Drop deadline tak course change ho saktay hain; agar koi course select na karein to student "Inactive" ho jata hai.',
    detailedPoints: [
      'Course Selection link semester start honay se pehle khulta hai aur ibtadai hafton ki Add/Drop deadline tak aap subjects add, drop ya replace kar saktay hain.',
      'Add/Drop deadline guzarne ke baad fee voucher lock ho jata hai aur us semester mein mazeed koi tabdeeli nahi ho sakti.',
      'Agar continuing student deadline tak koi bhi course select na kare to wo us semester ke liye "Inactive Student" declare hota hai aur aglay semester Re-Admission rules aur fine lagu hoti hai.'
    ],
    actionAdvice: 'Agar aap parhai jaari nahi rakh saktay to course selection skip karne ke bajaye proper Semester Freeze apply karein.',
    isHighFrequency: true
  },
  {
    id: 'faq-merit-need-scholarship',
    category: 'fee-freeze',
    question: 'What are the exact eligibility rules for VU Merit-Based and Need-Based Scholarships?',
    urduQuestion: 'VU mein Merit aur Need-Based Scholarship kab aur kin students ko milti hai?',
    shortAnswer: 'Merit scholarship automatic milti hai (CGPA >= 3.00 + Semester GPA >= 3.25); Need-Based ke liye har semester VULMS Accounts se apply karna hota hai.',
    detailedPoints: [
      'Merit Scholarship (Continuing Students): Aapka minimum CGPA 3.00 aur current semester GPA kam az kam 3.25 hona chahiye, aur prescribed study-scheme credits complete honay chahiyen (alag form nahi bharna parta).',
      'Allocation Limit: Har program ki separate merit list banti hai jisme per 50 students par 1 scholarship (maximum 10 per program) di jati hai.',
      'New Admissions Merit: Entry qualification mein kam az kam 65% marks (ya 3.00/4.00 CGPA) honay par merit list mein shamil kiya jata hai.',
      'Need-Based Scholarship: Deserving students har semester window khulnay par VULMS > Student Services > Accounts > "Need Based Scholarship" se apply karein. Yeh sirf tuition fee cover karti hai aur 1 semester ke liye valid hoti hai.'
    ],
    actionAdvice: 'Har semester course selection ke baad VU Notice Board check rakhein kyunke Need-Based scholarship link mehdood dino ke liye open hota hai.',
    isHighFrequency: true
  },
  {
    id: 'faq-zero-semester-rules',
    category: 'grading',
    question: 'What is the Zero Semester in VU and can courses be exempted during or after it?',
    urduQuestion: 'Zero Semester kya hota hai aur iske courses clear karne ka kya rule hai?',
    shortAnswer: 'Zero Semester 18-week bridge semester hai jisme tamama foundational courses aik hi attempt mein >= 2.00 GPA ke sath pass karne hotay hain.',
    detailedPoints: [
      'Eligibility Target: Yeh un applicants ke liye hota hai jo basic degree rakhtay hon lekin unke marks/CGPA regular admission criteria (maslan 45% ya 2.0 CGPA) se kam hon.',
      'Prescribed Courses: Aam tor par MTH001 (Elementary Math), ENG001 (Elementary English), aur CS001 (Computer Proficiency) parhaye jatay hain.',
      'Pass Requirement: Zero Semester ke tamama subjects aik hi 18-week semester mein pass karna aur kam az kam 2.00 GPA lena lazmi hai tab regular degree admission milta hai.',
      'No Exemption Rule: Zero Semester ke dauran ya iske zariye aane walay candidates ko kisi course ki exemption ya credit transfer nahi milta.'
    ],
    actionAdvice: 'Zero Semester ke kisi aik subject ko bhi halka na lein kyunke aik subject fail honay par poora eligibility attempt zaya ho jata hai.'
  },
  {
    id: 'faq-credit-transfer-exemption',
    category: 'grading',
    question: 'Can I transfer credits or get course exemption in VU from another HEC-recognized university?',
    urduQuestion: 'Doosri HEC university se parhay hue subjects ki VU mein Course Exemption ya Credit Transfer ho sakti hai?',
    shortAnswer: 'Jee haan! Equivalence Committee minimum "B" grade (71%+) aur 75% syllabus similarity honay par course exemption approve kar sakti hai.',
    detailedPoints: [
      'Grade & Similarity Condition: Pichli HEC-recognized university se course kam az kam "B" grade (ya annual system mein 71%+) ke sath pass ho aur VU course outline se kam az kam 75% mutabiqat rakhta ho.',
      'Non-Exemptible Subjects: Core Computing, Specialization subjects, aur Final Year Project / Thesis par kisi soorat exemption nahi milti.',
      'Minimum Residency: Degree award honay ke liye VU mein kam az kam 2 saal ki resident study aur Equivalence Committee ki baqaida manzoori zaroori hoti hai.'
    ],
    actionAdvice: 'Admission ke foran baad apna official transcript aur syllabus outlines Equivalence portal par upload karein taake repeat courses par fee zaya na ho.'
  },
  {
    id: 'faq-midterm-finalterm-weightage',
    category: 'exams',
    question: 'How are Midterm, Final-Term, and Sessional marks weighted in VU total course grades?',
    urduQuestion: 'Course ke 100 marks mein Midterm, Final Term aur Assignments/Quizzes ki weightage kitni hoti hai?',
    shortAnswer: 'Aam tor par Formative/First Half 35-40% (Sessional 15-20% + Midterm 20-25%) aur Final-Term Exam 60-65% weightage rakhta hai.',
    detailedPoints: [
      'First Half (Formative Assessment): Ismein Quizzes, Assignments, GDBs, aur Midterm Exam shamil hotay hain (kul mil kar taqreeban 35% se 40% course weightage).',
      'Second Half (Summative Exam): Final-Term paper akele taqreeban 60% se 65% marks hold karta hai, is liye Final-Term mein acha score pooray grade ko A/B par le jata hai.',
      'Course-Specific Check: Har subject ka exact breakdown (e.g. CS, MTH, ENG) us course ke VULMS "Grading Scheme" tab mein wazeh likha hota hai.'
    ],
    actionAdvice: 'Apne course ke VULMS Grading Scheme tab se exact % dekh kar hamare Passing Marks Simulator (/simulator) mein calculate karein.',
    isHighFrequency: true
  },
  {
    id: 'faq-exam-time-distribution',
    category: 'exams',
    question: 'How much time and how many MCQs vs Subjective questions come in VU Midterm and Final exams?',
    urduQuestion: 'VU Midterm aur Final Term paper ka time kitna hota hai aur kitne MCQs + Short/Long questions aatay hain?',
    shortAnswer: 'Midterm aam tor par 60 minutes (MCQs + 2/3/5-mark questions) aur Final-Term 90-120 minutes (~40 MCQs + short/long subjective questions) ka hota hai.',
    detailedPoints: [
      'Midterm Pattern: Lectures 1–22 (ya first half syllabus) par mushtamil 60-minute paper jisme objective MCQs ke sath 2, 3, aur 5 marks ke mukhtasar aur long subjective sawal hotay hain.',
      'Final-Term Pattern: 90 se 120 minutes ka paper jisme aam tor par ~40 MCQs aur 2, 3, aur 5 marks ke subjective questions shamil hotay hain (zyada hissa post-midterm lectures se aata hai).',
      'Choice & Order: VU exam software mein aap kisi bhi question par direct jump kar saktay hain; subjective answers point-wise aur neat likhna examiner marks barhata hai.'
    ],
    actionAdvice: 'MCQs par max 25-30 seconds per question lagayein taake subjective 3 aur 5-mark sawalon ke liye poora waqt bachay.',
    isHighFrequency: true
  },
  {
    id: 'faq-d-grade-vs-f-grade',
    category: 'grading',
    question: 'Is a "D" grade considered Pass in VU, and when should I repeat a "D" grade course?',
    urduQuestion: 'Kya VU mein "D" grade pass count hota hai aur kya "D" grade subject repeat karna zaroori hota hai?',
    shortAnswer: 'Jee haan, "D" grade (50%-60% marks, 1.00-1.99 GPA) PASS hai! Repeat karna lazmi nahi, lekin CGPA 2.00 se barhane ke liye optional repeat helpful hai.',
    detailedPoints: [
      'Prerequisite Clearance: "D" grade milnay par subject pass count hota hai aur aglay semester ke prerequisite courses bhi unlock ho jatay hain.',
      'Compulsory vs Optional: Sirf "F" grade course ko pass karne ke liye repeat karna lazmi hota hai; "D" grade repeat karna student ki apni marzi par hai.',
      'Improvement Impact: Agar aap "D" grade repeat karke "B" ya "A" le ayein to naya highest grade CGPA mein calculate hota hai ("C" ya oopar grades repeat nahi hotay).'
    ],
    actionAdvice: 'Agar aapka CGPA 2.00 ke qareeb ya neechay ho to 1st ya 2nd semester ke 3-credit "D" grade subjects ko zaroor repeat karein.'
  },
  {
    id: 'faq-vu-email-office365',
    category: 'sessional',
    question: 'How do I use my official @vu.edu.pk student email and free academic benefits?',
    urduQuestion: 'Official VU Student Email (@vu.edu.pk) kahan milta hai aur iske kya faiday hain?',
    shortAnswer: 'Har enrolled student ko VULMS Profile/Services mein bcXXXXXXXX@vu.edu.pk email milta hai jo official alerts aur free Microsoft Office / GitHub Pack deta hai.',
    detailedPoints: [
      'Identity Format: Aapka official email aam tor par aapki Student ID par mushtamil hota hai (e.g., bc240200000@vu.edu.pk).',
      'Academic Perks: Is university email ke zariye Microsoft 365 Education aur GitHub Student Developer Pack jaisi international tools free verify ki ja sakti hain.',
      'Access Issues: Agar password bhool jayein ya login na ho to VULMS Support System par IT Helpdesk category mein ticket open karke foran reset karwayein.'
    ],
    actionAdvice: 'Apne VU email ka recovery phone/email hamesha updated rakhein kyunke university announcements aur verification links wahin aatay hain.'
  },
  {
    id: 'faq-unfreeze-readmission',
    category: 'fee-freeze',
    question: 'How do I unfreeze a frozen semester, and what happens if admission is cancelled after 2 freezes?',
    urduQuestion: 'Freeze kiya hua semester unfreeze kaisay hota hai aur agar lagataar 2 se zyada semester miss ho jayein to kya hota hai?',
    shortAnswer: 'VULMS > Student Services > Semester Unfreeze se deadline se pehle apply karein; 2 consecutive freezes ke baad miss honay par fresh re-admission lena parta hai.',
    detailedPoints: [
      'Unfreeze Window: Pichlay semester ke final exams khatam honay se le kar aglay semester ki course selection deadline tak Unfreeze link active rehta hai.',
      'Procedure: VULMS > Student Services > "Semester Unfreeze" par ja kar reason darj karein aur submit karein.',
      'Cancellation Recovery: Agar 2 lagataar freezes ke baad admission cancel bhi ho jaye to fresh admission apply karte waqt aapke pehle se pass kiye hue credit hours transfer/exempt ho saktay hain.'
    ],
    actionAdvice: 'Semester unfreeze karne ke baad course selection link khulnay par foran kam az kam 1 course enroll karna na bhoolen.'
  },
  {
    id: 'faq-degree-transcript-apply',
    category: 'overseas',
    question: 'How do I apply for my Official Transcript or Degree Certificate after completing all credit hours?',
    urduQuestion: 'Degree complete honay par Official Transcript aur Degree Certificate kaisay aur kahan se apply hota hai?',
    shortAnswer: 'Tamam credit hours aur >= 2.00 CGPA poora honay par VULMS > Student Services > Examinations Department se Transcript aur Provisional/Degree apply karein.',
    detailedPoints: [
      'Audit Criteria: Final result aane ke baad verify karein ke study scheme ke tamama required credit hours, CS619/Project/Internship, aur cumulative CGPA >= 2.00 complete hain.',
      'Portal Path: VULMS > Student Services > Examinations Department ke tehat Official Transcript, Provisional Certificate, aur Degree Issuance request submit hoti hai.',
      'Clearance & Delivery: Accounts/Library clearance clear honay aur prescribed fee voucher pay karne ke baad document aapke selected VU campus ya mailing address par bheja jata hai.'
    ],
    actionAdvice: 'Transcript par apna naam, father name aur CNIC spelling pehle VULMS Profile mein check kar lein taake printing ke baad correction na karwani paray.'
  },
  {
    id: 'faq-late-center-arrival',
    category: 'exams',
    question: 'What happens if I arrive late at the VU Examination Center on exam day?',
    urduQuestion: 'Agar exam center par 10-15 minute late pohnchein to kya paper dene diya jata hai?',
    shortAnswer: 'Allowed grace window mein entry mil bhi jaye to paper timer pehle se chal raha hota hai aur extra time nahi milta; zyada late honay par paper miss ho jata hai.',
    detailedPoints: [
      'Reporting Time: Exam Entrance Slip par darj reporting time ke mutabiq paper shuru honay se 15–20 minute pehle campus pohnchna zaroori hai.',
      'Server Timer Rule: Agar late entry allow hoti bhi hai to exam software ka clock scheduled start time se chal chuka hota hai aur missed minutes wapis nahi miltay.',
      'Missed Entry: Strict cut-off guzarne ke baad lab mein dakhla band ho jata hai aur paper miss consider hota hai (jisay 24 ghantay baad PKR 2,000 fee se reschedule karna parta hai).'
    ],
    actionAdvice: 'Traffic aur biometric verification ki wajah se subah/dopehar har slot ke liye kam az kam 30 minutes pehle nikalna safe rehta hai.'
  }
];

/** Verbatim answer text for structured data: short answer + detailed
 *  points + action advice, exactly as rendered on the page. */
export function handbookFaqAnswerText(faq: FAQItem): string {
  return [faq.shortAnswer, ...faq.detailedPoints, faq.actionAdvice]
    .filter((part): part is string => Boolean(part))
    .join(' ');
}

/** FAQPage JSON-LD node with every handbook FAQ, verbatim. Used by the
 *  prerenderer and by the handbook page itself (SPA-navigation case), so
 *  the schema is identical however the visitor arrives. */
export function buildHandbookFaqJsonLd(): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': 'https://study.mihora.tech/handbook#faqs',
    mainEntity: TOP_VU_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: handbookFaqAnswerText(faq)
      }
    }))
  };
}
