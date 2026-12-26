import React from 'react';
import { CONTACT_EMAILS } from '../config/contact';
import { ShieldCheck, FileText, Mail, ArrowRight } from 'lucide-react';
import { ScrollReveal, AnimatedButton } from '../components/MotionPrimitives';
import { CelestialPageHeader } from '../components/CelestialBackdrop';

// Legal / info pages — Privacy Policy, Terms of Use, Contact Us.
// Content is honest to how study.mihora.tech actually works today
// (GA4 analytics, Cloudflare review submissions, no accounts/payments).
// Effective date: 14 December 2026.

export type LegalVariant = 'privacy-policy' | 'terms' | 'contact' | 'dmca';

const CONTACT_EMAIL = CONTACT_EMAILS.legal;
const EFFECTIVE = '26 December 2026';

interface Section { title: string; paragraphs: string[]; bullets?: string[]; table?: { head: string[]; rows: string[][] }; }
const slugify = (t: string) => t.toLowerCase().replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const PRIVACY: Section[] = [
  { title: '1. What this website is', paragraphs: [
    'MIHORA VU Study (study.mihora.tech) is a free study-resource website for Virtual University students. It provides past papers, handouts and study files, an interactive MCQ demo exam, current midterm paper reviews submitted by students, and a student-offers directory. Study resources need no account and there are no payments. A separate optional developer MCQ API uses email sign-in codes, passwords and API keys for developers who choose it.',
  ]},
  { title: '2. Information we collect', paragraphs: [
    'Analytics: we use Google Analytics 4 (measurement ID G-87JTN1PLDL) to understand how many students visit, which pages and subjects are useful, and how visitors arrive (for example from Google, YouTube, or a shared link). Google Analytics uses cookies and collects usage data such as pages viewed, approximate location, device and browser type, and time spent. This data is aggregated; we do not use it to identify you personally.',
    'Review submissions: when you submit a midterm paper review through our form, we store the subject code, your review text, the optional name you choose to provide, and a one-way hashed form of your IP address used only for spam prevention. Submissions are stored on Cloudflare (our backend provider) and are reviewed by our admin before anything is published. Approved reviews, including the optional name if you gave one, are shown publicly on the website.',
    'Local storage: your browser may store preferences and study progress on your own device (theme, demo-exam and MCQ progress, recently viewed items, and assignment-studio name/ID details you enter). The optional API session token is kept only in session storage for your browser session. Local data stays on your device unless you submit a form.',
    'Optional developer API: if you register for the MCQ API we store your email, optional name/website, a hashed password, sign-in codes, API keys and usage counts so the API can authenticate and rate-limit requests.',
    'Requests and complaints: if you use the request form we store your message and any attachment you choose to send so we can respond.',
    'We do not ask for your university roll number, LMS credentials, CNIC, phone number, or payment details, and you should never enter such information in a review.',
  ]},
  { title: '3. How we use information', paragraphs: [
    'Analytics data helps us decide which subjects and pages to improve first. Review submissions are used only to publish student paper reviews after approval and to prevent spam and abuse. We do not sell personal data, and we do not use your information for advertising profiles.',
  ]},
  { title: '4. Third-party services', paragraphs: [
    'Google Analytics (usage statistics, cookies); GitHub Pages (website hosting); Cloudflare (review submission backend and storage); Google Drive and Hugging Face (study-file hosting — opening or downloading a file connects you to those services, which have their own privacy policies); YouTube (some pages link to videos). Student-offer cards link to third-party merchants; their sites have their own policies.',
  ]},
  { title: '5. Cookies', paragraphs: [
    'Google Analytics sets cookies to measure visits. You can block or delete cookies in your browser settings; the website will still work. We do not use advertising cookies. The cookies you may see are:',
  ], table: { head: ['Cookie', 'Set by', 'Purpose', 'Typical life'], rows: [
    ['_ga', 'Google Analytics', 'Distinguishes visitors for usage statistics', 'Up to 2 years'],
    ['_ga_<id>', 'Google Analytics', 'Persists session state for the measurement ID', 'Up to 2 years'],
    ['Theme / study progress', 'This website (local storage)', 'Remembers theme, exam/MCQ progress, recent items and studio details on your device', 'Until you clear browser data'],
  ] } },
  { title: '6. Your choices and removal requests', paragraphs: [
    `If you submitted a review and want it removed, or you have any privacy question, email us at ${CONTACT_EMAIL} with the subject code and enough detail to identify the review. We will remove approved reviews on a verified request.`,
  ], bullets: [
    'Step 1 — Email hr@mihora.tech from any address; no account or form is needed.',
    'Step 2 — Include the subject code (for example CS101), the approximate submission date, and the name you used, if any.',
    'Step 3 — We verify the review matches, remove it from the website and backend, and confirm by reply. We aim to complete verified removals within 7 days.',
    'Analytics: you can opt out any time by blocking cookies or using a browser with tracking protection; the website keeps working.',
  ] },
  { title: '7. Children', paragraphs: [
    'This website is intended for university students. We do not knowingly collect personal information from children.',
  ]},
  { title: '8. Changes to this policy', paragraphs: [
    'If how the website works changes, we will update this page and its effective date. Continued use of the website after a change means you accept the updated policy.',
  ]},
  { title: '9. Data retention and security', paragraphs: [
    'Approved reviews remain published until removed on request or moderation. Pending submissions awaiting a decision are normally reviewed within a few days; rejected and spam submissions are deleted from the backend within 90 days. Hashed IP values are kept only for spam prevention, alongside the submission they belong to, and are not used to identify individuals. Analytics data is retained according to Google Analytics settings. We use reputable providers (GitHub Pages, Cloudflare, Google) and HTTPS; no method of transmission or storage is 100% secure, so please never submit sensitive personal information in a review.',
  ]},
  { title: '10. Legal notices', paragraphs: [
    'Privacy, copyright, and other legal notices must be sent to hr@mihora.tech with specific evidence (exact URLs and the right or rule affected) so we can act quickly. See our Terms of Use for the full takedown and counter-notice procedure.',
  ]},

];

