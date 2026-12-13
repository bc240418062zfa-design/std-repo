import React, { useState } from 'react';
import { 
  FolderGit2, 
  Layers, 
  FileCode2, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  MessageSquare, 
  Terminal, 
  ShieldCheck,
  Video,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  SpotlightCard,
  EASE_OUT_EXPO
} from '../components/MotionPrimitives';
import { CelestialOrbitalRings } from '../components/CelestialBackdrop';

interface VUCS619GuidePageProps {
  onNavigateHome?: () => void;
  onSelectCourse?: (code: string) => void;
}

export const VUCS619GuidePage: React.FC<VUCS619GuidePageProps> = ({ onSelectCourse }) => {
  const [activeTab, setActiveTab] = useState<'milestones' | 'viva' | 'srs'>('milestones');

  const MILESTONES = [
    {
      num: '01',
      title: 'Project Selection & Proposal Submission',
      timeline: 'Semester Start (Week 1–3)',
      desc: 'Choose from the official VU project list or submit an approved own-idea proposal. Write problem statement, scope, and technology stack.',
      weight: 'Pass / Fail'
    },
    {
      num: '02',
      title: 'SRS (Software Requirements Specification)',
      timeline: 'Month 2 (Week 5–8)',
      desc: 'Follow the IEEE 830 documentation template. Define Functional and Non-Functional requirements, Use Case diagrams, and detailed Use Case specifications.',
      weight: 'Crucial Milestone'
    },
    {
      num: '03',
      title: 'Design Document & Architecture',
      timeline: 'Month 3 (Week 9–12)',
      desc: 'Create Entity Relationship Diagrams (ERD), Class Diagrams, Sequence Diagrams, Database Schema with primary/foreign keys, and GUI wireframes.',
      weight: 'Crucial Milestone'
    },
    {
      num: '04',
      title: 'Test Phase 1 & Test Phase 2 Deliverables',
      timeline: 'Month 4–5 (Week 13–18)',
      desc: 'Submit working source code demonstrating core authentication, CRUD operations, and primary functional modules for supervisor verification.',
      weight: 'Code Verification'
    },
    {
      num: '05',
      title: 'Final Deliverable & External Viva Voce',
      timeline: 'Semester End (Week 20–24)',
      desc: 'Complete project code, deployment instructions, comprehensive final report, and formal oral defense via Skype / Google Meet with an external examiner.',
      weight: 'Final 6 Credits Evaluation'
    }
  ];

  const VIVA_QUESTIONS = [
    {
      q: 'Explain the 4 fundamental pillars of Object-Oriented Programming (OOP) in your project.',
      a: 'Encapsulation (bundling data and methods, private access modifiers), Abstraction (hiding implementation complexity using interfaces/abstract classes), Inheritance (reusing base class properties), and Polymorphism (method overriding and overloading for dynamic behavior).'
    },
    {
      q: 'How did you design your Database and ensure Normalization (1NF, 2NF, 3NF)?',
      a: '1NF eliminates repeating groups and ensures atomic values. 2NF ensures all non-key attributes are fully functionally dependent on the primary key. 3NF removes transitive dependencies (no non-key attribute depends on another non-key attribute).'
    },
    {
      q: 'How does your application prevent SQL Injection and Cross-Site Scripting (XSS)?',
      a: 'We use Prepared Statements and Parameterized Queries (PDO in PHP, Entity Framework in .NET, Prisma/ORM in Node.js) to treat user input as parameters rather than executable SQL, plus HTML escaping/sanitization to prevent XSS.'
    },
    {
      q: 'What is MVC architecture and how is data flow handled in your code?',
      a: 'Model manages database state and business logic; View handles the user interface; Controller receives HTTP requests from the View, communicates with the Model, and returns the response back to the View.'
    },
    {
      q: 'What is the difference between Primary Key, Foreign Key, and Composite Key?',
      a: 'Primary Key uniquely identifies a record in a table. Foreign Key establishes a relational constraint referencing the primary key of another table. Composite Key consists of two or more columns that together uniquely identify a record.'
    },
    {
      q: 'Can you modify this specific method/function right now in front of the camera?',
      a: 'Examiners routinely ask you to change a background color, add a validation rule, or print an extra column in real time during the screen share to verify that you wrote the code yourself.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Hero Header */}
      <ScrollReveal className="relative overflow-hidden rounded-2xl bg-[#0D1B2A] text-white p-6 sm:p-10 border border-white/10 shadow-xl">
        <CelestialOrbitalRings compact />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-mono font-semibold uppercase tracking-wider">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>6-CREDIT CAPSTONE PROJECT · COMPUTER SCIENCE &amp; IT</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            CS619 Final Year Project (FYP) Complete Roadmap &amp; Viva Voce Hub
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Master the 5 deliverable phases, IEEE 830 SRS documentation standards, ERD database design, supervisor review cycles, and top oral defense questions for Virtual University of Pakistan.
          </p>
        </div>
      </ScrollReveal>

      {/* Quick links */}
      <div className="flex flex-wrap gap-2">
        <a
          href="/courses/cs619"
          onClick={(e) => {
            if (onSelectCourse && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onSelectCourse('CS619');
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-[#0D1B2A] hover:bg-blue-700 text-white text-xs font-bold transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-300" />
          <span>All CS619 Files</span>
        </a>
        <a
          href="/handbook"
          className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-white hover:bg-[#F3EFE6] border border-[#DDD6C8] text-slate-800 text-xs font-bold transition-colors"
        >
          <HelpCircle className="w-3.5 h-3.5 text-blue-700" />
          <span>VU Student Handbook</span>
        </a>
      </div>

      {/* Tab Switcher */}
      <div className="bg-white p-1.5 rounded-2xl border border-[#E5E0D5] inline-flex max-w-full overflow-x-auto scrollbar-none gap-1.5 shadow-2xs">
        {(
          [
            { id: 'milestones', label: '5 Deliverable Phases', Icon: Layers },
            { id: 'viva', label: `Top ${VIVA_QUESTIONS.length} Viva Questions`, Icon: Video },
            { id: 'srs', label: 'SRS & Design Architecture Standards', Icon: FileCode2 }
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`relative min-h-[44px] px-4 rounded-xl font-bold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                active ? 'bg-[#0D1B2A] text-white' : 'text-slate-600 hover:text-slate-950 hover:bg-[#FAF8F4]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'milestones' && (
          <motion.div
            key="milestones"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="space-y-6"
          >
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MILESTONES.map((m) => (
                <StaggerItem key={m.num}>
                  <SpotlightCard spotlightColor="rgba(29, 78, 216, 0.08)" className="group h-full bg-white rounded-2xl border border-[#E5E0D5] p-6 hover:border-blue-700 transition-colors">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-black text-[#0D1B2A] font-mono inline-block">{m.num}</span>
                        <span className="text-[12px] font-semibold text-slate-500 font-mono">
                          {m.timeline}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{m.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{m.desc}</p>
                    </div>
                    <div className="pt-3 mt-4 border-t border-[#E5E0D5] flex items-center justify-between text-xs">
                      <span className="text-slate-500">Evaluation:</span>
                      <strong className="text-slate-900">{m.weight}</strong>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </StaggerGrid>

            {/* Supervisor Warning Callout */}
            <div className="bg-[#F3EFE6] rounded-2xl border border-[#DDD6C8] p-6 flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-1" />
              <div className="space-y-1">
                <h4 className="text-base font-bold text-slate-900">
                  Important Rule: Never Skip a Deliverable Deadline
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  In CS619, deliverables are sequential. Failing or missing the SRS phase permanently bars you from submitting the Design Document or Test Phases. Always communicate proactively with your supervisor on the official VULMS CS619 portal if revisions are required.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'viva' && (
          <motion.div
            key="viva"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-10 space-y-6 shadow-xs"
          >
            <div>
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                <Video className="w-6 h-6 text-blue-700" />
                Frequently Asked Viva Voce Oral Defense Questions
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                Examiners evaluate your core concepts and hands-on code familiarity rather than memorized slide text.
              </p>
            </div>

            <StaggerGrid className="space-y-4">
              {VIVA_QUESTIONS.map((item, idx) => (
                <StaggerItem key={idx} className="bg-[#FAF8F4] p-5 rounded-xl border border-[#E5E0D5] hover:border-blue-700 transition-colors space-y-2">
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-start gap-2">
                    <span className="text-blue-700 font-mono shrink-0">Q{idx + 1}.</span>
                    <span>{item.q}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-6">
                    {item.a}
                  </p>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </motion.div>
        )}

        {activeTab === 'srs' && (
          <motion.div
            key="srs"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-10 space-y-6 shadow-xs"
          >
            <div>
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                <FileCode2 className="w-6 h-6 text-blue-700" />
                IEEE 830 SRS Document Structure
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                Standard sections required by Virtual University CS619 project supervisors:
              </p>
            </div>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm text-slate-600">
              <StaggerItem>
                <SpotlightCard spotlightColor="rgba(29, 78, 216, 0.08)" className="bg-[#FAF8F4] h-full p-5 rounded-2xl border border-[#E5E0D5] space-y-3">
                  <h3 className="font-bold text-slate-900 text-base">Section 1: Overall Scope &amp; Purpose</h3>
                  <ul className="space-y-1.5 list-disc pl-4">
                    <li>Project Purpose &amp; Problem Statement</li>
                    <li>Intended Audience and Document Conventions</li>
                    <li>Hardware, Software, and Network Architecture Scope</li>
                  </ul>
                </SpotlightCard>
              </StaggerItem>

              <StaggerItem>
                <SpotlightCard spotlightColor="rgba(29, 78, 216, 0.08)" className="bg-[#FAF8F4] h-full p-5 rounded-2xl border border-[#E5E0D5] space-y-3">
                  <h3 className="font-bold text-slate-900 text-base">Section 2: Functional Requirements</h3>
                  <ul className="space-y-1.5 list-disc pl-4">
                    <li>Use Case Diagram with Actor Identifiers</li>
                    <li>Detailed Use Case Specifications (Pre-conditions, Main Flow, Post-conditions)</li>
                    <li>Role-Based Access Control (Admin, User, Manager)</li>
                  </ul>
                </SpotlightCard>
              </StaggerItem>

              <StaggerItem>
                <SpotlightCard spotlightColor="rgba(29, 78, 216, 0.08)" className="bg-[#FAF8F4] h-full p-5 rounded-2xl border border-[#E5E0D5] space-y-3">
                  <h3 className="font-bold text-slate-900 text-base">Section 3: Database &amp; Data Models</h3>
                  <ul className="space-y-1.5 list-disc pl-4">
                    <li>Entity Relationship Diagram (ERD) with Cardinalities</li>
                    <li>Data Dictionary with Data Types and Constraints</li>
                    <li>Primary Keys and Foreign Key Relationships</li>
                  </ul>
                </SpotlightCard>
              </StaggerItem>

              <StaggerItem>
                <SpotlightCard spotlightColor="rgba(29, 78, 216, 0.08)" className="bg-[#FAF8F4] h-full p-5 rounded-2xl border border-[#E5E0D5] space-y-3">
                  <h3 className="font-bold text-slate-900 text-base">Section 4: Non-Functional Requirements</h3>
                  <ul className="space-y-1.5 list-disc pl-4">
                    <li>System Security &amp; Data Encryption standards</li>
                    <li>Response Time &amp; Concurrent User Scalability</li>
                    <li>Cross-Browser and Responsive Screen Compatibility</li>
                  </ul>
                </SpotlightCard>
              </StaggerItem>
            </StaggerGrid>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
