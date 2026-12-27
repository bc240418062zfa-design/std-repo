import React from 'react';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Zap,
  EyeOff,
  FileCheck2,
  HeartHandshake,
  Server
} from 'lucide-react';
import {
  ScrollReveal,
  SpotlightCard,
  AnimatedButton,
  EASE_OUT_EXPO
} from '../components/MotionPrimitives';
import {
  CelestialPageHeader,
  CelestialOrbitalRings
} from '../components/CelestialBackdrop';
import { TOTAL_RESOURCES_FALLBACK, UNIQUE_RESOURCES_FALLBACK } from '../utils/libraryStats';

export const SecurityPage: React.FC<{ onNavigateHome: () => void }> = ({ onNavigateHome }) => {
  const pillars = [
    {
      icon: <EyeOff className="w-5 h-5" />,
      iconColor: 'text-blue-700',
      glow: 'rgba(37, 99, 235, 0.08)',
      title: 'No Student Account Needed',
      desc: 'Study resources need no student account, LMS credentials, roll number, or payment. The optional developer MCQ API is separate: it uses email sign-in codes and API keys, and its session token is kept only for your browser session. We use Google Analytics to count visits in aggregate, and review submissions are stored on Cloudflare only after you choose to submit one — full details are in our Privacy Policy.'
    },
    {
      icon: <FileCheck2 className="w-5 h-5" />,
      iconColor: 'text-emerald-700',
      glow: 'rgba(16, 185, 129, 0.08)',
      title: 'Verified & Clean Study Files',
      desc: `All ${UNIQUE_RESOURCES_FALLBACK.toLocaleString()} unique study files (handouts, solved past papers, MCQs, presentation slides), catalogued across ${TOTAL_RESOURCES_FALLBACK.toLocaleString()} catalog records, are verified educational files (PDF, DOCX, PPTX). No malicious executables, spam installers, or corrupted archives are ever served.`
    },
    {
      icon: <Zap className="w-5 h-5" />,
      iconColor: 'text-amber-700',
      glow: 'rgba(217, 119, 6, 0.08)',
      title: '100% Ad-Free & Direct Access',
      desc: 'Unlike informal blogs or ad-heavy download sites, MIHORA STUDY has zero popup ads, zero countdown timers, and zero monetization link shorteners. Every document opens or downloads directly with a single click.'
    },
    {
      icon: <Server className="w-5 h-5" />,
      iconColor: 'text-[#0D1B2A]',
      glow: 'rgba(13, 27, 42, 0.08)',
      title: 'High-Availability Cloud CDN',
      desc: 'During high-stress midterm and final examination seasons, our distributed edge infrastructure ensures the portal stays online 24/7 with fast load times across PTCL, Nayatel, StormFiber, Jazz, Zong, and overseas connections.'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-9">
      {/* Celestial Observatory Header */}
      <CelestialPageHeader
        kickerIcon={<ShieldCheck className="w-4 h-4" />}
        kickerText="Student Trust & Safety Guarantee"
        badgeText="No Student Account Needed · Verified Clean Files"
        title={
          <>
            Privacy, Security &amp;{' '}
            <span className="text-amber-300">
              Resource Safety
            </span>
          </>
        }
        description="MIHORA STUDY LIBRARY is built with a student-first philosophy. We prioritize student privacy, verified document safety, and zero commercial interruptions for every Virtual University student."
      />

      {/* Trust Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pillars.map((item, idx) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.36, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
          >
            <SpotlightCard
              spotlightColor={item.glow}
              className="group h-full bg-white rounded-2xl border border-[#E5E0D5] hover:border-blue-700 p-6 sm:p-7 transition-colors"
            >
              <div className="space-y-3">
                <div className={`w-10 h-10 rounded-xl bg-[#F3EFE6] border border-[#DDD6C8] flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${item.iconColor}`}>
                  {item.icon}
                </div>
                <h2 className="text-lg font-bold text-slate-900 font-sans">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {/* Educational Commitments List */}
      <ScrollReveal direction="up" distance={16} className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-8 space-y-6 shadow-xs">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 font-sans">
          <HeartHandshake className="w-5 h-5 text-blue-700" />
          <span>Our Operational Commitments to Students</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-600">
          {[
            {
              title: 'Permanent Free Access:',
              body: 'All study materials and interactive MCQs remain 100% free with no paywalls or subscription fees.'
            },
            {
              title: 'Link Integrity Checks:',
              body: 'Links are continuously maintained to prevent broken downloads before and during exams.'
            },
            {
              title: 'Fast Mobile Performance:',
              body: 'Lightweight interface engineered to run smoothly on smartphones and low-bandwidth connections.'
            },
            {
              title: 'Independent Academic CSR:',
              body: 'Supported by MIHORA TECH as a corporate social responsibility initiative for students.'
            }
          ].map((c, idx) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ delay: idx * 0.05, ease: EASE_OUT_EXPO }}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5E0D5]"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
              <div>
                <strong className="text-slate-900">{c.title}</strong> {c.body}
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollReveal>

      {/* Plain-language detail behind the pillars */}
      <ScrollReveal className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-8 space-y-4 shadow-xs text-sm leading-7 text-slate-600">
        <h2 className="text-lg font-bold text-slate-900">Analytics, Cookies and Your Browser</h2>
        <p>
          The site uses Google Analytics 4 to count visits in aggregate — which pages students open, which subjects are searched for, and whether pages are fast enough on student phones and connections. That measurement is how broken pages and slow sections get found and fixed. Analytics cookies are set by Google for that counting; the site itself stores only small preferences in your browser, such as your light or dark theme choice and recently viewed subjects, so the library can reopen where you left off. Those preferences stay on your device, and you can block or clear cookies in your browser settings at any time — the library, downloads and demo exam keep working without them. The formal version of these commitments is the <a href="/privacy-policy" className="text-blue-700 font-semibold hover:underline">Privacy Policy</a>.
        </p>
        <h2 className="text-lg font-bold text-slate-900">Reviews and Requests You Choose to Submit</h2>
        <p>
          Two features accept information from you, and only when you choose to use them. A submitted paper review stores the subject, your review text, an optional name and a hashed form of your IP address for spam prevention on Cloudflare, and is published only after approval; you can ask for it to be removed. A request or complaint stores what you write — and a screenshot or document if you attach one, up to 2 MB — so it can be handled, and you receive a tracking ID. Neither feature needs an account, and submitted information is not sold or used for advertising.
        </p>
        <h2 className="text-lg font-bold text-slate-900">Downloads and Third-Party Links</h2>
        <p>
          Study files are ordinary documents — PDFs, Word documents and slides — and the catalogue is checked for spam, broken links and executable files, which do not belong in a study library. Some files open through Google Drive or a file-hosting mirror, because that is where the original collections live; on those services, the provider's own terms and privacy policy apply. A preview here never asks you to install software, enable macros or sign in to view a file. If a download ever behaves differently, stop, do not open it, and report the page link so the entry can be checked. Likewise, your VU LMS password should only ever be typed on the university's own login pages — anyone asking for it in this site's name is running a scam.
        </p>
      </ScrollReveal>

      {/* Browser extensions / LMS tools guidance */}
      <ScrollReveal className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-8 space-y-3 shadow-xs text-sm leading-7 text-slate-600">
        <h2 className="text-lg font-bold text-slate-900">Browser Extensions and LMS Helper Tools</h2>
        <p>
          Many students are offered browser extensions and apps that promise to bypass quiz controls, skip lectures or solve graded work inside VULMS. Before installing any of them, read our evidence-based investigation,{' '}
          <a href="/blog/is-vu-toolkit-safe-legal-ethical/" className="text-blue-700 font-semibold hover:underline">is VU Toolkit safe, legal and ethical?</a>
          {' '}— it checks the developer's own public claims against Virtual University discipline rules, HEC guidance and basic account-safety practice, so you can judge the risk to your grades and your LMS account yourself.
        </p>
      </ScrollReveal>

      {/* Return to Library CTA */}
      <ScrollReveal
        direction="up"
        distance={16}
        className="relative overflow-hidden p-6 sm:p-9 rounded-2xl bg-[#0D1B2A] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-white/10 shadow-xl"
      >
        <CelestialOrbitalRings compact />
        <div className="relative z-10 space-y-1">
          <h2 className="text-xl font-bold text-white font-sans">Ready to start studying?</h2>
          <p className="text-sm text-slate-300">
            Search {UNIQUE_RESOURCES_FALLBACK.toLocaleString()} unique course handouts, midterm papers, final papers, and solved MCQs.
          </p>
        </div>
        <AnimatedButton
          magnetic
          shimmer={false}
          type="button"
          onClick={onNavigateHome}
          className="relative z-10 group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-[#0D1B2A] font-bold text-sm transition-colors cursor-pointer shrink-0 shadow-sm"
        >
          <span>Explore Library</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
        </AnimatedButton>
      </ScrollReveal>
    </div>
  );
};