const TERMS: Section[] = [
  { title: '1. Acceptance', paragraphs: [
    'By using study.mihora.tech you agree to these Terms of Use. If you do not agree, please do not use the website.',
  ]},
  { title: '2. What we provide', paragraphs: [
    'Free study material for Virtual University students: past papers, handouts, solved MCQs and subjective questions, a demo-exam practice tool, student-submitted midterm paper reviews, guides, calculators, and a student-offers directory. Everything is provided free of charge, without accounts or subscriptions.',
  ]},
  { title: '3. Unofficial status', paragraphs: [
    'This is an independent student-help website. It is not affiliated with, endorsed by, or an official product of the Virtual University. Always confirm datesheets, syllabus, results, and official announcements from VU official sources (vu.edu.pk and your LMS).',
  ]},
  { title: '4. Acceptable use', paragraphs: [
    'Use the material for your own study. Do not misuse the website: no attempting to break, overload, or gain unauthorized access to the site or its backend; no submitting spam, abusive, misleading, or someone else\u2019s personal information in reviews; no presenting this material as your own commercial product.',
  ]},
  { title: '5. Student-submitted reviews', paragraphs: [
    'By submitting a review you confirm it describes your own paper experience and you allow us to publish it (after admin approval), edit it only for formatting, or reject it. Reviews reflect individual students\u2019 experiences and may not match your paper. You may request removal of your review at any time via the contact email.',
  ]},
  { title: '6. Intellectual property', paragraphs: [
    'Course handouts, lecture material, and exam formats belong to their respective owners, including the Virtual University and its faculty. Solved papers and notes were compiled by student contributors for peer help. If you are a rights holder and want material removed or corrected, contact us and we will act on valid requests promptly.',
  ]},
  { title: '7. Accuracy and availability', paragraphs: [
    'Material is provided "as is" for study support. Solved answers and reviews can contain errors; cross-check with official handouts and lectures. We work to keep the website available and links working, but we do not guarantee uninterrupted availability.',
  ]},
  { title: '8. Student offers', paragraphs: [
    'Offers are listed for information only and are provided by third-party merchants under their own terms. Verify eligibility, price, and expiry on the merchant\u2019s website before claiming an offer.',
  ]},
  { title: '9. Updates to these terms', paragraphs: [
    'We may update these terms as the website evolves. The effective date below shows the latest version.',
  ]},
  { title: '10. Copyright, DMCA-style takedown and counter-notice', paragraphs: [
    'We respect intellectual property and expect our users and contributors to do the same. If you believe material on this website infringes your copyright, send a notice to hr@mihora.tech containing: (a) identification of the copyrighted work; (b) the exact URL(s) of the material on study.mihora.tech; (c) your name and contact email; (d) a statement that you have a good-faith belief the use is not authorised by the copyright owner, its agent, or the law; (e) a statement, under penalty of perjury where applicable, that the information is accurate and you are the owner or authorised to act for the owner; and (f) your physical or electronic signature. Notices missing these elements may not be actionable.',
    'On receiving a complete, valid notice we will expeditiously remove or disable access to the identified material and, where the material was user-submitted, notify the submitter where contact details exist. Counter-notice: if you believe your material was removed by mistake or misidentification, email hr@mihora.tech with your identification of the removed material and its former URL, a statement under penalty of perjury that you have a good-faith belief it was removed by mistake, your name, address, phone and email, and your consent to the jurisdiction of the courts of the United States. We may restore the material after 10–14 business days unless the original complainant informs us they have filed a court action.',
    'Designated contact for copyright notices: MIHORA VU Study, Attn: Copyright Notices, hr@mihora.tech. Email is the fastest route — postal notices cannot be processed. Put \'Copyright notice\' in the subject line with the exact URL(s) so your notice is prioritised.',
    'Repeat infringers: accounts/submitters who repeatedly submit infringing material will have their submissions rejected and may be blocked from submitting. Knowingly false or bad-faith takedown notices — including notices sent to harm a competitor rather than to protect a genuine right — may expose the sender to liability for damages, and we reserve the right to publish or forward such notices to the affected party and to our hosting providers as evidence.',
  ]},
  { title: '11. Good-faith reporting channel', paragraphs: [
    'Before reporting this website to any host, search engine, university, or authority, please contact us first at hr@mihora.tech with specific evidence (exact URLs and the rule or right you believe is affected). We investigate every specific, good-faith report and fix genuine problems quickly. Vague, anonymous, or evidence-free mass reports help no one; specific reports get acted on.',
  ]},
  { title: '12. Content ownership and fair educational use', paragraphs: [
    'Original text, design, code, AI overviews, and compilations created by MIHORA remain our property. Third-party academic material remains its owners’ property and is indexed here strictly for non-commercial, educational, fair-use purposes: private study, revision, and exam preparation by distance-learning students. No material is sold. If any owner prefers removal over attribution, the takedown route above applies and will be honoured.',
  ]},
  { title: '13. User-submitted content licence and moderation', paragraphs: [
    'You keep ownership of reviews you submit. By submitting, you grant us a non-exclusive, royalty-free, worldwide licence to store, moderate, publish, and display your review on this website. We may reject, edit for formatting, or remove any submission at our discretion, including spam, abuse, copied text, personal data of others, or content unrelated to a real paper experience. Submission does not guarantee publication.',
  ]},
  { title: '14. Abuse, spam and termination', paragraphs: [
    'Automated scraping that burdens the service, spam submissions, impersonation, harassment, or attempts to exploit the submission system may result in submissions being rejected, IP-based blocking, and reporting to relevant providers where appropriate. We may suspend or discontinue any part of the website at any time.',
  ]},
  { title: '15. Limitation of liability and governing terms', paragraphs: [
    'To the maximum extent permitted by law, MIHORA is not liable for losses arising from reliance on study material, reviews, or third-party offers, or from website unavailability. Nothing in these terms limits liability that cannot be limited by law. These terms are governed by the laws of the United States. If any provision is held unenforceable, the remaining provisions continue in effect. Legal notices must be sent to hr@mihora.tech.',
  ]},
];

