import React, { useState, useMemo, useRef } from 'react';
import { 
  FileText, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Code, 
  Binary, 
  Copy, 
  Check, 
  Sparkles, 
  BookOpen,
  HelpCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import coursesData from '../data/courses.json';
import { NextSteps, youtubeNextStep } from '../components/Retention';
import { Course } from '../types';
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  SpotlightCard,
  AnimatedButton,
  EASE_OUT_EXPO
} from '../components/MotionPrimitives';
import { CelestialOrbitalRings, CelestialDivider } from '../components/CelestialBackdrop';
import { ASSIGNMENT_STUDIOS } from '../data/assignments/meta';

const allCourses = coursesData as Course[];

interface VUAssignmentGuidePageProps {
  onNavigateHome?: () => void;
  onNavigateHandbook?: () => void;
  onSelectCourse?: (code: string) => void;
}

export const VUAssignmentGuidePage: React.FC<VUAssignmentGuidePageProps> = ({ 
  onNavigateHandbook,
  onSelectCourse 
}) => {
  const [studentIdInput, setStudentIdInput] = useState('');
  const templateRef = useRef<HTMLDivElement>(null);
  const [selectedCourseForTemplate, setSelectedCourseForTemplate] = useState('CS201');
  const [copiedTemplate, setCopiedTemplate] = useState(false);


  const activeCourseObj = useMemo(() => {
    return allCourses.find(c => c.code === selectedCourseForTemplate) || { code: 'CS201', title: 'Introduction to Programming' };
  }, [selectedCourseForTemplate]);

  const sampleTemplate = `/*
 * ==============================================================================
 * VIRTUAL UNIVERSITY — 2026 ASSIGNMENT SOLUTION
 * Course Code  : ${activeCourseObj.code} - ${activeCourseObj.title}
 * Student ID   : ${studentIdInput.trim() || 'BCXXXXXXXXX'}
 * Semester     : Spring 2026 / Fall 2026 (Latest Session)
 * Guidelines   : Turnitin similarity guidance (check your course instructions)
 * Environment  : Dev-C++ 5.11 / MinGW GCC / Visual Studio
 * ==============================================================================
 */

#include <iostream>
using namespace std;

int main() {
    cout << "VU Student ID: ${studentIdInput.trim() || 'BCXXXXXXXXX'}" << endl;
    cout << "Course: ${activeCourseObj.code} - 2026 Assignment Solution" << endl;
    // Enter your unique logical implementation here
    return 0;
}`;

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(sampleTemplate);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Hero Header */}
      <ScrollReveal className="relative overflow-hidden rounded-2xl bg-[#0D1B2A] text-white p-6 sm:p-10 border border-white/10 shadow-xl">
        <CelestialOrbitalRings compact />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-mono font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>2026 ACTIVE ACADEMIC SESSION · SPRING &amp; FALL</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight" style={{ textWrap: 'balance' }}>
            VU Assignment Solutions 2026 &amp; GDB Strategy Guide
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Official MIHORA VU guide for scoring full marks in Virtual University assignments. Master the 24-hour grace period and Turnitin plagiarism limits (&lt; 19%), then open a real Fall 2026 Assignment 2 studio below.
          </p>
          <div className="rounded-xl border border-sky-400/40 bg-sky-400/10 px-4 py-3">
            <p className="text-sky-100 text-sm sm:text-base leading-relaxed">
              <strong className="text-white">Now live:</strong> {ASSIGNMENT_STUDIOS.length} Fall 2026 Assignment 2 studios with explained sample solutions — customize your own variant and download it.
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* Core Highlights Alert Bar */}
      <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <StaggerItem>
          <SpotlightCard className="group h-full p-6 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs">
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50/90 text-blue-600 flex items-center justify-center border border-blue-200/70 transition-transform duration-300 group-hover:scale-110">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-slate-900 font-bold text-sm">
                24-Hour Grace Period (0 Marks Deduction)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every VU regular assignment automatically includes a 24-hour grace window after the due date. Submissions during grace hours receive <strong>100% full credit</strong> with zero deductions.
              </p>
            </div>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard spotlightColor="rgba(225, 29, 72, 0.08)" className="group h-full p-6 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs">
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50/90 text-rose-600 flex items-center justify-center border border-rose-200/70 transition-transform duration-300 group-hover:scale-110">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-slate-900 font-bold text-sm">
                Turnitin Plagiarism Ceiling (&lt; 19%)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Directly copy-pasting solutions from YouTube or WhatsApp groups yields an automatic <strong>Zero (0)</strong>. Always alter variable names, comments, and structure.
              </p>
            </div>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard spotlightColor="rgba(16, 185, 129, 0.10)" className="group h-full p-6 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs">
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50/90 text-emerald-600 flex items-center justify-center border border-emerald-200/70 transition-transform duration-300 group-hover:scale-110">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-slate-900 font-bold text-sm">
                Allowed File Formats (.docx / .cpp)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Theoretical assignments must be uploaded as <strong>.docx / .doc</strong>. Programming courses require raw <strong>.cpp / .java / .py</strong> or zip archives.
              </p>
            </div>
          </SpotlightCard>
        </StaggerItem>
      </StaggerGrid>

      {/* Interactive Code Header Template Generator */}
      <ScrollReveal className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-10 space-y-6 shadow-xs">
        <div ref={templateRef} className="scroll-mt-[136px] xl:scroll-mt-24 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <Code className="w-6 h-6 text-blue-700" />
              Programming Template (C++) — for CS/IT Courses
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              2026 solution header &amp; comment generator for programming assignments. Add this verification header to your source code to prove original authorship. For theory/Word assignments, use the same details on your document cover page instead.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={selectedCourseForTemplate}
              onChange={(e) => setSelectedCourseForTemplate(e.target.value.toUpperCase())}
              placeholder="Course code, e.g. CS301"
              aria-label="Course code for template"
              className="bg-[#FAF8F4] border border-[#DDD6C8] focus:border-blue-700 focus:outline-none px-3 min-h-[44px] rounded-lg font-mono text-base sm:text-sm font-bold text-slate-900 uppercase"
            />
            <input
              type="text"
              value={studentIdInput}
              onChange={(e) => setStudentIdInput(e.target.value.toUpperCase())}
              placeholder="e.g. BC230400000"
              className="bg-[#FAF8F4] border border-[#DDD6C8] focus:border-blue-700 focus:outline-none px-3 min-h-[44px] rounded-lg font-mono text-base sm:text-sm font-bold text-slate-900 uppercase"
            />
            <AnimatedButton
              type="button"
              shimmer={false}
              onClick={handleCopyTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg bg-[#0D1B2A] hover:bg-blue-700 text-white font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedTemplate ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedTemplate ? 'Copied Header!' : 'Copy Template'}</span>
            </AnimatedButton>
          </div>
        </div>

        <pre className="p-5 rounded-xl bg-[#0D1B2A] text-amber-100 font-mono text-xs overflow-x-auto leading-relaxed border border-white/10">
          <code>{sampleTemplate}</code>
        </pre>
      </ScrollReveal>

      {/* Real Fall 2026 Assignment 2 studios — only subjects with an actual solution */}
      <section className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-10 space-y-6 shadow-xs">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">Fall 2026 · Assignment No. 2</p>
          <h2 className="mt-1 text-2xl font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-600" />
            Assignment Studios — real solutions, ready now
          </h2>
          <p className="text-slate-600 text-sm mt-1">
            Only subjects with a complete explained sample solution are listed here. Open your subject, add your name and VU ID, choose a style, and download your own file.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ASSIGNMENT_STUDIOS.map((studio) => (
            <a
              key={studio.slug}
              href={`/assignments/${studio.slug}/`}
              className="block rounded-xl border border-[#E5E0D5] bg-white p-4 hover:border-blue-700 transition-colors"
            >
              <span className="font-mono font-bold text-slate-900 text-xs px-2 py-0.5 rounded-lg bg-slate-100">{studio.code}</span>
              <span className="mt-2 block text-sm font-bold text-slate-900">{studio.code} {studio.fullName} — Assignment 2</span>
              <span className="mt-1 block text-xs text-slate-500">{studio.subtitle}</span>
              <span className="mt-2 block text-xs font-semibold text-slate-600">Due {studio.dueDateDisplay} · {studio.marks} marks · Open studio →</span>
            </a>
          ))}
        </div>
        <p className="text-sm text-slate-600">
          <a href="/assignments/" className="font-bold text-[#1D4ED8] hover:underline">See all Assignment Studios</a>
          {' '}— sample solutions are for learning only; rewrite in your own words before submitting.
        </p>
      </section>

      <CelestialDivider />

      {/* Turnitin & GDB Strategy FAQ Section */}
      <ScrollReveal className="relative overflow-hidden bg-[#0D1B2A] text-white rounded-2xl p-6 sm:p-10 space-y-6 border border-white/10 shadow-xl">
        <CelestialOrbitalRings compact />
        <div className="relative z-10">
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-amber-300" />
            2026 VU Assignment &amp; GDB High-Scoring FAQs
          </h2>
          <p className="text-slate-300 text-sm mt-1">
            Answers to common questions regarding Turnitin similarity detection, YouTube solution risks, and grading schemes.
          </p>
        </div>

        <StaggerGrid className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
          <StaggerItem className="p-5 rounded-xl bg-[#132238] border border-white/10 space-y-2">
            <h3 className="font-bold text-amber-300 text-sm">
              Why do YouTube assignment solutions get 0 marks?
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed">
              When thousands of students download and submit identical solutions posted on YouTube or Telegram, Turnitin flags the submission as 100% plagiarized. Instructors assign an automatic zero to all matching files. Always rewrite the solution logic and variable names yourself.
            </p>
          </StaggerItem>

          <StaggerItem className="p-5 rounded-xl bg-[#132238] border border-white/10 space-y-2">
            <h3 className="font-bold text-amber-300 text-sm">
              How does the 24-hour grace period work on VULMS?
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed">
              If an assignment is due on October 20 at 11:59 PM, the LMS submission link remains open until October 21 at 11:59 PM. Submissions during this 24-hour extension receive 100% of their earned marks with zero late penalties.
            </p>
          </StaggerItem>

          <StaggerItem className="p-5 rounded-xl bg-[#132238] border border-white/10 space-y-2">
            <h3 className="font-bold text-amber-300 text-sm">
              How to paste MathType equations into MS Word for MTH assignments?
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed">
              Copy equations from MathType using &ldquo;MathML 2.0&rdquo; or &ldquo;TeX/LaTeX&rdquo; clipboard format, or paste directly into MS Word&apos;s Equation Editor. Avoid uploading blurry mobile photos of hand-written math sheets.
            </p>
          </StaggerItem>

          <StaggerItem className="p-5 rounded-xl bg-[#132238] border border-white/10 space-y-2">
            <h3 className="font-bold text-amber-300 text-sm">
              What is the key rule for scoring 5/5 in a GDB?
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed">
              Strictly limit your response to 200–300 words. State your stance in the opening sentence, support it with 2 concise technical arguments, and never copy text from fellow students or ChatGPT without personalization.
            </p>
          </StaggerItem>
        </StaggerGrid>
      </ScrollReveal>
      <NextSteps
            className="mt-8"
            links={[
              { label: '🎯 Practice All Subject MCQs', desc: 'Demo Exam · 269,224 questions · 435 subjects', href: '/mcqs/', highlight: true, practiceSource: 'assignment-next-steps' },
              { label: '🗣️ Current Reviews', desc: 'Fall 2026 midterm reviews — paper kaisa aaya tha', href: '/midterm-reviews/' },
              { label: '🎓 VU Handbook & FAQs', desc: 'Rules, grading aur policies — official jawab', href: '/handbook/' },
              youtubeNextStep('assignment-next-steps'),
            ]}
          />
    </div>
  );
};
