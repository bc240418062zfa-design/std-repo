import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { MihoraLogo } from './MihoraLogo';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from '../utils/theme';
import {
  BadgePercent,
  BookOpen,
  ShieldCheck,
  Download,
  Search,
  Network,
  Menu,
  X,
  Building2,
  Calculator,
  GraduationCap,
  ChevronDown,
  HelpCircle,
  Calendar,
  Award,
  FolderGit2,
  FileText,
  ListChecks,
  Files,
  ArrowRight,
  Flame,
  BookMarked,
  MessageSquareQuote
} from 'lucide-react';
import { EASE_OUT_EXPO } from './MotionPrimitives';
import coursesData from '../data/courses.json';
import { UNIQUE_RESOURCES_FALLBACK, MIDTERM_PREP_PACK_COUNT, STARTER_SUBJECTIVE_QUESTION_TOTAL } from '../utils/libraryStats';
import { DEMO_EXAM_QUESTION_COUNT_TOTAL } from './demo-exam/stats';
import { useReviewsCount } from '../utils/reviewsApi';
import { trackPracticeMcqsClick } from '../utils/analytics';

const TOTAL_SUB_QS = STARTER_SUBJECTIVE_QUESTION_TOTAL;

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  selectedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  selectedCount
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Theme state drives the logo variant (dark text on the light header,
  // white text on the dark header) and the toggle in Zone 3.
  const [theme] = useTheme();
  const { total: reviewsTotal } = useReviewsCount();
  const isDark = theme === 'dark';
  const dropdownRef = useRef<HTMLDivElement>(null);
  const toolsDropdownRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (page: string, e?: React.MouseEvent) => {
    // Only intercept a plain left click. Ctrl/Cmd/Shift/Alt-click and
    // middle-click must keep their native open-in-new-tab behaviour.
    if (e && (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return;
    if (e) e.preventDefault();
    if (page === 'mcqs') trackPracticeMcqsClick('nav');
    onNavigate(page);
    setMobileMenuOpen(false);
    setMoreDropdownOpen(false);
    setToolsDropdownOpen(false);
  };

  // Global search entry: go home (where the hero search lives), then
  // focus the hero input. If already home, just focus it.
  const handleSearchClick = () => {
    const alreadyHome = currentPage === 'home';
    if (!alreadyHome) onNavigate('home');
    setMobileMenuOpen(false);
    setMoreDropdownOpen(false);
    setToolsDropdownOpen(false);
    window.setTimeout(
      () => {
        const input = document.getElementById('hero-search-input');
        input?.focus({ preventScroll: false });
        input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      alreadyHome ? 0 : 350
    );
  };

  // Selected-count pill: jump to the multi-download bar (or page bottom
  // if the bar has no id / is not mounted).
  const handleSelectedPillClick = () => {
    const bar = document.getElementById('multi-download-bar');
    if (bar) {
      bar.scrollIntoView({ behavior: 'smooth', block: 'end' });
    } else {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMoreDropdownOpen(false);
      }
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(e.target as Node)) {
        setToolsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreDropdownOpen(false);
        setToolsDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Assignments hub/studio: below xl the header (logo row + phone
  // Practice MCQs row + quick-nav strip) must not stick as a
  // triple-decker eating the phone viewport — it scrolls away there.
  // Desktop (xl+) keeps the sticky one-row header unchanged.
  const isAssignmentsRoute =
    currentPage === 'assignments' || currentPage === 'assignment-studio';
  const isMoreActive = ['security', 'about', 'sitemap', 'disclaimer'].includes(currentPage);
  const isToolsActive = [
    'simulator',
    'gpa-calculator',
    'datesheet-guide',
    'cs619-guide',
    'assignment-guide',
    'student-offers',
    'past-papers',
    'study-guides',
    'study-guide',
    'subjective',
    'handbook',
    'research',
    'research-measuring',
    'research-toolkit'
  ].includes(currentPage);

  // Simplified primary nav (mihora 24 Dec: navigation too difficult):
  // five everyday destinations only. Study Guides, Subjective and
  // Handbook live in the Tools menu below — same routes, fewer choices.
  const primaryLinks = [
    { id: 'home', label: 'Library', href: '/' },
    { id: 'courses', label: 'Courses', href: '/courses/' },
    { id: 'assignments', label: 'Assignments', href: '/assignments/' },
    { id: 'blog', label: 'Blog', href: '/blog/' },
    { id: 'prep-hub', label: 'Prep Hub', href: '/prep-hub/' },
    { id: 'midterm-reviews', label: 'Reviews', href: '/midterm-reviews/' }
  ];

  // Secondary quick-nav strip shown below xl, where the primary nav is
  // hidden — the main sections stay one tap away at every width.
  // Four everyday destinations, all visible without sideways scrolling
  // on a phone. Everything else is one tap away in the Menu drawer.
  const quickLinks = [
    { id: 'assignments', label: 'Assignments', href: '/assignments/' },
    { id: 'prep-hub', label: 'Prep Hub', href: '/prep-hub/' },
    { id: 'courses', label: 'Courses', href: '/courses/' },
    { id: 'midterm-reviews', label: 'Reviews', href: '/midterm-reviews/' }
  ];

  const toolsItems = [
    {
      id: 'blog',
      href: '/blog/',
      icon: <BookOpen className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />,
      title: 'VU Blog',
      desc: 'Current assignment guides & study tips'
    },
    {
      id: 'research',
      href: '/research/',
      icon: <BookOpen className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />,
      title: 'MIHORA Research',
      desc: 'Detailed research papers — measured before claimed'
    },
    {
      id: 'assignments',
      href: '/assignments/',
      icon: <FileText className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />,
      title: 'Assignments',
      desc: 'Fall 2026 Assignment 2 — many variants, write in your own words'
    },
    {
      id: 'assignment-guide',
      href: '/vu-assignment-solution-2026/',
      icon: <FileText className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />,
      title: 'Assignments 2026 Guide',
      desc: '24h grace period & Turnitin guidelines'
    },
    {
      id: 'study-guides',
      href: '/study-guides/',
      icon: <BookOpen className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />,
      title: 'Study Guides',
      desc: 'Subject guides for midterm and finalterm'
    },
    {
      // Static plain-HTML pages (scripts/subjective-bank-routes.ts):
      // plain full-load link, never SPA-intercepted.
      id: 'subjective-bank',
      href: '/subjective-bank/',
      external: true,
      icon: <FileText className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />,
      title: 'Subjective Bank',
      desc: '48,724 solved 3 & 5-mark questions, 435 subjects'
    },
    {
      id: 'subjective',
      href: '/subjective/',
      icon: <FileText className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />,
      title: 'Subjective',
      desc: 'Short and long questions with answers'
    },
    {
      id: 'handbook',
      href: '/handbook/',
      icon: <GraduationCap className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />,
      title: 'VU Handbook & FAQs',
      desc: 'Rules, grading scheme & policies'
    },
    {
      id: 'simulator',
      href: '/simulator/',
      icon: <Calculator className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />,
      title: 'Passing Marks Simulator',
      desc: 'VU 20% two-half rule & target calculator'
    },
    {
      id: 'gpa-calculator',
      href: '/gpa-calculator/',
      icon: <Award className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />,
      title: 'VU GPA & CGPA Calculator',
      desc: '4.0 scale & semester forecaster'
    },
    {
      id: 'datesheet-guide',
      href: '/datesheet-guide/',
      icon: <Calendar className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />,
      title: 'Datesheet Guide',
      desc: 'Exam seat strategy & lab slot tips'
    },
    {
      id: 'cs619-guide',
      href: '/cs619-guide/',
      icon: <FolderGit2 className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />,
      title: 'CS619 Final Year Project Guide',
      desc: 'Project milestones & viva preparation'
    },
    {
      id: 'past-papers',
      href: '/past-papers/',
      icon: <Files className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />,
      title: 'Solved Past Papers',
      desc: 'Moaaz & Waqar midterm & finalterm archives'
    },
    {
      id: 'student-offers',
      href: '/student-offers/',
      icon: <BadgePercent className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />,
      title: 'Student Offers',
      desc: '589 free tools & student discounts'
    }
  ];

  return (
    <header
      className={`surface-header upscale-header sticky top-0 z-40 w-full transition-all duration-300 border-b bg-white ${
        isAssignmentsRoute ? 'max-xl:static' : ''
      } ${
        scrolled
          ? 'border-slate-200/90 shadow-[0_6px_30px_-12px_rgba(15,23,42,0.12)]'
          : 'border-slate-200/80'
      }`}
    >
      <div className="site-shell mx-auto px-3 sm:px-6 lg:px-8 xl:px-5 2xl:px-8 h-16 xl:h-[72px] flex items-center justify-between gap-1.5 sm:gap-3 xl:gap-2 2xl:gap-4">
        {/* Zone 1: Brand Wordmark */}
        <motion.a
          href="/"
          onClick={(e) => handleNavClick('home', e)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg whitespace-nowrap shrink-0"
          aria-label="Mihora Study Library Home"
        >
          <MihoraLogo variant={isDark ? 'white' : 'dark'} size="sm" />
        </motion.a>

        {/* Zone 2: Fluid Animated Navigation Links */}
        <nav className="hidden xl:flex items-center gap-0 2xl:gap-0.5 shrink-0" aria-label="Primary Navigation">
          {primaryLinks.map((link) => {
            const active =
              currentPage === link.id ||
              (link.id === 'prep-hub' && currentPage === 'midterm-doc') ||
              (link.id === 'study-guides' && currentPage === 'study-guide') ||
              (link.id === 'courses' && currentPage === 'course') ||
              (link.id === 'assignments' && currentPage === 'assignment-studio') ||
              (link.id === 'blog' && currentPage === 'assignment-2-guide');
            return (
              <motion.a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(link.id, e)}
                aria-current={active ? 'page' : undefined}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                className={`relative py-2 px-1.5 min-[1400px]:px-2 2xl:px-2.5 min-h-[44px] inline-flex items-center rounded-full text-[13px] min-[1400px]:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-blue-800 font-semibold bg-blue-50' : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                <span>{link.label}</span>
                {active && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-x-3 -bottom-[1px] h-0.5 bg-blue-700 rounded-full"
                  />
                )}
              </motion.a>
            );
          })}

          {/* Tools Dropdown */}
          <div ref={toolsDropdownRef} className="relative shrink-0">
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => {
                setToolsDropdownOpen(!toolsDropdownOpen);
                setMoreDropdownOpen(false);
              }}
              className={`relative py-2 px-1.5 min-[1400px]:px-2 2xl:px-2.5 min-h-[44px] inline-flex items-center rounded-full text-[13px] min-[1400px]:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer gap-1 ${
                isToolsActive ? 'text-blue-800 font-semibold bg-blue-50' : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
              }`}
              aria-expanded={toolsDropdownOpen}
              aria-haspopup="true"
            >
              <span className="min-[1400px]:hidden">Tools</span><span className="hidden min-[1400px]:inline">Tools &amp; Guides</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                  toolsDropdownOpen ? 'rotate-180 text-blue-600' : ''
                }`}
              />
              {isToolsActive && (
                <motion.span
                  layoutId="navbar-active-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-x-3 -bottom-[1px] h-0.5 bg-blue-700 rounded-full"
                />
              )}
            </motion.button>

            <AnimatePresence>
              {toolsDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  className="absolute left-0 top-full mt-2.5 w-80 p-2 bg-white rounded-2xl border border-slate-200 shadow-[0_24px_50px_-16px_rgba(15,23,42,0.28)] z-50 space-y-0.5 origin-top-left"
                >
                  {toolsItems.map((item, idx) => (
                    <motion.a
                      key={item.id}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.025 }}
                      whileHover={{ x: 3 }}
                      href={item.href}
                      onClick={(e) => { if ((item as { external?: boolean }).external) { setToolsDropdownOpen(false); return; } handleNavClick(item.id, e); }}
                      aria-current={
                        currentPage === item.id ||
                        (item.id === 'assignments' && currentPage === 'assignment-studio')
                          ? 'page'
                          : undefined
                      }
                      className={`w-full p-2.5 rounded-lg flex items-start gap-3 transition-colors text-left ${
                        currentPage === item.id ||
                        (item.id === 'assignments' && currentPage === 'assignment-studio')
                          ? 'bg-slate-100 text-slate-950'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {item.icon}
                      <div>
                        <div className="text-xs font-semibold text-slate-900">{item.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                      </div>
                    </motion.a>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* More Dropdown */}
          <div ref={dropdownRef} className="relative shrink-0">
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => {
                setMoreDropdownOpen(!moreDropdownOpen);
                setToolsDropdownOpen(false);
              }}
              className={`relative py-2 px-1.5 min-[1400px]:px-2 2xl:px-2.5 min-h-[44px] inline-flex items-center rounded-full text-[13px] min-[1400px]:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer gap-1 ${
                isMoreActive ? 'text-blue-800 font-semibold bg-blue-50' : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
              }`}
              aria-expanded={moreDropdownOpen}
              aria-haspopup="true"
            >
              <span>More</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                  moreDropdownOpen ? 'rotate-180 text-blue-600' : ''
                }`}
              />
              {isMoreActive && (
                <motion.span
                  layoutId="navbar-active-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-x-3 -bottom-[1px] h-0.5 bg-blue-700 rounded-full"
                />
              )}
            </motion.button>

            <AnimatePresence>
              {moreDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  className="absolute right-0 top-full mt-2.5 w-72 p-2 bg-white rounded-2xl border border-slate-200 shadow-[0_24px_50px_-16px_rgba(15,23,42,0.28)] z-50 space-y-0.5 origin-top-right"
                >
                  <motion.a
                    whileHover={{ x: 3 }}
                    href="/security/"
                    onClick={(e) => handleNavClick('security', e)}
                    aria-current={currentPage === 'security' ? 'page' : undefined}
                    className={`w-full p-2.5 rounded-lg flex items-start gap-3 transition-colors text-left ${
                      currentPage === 'security' ? 'bg-slate-100 text-slate-950' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">Privacy &amp; Safety</div>
                      <div className="text-xs text-slate-500 mt-0.5">How your data is handled</div>
                    </div>
                  </motion.a>

                  <motion.a
                    whileHover={{ x: 3 }}
                    href="/about/"
                    onClick={(e) => handleNavClick('about', e)}
                    aria-current={currentPage === 'about' ? 'page' : undefined}
                    className={`w-full p-2.5 rounded-lg flex items-start gap-3 transition-colors text-left ${
                      currentPage === 'about' ? 'bg-slate-100 text-slate-950' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">About MIHORA VU Study</div>
                      <div className="text-xs text-slate-500 mt-0.5">Independent CSR study initiative</div>
                    </div>
                  </motion.a>

                  <motion.a
                    whileHover={{ x: 3 }}
                    href="/sitemap/"
                    onClick={(e) => handleNavClick('sitemap', e)}
                    aria-current={currentPage === 'sitemap' ? 'page' : undefined}
                    className={`w-full p-2.5 rounded-lg flex items-start gap-3 transition-colors text-left ${
                      currentPage === 'sitemap' ? 'bg-slate-100 text-slate-950' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Network className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">Curriculum Directory</div>
                      <div className="text-xs text-slate-500 mt-0.5">All {coursesData.length} subjects grouped by faculty</div>
                    </div>
                  </motion.a>

                  <div className="border-t border-slate-100 my-1" />

                  <motion.a
                    whileHover={{ x: 3 }}
                    href="/disclaimer/"
                    onClick={(e) => handleNavClick('disclaimer', e)}
                    aria-current={currentPage === 'disclaimer' ? 'page' : undefined}
                    className={`w-full p-2 rounded-lg flex items-center gap-2.5 text-xs font-medium transition-colors text-slate-600 hover:text-slate-900 hover:bg-slate-50 ${
                      currentPage === 'disclaimer' ? 'text-slate-950 font-semibold bg-slate-100' : ''
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                    <span>Academic Disclaimer</span>
                  </motion.a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Zone 3: Theme Toggle, Single Primary Action & Mobile Menu Button */}
        <div className="flex items-center gap-2 shrink-0">
          <AnimatePresence>
            {selectedCount > 0 && (
              <motion.button
                type="button"
                onClick={handleSelectedPillClick}
                initial={{ opacity: 0, scale: 0.85, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: 4 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className="hidden sm:inline-flex xl:hidden min-[1700px]:inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold tabular-nums cursor-pointer"
                aria-label={`${selectedCount} selected — go to download bar`}
              >
                <Download className="w-3.5 h-3.5 text-amber-700" />
                <span>{selectedCount}<span className="hidden sm:inline"> Selected</span></span>
              </motion.button>
            )}
          </AnimatePresence>

          {/* Global search entry — visible at every width, with a
              visible "Search" label wherever the header has room
              (sm up to xl, and from 1600px incl. 1920px). At phone
              and tight-xl widths it stays a 44px icon button, but
              with a darker border/fill so it reads as a control. */}
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={handleSearchClick}
            className={`${currentPage === 'home' ? 'hidden sm:flex' : 'flex'} items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 xl:px-2.5 min-[1600px]:px-4 rounded-lg border border-slate-300 bg-slate-50 hover:bg-blue-50 hover:border-blue-400 text-slate-900 shadow-sm transition-colors cursor-pointer shrink-0`}
            aria-label="Search subjects and files"
            title="Search subjects and files"
          >
            <Search className="w-5 h-5 shrink-0" />
            {/* Label yields at 2xl when the selected-count pill is
                showing — both together would overflow the container. */}
            <span
              className={`hidden lg:inline xl:hidden ${
                selectedCount > 0 ? '' : 'min-[1600px]:inline'
              } text-[13px] font-semibold whitespace-nowrap`}
            >
              Search
            </span>
          </motion.button>

          {/* Fun animated sun/moon theme toggle — visible on desktop
              and phone; 44px tall for a thumb-friendly tap target. */}
          <ThemeToggle />

          <motion.a
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            href="/mcqs/"
            onClick={(e) => handleNavClick('mcqs', e)}
            aria-current={currentPage === 'mcqs' ? 'page' : undefined}
            title="Practice all subject MCQs — 269,224 questions, 435 subjects, Demo Exam"
            className="btn-shimmer group hidden sm:inline-flex items-center gap-1.5 px-2.5 lg:px-3 2xl:px-3.5 py-2 min-h-[44px] rounded-full bg-gradient-to-r from-blue-700 via-indigo-600 to-amber-500 hover:from-blue-600 hover:via-indigo-500 hover:to-amber-400 text-white text-[12px] lg:text-[13px] font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_20px_-4px_rgba(37,99,235,0.65)] ring-2 ring-amber-300/70 motion-safe:animate-pulse hover:motion-safe:animate-none"
          >
            <span>🎯 Practice MCQs</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </motion.a>

          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="xl:hidden flex items-center justify-center gap-2 px-2 sm:px-3 py-2 min-h-[44px] min-w-[44px] shrink-0 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5 text-slate-700" />
            <span className="text-xs font-semibold hidden lg:inline">Menu</span>
          </motion.button>
        </div>
      </div>

      {/* Big Practice MCQs button — PHONE ONLY (<640px) second row,
          full-width and thumb-friendly. From sm up (tablet/laptop/
          desktop) the elegant single-row header returns with the
          gradient Practice MCQs pill inside the header row. */}
      <div className="sm:hidden border-t border-slate-200/80 bg-white px-3 sm:px-6 py-1.5 sm:py-2">
        <motion.a
          whileTap={{ scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          href="/mcqs/"
          onClick={(e) => handleNavClick('mcqs', e)}
          aria-current={currentPage === 'mcqs' ? 'page' : undefined}
          title="Practice all subject MCQs — 269,224 questions, 435 subjects, Demo Exam"
          className="btn-shimmer group flex w-full items-center justify-center gap-2 px-4 py-2 sm:py-2.5 min-h-[46px] sm:min-h-[48px] rounded-full bg-gradient-to-r from-blue-700 via-indigo-600 to-amber-500 hover:from-blue-600 hover:via-indigo-500 hover:to-amber-400 text-white text-[15px] sm:text-base font-bold transition-all whitespace-nowrap cursor-pointer shadow-[0_6px_20px_-4px_rgba(37,99,235,0.65)] ring-2 ring-amber-300/70 motion-safe:animate-pulse hover:motion-safe:animate-none"
        >
          <span>🎯 Practice All Subject MCQs</span>
          <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
        </motion.a>
      </div>

      {/* Quick-nav strip (below xl only, never on home — the hero
          covers it there, so the sticky header stays single-decker):
          primary nav is hidden below xl, so the main sections stay
          visible and one tap away on every other page. On the
          assignments hub/studio the whole header is non-sticky below
          xl (see isAssignmentsRoute), so this strip scrolls away
          instead of forming a triple-decker sticky header. */}
      {(
      <nav className="block xl:hidden border-t border-slate-200/80 bg-white" aria-label="Quick Navigation">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-1.5 sm:gap-2">
          {quickLinks.map((link) => {
            const active =
              currentPage === link.id ||
              (link.id === 'prep-hub' && currentPage === 'midterm-doc') ||
              (link.id === 'study-guides' && currentPage === 'study-guide') ||
              (link.id === 'courses' && currentPage === 'course') ||
              (link.id === 'assignments' && currentPage === 'assignment-studio') ||
              (link.id === 'blog' && currentPage === 'assignment-2-guide');
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(link.id, e)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex flex-1 items-center justify-center min-h-[44px] px-2 sm:px-4 rounded-full border text-[13px] whitespace-nowrap transition-colors shadow-xs ${
                  active
                    ? 'bg-blue-50 text-blue-800 border-blue-200 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 font-medium hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>
      </nav>
      )}

      {/* Smooth Scroll Reading Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full bg-gradient-to-r from-blue-700 via-sky-500 to-amber-500 origin-left"
        aria-hidden="true"
      />

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 xl:hidden flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Drawer"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="relative w-[92vw] max-w-sm bg-white h-[100dvh] shadow-2xl flex flex-col z-10 border-l border-slate-200"
            >
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <MihoraLogo variant={isDark ? 'white' : 'dark'} size="sm" />
                <motion.button
                  whileTap={{ scale: 0.9, rotate: 90 }}
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                <div className="space-y-1">
                  <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 px-2 pb-1">
                    Study Archive
                  </div>

                  <a
                    href="/"
                    onClick={(e) => handleNavClick('home', e)}
                    aria-current={(currentPage === 'home') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                      currentPage === 'home' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Search className="w-4 h-4 text-slate-500" />
                      <span>Library</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">{UNIQUE_RESOURCES_FALLBACK.toLocaleString()}</span>
                  </a>

                  <a
                    href="/courses/"
                    onClick={(e) => handleNavClick('courses', e)}
                    aria-current={(currentPage === 'courses' || currentPage === 'course') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                      (currentPage === 'courses' || currentPage === 'course') ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-slate-500" />
                      <span>Courses</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">{coursesData.length}</span>
                  </a>

                  <a
                    href="/prep-hub/"
                    onClick={(e) => handleNavClick('prep-hub', e)}
                    aria-current={(currentPage === 'prep-hub' || currentPage === 'midterm-doc') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                      currentPage === 'prep-hub' || currentPage === 'midterm-doc'
                        ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <GraduationCap className="w-4 h-4 text-blue-700" />
                      <span>Prep Hub</span>
                    </span>
                    <span className="text-xs font-mono text-blue-700 tabular-nums">{MIDTERM_PREP_PACK_COUNT.toLocaleString()} Packs</span>
                  </a>

                  <a
                    href="/assignments/"
                    onClick={(e) => handleNavClick('assignments', e)}
                    aria-current={(currentPage === 'assignments' || currentPage === 'assignment-studio') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                      currentPage === 'assignments' || currentPage === 'assignment-studio'
                        ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-emerald-700" />
                      <span>Assignments</span>
                    </span>
                  </a>

                  <a
                    href="/blog/"
                    onClick={(e) => handleNavClick('blog', e)}
                    aria-current={(currentPage === 'blog' || currentPage === 'assignment-2-guide') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                      currentPage === 'blog' || currentPage === 'assignment-2-guide'
                        ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-blue-700" />
                      <span>Blog</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500">Guides</span>
                  </a>

                  <a
                    href="/study-guides/"
                    onClick={(e) => handleNavClick('study-guides', e)}
                    aria-current={(currentPage === 'study-guides' || currentPage === 'study-guide') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                      currentPage === 'study-guides' || currentPage === 'study-guide'
                        ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-blue-700" />
                      <span>Study Guides</span>
                    </span>
                  </a>


                  <a
                    href="/subjective/"
                    onClick={(e) => handleNavClick('subjective', e)}
                    aria-current={(currentPage === 'subjective') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                      currentPage === 'subjective' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Flame className="w-4 h-4 text-amber-600" />
                      <span>Subjective</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {TOTAL_SUB_QS} Qs
                    </span>
                  </a>

                  <a
                    href="/subjective-bank/"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors text-slate-700 hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-amber-700" />
                      <span>Subjective Bank</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      48,724 Qs
                    </span>
                  </a>

                  <a
                    href="/midterm-reviews/"
                    onClick={(e) => handleNavClick('midterm-reviews', e)}
                    aria-current={(currentPage === 'midterm-reviews') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                      currentPage === 'midterm-reviews' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <MessageSquareQuote className="w-4 h-4 text-amber-600" />
                      <span>Current Reviews</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">{reviewsTotal.toLocaleString()} reviews</span>
                  </a>

                  <a
                    href="/handbook/"
                    onClick={(e) => handleNavClick('handbook', e)}
                    aria-current={(currentPage === 'handbook') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                      currentPage === 'handbook' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <BookMarked className="w-4 h-4 text-blue-700" />
                      <span>Handbook</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500">VU Rules &amp; FAQs</span>
                  </a>

                  <a
                    href="/mcqs/"
                    onClick={(e) => handleNavClick('mcqs', e)}
                    aria-current={(currentPage === 'mcqs') ? 'page' : undefined}
                    title="Practice all subject MCQs — 269,224 questions, 435 subjects, Demo Exam"
                    className="btn-shimmer w-full min-h-[52px] px-3 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-all bg-gradient-to-r from-blue-700 via-indigo-600 to-amber-500 text-white shadow-[0_8px_24px_-6px_rgba(37,99,235,0.7)] ring-2 ring-amber-300/70 motion-safe:animate-pulse"
                  >
                    <span className="flex items-center gap-3">
                      <ListChecks className="w-5 h-5 text-white" />
                      <span>🎯 Practice All Subject MCQs</span>
                    </span>
                    <span className="text-xs font-mono text-white/95 tabular-nums">
                      {DEMO_EXAM_QUESTION_COUNT_TOTAL.toLocaleString()} Qs
                    </span>
                  </a>
                </div>

                <div className="space-y-1 pt-4 border-t border-slate-200">
                  <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 px-2 pb-1">
                    Tools &amp; Guides
                  </div>

                  <a
                    href="/simulator/"
                    onClick={(e) => handleNavClick('simulator', e)}
                    aria-current={(currentPage === 'simulator') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${
                      currentPage === 'simulator' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Calculator className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>Passing Marks Simulator</span>
                  </a>

                  <a
                    href="/gpa-calculator/"
                    onClick={(e) => handleNavClick('gpa-calculator', e)}
                    aria-current={(currentPage === 'gpa-calculator') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${
                      currentPage === 'gpa-calculator' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Award className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>VU GPA &amp; CGPA Calculator</span>
                  </a>

                  <a
                    href="/datesheet-guide/"
                    onClick={(e) => handleNavClick('datesheet-guide', e)}
                    aria-current={(currentPage === 'datesheet-guide') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${
                      currentPage === 'datesheet-guide' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>Datesheet Maker Guide</span>
                  </a>

                  <a
                    href="/cs619-guide/"
                    onClick={(e) => handleNavClick('cs619-guide', e)}
                    aria-current={(currentPage === 'cs619-guide') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${
                      currentPage === 'cs619-guide' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <FolderGit2 className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>CS619 FYP Capstone Hub</span>
                  </a>

                  <a
                    href="/past-papers/"
                    onClick={(e) => handleNavClick('past-papers', e)}
                    aria-current={(currentPage === 'past-papers') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-3 ${
                      currentPage === 'past-papers' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Files className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>Solved Past Papers</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500">Moaaz &amp; Waqar</span>
                  </a>

                  <a
                    href="/student-offers/"
                    onClick={(e) => handleNavClick('student-offers', e)}
                    aria-current={(currentPage === 'student-offers') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-3 ${
                      currentPage === 'student-offers' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <BadgePercent className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>Student Offers</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">589 offers</span>
                  </a>
                </div>

                <div className="space-y-1 pt-4 border-t border-slate-200">
                  <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 px-2 pb-1">
                    Portal &amp; Trust
                  </div>

                  <a
                    href="/security/"
                    onClick={(e) => handleNavClick('security', e)}
                    aria-current={(currentPage === 'security') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${
                      currentPage === 'security' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>Privacy &amp; Trust Guarantee</span>
                  </a>

                  <a
                    href="/about/"
                    onClick={(e) => handleNavClick('about', e)}
                    aria-current={(currentPage === 'about') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${
                      currentPage === 'about' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>About MIHORA VU Study</span>
                  </a>

                  <a
                    href="/sitemap/"
                    onClick={(e) => handleNavClick('sitemap', e)}
                    aria-current={(currentPage === 'sitemap') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${
                      currentPage === 'sitemap' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Network className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>Curriculum Directory</span>
                  </a>

                  <a
                    href="/disclaimer/"
                    onClick={(e) => handleNavClick('disclaimer', e)}
                    aria-current={(currentPage === 'disclaimer') ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${
                      currentPage === 'disclaimer' ? 'bg-blue-50 text-blue-800 font-semibold shadow-[inset_3px_0_0_#1D4ED8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <HelpCircle className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>Academic Disclaimer</span>
                  </a>
                </div>
              </div>

              <div className="p-4 border-t border-slate-200 text-center">
                <p className="text-xs text-slate-500">
                  MIHORA TECH © 2026 · Free Academic Archive
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};