const CONTACT: Section[] = [
  { title: 'Email us', paragraphs: [
    `General enquiries: ${CONTACT_EMAILS.general}`,
    `Support — corrections, broken links, and review removal requests: ${CONTACT_EMAILS.support}`,
    `Legal, copyright and takedown notices: ${CONTACT_EMAILS.legal}`,
    'Please include the page link and subject code (for example CS101) so we can find the exact material quickly. For review removal, mention the subject and the approximate date you submitted it.',
  ]},
  { title: 'What we can help with', paragraphs: [
    'Wrong or outdated material, missing subjects, broken download links, removing your submitted review, and copyright concerns. We read every message; replies may take a few days during exam season.',
  ]},
  { title: 'Legal, copyright and abuse reports', paragraphs: [
    'Send legal notices to hr@mihora.tech with exact URLs and evidence. Copyright notices must include the elements listed in our Terms of Use (work identified, exact URL, good-faith statement, accuracy statement, signature). Specific, good-faith reports are investigated and acted on quickly — please contact us first before reporting to hosts or search engines.',
  ]},
  { title: 'Official VU matters', paragraphs: [
    'We cannot help with admissions, fees, LMS login, results, or datesheet changes — those are handled only by the Virtual University through vu.edu.pk and your campus/LMS support.',
  ]},
];

