import React from 'react';
import { motion } from 'motion/react';
import {
  HelpCircle,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { ScrollReveal, AnimatedButton, EASE_OUT_EXPO } from '../components/MotionPrimitives';
import { CelestialPageHeader } from '../components/CelestialBackdrop';

interface DisclaimerPageProps {
  onNavigateHome: () => void;
  onNavigateCourses: () => void;
}

export const DisclaimerPage: React.FC<DisclaimerPageProps> = ({ onNavigateHome, onNavigateCourses }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-9">
      {/* Celestial Observatory Header */}
      <CelestialPageHeader
        kickerIcon={<HelpCircle className="w-4 h-4" />}
        kickerText="Legal & Academic Policies"
        badgeText="Fair Educational Use"
        title={
          <>
            Academic Notice &amp;{' '}
            <span className="text-amber-300">
              Disclaimer
            </span>
          </>
        }
        description="Please review the operational principles, intellectual property attribution, and fair educational use terms governing the MIHORA STUDY LIBRARY."
      />

      {/* Main Notice Card */}
      <ScrollReveal
        direction="scale"
        className="p-6 sm:p-8 rounded-2xl bg-[#F3EFE6] border border-[#DDD6C8] text-slate-900 space-y-4"
      >
        <div className="flex items-center gap-2.5 font-bold text-amber-900 text-base">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>Independent Student Welfare Approach</span>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-amber-900/90">
          <strong>MIHORA STUDY LIBRARY (<a href="https://study.mihora.tech" className="underline font-semibold">study.mihora.tech</a>)</strong> is an independent digital educational portal engineered by <strong>MIHORA TECH</strong>. This portal is <strong>not</strong> officially associated with, sponsored by, or an official product of the Virtual University (VU).
        </p>
      </ScrollReveal>

      {/* Detailed Sections */}
      <div className="space-y-6 text-xs sm:text-sm text-slate-600 leading-relaxed">
        {[
          {
            title: '1. Intellectual Property & Copyright Ownership',
            paragraphs: [
              'All course syllabus outlines, video lecture transcript references, official handouts, and institutional exam formats are and remain the exclusive intellectual property of their respective educators, course directors, and the Virtual University.',
              'Study notes, solved past papers, and objective question compilations curated within this library were authored by student community contributors (including distinguished alumni contributors such as Moaaz, Waqar Siddhu, and other senior student peers) who originally distributed them publicly for peer assistance.'
            ]
          },
          {
            title: '2. Fair Educational Use Doctrine',
            paragraphs: [
              'This portal is provided strictly for non-commercial, non-profit academic assistance. It operates under fair educational use principles to assist remote, working, and distance-learning students in accessing necessary study materials without financial, technical, or geographical barriers.',
              'No user fees, subscriptions, or paywalls are charged. MIHORA TECH does not sell, license, or monetize any academic documents housed in this directory.'
            ]
          },
          {
            title: '3. Accuracy & Verification Disclaimer',
            paragraphs: [
              'While MIHORA TECH utilizes automated verification scripts to ensure link integrity and eliminate malware or spam, students are advised to cross-reference past paper solutions with their official handouts and video lectures. Solution keys compiled by student peers may contain occasional typographical or human errors.'
            ]
          },
          {
            title: '4. Attribution — Moaaz, Waqar Siddhu and Other Contributors',
            paragraphs: [
              'The best-known collections in this library are those of Moaaz, whose solved midterm papers generations of VU students have revised from, and Waqar Siddhu, whose finalterm objective compilations are similarly widely used. Other senior students and alumni have contributed notes, short-question compilations and MCQ files over the years. Their work is credited to them wherever it is listed and is never sold. If you are one of these contributors and want your name shown differently, your material updated, or your material removed, contact hr@mihora.tech and it will be done.'
            ]
          },
          {
            title: '5. Academic Integrity',
            paragraphs: [
              'Assignment Studios and solved samples are learning aids: they show structure, formatting and one correct approach so you can produce your own work. Submitting an identical copy of any sample — from here or anywhere — can receive zero marks and may be treated as academic dishonesty by the university. Personalise every solution, understand it, and submit work that is genuinely yours. Automated mass downloading and reverse-engineering of the catalogue are also not permitted; developers who need programmatic access should use the free VU MCQ API instead.'
            ]
          },
          {
            title: '6. Takedown & Copyright Notice Procedure',
            paragraphs: [
              'If you are an educator, author, contributor, or other rights holder and believe any specific document should be removed, corrected, or credited differently, email hr@mihora.tech with the page link, the document name, and a short statement of your rights in the material. Valid requests are honored promptly: the entry is removed or corrected, and the catalogue is updated so the same listing does not quietly return.',
              'Students reporting a wrong answer or a broken link should use support@mihora.tech or the request page instead, including the page link and course code so the entry can be fixed for the next student.'
            ]
          }
        ].map((sec, idx) => (
          <motion.div
            key={sec.title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.34, delay: idx * 0.05, ease: EASE_OUT_EXPO }}
            className="bg-white rounded-2xl border border-[#E5E0D5] p-6 space-y-2.5"
          >
            <h2 className="text-base sm:text-lg font-bold text-slate-900">{sec.title}</h2>
            {sec.paragraphs.map((p, pIdx) => (
              <p key={pIdx}>{p}</p>
            ))}
          </motion.div>
        ))}
      </div>

      {/* Action Footer */}
      <ScrollReveal direction="up" className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#E5E0D5]">
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={onNavigateCourses}
          className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F3EFE6] border border-[#DDD6C8] text-slate-800 font-semibold text-xs transition-colors cursor-pointer"
        >
          Browse All Courses
        </motion.button>
        <AnimatedButton
          magnetic
          shimmer={false}
          type="button"
          onClick={onNavigateHome}
          className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D1B2A] hover:bg-blue-700 text-white font-semibold text-xs transition-colors cursor-pointer shadow-xs"
        >
          <span>Return to Library</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </AnimatedButton>
      </ScrollReveal>
    </div>
  );
};
