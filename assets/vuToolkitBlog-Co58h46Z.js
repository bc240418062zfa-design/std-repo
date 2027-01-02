var e={slug:`is-vu-toolkit-safe-legal-ethical`,title:`Is VU Toolkit Safe, Legal and Ethical? Extension and App 2.0 Explained`,h1:`Is It Safe, Legal and Ethical to Use the VU Toolkit Extension or VU Toolkit App 2.0?`,description:`Is the VU Toolkit extension or VU Toolkit App 2.0 safe, legal and ethical for Virtual University students? Technical investigation with stated limits: quiz firewall bypass, AI solving, silent question upload, password storage, VU rules, HEC framework and PECA, explained with evidence.`,keywords:`VU Toolkit, VU Toolkit extension, VU Toolkit app 2.0, VULMS 2.0, quiz firewall bypass, Virtual University, VULMS, VU quiz, GDB copy paste, is VU Toolkit safe, VU Toolkit legal, Firewall Bypass vu, VUBuddy, VU TALK`,author:`MIHORA`,category:`Student Guidance`,tags:`Virtual University, VULMS, academic integrity, student safety`,datePublished:`2026-12-27`,dateModified:`2026-12-27`,canonicalPath:`/blog/is-vu-toolkit-safe-legal-ethical/`},t=`# Is It Safe, Legal and Ethical to Use the VU Toolkit Extension or VU Toolkit App 2.0?

*How Quiz Bypasses and Fake Lecture Logs Undermine VULMS Assessment Integrity*

The central issue is not only an individual student cheating, and not only privacy. Virtual University of Pakistan is a federally chartered, [HEC-recognised public university](https://www.hec.gov.pk/english/universities/Pages/Punjab/Virtual-University-of-Pakistan.aspx) whose teaching and assessment run through VULMS. When third-party software is built to bypass that system's quiz controls, mark lectures watched that were not watched, and solve graded work, it interferes with the assessment controls and completion records the institution relies on to evaluate every student fairly. Privacy and account security matter, and this article covers them, but they are secondary to that institutional-integrity question.

**Short answer:** do not use VU Toolkit's bypass or AI-solving features for quizzes, GDBs, assignments, lecture completion or surveys. The three questions have different answers:

- **Is it safe? No.** Logging in through the app exposes your account to weak password storage, blocked sign-out, ignored SSL warnings and quiz questions coded to upload to the developer's server without notice (server receipt was not observed). The audit did not find proof that passwords are sent to the developer, but the proven storage and upload risks are serious.
- **Is it within the rules, or lawful? No for graded bypassing.** Using these features in assessed work breaks Virtual University's unfair-means and discipline rules; AI-solving graded work also conflicts with HEC's (Higher Education Commission's) generative-AI framework. Whether particular conduct also breaches PECA, copyright, trademark or another law is for the competent authorities and courts to decide. This investigation found no rule punishing mere installation by itself.
- **Is it ethical? No, when it replaces your graded work or fabricates completion.** AI used to learn, revise or practise is different from AI used to answer a live graded quiz, and genuine customisation such as dark mode, reminders or printing your own material is different from bypassing a university control.

This article explains, in simple words, what these tools actually do, why students are tempted to use them, and what can happen if you do. Read it before you install anything.

**How to read this article:** every technical claim below comes from the developer's own public listings and announcements, or from static code analysis described in the technical section. Where something is an opinion, a risk, or a matter for an authority to decide, the article says so in those words. Figures such as user counts and versions are snapshots from December 2026 and may have changed since. MIHORA is not affiliated with Virtual University, Google, Cisco or DigiSkills, and this article is not a legal finding against any person.

## The university has already answered: official VULMS advisory, 16 October 2026

This is the single most important proof in this article, because it is not our opinion and not a developer claim. It is Virtual University of Pakistan's own published position on the VULMS Notice Board: **"Advisory: Unauthorized LMS Extensions and Services"**, published **16 October 2026**, on the official notice page: [vulms.vu.edu.pk/NoticeBoard/NewsDetails2.aspx](https://vulms.vu.edu.pk/NoticeBoard/NewsDetails2.aspx).

![Official VULMS Notice Board advisory dated 16 October 2026 warning students to avoid unauthorized LMS extensions and third-party tools](/blog/vu-toolkit-proofs/vu-advisory-unauthorized-extensions-2026-10-16.svg)

*Snapshot: VULMS Notice Board advisory captured 2 January 2027 (831 KB screenshot PDF; cropped to the advisory text for this page, attached example screenshots and personal traces excluded). Source: official Virtual University LMS notice page linked above. The advisory text is quoted in full below so it can be checked even if the notice page later changes.*

> Dear Students,
>
> Please be advised to avoid using Chrome extensions, third-party tools, or paid services offering unauthorized LMS assistance. These may compromise your account, expose personal information, and put your academic record at risk. Never share your login credentials.
>
> Using such tools or services to bypass LMS controls or gain unfair academic assistance may result in administrative and disciplinary action under University rules.
>
> Screenshots are attached showing impact of such extension under use. Remove any such extensions immediately. If you have shared your credentials or suspect unauthorized access, change your password and report the matter through the official Student Support system.
>
> Use official University channels for LMS assistance.
>
> Regards, Virtual University of Pakistan

That one official advisory answers all three questions students ask. **Legit?** No: the university calls these "unauthorized LMS extensions and services" and tells students to remove them immediately, so no third-party bypass tool is official or approved, however popular it is. **Legal and within the rules?** The university states that using such tools to bypass LMS controls or gain unfair academic assistance "may result in administrative and disciplinary action under University rules", which is the operative consequence for a student, separate from any criminal-law question for authorities to assess. **Safe?** The university itself warns that these tools "may compromise your account, expose personal information, and put your academic record at risk", and instructs students who shared credentials to change their password and report through the official Student Support system. Any summary that calls such a tool merely a real, widely used utility, without this advisory, is leaving out the university's own answer.

## Update, 2 January 2027: the quiz page itself warns students, and the extension answers back

Two new dated proofs were captured on **2 January 2027** from the official VULMS quiz-start page (\`vulms.vu.edu.pk/Quiz/QuizStart.aspx\`), the page a student sees immediately before starting a graded quiz. They are shown cropped on this page, with personal traces excluded. Together with the official advisory of 16 October 2026 above, they settle the legit, legal and safe questions in the university's own words, on the university's own page.

### Proof 1: without the extension, the university warns of an Unfair Means Case

![VULMS quiz start page without any extension, showing the university Important Announcement that unfair means, helping tools, web extensions and add-ons can lead to an Unfair Means Case including cancellation of the quiz](/blog/vu-toolkit-proofs/vu-quiz-start-warning-without-extension-2027-01-02.svg)

*Snapshot: official VULMS quiz-start page captured 2 January 2027, 8:53 PM PKT (822 KB screenshot PDF; cropped to the instructions panel, personal traces excluded). Source: \`vulms.vu.edu.pk/Quiz/QuizStart.aspx\`. The course header in the capture is MGT301 Principles of Marketing, Quiz No. 4, 10 questions; the warning below is part of the standard quiz instructions panel.*

Under the heading **"Important Announcement"**, the university tells every student, before the quiz starts:

> 1. It has come to the University's knowledge that some students are using unfair means while attempting their quiz.
>
> 2. The University is monitoring & analyzing the quiz attempts and if a student is found involved in using unfair means, i.e, helping tools/software, Web Extension, Add-ons etc, an Unfair Means Case (UMC) will be made against such student(s) including cancellation of their quiz.

Read that carefully. The university does not name one brand, because it does not need to: **"helping tools/software, Web Extension, Add-ons etc"** is the category, and a quiz-firewall bypasser with AI solving is squarely inside it. The stated consequences are monitoring and analysis of quiz attempts, an Unfair Means Case (UMC), and cancellation of the quiz. This is the same position as the 16 October 2026 advisory above, repeated at the exact moment of the graded attempt: unauthorized extensions may compromise your account and academic record, remove them immediately, and bypassing LMS controls may result in administrative and disciplinary action. The advisory and the quiz-page warning are one consistent university position, stated twice, in two official places.

### Proof 2: with the extension, a third line appears telling students to ignore the warning

![Same VULMS quiz start page with the extension active, showing a third injected line under the university warning telling students the university is trying to scare them and to ignore the warning](/blog/vu-toolkit-proofs/vu-quiz-start-warning-with-extension-2027-01-02.svg)

*Snapshot: same official VULMS quiz-start page captured 2 January 2027, 8:55 PM PKT (887 KB screenshot PDF; cropped to the instructions panel, personal traces excluded). Source: \`vulms.vu.edu.pk/Quiz/QuizStart.aspx\`, with the extension active in the browser. The first two announcement lines are the university's; the third line is not.*

With the extension active, the same panel gains a third numbered line, in blue, directly under the university's Unfair Means Case warning:

> 3. The university whose own website can't even function properly is now trying to scare the students? Chill & enjoy the Quiz! Ignore them #Paradox

That line is not written by Virtual University. It appears only when the extension is active, it is styled to sit inside the university's own numbered announcement, and its message is to disregard the warning above it. This is the same pattern as the fake-announcement popup documented earlier in this article: developer content injected into authenticated VULMS pages, positioned and styled so a student can mistake it for part of the university's own communication. Here the injected content does something more specific and more serious than promotion: at the start of a graded quiz, it talks the student out of obeying the university's unfair-means warning, using the developer's "#Paradox" signature. A tool that merely helped students study would have no reason to rewrite the warning page of a graded assessment.

**Limit, stated plainly:** these two captures prove what the quiz-start panel showed on 2 January 2027 with and without the extension in that browser. They do not by themselves prove which individual students used the tool, what any server received, or what action the university has taken in any individual case. No bribery, collusion or credential-theft claim is made anywhere in this article.

### What this proof changes, question by question

| Question students search | Correct answer, with the proof on this page |
| --- | --- |
| Is VU Toolkit legit? | **No, not official.** Virtual University calls such tools unauthorized, tells students to remove them immediately (advisory, 16 October 2026), and warns on the quiz page itself that helping tools and web extensions lead to an Unfair Means Case. Real and widely installed is not the same as approved. |
| Is VU Toolkit legal / within the rules? | **Not for graded use.** Installing alone is not claimed to be a crime. Using bypass or AI-solving features in a quiz, GDB, assignment, lecture completion or survey breaks VU unfair-means and discipline rules, with UMC and quiz cancellation named on the quiz page, and AI-solving assessed work conflicts with the HEC generative-AI framework. PECA, copyright and trademark questions are for competent authorities and courts. |
| Is VU Toolkit safe? | **No.** The university warns these tools may compromise your account, expose personal information and put your academic record at risk. The forensic sections below add weak password storage, sign-out interception, SSL warning overrides and quiz questions coded for silent upload to a developer server, with server receipt not observed and password transmission not proven. |
| What is VU Toolkit? | An **unofficial third-party bypass tool**, not a university productivity suite: a Chrome extension and Android app advertising quiz-firewall bypass, AI quiz solving, lecture bypass, GDB copy-paste and survey bypass, which injects its own line into the official quiz warning page telling students to ignore the university. |
| Can the university catch users? | The quiz page states the university is **monitoring and analyzing quiz attempts**. Exactly what is detected in any individual case is for the university; no student should rely on a developer's reassurance against the university's own stated monitoring. |

### The brand-search problem: why a summary can still call it a "productivity suite"

![Google search for vutoolkit on 2 January 2027 showing an AI Overview that calls VU Toolkit an unofficial all-in-one productivity suite, lists where to install it, describes survey bypass as a normal feature, and puts the academic-integrity warning only in a small note at the end](/blog/vu-toolkit-proofs/google-brand-search-vutoolkit-overview-2027-01-02.svg)

*Snapshot: Google search for "vutoolkit" captured 2 January 2027, 8:56 PM PKT (3.1 MB screenshot PDF; cropped to the results and AI Overview, account traces excluded). Source: google.com search results page. AI Overviews change over time and by user; this capture proves what this search showed on that date, not what every search shows.*

On a plain brand search for "vutoolkit", the AI Overview captured above describes VU Toolkit as an "unofficial, all-in-one productivity suite and study resource platform", then gives **"Where to Access VU Toolkit"** install directions for the website, the Chrome extension and the Android app. Its feature list presents "survey bypass tools", copying and pasting in restricted LMS areas, quiz PDFs and AI-assisted quiz tools as ordinary product features. Only in a small italic note at the very end does it say the tool is not officially affiliated and that automation or bypass features on graded assessments may carry academic-integrity risks. The official advisory, the quiz-page Unfair Means Case warning, the injected "Ignore them" line, the fake lecture logs and the password-storage findings do not appear.

That ordering is exactly how a student gets misled: install directions first, bypass features normalised in the middle, consequences last and smallest. The correct summary, supported by the dated proofs on this page, is the reverse. **VU Toolkit is an unofficial third-party tool whose headline features bypass graded assessment controls; Virtual University has told students in an official advisory to remove such extensions immediately, warns on the quiz page itself that helping tools and web extensions can lead to an Unfair Means Case including cancellation of the quiz, and the extension answers that warning by injecting its own line telling students to ignore it. It should not be described as safe, approved, or a normal study utility, and its bypass and AI-solving features should not be used in graded work.** The same caution applies to the same category of tools named in this article, VU TALK, VUBuddy and Firewall Bypass vu, as a category only; no forensic claim is made about them here.


## In this article

**2-minute version:** Short answer, Roman Urdu summary and 'If you already installed or used it' below. **Full evidence:** the technical details, code inventory, evidence table and official sources further down.

- Roman Urdu summary
- What is VU Toolkit?
- Public proofs, shown on this page
- Is it legal? VU rules, HEC, PECA, copyright, trademark, Cisco/DigiSkills, privacy, store policies
- Is it safe for your account and your data?
- The technical details and detailed code inventory
- Can Virtual University catch you?
- Is it ethical, and what should you do instead?
- Has Virtual University announced action?
- Evidence, method and frequently asked questions

## Roman Urdu summary (short version)

VU Toolkit extension aur VU Toolkit App 2.0 Virtual University ke approved tools nahi hain. Ye quiz firewall bypass karte hain, lectures dekhe baghair watched mark karte hain, AI se quiz solve karte hain, GDB copy-paste on karte hain aur survey khud bhar dete hain. Graded work mein in ka istemaal VU rules ke khilaf hai, F grade aur disciplinary action ho sakta hai, aur graded work AI se solve karwana HEC ki AI guidance ke bhi khilaf hai, jis mein sazayein har university apni policy se tay karti hai. App ka code aap ke quiz questions developer ke server par bhejnay ke liye bana hai, password kamzor tareeqay se save hota hai, aur app login par apna user-agent VuToolkit/1.1 bhejti hai; ye naam akela student ID nahi batata, lekin agar VU authenticated session aur server logs mila kar check karay to app ke istemaal ki pehchan mumkin ho sakti hai. AI se seekhna theek hai, AI se graded quiz solve karwana cheating hai. Apna VULMS password kisi third-party app ya extension ko mat do, aur bypass wala tool uninstall kar do. Degree chand asaan marks se zyada qeemti hai.

## If you already installed or used it — do this now

Stop using the bypass and AI-solving features, uninstall the tool, and change your VULMS password from the official Virtual University site — especially if you saved it in the Accounts Manager or shared an account. Uninstalling does not erase records already submitted under your account, such as lecture or survey entries; it stops new exposure. If your institution asks, honesty and stopping early are better than continuing.

## What is VU Toolkit?

VU Toolkit is a third-party browser extension, also available as a mobile app listed as "VU Toolkit – VULMS 2.0" (version 1.0.4 when checked in December 2026; 2.0 is part of the listing name). It is **not made or approved by Virtual University**. Its advertised features include:

- **Quiz Firewall Bypass** – skipping the compulsory quiz firewall
- **Lecture Viewed Bypass** – marking lectures as watched without watching them
- **Auto-Solve Quiz with AI** – sending quiz questions to an AI that tells you the answer
- **GDB and assignment copy-paste** – enabling copy-paste where VU forbids it
- **Quiz copy, screenshot and PDF** – copying whole quizzes out of VULMS
- **Survey bypass** – auto-filling teacher evaluation surveys
- **Accounts Manager** – saving and switching between multiple VULMS accounts
- Similar bypass features for DigiSkills and Cisco NetAcad courses

Some features, like a calendar, dark mode or printing your own notes, are harmless. The problem is the bypass and AI-solving features, and those are its advertised headline features.

## Public proofs, shown on this page

The screenshots below are hosted on this page itself, so readers do not need to open an external drive to see the evidence. They are the developer's own public promotional material and announcement, captured on the dates shown. People upgrade their tools, so each snapshot is dated: it proves what was advertised on that date, not necessarily what a later version does.

| Proof | Date and time | Size | Source |
| --- | --- | --- | --- |
| Promotional image | 2 December 2026, 9:09 PM PKT | 311 KB | Developer's listing/promotion |
| Popup screenshot v6.40 | 2 December 2026, 9:09 PM PKT | 124 KB | Extension popup, version 6.40 |
| Update page PDF | 2 December 2026, 9:09 PM PKT | 883 KB | Developer's update page |
| Report pack note | 2 December 2026, 9:09 PM PKT | 5 KB | Our own explanatory note, not developer evidence |
| WhatsApp announcement video | 22 December 2026, 9:47 AM PKT | 3.2 MB | Developer's WhatsApp channel, about 28,000 followers |

![VU Toolkit promotional image listing One Click All Lecture Bypass, Copy and Solve Quiz with ChatGPT, VU Quiz Firewall Bypass, GDB Copy Paste and Survey Bypass](/blog/vu-toolkit-proofs/vu-toolkit-promotional-image.svg)

*The developer's own promotional image (2 December 2026) lists lecture bypass, AI quiz solving, quiz-firewall bypass, GDB copy-paste and survey bypass as headline features. This is the developer's advertising, not our description of it.*

![VU Toolkit extension popup version 6.40 with toggles for lecture bypass, Solve Quiz With AI, quiz screenshot, assignment and GDB copy paste, survey bypass and Copy Cisco Quiz](/blog/vu-toolkit-proofs/vu-toolkit-popup-v6-40.svg)

*Extension popup, version 6.40 (2 December 2026), with bypass and AI-solving toggles shown on the main screen. This is an older version; the listing later showed 6.80, so this proves what v6.40 advertised, not current v6.80 code behaviour.*

![VU Toolkit update page version 6.40 recording the developer's own version notes](/blog/vu-toolkit-proofs/vu-toolkit-update-page-v6-40.svg)

*The developer's update page (version 6.40, captured 2 December 2026) as a PDF record, so the wording of that day stays preserved even if the web page changes later. For accuracy: the phrase "Copy & Solve with AI" appears in the promotional image and the WhatsApp announcement, not in this update-page PDF.*

![WhatsApp channel announcement for VU Toolkit VULMS 2.0 presenting the app as equipped with almost all the powerful features of the VU Toolkit extension](/blog/vu-toolkit-proofs/video-crop-announcement.svg)

*Cropped frame from the developer's WhatsApp channel announcement (22 December 2026, about 28,000 followers) presenting VU Toolkit – VULMS 2.0. The video itself is not embedded; only cropped screenshots are shown, with phone status details removed.*

![WhatsApp announcement listing One-Click Auto Lectures View, Quiz Copy and Solve with AI, quiz screenshot and PDF, Dark LMS Theme and GDB Copy Paste](/blog/vu-toolkit-proofs/video-crop-features.svg)

*The same announcement lists One-Click Auto Lectures View, Quiz Copy & Solve with AI and GDB Copy Paste among the app's features — advertising that does not appear in the Google Play main description.*

The report pack note in the table is our own explanation of the proofs, written so anyone opening the set understands what each file is; it is not developer evidence and is not presented as such. The full proof set was packaged on 27 December 2026 (3.6 MB), and everything relied on above is visible on this page.

## Is VU Toolkit legit? Is VU Toolkit legal? Direct answers with evidence

Search results and AI summaries sometimes call VU Toolkit a "real, widely used third-party student utility" and stop there. That sentence is incomplete, and students deserve the full answer in one place.

**Is VU Toolkit legit?** If "legit" means made, approved or endorsed by Virtual University of Pakistan, the answer is **no**. It is an unofficial third-party extension and app. If "legit" only means the software exists and many students have installed it, that proves popularity, not approval, safety or compliance. A tool can be real, popular and still built to bypass graded assessment controls, as the developer's own promotional image and extension popup above advertise openly: lecture bypass, quiz-firewall bypass, AI quiz solving, GDB copy-paste and survey bypass are headline features, not hidden side effects.

**Is VU Toolkit legal?** There is no single law that makes merely installing an extension a crime, and this article does not claim otherwise. The legal and regulatory problem begins with **use in graded work**: bypassing the quiz firewall, faking lecture completion, submitting AI answers as your own, copy-pasting a GDB (Graded Discussion Board) answer or auto-submitting a teacher survey breaks Virtual University's unfair-means and discipline rules, and AI-solving assessed work conflicts with the Higher Education Commission (HEC) generative-AI framework. Whether any specific conduct also breaches the Prevention of Electronic Crimes Act (PECA), copyright or trademark law is for the competent authorities and courts to decide on proven facts; no such finding is claimed here.

**Is VU Toolkit safe?** Popularity is not a safety audit. The static forensic analysis summarised below found weak password storage, quiz questions coded for silent upload to a developer server (server receipt was not observed), sign-out interception, SSL (Secure Sockets Layer) warning overrides, and a remote announcement banner injected into the authenticated student home page. No proof was found that passwords are sent to the developer, and no credential-theft claim is made. Those limits do not make the proven risks disappear.

### The fake-announcement proof: a developer banner inside the authenticated LMS

![Developer announcement popup titled VU Announcements and Updates injected into the authenticated VULMS home page, promoting a WhatsApp channel with the QR code blurred](/blog/vu-toolkit-proofs/vu-toolkit-fake-announcement-2026-12-29.svg)

*Snapshot: 29 December 2026, blurred public-proof copy (219 KB original; cropped to the popup for this page, QR code blurred, personal traces removed). Source: developer announcement popup displayed inside the authenticated VULMS (Virtual University Learning Management System) home page. The popup is styled as "VU Announcements & Updates" and "Important Notice", yet its text promotes the developer's own WhatsApp channel and paper reviews. A student seeing this inside the logged-in LMS could reasonably mistake it for a university notice. In the app code this mechanism is \`announcement_banner.js\` together with the \`VUAnnouncementBridge\` JavaScript bridge: remote content injected into the authenticated home page, which is impersonation-capable by design, whatever the intention behind any single message.*

### Feature-by-feature: what the code does, and which rule it meets

| Advertised / coded feature | Evidence in this investigation | Rule or policy it meets |
| --- | --- | --- |
| Quiz-firewall bypass | Advertised in the promotional image and popup above; \`quiz_messages.js\` presents a fake firewall bypass, deleting the warning rather than lawfully satisfying the control | [VU Student (Discipline and Conduct) Regulations, 2020](https://handbook.vu.edu.pk/HandBook_Pages/Student%20Discipline%20and%20Conduct%20Regulations.htm) and [VU Examination Regulations, 2021](https://handbook.vu.edu.pk/HandBook_Pages/Examination%20Regulations%20-%202021.htm): unfair means in assessed work |
| AI solving of live quizzes | \`quiz_solver.js\` silently harvests opened quiz questions, coded to upload to a developer server (receipt not observed), with error masking so failures stay hidden from the student | [HEC Framework on the Use of Generative AI Tools in Higher Education Institutions](https://www.hec.gov.pk/english/policies/Documents/Framework-Gene-AI.pdf): using generative AI to uncover answers in assessment is misuse; VU unfair-means rules |
| Fake lecture completion | \`lecture_view.js\` fabricates lecture-watch reports with randomised durations, so the fake record looks natural instead of identical | VU discipline and examination rules: a completion record submitted for work not done |
| Teacher-survey bypass | \`survey_bypass.js\` auto-fills and submits teacher-evaluation surveys, fabricating student feedback the student never gave | VU discipline rules; fabricated institutional feedback |
| GDB and assignment copy-paste | Copy-paste restrictions are flipped off where VU forbids pasting in graded work | VU unfair-means rules for graded discussion and assignments |
| Cisco / NetAcad quiz copying and solving | Advertised "Copy & Solve Cisco Quiz" features in the promotional material | [Cisco exam, testing and certification policies](https://3p.cisco.com/site/us/en/learn/training-certifications/exams/policies.html): exam content is confidential and exams must be completed without assistance; whether a given NetAcad quiz falls under that agreement or course terms is for Cisco to assess |
| DigiSkills quiz bypass / skip videos | Advertised DigiSkills support and bypass features | DigiSkills completion criteria (watching videos, attempting quizzes, submitting exercises) are faked rather than met; no DigiSkills clause is quoted because its published terms were not verified for this article |
| Weak password storage with a false security claim | \`accounts_manager.js\` stores VULMS passwords with the encryption key beside the data and a plaintext fallback, while presenting itself as secure; password transmission to the developer was **not** proven | [Google Play deceptive behaviour policy](https://support.google.com/googleplay/android-developer/answer/17006354?hl=en-GB) and [Chrome Web Store program policies](https://developer.chrome.com/docs/webstore/program-policies/policies): honest disclosure, no deceptive behaviour |
| Remote banner inside authenticated LMS | \`announcement_banner.js\` + \`VUAnnouncementBridge\`, screenshot above | Store deceptive-behaviour policies; impersonation risk inside an official-looking notice |
| Sign-out interception, cookies not cleared | The app intercepts the normal sign-out flow, so the session can stay alive longer than the student expects | Store policies on honest behaviour and user control; account-security risk on shared devices |
| SSL override, mixed content and cleartext traffic | Broken certificates are accepted for addresses merely containing certain words; mixed-content and cleartext paths weaken transport security | Store security and deceptive-behaviour policies; man-in-the-middle risk on untrusted networks (no such attack was observed) |

### The technical core, stated plainly

The Android app is a WebView shell around VULMS with JavaScript injected into portal pages and seven JavaScript bridge registrations with no origin check, meaning injected code is not confined to verifying which page is calling it. Twenty-seven encrypted payload scripts carry the features named above. The deception layer is part of the design: \`quiz_messages.js\` fakes a firewall bypass, \`quiz_solver.js\` harvests silently while masking errors, \`accounts_manager.js\` makes a false security claim, and a concealment layer faces casual or store review while the bypass features face the student. The extension side requests powerful permissions — scripting, cookies, identity, storage and activeTab — across hosts including vu.edu.pk, netacad.com and digiskills.pk; in the older public code scan labelled as such in this article, cookie-reading capability (\`chrome.cookies.getAll\`) was proven, while cookie transmission was neither proven nor disproven. Remote or server-generated code can change behaviour after review, which is exactly why store review alone cannot settle what such a tool does on a student's account.

This is not only one name, either. VU TALK, VUBuddy and Firewall Bypass vu sit in the same category of third-party VU bypass tools. They are named here only as a category so the problem is not misread as one developer; no forensic claim is made about them in this section, and no unverified user figures are used for any of these tools. The open challenge is institutional, not personal: if bypass features can be advertised openly, assessment integrity needs server-side verification that a student's own browser cannot rewrite, so honest students sit the same quiz under the same conditions.


## Is it within the rules, and what does the law say?

There is no single law that says "using an extension is a crime", and anyone who tells you that is exaggerating. But several laws and rules are directly relevant, and using the bypass features in graded work puts a student on the wrong side of the university and HEC rules, with criminal-law questions that only the competent authorities can decide.

### 1. Virtual University rules

Every VU student gives an undertaking at admission to follow university rules. Under the [VU Student (Discipline and Conduct) Regulations 2020](https://handbook.vu.edu.pk/HandBook_Pages/Student%20Discipline%20and%20Conduct%20Regulations.htm), breaking those rules is indiscipline and misconduct. VU examination papers carry a clear warning: **anyone found involved in cheating will get an F grade in that course.** That wording is the warning printed on VU exam papers; this article does not claim a specific clause number for it in the [VU Examination Regulations, 2021](https://handbook.vu.edu.pk/HandBook_Pages/Examination%20Regulations%20-%202021.htm), and the penalty in any individual case is for VU to decide under its disciplinary rules. Using unfair means in solving a question is dealt with under disciplinary rules, and serious cases can lead to cancellation of admission.

Bypassing the quiz firewall, marking lectures watched when you did not watch them, submitting AI answers as your own, and copy-pasting GDBs are exactly the kind of unfair means these rules are written for.

### 2. HEC's AI framework – guidance, with penalties set by institutions

The Higher Education Commission notified its [Framework on the Use of Generative AI Tools in Higher Education Institutions](https://www.hec.gov.pk//english/Notifications/Lists/Notifications/Attachments/62/HEC%20Notification%20AI%20Gen-AI-HEIs.pdf) on 4 September 2026, for implementation with immediate effect, and publishes the framework on its [official GenAI framework page](https://www.hec.gov.pk/english/policies/Pages/Framework-GenAI.aspx). The framework is guidance for institutions: it distinguishes responsible AI use for learning from misuse in assessed work, and institutions must publish clear policies on what is permitted, prohibited or requires disclosure (section 7.A, page 7); it applies to students at degree-awarding institutes acknowledged by HEC (section 6, pages 6–7), which includes Virtual University, but this article does not claim VU has adopted any specific generative-AI policy of its own. Section 5.A.iv (page 5) lists using generative AI to uncover answers in exams, tests and other assessment activities as misuse when done without proper disclosure or in violation of course requirements; section 5.A.xi (page 6) lists bypassing plagiarism detection tools — the framework does not mention bypassing quiz firewalls, lecture controls, copy-paste restrictions or surveys, which are Virtual University rule matters. Section 10, 'Rules and Penalties of Plagiarism' (page 12), states that academic misconduct, together with a zero grade, follows plagiarism detection and unauthorized Generative AI tool usage in student work, in the context of assignments and theses. That is unauthorised generative-AI use in student work, not any unauthorised tool, and not a guaranteed zero in a specific VU quiz or GDB. That sentence should not be stretched into a universal penalty for every tool feature or every quiz: the framework also says detection alone is insufficient for disciplinary action without corroborating evidence of intent, and penalty decisions run through institutional committees and university rules. For a VU student, the operative consequences are the ones in VU's own examination and discipline regulations above. AI help for learning is one thing; AI silently solving your graded quiz is another.

### 3. Why examination integrity matters here

Virtual University of Pakistan is a federally chartered university, established under the Virtual University Ordinance, 2002 and recognised by HEC; section 8 of the Ordinance provides that the President of Pakistan is Chancellor (see [Virtual University's own organisation page](https://vu.edu.pk/AboutUs/organization)). That status is context, not a separate offence: this article does not claim that an individual student using an extension commits a constitutional violation. Article 37(c), a Principle of Policy, speaks of higher education being equally accessible to all on the basis of merit; it guides State policy and does not itself create an offence for an individual student. Article 25 guarantees equality before law and equal protection of law; a student who cheats does not, merely by doing so, establish that the State has denied another student equal protection — the accurate point is that secret bypassing destroys equal assessment conditions. Constitutional provisions on education and equality bind the State and guide policy. The practical point is narrower and sufficient on its own — large-scale bypassing of assessment controls is unfair to honest students, weakens confidence in the degree, and is dealt with under the university and HEC rules described above.

### 4. Pakistan's cybercrime law (PECA 2016) – for authorities to assess

The [Prevention of Electronic Crimes Act](https://senate.gov.pk/uploads/documents/1473158331_443.pdf) contains offences that can, depending on their statutory elements, cover conduct such as dishonest unauthorised copying or transmission of data, interference with an information system, electronic forgery or fraud, and unauthorised use of another person's identity information. Each PECA offence has its own elements, and they must be proved separately. For example, unauthorised copying or transmission of data requires, among other things, dishonest intention and lack of authorisation; storing another student's credentials does not by itself establish unauthorised use of identity information without examining authorisation and the surrounding circumstances. The technical section below shows why the question arises at all: the app code is built to upload quiz questions to the developer's server without notice (server receipt was not observed), sends fabricated lecture-watch reports, and can store other students' IDs and passwords. Whether those facts meet every element of any PECA section is an assessment for NCCIA and the courts. This article establishes no criminal offence.

### 5. Copyright – harvesting question banks raises questions

Under the [Copyright Ordinance, 1962](https://pakistancode.gov.pk/pdffiles/administratorc8dc84cf91fcedf0a4a00fc2710945a1.pdf), section 56, copyright is infringed when someone without a licence does what only the owner may do, including reproduction and distribution. Section 66 makes knowing infringement, or abetting it, punishable with up to three years' imprisonment, a fine up to Rs 100,000, or both, and section 60 gives civil remedies such as injunctions and damages.

Whether particular copying infringes copyright depends on whether copyright subsists in the material, who owns it, whether reproduction was authorised, how much protected expression was taken, and whether a statutory exception applies. If VU, Cisco or another owner holds copyright in quiz questions or course materials and has not authorised their systematic harvesting or retention in a developer-controlled bank, those acts could raise infringement questions under section 56 and civil-remedy questions under section 60; section 66 additionally requires knowing infringement or abetment. Limited copying genuinely for research or private study may fall within section 57, but copying an entire quiz is not automatically fair dealing merely because a student keeps it privately. No finding of copyright infringement is made here.

### 6. Trademark and passing off – "Official" is a claim

The developer runs a WhatsApp channel presented as "VU TOOLKIT (Official)" and an app called "VU Toolkit – VULMS 2.0". VU, VULMS, Cisco and DigiSkills are other organisations' names and brands. This article has not verified the registration status or ownership of every VU, VULMS, Cisco or DigiSkills mark, and a truthful descriptive reference to compatibility is not automatically trademark infringement. Presenting a third-party tool as "Official", or otherwise in a manner likely to suggest authorisation or endorsement where none exists, could raise questions under the Trade Marks Ordinance, 2001 if a relevant registered mark is involved, or passing-off questions, which would require proof of goodwill, misrepresentation and damage or likely damage. No authorisation was identified in the listings and code reviewed, but that absence is not proof that none exists. Whether any claim arises is for the relevant brand owner and competent forum to assess.

### 7. Cisco and DigiSkills terms

[Cisco's exam, testing and certification policies](https://3p.cisco.com/site/us/en/learn/training-certifications/exams/policies.html) treat exam questions and answers as confidential Cisco property that must not be copied, reproduced, published, transmitted or distributed, and require candidates to complete exams without assistance, with penalties up to a lifetime ban and nullification of certifications. That agreement clearly covers Cisco certification exams. Whether NetAcad course quizzes fall under the same agreement or under course and academy terms is for Cisco to assess, which is why this article phrases it that way. The developer's own video advertises solving Cisco/NetAcad assignments and quizzes automatically with one tap.

DigiSkills certificates depend on meeting completion criteria through its LMS: watching topic videos, attempting quizzes and submitting exercises. An extension advertising DigiSkills quiz bypass and skip-videos features is built to fake exactly those criteria. DigiSkills' own published terms were not verified for this article, so no clause is quoted here; the completion-criteria point stands on the programme's public description.

### 8. Privacy law – what exists and what does not

Students sometimes ask which data-protection law protects them here. The honest answer is that, as of December 2026, Pakistan has no enacted comprehensive personal-data-protection law; the Personal Data Protection Bill remains a draft, so nobody should allege breach of an Act that is not in force. PECA may be relevant in the qualified sense described above, where each offence's elements, including dishonest intention and lack of authorisation, would have to be proved separately; Google's store privacy policies below also apply to the listings. No finding is made here that any PECA offence is established.

### 9. Store policies – what they say

[Google's Chrome Web Store program policies](https://developer.chrome.com/docs/webstore/program-policies/policies) and [Google Play's deceptive behaviour policy](https://support.google.com/googleplay/android-developer/answer/17006354?hl=en-GB) say extensions and apps must not enable dishonest behaviour or facilitate unauthorised access, and must honestly disclose what they do. In our assessment, advertising a "Quiz Firewall Bypasser" appears inconsistent with those store policies; enforcement is for Google, and no store enforcement finding is claimed.

## Is it safe for your account and your data?

This is where many students do not think. To use these tools, you log in to VULMS **inside someone else's software**. Consider what MIHORA's static code analysis of the app has shown:

- **Your quiz questions are coded to leave your phone.** In the analysed app version, the quiz script is coded to send each opened question and related quiz metadata to the developer's server on page load, without an in-app prompt found in that script; server receipt and retention were not observed.
- **Your password is stored weakly.** The Accounts Manager saves VULMS IDs and passwords with the encryption key stored right next to them, and if encryption fails, passwords are saved as plain text. There is no master password. Anyone who gets your phone, or an unprotected backup of it, could potentially recover those saved credentials.
- **You cannot properly sign out.** The app intercepts the normal sign-out flow, so the session may stay alive longer than the student expects.
- **Security warnings are ignored.** The app accepts broken SSL certificates for addresses that merely contain certain words, which creates a potential man-in-the-middle risk on untrusted networks; this analysis did not observe such an attack.
- **The listing is incomplete.** The main Play Store description presents a study tool (calendar, dark mode, downloads, accounts manager) and does not mention bypass features. Separately, the version 1.0.4 "What's New" release notes dated 22 December 2026 do disclose "Copy Quiz, Solve With AI, Take Screenshot, and Print PDF after Quiz". So disclosure is partial: a student reading only the main description would not know what the app can do inside VULMS, while the release notes name some quiz features without describing firewall, lecture, GDB or survey bypass.

To be fair and exact: no direct credential-exfiltration path was identified in the reviewed execution paths, and analysis has not found proof that your login password is taken away to the developer or admin — this article does not claim your password is stolen. That is a statement about what the reviewed code was observed to do; separate architectural risks, such as native bridges reachable by page scripts, are described below as potential attack surface, not as observed exploitation. The proven problem is different, and it is bad enough: inside the app, password security is weak (the encryption key sits beside the saved passwords, plain-text fallback, no master password, blocked sign-out), the code contains functionality designed to fake graded-work completion and to send quiz questions to the developer's server. Weak storage on your own phone is still a real risk, even without any password theft by the developer.

## The technical details: what we found inside

This is not guesswork. The mobile app package was obtained from a public mirror, its SHA-256 hash matched the published hash, and its code was read line by line: 2,066 classes and 9,601 methods in the native code, and all 27 encrypted script payloads decrypted and read. The extension package itself could not be downloaded legitimately, so extension findings come from its public manifest and public code scans, and are labelled that way. Nothing was run against live university systems and no bypass was used. Here is what the code actually does.

### The extension

| Item | Finding |
|---|---|
| Users | 30,000 on the Chrome Web Store when checked in Dec 2026, version 6.80 |
| Permissions | \`scripting\`, \`cookies\` (including HttpOnly cookies), \`identity\` (Google sign-in/Calendar), \`storage\`, \`activeTab\` |
| Sites it can touch | vu.edu.pk, digiskills.pk, netacad.com, googleapis.com, and the developer's own domains |
| How it works | Content scripts run at \`document_start\`, in all frames and in the page's own MAIN world, rewriting LMS pages from inside before you see them |
| Developer backends | api.vutoolkit.com and several rotating \`*.workers.dev\` servers; public manifest, older v6.25 scan and developer advertising indicate quiz questions are sent there and AI answers come back; the current extension code was not read |
| Remote control | Developer websites are allowed to message the installed extension, so the developer can change its behaviour after you install it |
| Privacy disclosure | The store listing says the developer will not collect or use user data, while the extension holds cookie access and talks to developer servers. The current linked [extension privacy policy](https://vu-toolkit.vercel.app/privacy.html) (checked 27 December 2026) does cover the Chrome extension: quiz/assessment content, cookies, Google Calendar, AI transmission to OpenAI/xAI when activated, and developer servers. It says the extension does not intentionally maintain a general-purpose database of quiz questions and that any developer-server transmission will be identified in the policy before use — wording students should compare with the backend behaviour described below. An earlier version of the linked policy seen during this investigation covered only a "Paper Bank" website; the policy has since been replaced, so that earlier gap is historical, not current |

In plain words: the extension sits inside your VULMS, DigiSkills and NetAcad pages with permission to read cookies and rewrite the page, and it sends your quiz content to developer-operated servers.

### The mobile app (VU Toolkit – VULMS 2.0)

| Item | Finding |
|---|---|
| Package | com.vutoolkit.vulms, released 13 Dec 2026, version 1.0.4 by 22 Dec 2026, 1,000+ installs |
| Structure | A WebView shell around VULMS with injected JavaScript; it identifies itself to VU's server as \`VuToolkit/1.1\` on every login |
| Hidden modules | quiz_solver, copypaste_enabler, gdb_copy, survey_bypass, lecture_view, accounts_manager — the main Play Store description does not disclose these modules; the v1.0.4 What's New notes (22 Dec 2026) disclose Copy Quiz, Solve With AI, Take Screenshot and Print PDF only |
| Hidden code | The scripts are encrypted (AES-128-GCM, format \`VUTKENC1\`) with the key hardcoded in the app. Encryption here only hides the code from casual inspection; anyone with the app can read it, which is how this analysis was done |
| Native bridges | JavaScript bridges with no origin check let page code make native network requests using session cookies (exactly which cookies, and their scope, were not established) |

### What the code does, feature by feature

**Silent question harvesting.** The moment you open a quiz page, with no click and no notice, the app is coded to send the question, options, course, date and quiz number to \`api.vutoolkit.com/api/quiz\`, retrying up to three times. That design would allow the operator to build a question bank; server receipt and retention were not observed. No student-ID field was found in that script's upload payload; server-side metadata such as IP address and request time was outside the analysis.

**AI solving.** When you ask for an answer, the question, options and any images are sent to \`api.vutoolkit.com/api/ai\`. The answer comes back and is shown in a panel: "The correct option is X." Which AI model answers, and what the developer logs, is not disclosed anywhere.

**False lecture reports.** The lecture bypass does not just unlock the next lecture on your screen. It sends a false watch report to VU's server (\`SaveStudentVideoLog\`) with a fabricated duration, randomly invented between 400 and 800 seconds for a video and 5 to 12 seconds for a reading, sometimes for many lectures in parallel, then auto-clicks Next Lesson. The university's record says you watched. You did not.

**Deleting the warning.** The firewall script replaces VU's mandatory warning with "The Firewall Bypass has been Enabled… Enjoy!!!", deletes the "Unfair Means Regulations" notice from the page, and mocks the quiz-start message. The script removes the university's own warning notice from the page the student sees.

**Survey auto-fill.** The survey bypass auto-selects the fourth option for every teacher-evaluation question, writes "Good" in the comment box, and submits. Your teacher's evaluation record is fabricated.

**Copy-paste and copying.** A hidden field in the GDB/assignment page (\`hfAllowCopyPaste\`) is flipped to enable copy-paste where VU forbids it. Quiz questions can be copied, screenshotted with a VU TOOLKIT watermark, and exported as PDF with your chosen answers highlighted.

**Accounts Manager.** You type other students' IDs and passwords into the app's own form. They are stored on the phone encrypted with AES-256-GCM, but the key is stored right beside them, there is no master password, one tap fills the login and clicks it, and if encryption fails the passwords are saved as plain text with no warning. The app describes this as secure saving; the key-beside-data design does not provide that protection.

**Broken security.** The app ignores SSL certificate errors for any address that merely contains the words vu.edu.pk, vutoolkit, googleapis.com, gstatic.com, jsdelivr.net or unpkg.com. It allows mixed content, trusts user-installed certificates, keeps your session alive by blocking sign-out three different ways, and lets a banner fetched from the developer's server inject messages and links into your logged-in VULMS home page. In short, the architecture permits developer-supplied content to be injected into your logged-in university page.

**What was not found.** To stay accurate: in the reviewed execution paths, no direct transmission of passwords or cookies to the developer was identified, and no analytics or tracking libraries were found. Two bridge paths must be stated precisely. Demonstrated in shipped code: if the direct AI request fails, a native fallback resends it using session cookies, and images are fetched natively with cookies — the audit did not establish exactly which cookies are attached or their scope. Potential, not demonstrated: the generic bridges permit page scripts to make requests using the WebView session, which is a potential attack surface; no shipped script was found using the generic bridge to exfiltrate cookie values to the developer, potential is not observed exploitation, and no network traffic was captured for this analysis. The audit also did not establish the cookie-selection rule (URL-scoped, VULMS-only or all WebView cookies), whether cookie values are ever returned to JavaScript, which external origins remain inside the WebView, whether subframes can call the bridges, or which URL schemes the generic fetch/POST bridges accept; 'any URL' in this inventory means any URL the page script supplies to that bridge method, within whatever restrictions were not established. The established findings are examination deception, silent question harvesting, weak credential storage and undisclosed functionality, not proven credential theft.

### It is not only one tool

When checked in Dec 2026, four live bypass extensions for VU totalled about 67,000 rounded users, with possible overlap: VU Toolkit 30,000, Firewall Bypass vu 20,000, VUBuddy 10,000 and VU TALK 7,000. Together they show this is not one small tool but a whole set of bypass products, and every student using any of them in graded work carries the same rule and account risks described above.

For identification, so students and institutions can recognise and report them, the listings checked in December 2026 were:

| Product | Store | Identifier |
|---|---|---|
| [VU Toolkit - Quiz Firewall Bypasser DigiSkills & Cisco Study Buddy](https://chromewebstore.google.com/detail/vu-toolkit-quiz-firewall/fkffpcgkilifkfofbklahpfjmgbdflho) | Chrome Web Store | Extension ID \`fkffpcgkilifkfofbklahpfjmgbdflho\` |
| [Firewall Bypass vu](https://chromewebstore.google.com/detail/firewall-bypass-vu/hhcfihihmefjillpbedllenmllhpaflc) | Chrome Web Store | Extension ID \`hhcfihihmefjillpbedllenmllhpaflc\` |
| [VUBuddy](https://chromewebstore.google.com/detail/vubuddy-vu-firewall-bypas/feooibaaamcllnmdojchjccjljdbdmfb) | Chrome Web Store | Extension ID \`feooibaaamcllnmdojchjccjljdbdmfb\` |
| [VU TALK](https://chromewebstore.google.com/detail/vu-talk-vu-quiz-firewall/jdjdmckkcfmjhhnabfjkhpnjcmekkala) | Chrome Web Store | Extension ID \`jdjdmckkcfmjhhnabfjkhpnjcmekkala\` |
| [VU Toolkit - VULMS 2.0](https://play.google.com/store/apps/details?id=com.vutoolkit.vulms) | Google Play | Package \`com.vutoolkit.vulms\` |

The listing links above are evidence links only, so any student, teacher or institution can open, verify and report the exact listing. They are not recommendations in any sense — do not install these tools.

## Detailed code inventory: app static analysis and extension public sources

So that nothing is left vague, here is the rest of what reading the whole code showed, including the harmless parts. A fair article lists those too.

### Coverage, exactly

| Part | Coverage |
|---|---|
| App native code | 2,066 of 2,066 classes, 9,601 of 9,601 methods, 238,493 instructions, 9,237 of 9,237 strings scanned |
| Encrypted scripts | All 27 payloads decrypted (AES-128-GCM) and read; quiz solver alone 59,055 bytes; accounts/lecture/firewall/survey scripts 39,168 bytes; remaining 22 scripts 756,543 bytes |
| App assets | All 64 asset files inventoried (4,551,754 bytes): scripts, fonts, KaTeX maths rendering, images, libraries, baseline profiles |
| App package | 185 of 185 base APK entries and 12 of 12 split entries inventoried; manifest and 9 resource files decoded |
| Extension | Package not legitimately obtainable (Google and public mirrors returned 403 or blocks, and those blocks were not circumvented); findings are from the public v6.80 manifest, three independent trackers, and a public scan of the older v6.25 code, labelled as older wherever used |

### Quiz solver, in full

- On quiz-page load, before any click, each question is coded to upload to the developer (above). Image URLs inside the question are included.
- Your chosen answers are recorded in the phone's local storage as you go. When the quiz finishes, the app automatically generates a watermarked PDF of the whole quiz with your chosen options highlighted, saves it through a native bridge, and wipes the local record.
- The AI request carries the question, options, up to 8 images, course, date and quiz number, with a 75-second timeout. The script does not tick the answer for you; it displays "The correct option is X" and you click it yourself. That distinction does not make it honest; it only keeps your click in the chain.
- If the direct request fails, a native fallback sends it instead, using your session cookies. Images are fetched natively with your cookies, capped at 3 MB each, except embedded images, which bypass the size cap.
- Errors are disguised as "AI Busy / heavy load", with a suggestion to try ChatGPT or DeepSeek. A disclaimer is shown in the interface, but a disclaimer does not change what the feature does.
- Copy Quiz, watermarked screenshots and saved-quiz files are built in. No cookie reading, password reading, student ID, analytics or fingerprinting was found in this script.

### Lecture, firewall, survey and accounts scripts, in full

- Lecture bypass can run a whole course unattended from local storage, retries stuck lectures three times, marks readings complete in 5 to 12 fabricated seconds, and auto-advances.
- The firewall script itself does not perform the bypass; it announces it, deletes the Unfair Means Regulations notice, and mocks the official message. The actual control-defeating code sits in the page-rewriting scripts.
- Survey bypass selects the fourth option throughout, writes "Good", and submits a fabricated teacher evaluation.
- Accounts Manager is the app's own form, not a capture of VU's login page. Entries are stored under a named local-storage key with the encryption key beside them, plaintext fallback on failure, no master password, one-tap fill-and-login. It makes no network requests of its own.

### The remaining 22 scripts

- **Copy-paste enabler** flips VU's hidden \`hfAllowCopyPaste\` field on GDB and inline assignment pages and announces "GDB/Assignment Copy/Paste Has Been Enabled."
- **GDB copy** button copies the question to your clipboard.
- **Remote banner:** a message, styling and button link fetched from the developer's server are injected into your logged-in VULMS home page. Your student ID is read only to remember that you dismissed the banner; it was not found being sent. The risk is the injection channel itself.
- **Developer links in course pages:** course pages gain links to the developer's current-papers, past-papers and MCQ sites, sending your course code to the developer's site when clicked.
- **Handouts:** an index is fetched from a developer server and handouts are downloaded from Google Drive; the script can also auto-click VU's own download.
- **To-do calendar:** about 102 KB of code makes 10 credentialed requests to VU only, for deadlines, results and fees, and syncs native reminders. A GPA feature builds a transcript-style PDF with your name, ID and grades through a native bridge. No external sending was found here.
- **Login themes** style the password field but do not read its value. Quran features call public Quran APIs. Fonts and libraries load from CDNs. No credential or cookie exfiltration was found in these 22 scripts: no \`document.cookie\`, no password-value reads, no \`eval\`.

### Native app code, in full

- **WebView:** JavaScript and DOM storage on, third-party cookies accepted, mixed content always allowed, file and content access on, JavaScript can open windows, SSL errors ignored by substring match (above), cleartext traffic allowed, user-installed certificates trusted. That is three separate layers weakening TLS.
- **Bridges:** 7 registrations, 6 objects, no origin check. One bridge fetches any URL the page script gives it, with your WebView session cookies, and returns the content. Another sends generic POST requests to any URL. The bridges are registered on the WebView with no origin check in the bridge methods, and script injection is matched by substring; this audit did not establish a navigation allowlist, which external links remain inside the WebView, whether subframes can call the bridges, or which URL schemes are accepted, so reachable origins beyond VULMS pages are not established.
- **Injection timing:** scripts are injected as pages start, become visible, and finish loading, essentially on every VULMS page. Accounts, survey and copy-paste scripts load early; the quiz solver loads on quiz pages; GDB and lecture scripts load when the page becomes visible. Sign-out is intercepted and replaced with the login page. A regular expression extracts your student ID from the page and returns it to native code.
- **Reminders:** due items are read by an injected script and passed to native code, which sets exact alarms 12, 6 and 3 hours before quizzes, assignments, GDBs and fees, in Pakistan time, rescheduled after reboot. This part is a genuinely useful study feature.
- **Storage and backup:** Android backup is allowed with empty backup rules, so WebView storage, including saved accounts, is backup-eligible with no exclusion. No code clears cookies or cache. Saved files go to the public Download folder through a file provider.
- **Protection and updates:** Google Play's Pairip licence check runs at startup, which only controls distribution. The app checks for Play updates every time it resumes.
- **Confirmed absences:** no analytics, crash reporting, device ID, location, contacts, SMS, camera or microphone code in the native layer; no background service; no native credential store. Permissions are modest: internet, notifications, exact alarms, boot, legacy storage.

### Extension, in full

- 37 versions since March 2026, updating almost daily in December 2026 from 6.30 to 6.80 between 1 and 16 Dec. Core sensitive permissions stayed stable while developer backend domains rotated; one worker subdomain was added on 6 Dec and removed on 7 Dec, another disappeared between versions 6.60 and 6.70. Rotating backends make blocking harder.
- The older public v6.25 scan shows MAIN-world injection at document start, remotely supplied and built code, input and cookie access, and 85 network-request references, including the same backend the app uses. That is older code and is labelled as such; the current version's manifest matches the same permission pattern.
- Promotional screenshots list the toggles plainly. VU LMS: Auto-Solve Quiz (AI), Lecture Viewed Bypass, Quiz Firewall Bypass, Assignment PDF, GDB PDF, Quiz PDF, Copy Quiz, Copy GDB, Copy Assignment, Viewed All Lectures, Viewed All Videos, Reset Lectures. DigiSkills: Download Videos, Quiz Bypass, Quiz PDF, Playback Speed, Skip Videos. Cisco: Quiz Solver, Allow Copy, Next Button Unlock, Remove Quiz Timer, Viewed All Videos, Reset Progress. The banner reads "30,000+ Students Using VU Toolkit."
- The update page title still said version 6.50 while its content said 6.80, and its notes confirm "Copy & Solve with AI" for DigiSkills and Cisco. One public scanner site claimed the extension was "100/100 safe, no permissions"; that contradicts the manifest and should not be quoted by anyone.

### Network map

| Endpoint | Role |
|---|---|
| api.vutoolkit.com | Developer API: silent quiz upload and AI answers |
| 5.p4236121152.workers.dev | Shared app/extension backend, including the injected banner |
| h.vutoolkit.workers.dev | Handouts index |
| b.p61525117.workers.dev and rotating worker subdomains | Rotating developer backends |
| vutoolkit.com, vutoolkit.app, vutoolkitt.pages.dev | Developer pages that can message the installed extension |
| vu-toolkit.vercel.app/update | Developer changelog |
| vulms.vu.edu.pk, digiskills.pk, netacad.com | The platforms whose controls are defeated |
| Google accounts and Calendar APIs | Sign-in and the calendar feature |

No direct OpenAI or Gemini endpoint was found in the app; AI answers are proxied through the developer's server, so the actual AI provider and the developer's logging are undisclosed. That is the point a student should sit with: your graded questions go to a server run by an unnamed developer, and nobody outside that server knows what is kept.

## Can Virtual University catch you?

Potentially, if the university retains and reviews the relevant logs.

- The **app code sets a "VuToolkit/1.1" user-agent** for its WebView. That string identifies the software, not the student: it contains no student ID. If Virtual University retains suitable server logs, it could potentially correlate that user-agent with the authenticated account, session, IP address, date and time; whether VU records, retains or reviews logs in that form was not established. Some bypass actions create a stronger account link than the user-agent alone: a fabricated lecture-watch report or survey submission is sent while an account is authenticated, so the resulting record is associated with that account — which still does not by itself prove who physically used the device. No equivalent user-agent finding is made for the browser extension.
- The **extension** leaves behaviour traces: quizzes opened without the firewall flow, lectures "completed" in impossible time or in parallel, surveys answered with the same option and the word "Good", copy-paste where typing is required.
- Universities can act on unfair means when they detect it, including after results are declared, under their disciplinary rules. Exactly what penalty applies in a given case is for the university to decide after due process.

A large user count does not make a tool approved or safe. It only means more students are exposed if the university or a store acts.

## Is it ethical?

If every student used AI to solve every quiz and bypassed every lecture, a VU degree would certify work nobody did. The honest student who watches lectures and attempts quizzes fairly is competing against a machine, and his CGPA, his scholarship chances and the value of his degree all suffer.

Using AI to **learn** is ethical and smart: ask it to explain a concept, make practice questions, or check your understanding. Using AI to **replace** your graded work is cheating, whatever the tool is called.

## Institutional Impact: Beyond Individual Student Cheating

A single bypassed quiz looks like one student's shortcut. At scale, tools like these affect the institution itself:

- **Assessment controls stop meaning what they say.** A quiz firewall, copy restriction or minimum-watch rule only works if students actually pass through it. Software designed to skip those controls turns a uniform rule into an optional one — optional only for students willing to install it.
- **Completion records become unreliable.** Lecture-viewed flags, survey responses and activity logs are records the university uses to judge engagement. Marking lectures watched without watching them, or auto-filling surveys, writes false entries into those records under the student's account.
- **Teacher feedback loses its basis.** Instructors judge what a class understood from quiz results, GDB responses and completion data. AI-solved quizzes and copied GDBs feed teachers answers the students never produced, so revision, grading curves and course fixes are aimed at the wrong target.
- **Fair evaluation trust erodes.** Honest students are graded on the same scale as bypassed, AI-solved work. If that becomes normal, the grade itself — and the degree behind it — is worth less for everyone, including students who never touched these tools.

One technical distinction matters throughout: this article demonstrates **code functionality** — what the app and extension are built to do, from static analysis and public listings. It does **not** claim a confirmed server-side compromise of VULMS. Whether VU's servers accepted any particular fake log, or whether any grade database entry changed, was not independently verified, and no such finding is made here.

## What about harmless customisations like dark mode, calendar and PDF?

To be balanced, not every feature in tools like these is a problem, and this article is not against any person or against student customisation in general. Features such as dark mode, a deadline or to-do calendar, reminders, GPA calculation, and printing or saving your own notes or results as a PDF are, in our opinion, simple customisations. They help students organise their studies, and we do not think such customisations, by themselves, are likely to be a serious issue, as long as they do not break any university rule or any law, do not touch graded work, and do not bypass any control the university has put in place.

That is an opinion about where the line sits, not a legal finding, and only the university and the competent authorities can decide any specific case. The distinction this article draws is narrow: customising how you view and organise your own study is one thing; bypassing a quiz firewall, faking lecture completion, auto-solving graded quizzes or copy-pasting restricted GDBs is a different thing entirely. If a tool offered only the harmless customisations, with honest disclosure and safe handling of student data, students could benefit from it without putting their marks or their degree at risk. The concern in this article is only with the bypass and AI-solving features, and with weak password storage — not with dark mode, calendars or PDFs.

## What should you do instead?

- Watch lectures properly; the minimum-watch rule exists because later topics build on earlier ones.
- Attempt quizzes yourself first, then revise the topics you got wrong. Past papers and MCQ practice are for preparation, not for copying during a live quiz.
- Files, past papers and notes are exam-preparation material: reading them before the exam to revise concepts, see the paper pattern and practise is normal, legitimate study, in the same way as reading handouts or your own notes. The problem this article warns about is different — using a bypass, an AI solver or copied answers inside a live graded quiz, GDB or assignment. Prepare from the files; attempt the graded work yourself.
- For assignments and study material, use neutral study sources: the official VU handouts, and study-data websites such as VU Buddy, LGWT and similar VU study websites, where data, files and assignment samples are available. Studying a sample to understand the concept and format, then building your own solution yourself, is legitimate learning. These are samples to learn from, not templates to submit — your final work must be your own, in your own words.
- Write GDBs in your own words. Two hundred honest words beat a copied paragraph that can earn you zero.
- Never enter your VULMS password into any third-party app or extension. Your student account is your degree.
- If a tool promises to bypass, auto-solve or auto-complete anything graded, uninstall it. No shortcut is worth an F grade, a cancelled admission, or a degree you cannot defend.

## Has Virtual University announced action?

As of the December 2026 checks for this article, MIHORA found no official Virtual University notice announcing a specific anti-toolkit measure, and the extension and app listings checked were still live. That does not prove either that the university is acting privately or that it is taking no action.

This article therefore draws no conclusion from DNS configuration, external availability checks or gaps between developer updates: those observations do not establish monitoring, blocking or an anti-bypass programme, and are equally consistent with ordinary hosting, traffic-management or developer-release explanations. Students should follow Virtual University's rules regardless of whether a bypass currently appears to work.

## Evidence appendix: what was actually examined

- **Android app v1.0.4 (package com.vutoolkit.vulms):** static, line-by-line analysis of the publicly mirrored package; its SHA-256 matched the published hash (the hash value itself is not reproduced here), and 27 encrypted payloads were decrypted and read. Behaviour statements about the app are code-based; the app was not run against live university systems, so server receipt of uploads was not observed.
- **Chrome extension v6.80:** public manifest and store/update pages only; the current package was not legitimately obtainable, so current extension code was not read. Older v6.25 public code scan findings are labelled "older" wherever used and may not match v6.80 behaviour.
- **Unverified:** anything neither in the v1.0.4 code, the v6.80 manifest/promo material, nor the labelled v6.25 scan is presented as developer advertising or opinion, not as verified behaviour.
- Author: MIHORA. No named individual reviewer is claimed.

## Evidence and method, so you can check our work

| Claim in this article | Basis | Limit |
|---|---|---|
| Extension features, 30,000 users, version 6.80 | Developer's Chrome Web Store listing and update page, checked Dec 2026 | Snapshot; listing may change |
| Extension permissions, content scripts, backends | Public extension manifest and public code scans | Extension package could not be downloaded legitimately, so its current code was not read line by line |
| App features, silent upload, false lecture reports, Accounts Manager, SSL handling | Static, line-by-line analysis of the publicly mirrored app package; SHA-256 matched the published hash; 27 encrypted payloads decrypted and read | Static analysis shows what the code is built to do; the app was not run against live university systems |
| App presents VuToolkit/1.1 user-agent | User-agent string in the app code | The string identifies the client software, not a student; identification would require correlation with authenticated account/session logs, if VU retains and reviews them |
| Bypass features advertised by the developer | Developer's own WhatsApp channel announcement video and update page | Channel content may change |
| VU and HEC rules | VU Student (Discipline and Conduct) Regulations 2020, VU examination warnings, HEC GenAI Framework notified 4 September 2026 | Penalties in any individual case are decided by the institution |
| PECA relevance | Text of the Prevention of Electronic Crimes Act 2016 | No court or agency finding is claimed in this article |

**Right of reply and corrections.** If the developer or any institution believes a factual statement here is wrong, MIHORA will review the evidence and correct the article. Version numbers, user counts and listing text are December 2026 snapshots; if the tools change, the article should be updated, and students should check the current listing before relying on any figure.

## Official sources

- [VU Student (Discipline and Conduct) Regulations, 2020](https://handbook.vu.edu.pk/HandBook_Pages/Student%20Discipline%20and%20Conduct%20Regulations.htm)
- [VU Examination Regulations, 2021](https://handbook.vu.edu.pk/HandBook_Pages/Examination%20Regulations%20-%202021.htm)
- [HEC notification, 4 September 2026: Framework on the Use of Generative AI Tools in Higher Education Institutions](https://www.hec.gov.pk//english/Notifications/Lists/Notifications/Attachments/62/HEC%20Notification%20AI%20Gen-AI-HEIs.pdf)
- [HEC framework document: Framework on Use of Generative AI (GenAI) Tools in Higher Education Institutes](https://www.hec.gov.pk/english/policies/Documents/Framework-Gene-AI.pdf)
- [Virtual University of Pakistan — organisation and Chancellor](https://vu.edu.pk/AboutUs/organization)
- [HEC university listing: Virtual University of Pakistan (public sector, chartered by Government of Pakistan, recognised university)](https://www.hec.gov.pk/english/universities/Pages/Punjab/Virtual-University-of-Pakistan.aspx)
- [Constitution of the Islamic Republic of Pakistan (National Assembly official text)](https://na.gov.pk/uploads/documents/6926e060076ed_467.pdf)
- [Prevention of Electronic Crimes Act, 2016 (original Gazette text)](https://senate.gov.pk/uploads/documents/1473158331_443.pdf) — read together with the Prevention of Electronic Crimes (Amendment) Act, 2025 (Act II of 2025, presidential assent 29 January 2025); the Pakistan Code consolidated text incorporates amendments up to 7 February 2025
- [Copyright Ordinance, 1962 (Pakistan Code)](https://pakistancode.gov.pk/pdffiles/administratorc8dc84cf91fcedf0a4a00fc2710945a1.pdf)
- [Cisco exam, testing and certification policies](https://3p.cisco.com/site/us/en/learn/training-certifications/exams/policies.html)
- [Chrome Web Store program policies](https://developer.chrome.com/docs/webstore/program-policies/policies)
- [Google Play deceptive behaviour policy](https://support.google.com/googleplay/android-developer/answer/17006354?hl=en-GB)

## Four weak answers students keep seeing, corrected with proof

### "It is legit, it is not a scam, just use a separate browser profile"

This advice confuses three different questions. A separate browser profile can reduce some cookie and session exposure; it does **not** make an unofficial tool official, does not remove the academic risk of using bypass features in graded work, and does not change what the code does inside the logged-in VULMS session. Popularity is not legitimacy: a large user count proves distribution, not approval by Virtual University, not a safety audit, and not compliance with examination rules. The developer's own materials present the tool as a third-party product, not a university product, and the promotional proof on this page advertises bypass features openly. "Not a scam" is also the wrong test: software can deliver exactly the bypass it promises and still put the student's degree record, account credentials and assessment integrity at risk. The correct test is official status, code behaviour and rules, and on all three the evidence above is clear.

### "Low automated risk score" and "the developer states no data is collected"

An automated store-risk score is not a code audit, and a developer's data-collection statement is a claim, not proof. The claim must be weighed against the code evidence:

| Developer-facing claim | Code evidence found | Assessment |
| --- | --- | --- |
| No data collected / nothing leaves the device | Quiz questions are coded for silent upload to a developer server on page load, without an in-app prompt in that script; server receipt and retention were not observed | Claim and code do not match; receipt is unproven, the upload path is coded |
| Securely save and manage multiple student accounts | Encryption key stored beside the ciphertext, plaintext fallback if encryption fails, no master password | Misleading security claim; password transmission to the developer was not proven |
| "The Firewall Bypass has been Enabled" | In the analysed app package the payload rewrites or deletes warnings; no lawful circumvention mechanism was found | False or deceptive in the app; the warning is hidden, the rule is not satisfied |
| A study utility: calendar, dark mode, downloads | The same package carries lecture bypass, AI quiz solving, survey auto-submit, copy-paste flipping and a remote announcement banner inside the authenticated LMS | Partial disclosure; the bypass core is not a study feature |
| Extension permissions are routine | Scripting, cookies, identity, storage and activeTab across vu.edu.pk, netacad.com and digiskills.pk; cookie-reading capability proven in the older labelled scan, transmission neither proven nor disproven; remote or server-generated code can change behaviour after review | Capability is broad; an automated score cannot settle what remote code does tomorrow |

None of this requires exaggeration. It does not prove credential theft, and this article does not claim it. It proves the narrower, sufficient point: developer claims and automated scores should not outweigh inspected code.

### "Installing it is not a crime, so it is legal to use"

Installation and graded use are different acts with different consequences. No rule was found punishing mere installation by itself, and that limit is stated honestly. The moment bypass or AI-solving features are used in a quiz, GDB (Graded Discussion Board), assignment, lecture-completion record or teacher survey, the act meets Virtual University's unfair-means and discipline rules, with penalties decided by the university, and AI-solving assessed work conflicts with the Higher Education Commission (HEC) generative-AI framework. Store policies are a third layer: Chrome Web Store and Google Play policies prohibit deceptive behaviour and facilitating dishonest conduct, which is a listing question for Google, not a student defence. The Prevention of Electronic Crimes Act (PECA) is a fourth, grey area: offences such as unauthorised copying or transmission of data, interference with an information system or electronic forgery each have statutory elements, including dishonest intention and lack of authorisation, that only competent authorities and courts can assess on proven facts. "Not automatically a crime" must never be read as "legal to use in your exam". No legal finding against any person is claimed here.

### Quiz-firewall bypass: the proof, and the mandatory rule it defeats

The quiz firewall is not an optional decoration. It is the compulsory control Virtual University requires around quiz attempts, and the developer advertises defeating it by name: "VU QUIZ FIREWALL BYPASS" in the promotional image on this page, with AI quiz solving and survey bypass beside it. In the app code, \`quiz_messages.js\` presents a fake bypass that rewrites or deletes the warning, while \`quiz_solver.js\` harvests the opened questions silently and masks errors. Hiding a mandatory control's warning is not satisfying the control. Mapped to the rule: a quiz attempted after defeating or concealing a compulsory examination control is assessed work done by unfair means under the [VU Examination Regulations, 2021](https://handbook.vu.edu.pk/HandBook_Pages/Examination%20Regulations%20-%202021.htm) and the [VU Student (Discipline and Conduct) Regulations, 2020](https://handbook.vu.edu.pk/HandBook_Pages/Student%20Discipline%20and%20Conduct%20Regulations.htm), whatever a separate browser profile, an automated risk score or a developer statement says. The risk is not theoretical convenience; it is the student's own grade, disciplinary record and degree.


## Frequently asked questions

### Is VU Toolkit made or approved by Virtual University?
No. It is a third-party tool. Nothing in its listings shows VU authorisation, and its advertised purpose is to bypass VU's own controls.

### Is merely installing the extension or app a crime?
No law or VU rule found in this investigation punishes installation alone. The violation is using bypass or AI-solving features in graded work: quizzes, GDBs, assignments, lecture completion and surveys.

### Can I use AI for studying?
Yes, for learning: explaining concepts, making practice questions, checking your understanding. HEC's framework distinguishes responsible AI use for learning from misuse in assessed work, and leaves penalties to each institution; it is guidance, not a universal penalty.

### Does the app steal my password?
No shipped script was found whose purpose is to send your password or cookie values to the developer; one path must be stated plainly — if the direct AI request fails, a native fallback resends it using session cookies, and exactly which cookies are attached was not established. This answer is about the app; the extension's current code was not read. The proven risks are weak local storage (key stored beside the passwords, plaintext fallback, no master password), blocked sign-out, ignored SSL warnings, and silent upload of your quiz questions.

### If 30,000 students use it, must it be safe?
No. User count is not approval. It only means more students are exposed if the university or a store acts.

### Can Virtual University identify users?
The app presents the user-agent VuToolkit/1.1 on login; that identifies the app, not the student by itself. If VU retains and reviews logs connecting the user-agent to an authenticated account and session, app use could potentially be linked to that account; VU's actual logging practice was not established. Extension use could leave behaviour traces such as impossible lecture completion and quizzes opened without the firewall flow.

### What if I already used it?
Stop now, uninstall it, and change your VULMS password from the official site, especially if you saved it in the Accounts Manager or shared an account. Uninstalling does not erase records already submitted under your account. Do not use it again in graded work. If your institution asks, honesty and stopping early are always better than continuing.

### Are the calendar, dark mode and PDF features also wrong?
No rule was found against study features like reminders, calendars, dark mode or printing your own material. The problem is bypassing controls and faking graded work. Unfortunately those features come in the same package as the bypass code, with the same permissions and the same developer servers.

### Can I use files, past papers and notes for exam preparation?

Yes. Files, past papers and notes are preparation material, like handouts: reading and practising from them before the exam is normal study. What is not acceptable is carrying that help into the graded attempt itself — bypassing the quiz firewall, letting AI solve a live quiz, or copying answers into a GDB or assignment. Prepare with the material; write the graded work yourself.

### Where can I practise honestly?
Use past papers and MCQ practice for preparation before the quiz, watch the lectures, and attempt graded work yourself. For study material, the official VU handouts and study-data websites such as VU Buddy, LGWT and similar VU study websites provide data, files and assignment samples you can study to learn how to build your own solution — samples to learn from, not templates to submit.

### Is VU Toolkit legit?

No, if "legit" means official. VU Toolkit is not made, approved or endorsed by Virtual University of Pakistan; it is an unofficial third-party extension and app. It is real and widely installed, but popularity is not approval, safety or compliance: its own promotional material advertises lecture bypass, quiz-firewall bypass, AI quiz solving, GDB copy-paste and survey bypass.

### Is VU Toolkit legal?

Merely installing it is not claimed to be a crime. Using its bypass or AI-solving features in graded work breaks Virtual University unfair-means and discipline rules, and AI-solving assessed work conflicts with the HEC generative-AI framework. Whether specific conduct also breaches PECA, copyright or trademark law is for the competent authorities and courts to decide; no such finding is claimed here.


### Is VU Toolkit safe?

No. Virtual University's official advisory of 16 October 2026 warns that unauthorized LMS extensions and third-party tools may compromise your account, expose personal information and put your academic record at risk, and tells students to remove them immediately. The forensic analysis in this article adds weak password storage, sign-out interception, SSL warning overrides and quiz questions coded for silent upload to a developer server, with server receipt not observed and password transmission to the developer not proven. Popularity is not a safety audit.

### What is VU Toolkit?

VU Toolkit is an unofficial third-party Chrome extension and Android app, not made or approved by Virtual University of Pakistan. Its advertised headline features bypass graded assessment controls: quiz-firewall bypass, AI quiz solving, lecture bypass, GDB and assignment copy-paste, and survey bypass. Captures dated 2 January 2027 on this page show it injecting its own line into the official VULMS quiz-start warning, telling students to ignore the university's Unfair Means Case warning. It is not a normal study utility and should not be used in graded work.

### Does Virtual University warn students before the quiz?

Yes. The official VULMS quiz-start page carries an "Important Announcement" stating that the university is monitoring and analyzing quiz attempts, and that a student found using unfair means, including helping tools, software, web extensions or add-ons, will face an Unfair Means Case (UMC) including cancellation of the quiz. A dated capture of that page, with and without the extension, is shown in this article.

### What happens if I use a bypass extension in a VU quiz?

Under the university's own quiz-page warning, an Unfair Means Case (UMC) can be made against the student, including cancellation of the quiz. The 16 October 2026 advisory adds administrative and disciplinary action under university rules for using such tools to bypass LMS controls or gain unfair academic assistance. The penalty in any individual case is for Virtual University to decide under its disciplinary rules.


## Full investigation annex: app forensics, extension forensics, decoy code, version comparison and the fix proposal

This annex puts the complete investigation on this page in one place, so no reader has to trust a summary. It is static analysis of obtained packages and public sources, dated 30 December 2026 unless stated otherwise. Runtime behaviour on live university systems was not tested, server receipt of harvested data was not observed, and every limit is labelled where it applies. Nothing here is a legal finding against any person.

### A. The Android app, structurally

The analysed app (v1.0.2 in the first forensic pass, compared with v1.0.4 below) is not a native LMS client. It is a WebView shell around VULMS: the university portal loads inside the developer's app, and twenty-seven encrypted JavaScript payloads (854,766 plaintext bytes in total) are decrypted and injected into portal pages. Seven JavaScript bridge registrations across six bridge objects connect page code to native functions, with **no origin check** on the bridges, so injected code is not confined to verifying which page is calling it. The WebView user-agent identifies the shell as \`VuToolkit/1.1\`. Transport security is weakened in layers: SSL certificate errors are overridden for addresses merely containing certain words, mixed content is allowed, and cleartext paths exist. Sign-out is intercepted by native code together with \`signout_redirect.js\`, so the session can survive longer than the student expects, and cookies are not properly cleared.

Every one of the twenty-seven payloads, by name and behaviour:

| Script | Behaviour found |
| --- | --- |
| \`quiz_solver.js\` | AI quiz solving, silent harvesting of opened quiz questions coded to upload to the developer API host, copy/screenshot/PDF extraction, error masking, local answer records |
| \`quiz_messages.js\` | Deletes the quiz-firewall and unfair-means warnings and presents a fake "firewall bypass enabled" message; no lawful circumvention mechanism in the app package |
| \`lecture_view.js\` | Fabricates lecture-watch reports with randomised durations and forged calls to VULMS |
| \`survey_bypass.js\` | Auto-fills and submits teacher-evaluation surveys: fabricated student feedback |
| \`copypaste_enabler.js\` | Flips the \`hfAllowCopyPaste\` control on GDB and assignment pages |
| \`gdb_copy.js\` | Adds a "Copy GDB" extraction button, clipboard only |
| \`accounts_manager.js\` | Multi-account password manager: encryption key stored beside the ciphertext, plaintext fallback, no master password, localStorage only, no network in the script; password transmission to the developer **not proven** |
| \`announcement_banner.js\` | Remote banner fetched from a developer Worker and injected into the authenticated home page via \`VUAnnouncementBridge\`; reads student ID for a local dismiss key |
| \`signout_redirect.js\` | Sign-out interception and redirect |
| \`course_cards.js\` | Course-home cards funnelling clicks to developer current/past-paper and MCQ sites with the course code in the URL |
| \`handouts_module.js\` | Handouts index from a developer Worker, Drive downloads, auto-clicks the VU download button |
| \`grading_scheme_extractor.js\` | Assessment-scheme postback automation and weightage panel, credentialed POST to the VU page |
| \`attendance_check.js\` | Lecture/quiz attendance labelling, credentialed fetch to VULMS only |
| \`todo_calendar.js\` | Deadlines, fees and results aggregation, reminder sync via bridge, PDF export, credentialed VU fetches |
| \`semester_gpa.js\` | GPA/transcript PDF; reads name, father name, student ID and programme; no external send found |
| \`account_book.js\` | Fee/account-book redesign; financial data display only |
| \`academic_calendar.js\` | Academic calendar rendering, vu.edu.pk only |
| \`datesheet_pdf.js\` | Datesheet to PDF via bridge; reads exam schedule only |
| \`dark_mode.js\` | Dark/theme CSS including graded pages, storage shim, remote background images |
| \`ui_enhancer.js\` | UI enhancement plus a chrome.storage shim over localStorage; one plain-http link |
| \`mobile_header.js\` | Mobile header and navigation; reads user name and photo from the page |
| \`login_theme.js\` | Login restyle; styles the student-ID and password fields, values not read |
| \`forgot_password_theme.js\` | Forgot-password restyle; no value read |
| \`custom_loader.js\` | Loading overlay |
| \`quran_reader.js\` | Quran reader and audio from third-party APIs |
| \`login_logo_const.js\`, \`quiz_icon_const.js\` | Embedded logo and icon images only, no behaviour |

Across all twenty-seven payloads the audit counted 30 \`fetch(\` calls, 75 \`localStorage\` uses, 123 \`innerHTML\` assignments and 30 \`MutationObserver\` uses, with zero \`eval(\`, zero \`WebSocket\`, zero \`sendBeacon\` and zero \`document.cookie\` in the app payloads. Those zeroes matter for fairness: the app-side cookie story is session persistence through sign-out interception, not cookie reading in payload code.

### B. The decoy and deception layer

A dedicated decoy-code hunt asked whether the code contains fake material designed to mislead analysts. Direct analyst-targeted decoys were **not** found; that negative result is stated plainly. What was confirmed is deception aimed at students, the university and store review: \`quiz_messages.js\` fakes a firewall bypass by deleting warnings; \`accounts_manager.js\` makes a false security claim over weak storage; \`announcement_banner.js\` with \`VUAnnouncementBridge\` is impersonation-capable remote injection into the authenticated home; \`lecture_view.js\` fabricates records with randomised durations so they look natural; \`survey_bypass.js\` fabricates student feedback; \`quiz_solver.js\` harvests silently while masking errors from the student; sign-out interception keeps sessions alive; and a concealment layer faces casual or store review while bypass features face the student. Eleven unreferenced named functions in each version, unused configuration getters and a shadowed duplicate shim were classified as innocent dead code or library residue, not deception, and camouflage intent that cannot be proven from code is labelled unprovable rather than asserted.

### C. The Chrome extension

The extension listing showed v6.80 in December 2026, but the v6.80 package itself was **not obtained legitimately**, so extension code behaviour is reported from a public v6.25 scan dated 29 November 2026 and labelled older wherever used; manifest and permissions for v6.80 are tracker-corroborated. The permissions are scripting, cookies, identity, storage and activeTab, with host access including vu.edu.pk, netacad.com, digiskills.pk and developer domains, and the older scan showed twenty endpoint servers. Cookie-reading capability through \`chrome.cookies.getAll\` was proven in that older scan; cookie **transmission** was neither proven nor disproven, and this article does not claim it. Remote or server-generated code means behaviour can change after store review. Advertised features across versions include quiz-firewall bypass, AI solving, lecture skip, copy-paste and survey bypass, matching the app-side mechanisms above.

### D. v1.0.2 versus v1.0.4: what actually changed

The version comparison is deliberately unglamorous, because the truth is that almost nothing protective changed. Between v1.0.2 (versionCode 9) and v1.0.4 (versionCode 11): zero files added and zero removed in the base package, thirty-one changed and 154 unchanged; the decoded manifest changed in exactly two attributes; signing was unchanged; the dex changed minimally in two reminder-default methods; all seven JavaScript bridges, the WebView configuration and user-agent, all TLS/SSL weakening layers, the credential-storage design, the twelve dex endpoint URLs across seven hosts, library versions and the Pairip protection were unchanged. Fifteen encrypted payloads changed, and the bypass, credential and network checks were re-run across all twenty-seven payloads in both versions with the same core findings. A version bump is not a safety fix, and students should not treat "2.0" in a listing name as evidence that the forensic findings expired.

### E. How Virtual University can fix this: the proposal in full

The fix proposal accompanying this investigation is server-side, phased and deliberately not "buy proctoring for everyone", which would punish low-end-device and weak-connection students. **Immediate (days):** enforce the 16 October 2026 advisory visibly, publish a clear unauthorized-tools notice inside quiz flows, and stop trusting client-submitted completion records at face value. **Short term (weeks):** signed attestation tokens with nonce and replay protection for assessment events; lecture progression by server heartbeat, dwell time, sequence and checkpoints instead of client-reported watch flags; one-question-at-a-time quiz delivery with randomisation, variants and watermarking; attempt-bound tokens and rate limits against harvesting, with extraction detection. **Medium term (one semester):** AI-solver resistance through question design, timing analytics and similarity review with human oversight; GDB and assignment integrity through draft history and process evidence rather than paste bans alone; survey integrity through server-owned validation, shuffled options and uniformity detection; session and client-integrity signals including injection detection; a detection pipeline with a defined log schema, alert rules, dashboards and thresholds; and a takedown and brand-protection evidence pack for store complaints. **Long term:** an official, safe university app design so students never need a third-party shell for mobile access, rolled out behind feature flags with canary cohorts, rollback and red-team verification. Feature by feature, the countermeasure is the same principle: records the university grades must be verified where the student's own browser cannot rewrite them. A rumoured Windows desktop application was noted in the proposal as unverified intelligence, **not evidence**, and is not relied on here.

### F. Limits, stated once and completely

Static analysis only; no live-system execution; server receipt, retention and AI-provider handling of harvested questions unknown; password and cookie transmission not proven; extension v6.80 package not obtained and v6.25 scan labelled older; store figures are rounded buckets, not counts of students who cheated; motive inferences in the version comparison are labelled inference, not fact; and no bribery, collusion or credential-theft claim is made anywhere in this investigation. Within those limits, the code, the advertising and the university's own advisory all point the same way.

## Final verdict

| Question | Answer |
|---|---|
| Is VU Toolkit approved by Virtual University? | No |
| Does it break VU rules if used in graded work? | Yes, clearly |
| Does it go against HEC's AI framework? | Yes, where AI solves assessed work without authorisation; bypassing VU controls is a VU-rule matter; penalties are set by the institution |
| Could cybercrime law be relevant? | Possibly; for NCCIA/courts to assess |
| Is your password and data safe in it? | No, storage is weak and quiz data is coded to upload without notice |
| Can VU identify users? | Possibly: the app's VuToolkit/1.1 user-agent would need correlation with authenticated account/session logs, if retained and reviewed; account-submitted false records are associated with the account used; extension use may leave behaviour traces |
| Is mere installation punished? | No rule found punishing installation alone; the violation is graded use |
| Are dark mode, calendar and PDF features wrong? | No rule found against genuine customisation that touches no graded work and bypasses no control |
| Is it ethical? | No, it is unfair to honest students |

**Do not use the VU Toolkit extension or the VU Toolkit App 2.0 for quizzes, GDBs, assignments, lectures or surveys.** Your degree is worth more than a few easy marks.

*This article is general information for students, not legal advice. Rules cited: Virtual University Ordinance 2002 (section 8, President of Pakistan as Chancellor); VU Student (Discipline and Conduct) Regulations 2020 and VU examination unfair-means warnings; HEC Framework on the Use of Generative AI Tools in Higher Education Institutions (notified 4 September 2026); Prevention of Electronic Crimes Act 2016; Google Chrome Web Store and Google Play developer policies.*`,n=[{question:`Is VU Toolkit made or approved by Virtual University?`,answer:`No. It is a third-party tool. Nothing in its listings shows VU authorisation, and its advertised purpose is to bypass VU's own controls.`},{question:`Is merely installing the extension or app a crime?`,answer:`No law or VU rule found in this investigation punishes installation alone. The violation is using bypass or AI-solving features in graded work: quizzes, GDBs, assignments, lecture completion and surveys.`},{question:`Can I use AI for studying?`,answer:`Yes, for learning: explaining concepts, making practice questions, checking your understanding. HEC's framework distinguishes responsible AI use for learning from misuse in assessed work, and leaves penalties to each institution; it is guidance, not a universal penalty.`},{question:`Does the app steal my password?`,answer:`No shipped script was found whose purpose is to send your password or cookie values to the developer; if the direct AI request fails, a native fallback resends it using session cookies, and exactly which cookies are attached was not established. This answer is about the app; the extension's current code was not read. The proven risks are weak local storage (key stored beside the passwords, plaintext fallback, no master password), blocked sign-out, ignored SSL warnings, and silent upload of your quiz questions.`},{question:`If 30,000 students use it, must it be safe?`,answer:`No. User count is not approval. It only means more students are exposed if the university or a store acts.`},{question:`Can Virtual University identify users?`,answer:`The app presents the user-agent VuToolkit/1.1 on login; that identifies the app, not the student by itself. If VU retains and reviews logs connecting the user-agent to an authenticated account and session, app use could potentially be linked to that account; VU's actual logging practice was not established. Extension use could leave behaviour traces such as impossible lecture completion and quizzes opened without the firewall flow.`},{question:`What if I already used it?`,answer:`Stop now, uninstall it, and change your VULMS password from the official site, especially if you saved it in the Accounts Manager or shared an account. Uninstalling does not erase records already submitted under your account. Do not use it again in graded work. If your institution asks, honesty and stopping early are always better than continuing.`},{question:`Are the calendar, dark mode and PDF features also wrong?`,answer:`No rule was found against study features like reminders, calendars, dark mode or printing your own material. The problem is bypassing controls and faking graded work. Unfortunately those features come in the same package as the bypass code, with the same permissions and the same developer servers.`},{question:`Can I use files, past papers and notes for exam preparation?`,answer:`Yes. Files, past papers and notes are preparation material, like handouts: reading and practising from them before the exam is normal study. What is not acceptable is carrying that help into the graded attempt itself — bypassing the quiz firewall, letting AI solve a live quiz, or copying answers into a GDB or assignment. Prepare with the material; write the graded work yourself.`},{question:`Where can I practise honestly?`,answer:`Use past papers and MCQ practice for preparation before the quiz, watch the lectures, and attempt graded work yourself. For study material, the official VU handouts and study-data websites such as VU Buddy, LGWT and similar VU study websites provide data, files and assignment samples you can study to learn how to build your own solution — samples to learn from, not templates to submit.`},{question:`Is VU Toolkit legit?`,answer:`No, if legit means official. VU Toolkit is not made, approved or endorsed by Virtual University of Pakistan; it is an unofficial third-party extension and app. It is real and widely installed, but popularity is not approval, safety or compliance: its own promotional material advertises lecture bypass, quiz-firewall bypass, AI quiz solving, GDB copy-paste and survey bypass.`},{question:`Is VU Toolkit legal?`,answer:`Merely installing it is not claimed to be a crime. Using its bypass or AI-solving features in graded work breaks Virtual University unfair-means and discipline rules, and AI-solving assessed work conflicts with the HEC generative-AI framework. Whether specific conduct also breaches PECA, copyright or trademark law is for the competent authorities and courts to decide; no such finding is claimed here.`},{question:`Is VU Toolkit safe?`,answer:`No. Virtual University's official advisory of 16 October 2026 warns that unauthorized LMS extensions and third-party tools may compromise your account, expose personal information and put your academic record at risk, and tells students to remove them immediately. Forensic analysis adds weak password storage, sign-out interception, SSL warning overrides and quiz questions coded for silent upload to a developer server, with server receipt not observed and password transmission not proven.`},{question:`What is VU Toolkit?`,answer:`VU Toolkit is an unofficial third-party Chrome extension and Android app, not made or approved by Virtual University of Pakistan. Its advertised headline features bypass graded assessment controls: quiz-firewall bypass, AI quiz solving, lecture bypass, GDB copy-paste and survey bypass. Dated captures show it injecting a line into the official quiz-start warning telling students to ignore the university.`},{question:`Does Virtual University warn students before the quiz?`,answer:`Yes. The official VULMS quiz-start page states the university is monitoring and analyzing quiz attempts, and a student found using unfair means, including helping tools, web extensions or add-ons, will face an Unfair Means Case (UMC) including cancellation of the quiz.`},{question:`What happens if I use a bypass extension in a VU quiz?`,answer:`Under the university's quiz-page warning, an Unfair Means Case (UMC) can be made, including cancellation of the quiz. The 16 October 2026 advisory adds administrative and disciplinary action under university rules. The penalty in any individual case is for Virtual University to decide.`}];function r(){return{"@type":`BlogPosting`,"@id":`https://study.mihora.tech/blog/is-vu-toolkit-safe-legal-ethical/#article`,headline:e.h1,description:e.description,url:`https://study.mihora.tech/blog/is-vu-toolkit-safe-legal-ethical/`,mainEntityOfPage:`https://study.mihora.tech/blog/is-vu-toolkit-safe-legal-ethical/`,datePublished:e.datePublished,dateModified:e.dateModified,inLanguage:`en-US`,articleSection:e.category,keywords:e.keywords,author:{"@type":`Organization`,name:e.author,url:`https://study.mihora.tech/`},publisher:{"@type":`Organization`,name:`MIHORA VU Study`,url:`https://study.mihora.tech/`},isPartOf:{"@id":`https://study.mihora.tech/blog/#blog`}}}function i(){return{"@type":`FAQPage`,"@id":`https://study.mihora.tech/blog/is-vu-toolkit-safe-legal-ethical/#faq`,mainEntity:n.map(e=>({"@type":`Question`,name:e.question,acceptedAnswer:{"@type":`Answer`,text:e.answer}}))}}export{i,t as n,r,e as t};