const DMCA: Section[] = [
  { title: '1. Our position', paragraphs: [
    'MIHORA VU Study is an independent, non-commercial study archive and is not affiliated with Virtual University. Course handouts, lecture material and exam formats belong to their respective owners; solved papers and notes were compiled by student contributors for peer help. We respect intellectual property and act on valid takedown notices.',
  ]},
  { title: '2. Send a takedown notice', paragraphs: [
    `Email ${CONTACT_EMAIL} with the subject "Copyright notice" and include: (a) identification of the copyrighted work; (b) the exact URL(s) on study.mihora.tech; (c) your name and contact email; (d) a good-faith statement that the use is not authorised by the owner, its agent, or the law; (e) a statement, under penalty of perjury where applicable, that the information is accurate and you are the owner or authorised to act for the owner; and (f) your physical or electronic signature. Notices missing these elements may not be actionable.`,
  ]},
  { title: '3. What happens next', paragraphs: [
    'We acknowledge complete notices and aim to remove or disable access to the identified material within 7 days of a complete, valid notice, sooner where the claim is clear. Where material was user-submitted, we notify the submitter where contact details exist. The catalogue is updated so the same listing does not quietly return.',
  ]},
  { title: '4. Counter-notice', paragraphs: [
    `If you believe your material was removed by mistake or misidentification, email ${CONTACT_EMAIL} identifying the removed material and its former URL, with a statement under penalty of perjury that you have a good-faith belief it was removed by mistake, your name, address, phone and email, and consent to the jurisdiction of the courts of the United States. We may restore the material after 10–14 business days unless the complainant informs us they have filed a court action.`,
  ]},
  { title: '5. Repeat infringers and bad-faith notices', paragraphs: [
    'Submitters who repeatedly submit infringing material will have submissions rejected and may be blocked. Knowingly false or bad-faith notices may expose the sender to liability for damages; we may publish or forward such notices to the affected party and our hosting providers as evidence.',
    `Designated contact: MIHORA VU Study, Attn: Copyright Notices, ${CONTACT_EMAIL} (email only; postal notices cannot be processed).`,
  ]},
];

const VARIANTS: Record<LegalVariant, { icon: React.ReactNode; kicker: string; title: React.ReactNode; description: string; sections: Section[] }> = {
  'privacy-policy': {
    icon: <ShieldCheck className="w-4 h-4" />,
    kicker: 'Legal & Privacy',
    title: <>Privacy <span className="text-amber-300">Policy</span></>,
    description: `How study.mihora.tech handles analytics, cookies, and student-submitted reviews. Effective ${EFFECTIVE}.`,
    sections: PRIVACY,
  },
  terms: {
    icon: <FileText className="w-4 h-4" />,
    kicker: 'Legal & Terms',
    title: <>Terms of <span className="text-amber-300">Use</span></>,
    description: `The rules for using this free VU study website, its material, and student reviews. Effective ${EFFECTIVE}.`,
    sections: TERMS,
  },
  dmca: {
    icon: <ShieldCheck className="w-4 h-4" />,
    kicker: 'Legal & Copyright',
    title: <>Copyright &amp; <span className="text-amber-300">DMCA</span></>,
    description: 'How rights holders can request removal of material: what a valid notice contains, response times, counter-notice and repeat-infringer policy.',
    sections: DMCA,
  },
  contact: {
    icon: <Mail className="w-4 h-4" />,
    kicker: 'Get in Touch',
    title: <>Contact <span className="text-amber-300">Us</span></>,
    description: 'General enquiries, support, and legal notices — pick the right inbox below.',
    sections: CONTACT,
  },
};

