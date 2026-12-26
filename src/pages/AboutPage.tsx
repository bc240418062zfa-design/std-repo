import React from 'react';
import { 
  Building2, 
  GraduationCap, 
  HeartHandshake, 
  ShieldCheck, 
  Globe, 
  ExternalLink, 
  CheckCircle2, 
  BookOpen, 
  Layers, 
  Sparkles,
  ArrowRight,
  HelpCircle,
  FileCheck
} from 'lucide-react';
import { MihoraLogo } from '../components/MihoraLogo';
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  SpotlightCard,
  AnimatedButton,
  AnimatedCounter
} from '../components/MotionPrimitives';
import { CelestialPageHeader } from '../components/CelestialBackdrop';
import coursesData from '../data/courses.json';
import { CONTACT_EMAILS } from '../config/contact';
import { TOTAL_RESOURCES_FALLBACK, UNIQUE_RESOURCES_FALLBACK } from '../utils/libraryStats';

interface AboutPageProps {
  onNavigateHome: () => void;
  onNavigateCourses: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigateHome, onNavigateCourses }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Celestial Hero Header */}
      <CelestialPageHeader
        kickerIcon={<Building2 className="w-4 h-4" />}
        kickerText="About MIHORA VU Study"
        badgeText="Official Corporate CSR Program"
        title={
          <>
            Empowering Virtual University{' '}
            <span className="text-amber-300">
              Students Across the US
            </span>
          </>
        }
        description={
          <>
            MIHORA STUDY LIBRARY (<a href="https://study.mihora.tech" className="text-amber-300 font-semibold underline underline-offset-2">study.mihora.tech</a>) is a dedicated non-commercial academic social initiative engineered by <a href="https://www.mihora.tech" target="_blank" rel="noopener noreferrer" className="text-white font-bold hover:text-amber-200 transition-colors inline-flex items-center gap-1">MIHORA TECH <ExternalLink className="w-3.5 h-3.5" /></a> to solve educational resource discovery challenges for distance-learning university students.
          </>
        }
      />

      {/* Student next steps */}
      <nav aria-label="Student next steps" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">Start here:</span>
        <a href="/prep-hub/" className="inline-flex items-center px-4 min-h-[44px] rounded-xl bg-[#0D1B2A] hover:bg-blue-700 text-white text-xs font-bold transition-colors">Prep Hub</a>
        <a href="/mcqs/" className="inline-flex items-center px-4 min-h-[44px] rounded-xl bg-white border border-[#DDD6C8] hover:border-blue-700 text-slate-800 text-xs font-bold transition-colors">Demo Exam</a>
        <a href="/courses/" className="inline-flex items-center px-4 min-h-[44px] rounded-xl bg-white border border-[#DDD6C8] hover:border-blue-700 text-slate-800 text-xs font-bold transition-colors">All Courses</a>
      </nav>

      {/* Corporate Overview Card */}
      <ScrollReveal delay={0.05} className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#E5E0D5]">
          <div className="space-y-1">
            <MihoraLogo variant="dark" size="lg" />
            <p className="text-xs text-slate-500 font-medium">
              Enterprise Software &amp; Academic Technology Innovations
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://www.mihora.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 rounded-xl bg-[#0D1B2A] hover:bg-blue-700 text-white font-semibold text-xs transition-colors"
            >
              <span>Visit www.mihora.tech</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <span className="text-blue-700 text-xs font-mono font-bold">
              Official Corporate CSR Program
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm leading-7 text-slate-600 leading-relaxed">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-600" />
              <span>About MIHORA VU Study</span>
            </h2>
            <p>
              MIHORA TECH is a modern software engineering and cloud systems lab committed to building reliable, high-performance web applications and digital infrastructure. Our core operations span web platforms, cryptographic data protocols, and educational tools designed to streamline access to information.
            </p>
            <p>
              As part of our commitment to social technological impact, we maintain independent educational portals that remove friction from digital education in developing regions, prioritizing speed, clean UI, and absolute data privacy.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-emerald-600" />
              <span>Why We Created This Initiative</span>
            </h2>
            <p>
              The <strong>Virtual University (VU)</strong> is a premier government distance-learning institution, serving tens of thousands of undergraduate and postgraduate students across urban and remote regions.
            </p>
            <p>
              While distance education allows unprecedented geographical flexibility, students frequently face severe roadblocks: scattered study materials, broken Google Drive links in informal social groups, ad-heavy spam websites, and expired download links during high-stress exam periods.
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* The Helping Approach for VU Students */}
      <div className="space-y-6">
        <ScrollReveal className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" />
            <span>Dedicated Helping Approach</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            How MIHORA STUDY Helps VU Students
          </h2>
          <p className="text-sm leading-7 text-slate-500">
            Engineered with student feedback to eliminate clutter and provide immediate academic support.
          </p>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StaggerItem>
            <SpotlightCard className="group h-full bg-white rounded-2xl border border-[#E5E0D5] p-6">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F3EFE6] border border-[#DDD6C8] flex items-center justify-center text-[#0D1B2A] font-bold text-sm font-mono">
                  01
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  <AnimatedCounter value={coursesData.length} suffix="+" /> Unified Courses
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Every course code (e.g. CS101, CS201, CS504, MTH101, MTH302, MGT211, ENG101) is indexed systematically across Computer Science, Business, Mathematics, and Humanities faculties.
                </p>
              </div>
            </SpotlightCard>
          </StaggerItem>

          <StaggerItem>
            <SpotlightCard spotlightColor="rgba(16, 185, 129, 0.08)" className="group h-full bg-white rounded-2xl border border-[#E5E0D5] p-6">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F3EFE6] border border-[#DDD6C8] flex items-center justify-center text-emerald-700 font-bold text-sm font-mono">
                  02
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  <AnimatedCounter value={UNIQUE_RESOURCES_FALLBACK} /> Unique Study Files
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Contains verified handouts, midterm solved past papers (Moaaz &amp; Waqar Siddhu collections), final term papers, short notes, solved objective MCQs, and presentation slides — {UNIQUE_RESOURCES_FALLBACK.toLocaleString()} unique files catalogued across {TOTAL_RESOURCES_FALLBACK.toLocaleString()} catalog records (repeat listings included).
                </p>
              </div>
            </SpotlightCard>
          </StaggerItem>

          <StaggerItem>
            <SpotlightCard spotlightColor="rgba(180, 83, 9, 0.08)" className="group h-full bg-white rounded-2xl border border-[#E5E0D5] p-6">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F3EFE6] border border-[#DDD6C8] flex items-center justify-center text-amber-700 font-bold text-sm font-mono">
                  03
                </div>
                <h3 className="text-base font-bold text-slate-900">Zero Ads &amp; Zero Login</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  No popups, no ad banners, no subscription fees, and no mandatory login or registration. Students can immediately access and download documents within seconds.
                </p>
              </div>
            </SpotlightCard>
          </StaggerItem>
        </StaggerGrid>
      </div>

      {/* Key Guarantees & Code of Conduct */}
      <ScrollReveal className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-8 space-y-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-blue-700" />
          <span>Our Integrity &amp; Operational Commitments</span>
        </h2>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
          <StaggerItem className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5E0D5]">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900">100% Free Forever:</strong> We will never introduce paywalls, download throttling, or premium subscription tiers for educational materials.
            </div>
          </StaggerItem>

          <StaggerItem className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5E0D5]">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900">No Student Telemetry:</strong> We do not collect student roll numbers, phone numbers, email addresses, or personal identity information.
            </div>
          </StaggerItem>

          <StaggerItem className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5E0D5]">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900">Virus &amp; Malware Scanned:</strong> All repository items are validated against spam, broken links, and executable files to ensure safe downloads.
            </div>
          </StaggerItem>

          <StaggerItem className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5E0D5]">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900">High-Speed Static Delivery:</strong> Hosted on global edge CDN nodes guaranteeing sub-100ms load times across all ISPs.
            </div>
          </StaggerItem>
        </StaggerGrid>
      </ScrollReveal>

      {/* What students actually use, and how it is checked */}
      <ScrollReveal className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-8 space-y-4 shadow-xs text-sm leading-7 text-slate-600">
        <h2 className="text-lg font-bold text-slate-900">What You Will Find Here</h2>
        <p>
          The library is organised around the course code, because that is how VU students actually search. Every course page brings together that subject's lecture handouts, solved midterm and finalterm past papers, quiz and MCQ files, assignment files and short notes. Beyond the files, the Prep Hub holds solved midterm and finalterm packs you can read directly on the page with verified answer keys and model answers, the Demo Exam recreates the real VU exam screens for timed practice in midterm and finalterm form, and the Assignment Studios walk you through guided sample solutions you personalise with your own name and student ID, preview, and download in the format your instructor asked for.
        </p>
        <h2 className="text-lg font-bold text-slate-900">How Material Is Checked</h2>
        <p>
          Past-paper collections prepared by well-known student contributors such as Moaaz and Waqar Siddhu are credited to them, and the Disclaimer page explains attribution and how a rights holder can ask for material to be removed. Solved packs are checked against their answer keys before publication, assignment samples are built so that personalising them cannot change a correct answer into a wrong one, and student paper reviews are published only after approval. Peer-prepared solutions can still contain mistakes, so cross-check with your official handouts and lectures — and report anything that looks wrong through the request page, with the page link and course code.
        </p>
        <h2 className="text-lg font-bold text-slate-900">Independence and Contact</h2>
        <p>
          MIHORA VU Study is maintained by Muhammad Matti Ul Hasnain (MIHORA). It is an independent, non-commercial student-welfare initiative. It is not operated by, sponsored by or affiliated with the Virtual University, and it does not speak for the university; for admissions, fees, LMS access, datesheets and results, always rely on official university channels. Corrections and broken-link reports go to <a href={`mailto:${CONTACT_EMAILS.support}`} className="text-blue-700 font-semibold hover:underline">{CONTACT_EMAILS.support}</a>, general enquiries to <a href={`mailto:${CONTACT_EMAILS.general}`} className="text-blue-700 font-semibold hover:underline">{CONTACT_EMAILS.general}</a>, and legal or copyright notices to <a href={`mailto:${CONTACT_EMAILS.legal}`} className="text-blue-700 font-semibold hover:underline">{CONTACT_EMAILS.legal}</a>.
        </p>
      </ScrollReveal>

      {/* Official Academic Disclaimer */}
      <div className="p-6 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-950 space-y-2 text-xs">
        <div className="font-bold flex items-center gap-2 text-amber-900 text-sm">
          <HelpCircle className="w-4 h-4" />
          <span>IMPORTANT EDUCATIONAL NOTICE & DISCLAIMER</span>
        </div>
        <p className="leading-relaxed">
          MIHORA STUDY LIBRARY is an <strong>independent student community initiative</strong> built and maintained by MIHORA TECH. This portal is not officially sponsored, endorsed, or affiliated with the Virtual University. All course outlines, video lecture references, and syllabus contents remain the intellectual property of their respective educators, course directors, and the Virtual University. All past paper solutions and study notes were prepared by dedicated student contributors (including prominent VU community alumni such as Moaaz, Waqar Siddhu, and others) for academic revision and peer assistance purposes under fair educational use principles.
        </p>
      </div>

      {/* Action Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <div className="text-xs text-slate-500">
          Say hello at <a href={`mailto:${CONTACT_EMAILS.hello}`} className="text-blue-600 font-semibold hover:underline">{CONTACT_EMAILS.hello}</a>, ask for general information at <a href={`mailto:${CONTACT_EMAILS.info}`} className="text-blue-600 font-semibold hover:underline">{CONTACT_EMAILS.info}</a>, or contribute and join us via <a href={`mailto:${CONTACT_EMAILS.careers}`} className="text-blue-600 font-semibold hover:underline">{CONTACT_EMAILS.careers}</a> (also <a href={`mailto:${CONTACT_EMAILS.jobs}`} className="text-blue-600 font-semibold hover:underline">{CONTACT_EMAILS.jobs}</a>).
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AnimatedButton
            type="button"
            shimmer={false}
            onClick={onNavigateCourses}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            Browse All {coursesData.length} Courses
          </AnimatedButton>
          <AnimatedButton
            type="button"
            magnetic
            onClick={onNavigateHome}
            className="group min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap"
          >
            <span>Search Study Library</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </AnimatedButton>
        </div>
      </div>
    </div>
  );
};