export const LegalPage: React.FC<{ variant: LegalVariant; onNavigateHome: () => void }> = ({ variant, onNavigateHome }) => {
  const v = VARIANTS[variant];
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-9">
      <CelestialPageHeader
        kickerIcon={v.icon}
        kickerText={v.kicker}
        badgeText={`Effective ${EFFECTIVE}`}
        title={v.title}
        description={v.description}
      />
      <nav aria-label="On this page" className="bg-white rounded-2xl border border-[#E5E0D5] p-5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">On this page</p>
        <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
          {v.sections.map((sec) => (
            <li key={sec.title}><a href={`#${slugify(sec.title)}`} className="inline-flex min-h-[32px] items-center text-blue-700 font-medium hover:underline">{sec.title}</a></li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-slate-500">Last updated: {EFFECTIVE}</p>
      </nav>
      <div className="space-y-6 text-sm text-slate-600 leading-relaxed">
        {v.sections.map((sec) => (
          <ScrollReveal key={sec.title} direction="up" distance={14} className="bg-white rounded-2xl border border-[#E5E0D5] p-6 space-y-2.5 scroll-mt-28">
            <h2 id={slugify(sec.title)} className="text-base sm:text-lg font-bold text-slate-900 scroll-mt-28">{sec.title}</h2>
            {sec.paragraphs.map((p, i) => (
              <p key={i}>
                {p.split(/([a-z]+@mihora\.tech)/g).map((part, j) => (
                  /@mihora\.tech$/.test(part)
                    ? <a key={j} href={`mailto:${part}`} className="font-semibold text-blue-700 underline">{part}</a>
                    : <React.Fragment key={j}>{part}</React.Fragment>
                ))}
              </p>
            ))}
            {sec.bullets && (
              <ul className="list-disc pl-5 space-y-1.5">
                {sec.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            )}
            {sec.table && (
              <div className="overflow-x-auto pt-1">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead><tr>{sec.table.head.map((h) => <th key={h} className="border-b border-[#E5E0D5] py-2 pr-3 font-bold text-slate-800">{h}</th>)}</tr></thead>
                  <tbody>{sec.table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className="border-b border-[#F0EBDF] py-2 pr-3 align-top">{c}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
          </ScrollReveal>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 pt-2">
        {([['privacy-policy', '/privacy-policy', 'Privacy Policy'], ['terms', '/terms', 'Terms of Use'], ['dmca', '/dmca', 'Copyright / DMCA'], ['contact', '/contact', 'Contact Us']] as const)
          .filter(([key]) => key !== variant)
          .map(([, href, label]) => (
            <a key={href} href={href} className="inline-flex items-center min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#DDD6C8] text-slate-800 font-semibold text-xs hover:bg-[#F3EFE6] transition-colors">
              {label}
            </a>
          ))}
        <a href="/about/" className="inline-flex items-center min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#DDD6C8] text-slate-800 font-semibold text-xs hover:bg-[#F3EFE6] transition-colors">About Us</a>
        <a href="/disclaimer/" className="inline-flex items-center min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#DDD6C8] text-slate-800 font-semibold text-xs hover:bg-[#F3EFE6] transition-colors">Disclaimer</a>
        <AnimatedButton magnetic shimmer={false} type="button" onClick={onNavigateHome}
          className="group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D1B2A] hover:bg-blue-700 text-white font-semibold text-xs transition-colors cursor-pointer">
          <span>Return to Library</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </AnimatedButton>
      </div>
    </div>
  );
};
