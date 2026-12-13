import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  RotateCcw, 
  BookOpen, 
  HelpCircle, 
  ShieldCheck,
  GraduationCap,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ScrollReveal, AnimatedButton, SpotlightCard, EASE_OUT_EXPO } from '../components/MotionPrimitives';
import { CelestialOrbitalRings, CelestialDivider } from '../components/CelestialBackdrop';

interface SemesterCourse {
  id: string;
  name: string;
  creditHours: number;
  grade: string;
}

const VU_GRADE_POINTS: Record<string, { points: number; label: string; marksRange: string }> = {
  'A': { points: 4.00, label: 'A (Outstanding)', marksRange: '85% – 100%' },
  'A-': { points: 3.66, label: 'A- (Excellent)', marksRange: '80% – 84%' },
  'B+': { points: 3.33, label: 'B+ (Very Good)', marksRange: '75% – 79%' },
  'B': { points: 3.00, label: 'B (Good)', marksRange: '71% – 74%' },
  'B-': { points: 2.66, label: 'B- (Above Average)', marksRange: '68% – 70%' },
  'C': { points: 2.00, label: 'C (Average / Pass)', marksRange: '61% – 67%' },
  'D': { points: 1.00, label: 'D (Marginal Pass)', marksRange: '50% – 60%' },
  'F': { points: 0.00, label: 'F (Fail)', marksRange: 'Below 50%' }
};

interface VUGPACalculatorPageProps {
  onNavigateHome?: () => void;
  onSelectCourse?: (code: string) => void;
}

export const VUGPACalculatorPage: React.FC<VUGPACalculatorPageProps> = ({ onSelectCourse }) => {
  // Semester Calculator State
  const [courses, setCourses] = useState<SemesterCourse[]>([
    { id: '1', name: '', creditHours: 3, grade: '' }
  ]);

  // Cumulative CGPA Forecaster State
  const [prevCgpa, setPrevCgpa] = useState<number | ''>('');
  const [prevCreditHours, setPrevCreditHours] = useState<number | ''>('');

  // Calculations
  const semesterStats = useMemo(() => {
    let totalCredits = 0;
    let totalGradePoints = 0;

    courses.forEach(c => {
      const g = VU_GRADE_POINTS[c.grade];
      if (g && c.creditHours > 0) {
        totalCredits += c.creditHours;
        totalGradePoints += g.points * c.creditHours;
      }
    });

    const gpa = totalCredits > 0 ? totalGradePoints / totalCredits : 0;
    return {
      totalCredits,
      totalGradePoints,
      gpa: Math.round(gpa * 100) / 100
    };
  }, [courses]);

  // Combined Cumulative CGPA
  const cumulativeStats = useMemo(() => {
    const prevCgpaNum = prevCgpa === '' ? 0 : prevCgpa;
    const prevCreditsNum = prevCreditHours === '' ? 0 : prevCreditHours;
    const prevWeighted = prevCgpaNum * prevCreditsNum;
    const newWeighted = semesterStats.totalGradePoints;
    const combinedCredits = prevCreditsNum + semesterStats.totalCredits;

    const newCgpa = combinedCredits > 0 ? (prevWeighted + newWeighted) / combinedCredits : 0;
    return {
      combinedCredits,
      newCgpa: Math.round(newCgpa * 100) / 100,
      diff: Math.round((newCgpa - prevCgpaNum) * 100) / 100
    };
  }, [prevCgpa, prevCreditHours, semesterStats]);

  const addCourse = () => {
    setCourses([
      ...courses,
      { id: Date.now().toString(), name: '', creditHours: 3, grade: '' }
    ]);
  };

  const removeCourse = (id: string) => {
    if (courses.length <= 1) return;
    setCourses(courses.filter(c => c.id !== id));
  };

  const updateCourse = (id: string, field: keyof SemesterCourse, value: any) => {
    setCourses(courses.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const resetToDefault = () => {
    setCourses([{ id: '1', name: '', creditHours: 3, grade: '' }]);
    setPrevCgpa('');
    setPrevCreditHours('');
  };

  const loadExample = () => {
    setCourses([
      { id: '1', name: 'CS101', creditHours: 3, grade: 'A' },
      { id: '2', name: 'MTH101', creditHours: 3, grade: 'B+' },
      { id: '3', name: 'ENG101', creditHours: 3, grade: 'A-' },
      { id: '4', name: 'PAK301', creditHours: 2, grade: 'B' },
      { id: '5', name: 'ISL202', creditHours: 1, grade: 'A' }
    ]);
    setPrevCgpa(3.15);
    setPrevCreditHours(36);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Hero Header */}
      <ScrollReveal className="relative overflow-hidden rounded-2xl bg-[#0D1B2A] text-white p-6 sm:p-10 border border-white/10 shadow-xl">
        <CelestialOrbitalRings compact />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-mono font-semibold uppercase tracking-wider">
            <Calculator className="w-3.5 h-3.5" />
            <span>OFFICIAL 4.0 SCALE · HEC &amp; VU GRADING SCHEME</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            VU GPA &amp; CGPA Calculator &amp; Academic Forecaster
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Calculate your semester GPA, forecast your cumulative CGPA, check academic probation thresholds, and simulate grade improvements under the official Virtual University 4.0 grading scale.
          </p>
        </div>
      </ScrollReveal>

      {/* Main Grid: Interactive Calculator + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col (8 cols): Semester Calculator Tool */}
        <div className="lg:col-span-8 space-y-6">
          <ScrollReveal delay={0.05} className="bg-white rounded-2xl border border-[#E5E0D5] p-6 space-y-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D5] pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-700" />
                  Semester Courses &amp; Grade Points
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Enter your enrolled courses, credit hours, and expected letter grades.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={loadExample}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg border border-[#DDD6C8] text-slate-700 hover:text-slate-900 hover:bg-[#FAF8F4] text-xs font-medium transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Load example
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={resetToDefault}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg border border-[#DDD6C8] text-slate-700 hover:text-slate-900 hover:bg-[#FAF8F4] text-xs font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </motion.button>
                <AnimatedButton
                  type="button"
                  shimmer={false}
                  onClick={addCourse}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg bg-[#0D1B2A] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Course
                </AnimatedButton>
              </div>
            </div>

            {/* Courses Table */}
            <div className="space-y-3">
              <div className="hidden sm:grid grid-cols-12 gap-3 px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <div className="col-span-5">Course Code / Name</div>
                <div className="col-span-3">Credit Hours</div>
                <div className="col-span-3">Expected Grade</div>
                <div className="col-span-1 text-center">Action</div>
              </div>

              <AnimatePresence initial={false}>
                {courses.map((course) => {
                  return (
                    <motion.div
                      key={course.id}
                      layout
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -24, scale: 0.96 }}
                      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-xl surface-frosted border border-slate-200/80 hover:border-blue-300 transition-colors"
                    >
                      <div className="sm:col-span-5">
                        <label className="sm:hidden block text-[12px] font-semibold text-slate-500 mb-1">
                          Course Code
                        </label>
                        <input
                          type="text"
                          value={course.name}
                          onChange={(e) => updateCourse(course.id, 'name', e.target.value.toUpperCase())}
                          placeholder="e.g. CS101"
                          className="celestial-input w-full px-3 min-h-[44px] rounded-lg text-slate-900 font-mono font-semibold text-base sm:text-sm"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="sm:hidden block text-[12px] font-semibold text-slate-500 mb-1">
                          Credit Hours
                        </label>
                        <select
                          value={course.creditHours}
                          onChange={(e) => updateCourse(course.id, 'creditHours', parseInt(e.target.value, 10))}
                          className="celestial-input w-full px-3 min-h-[44px] rounded-lg text-slate-900 font-semibold text-base sm:text-sm cursor-pointer"
                        >
                          <option value={1}>1 Credit Hour</option>
                          <option value={2}>2 Credit Hours</option>
                          <option value={3}>3 Credit Hours</option>
                          <option value={4}>4 Credit Hours</option>
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <label className="sm:hidden block text-[12px] font-semibold text-slate-500 mb-1">
                          Grade Point
                        </label>
                        <select
                          value={course.grade}
                          onChange={(e) => updateCourse(course.id, 'grade', e.target.value)}
                          className="celestial-input w-full px-3 min-h-[44px] rounded-lg text-slate-900 font-bold text-base sm:text-sm cursor-pointer"
                        >
                          <option value="">Select grade</option>
                          {Object.entries(VU_GRADE_POINTS).map(([code, meta]) => (
                            <option key={code} value={code}>
                              {code} ({meta.points.toFixed(2)}) – {meta.marksRange}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-1 flex items-center justify-center">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.85 }}
                          onClick={() => removeCourse(course.id)}
                          disabled={courses.length <= 1}
                          aria-label={`Remove course ${course.name || ''}`.trim()}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-slate-400 hover:text-rose-600 disabled:opacity-30 disabled:hover:text-slate-400 rounded-lg transition-colors cursor-pointer"
                          title="Remove Course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Quick Summary Bar */}
            <div className="pt-4 border-t border-[#E5E0D5] flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-slate-600">
                Total Semester Credits: <strong className="text-slate-900 tabular-nums font-mono">{semesterStats.totalCredits} Cr. Hrs</strong>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-600 uppercase">Calculated Semester GPA:</span>
                <motion.span
                  key={semesterStats.gpa.toFixed(2)}
                  initial={{ scale: 0.88, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="text-2xl font-black text-blue-700 font-mono tabular-nums"
                >
                  {semesterStats.gpa.toFixed(2)}
                </motion.span>
                <span className="text-xs text-slate-500 font-mono">/ 4.00</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Cumulative CGPA Forecaster Card */}
          <ScrollReveal delay={0.08} className="bg-white rounded-2xl border border-[#E5E0D5] p-6 space-y-5 shadow-xs">
            <div className="flex items-center gap-2 border-b border-slate-200/70 pb-3">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Cumulative CGPA Forecaster &amp; Academic Projection
                </h3>
                <p className="text-xs text-slate-500">
                  Input your existing transcript record to see how this semester shifts your overall degree CGPA.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Previous Cumulative CGPA (up to last semester)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4.00"
                  value={prevCgpa}
                  placeholder="e.g. 3.15"
                  onChange={(e) => setPrevCgpa(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
                  className="celestial-input w-full px-3 min-h-[44px] rounded-xl text-slate-900 font-bold font-mono text-base sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Total Completed Credit Hours Prior to this Semester
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="140"
                  value={prevCreditHours}
                  placeholder="e.g. 36"
                  onChange={(e) => setPrevCreditHours(e.target.value === '' ? '' : parseInt(e.target.value, 10) || 0)}
                  className="celestial-input w-full px-3 min-h-[44px] rounded-xl text-slate-900 font-bold font-mono text-base sm:text-sm"
                />
              </div>
            </div>

            {/* Projected Result Callout */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50/90 via-white/95 to-sky-50/80 border border-emerald-200/80 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
              <div>
                <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                  New Projected Degree CGPA
                </div>
                <div className="text-xs text-emerald-700 mt-0.5">
                  Based on {cumulativeStats.combinedCredits} Total Completed Credits
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <motion.span
                  key={cumulativeStats.newCgpa.toFixed(2)}
                  initial={{ scale: 0.9, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="text-3xl font-black text-emerald-700 font-mono tabular-nums"
                >
                  {cumulativeStats.newCgpa.toFixed(2)}
                </motion.span>
                <span className="text-xs font-semibold text-emerald-600 font-mono tabular-nums">
                  ({cumulativeStats.diff >= 0 ? `+${cumulativeStats.diff.toFixed(2)}` : `${cumulativeStats.diff.toFixed(2)}`})
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Right Col (4 cols): Official VU Grading Scale & Rules Reference */}
        <ScrollReveal direction="left" delay={0.1} className="lg:col-span-4 space-y-6">
          {/* Grading Scale Table */}
          <div className="bg-white rounded-2xl border border-[#E5E0D5] p-5 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-700" />
              Official VU Grading Scale
            </h3>
            
            <div className="divide-y divide-[#E5E0D5] text-xs">
              {Object.entries(VU_GRADE_POINTS).map(([grade, info]) => (
                <div key={grade} className="py-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 w-7">{grade}</span>
                    <span className="text-slate-600">{info.marksRange}</span>
                  </div>
                  <span className="font-mono font-bold text-[#0D1B2A] bg-[#F3EFE6] border border-[#DDD6C8] px-2 py-0.5 rounded-md tabular-nums">
                    {info.points.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Academic Probation Alert Box */}
          <div className="bg-[#F3EFE6] rounded-2xl border border-[#DDD6C8] p-5 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              VU Academic Probation Rules
            </div>
            <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
              <li><strong>1st Semester:</strong> Must maintain CGPA &gt;= <strong>1.75</strong> to avoid probation.</li>
              <li><strong>2nd &amp; Subsequent Semesters:</strong> Must maintain CGPA &gt;= <strong>2.00</strong>.</li>
              <li><strong>Consecutive Probations:</strong> 3 consecutive academic probations will result in degree dismissal.</li>
            </ul>
          </div>

          {/* Course Repeat Quick Link */}
          <div className="relative overflow-hidden bg-[#0D1B2A] text-white rounded-2xl p-5 space-y-3 border border-white/10 shadow-md">
            <div className="relative z-10 text-sm font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              Course Repeat Policy
            </div>
            <p className="relative z-10 text-xs text-slate-300 leading-relaxed">
              Students can repeat any course with a grade of <strong>D</strong> or <strong>F</strong> to improve their CGPA. When repeated, the higher/latest grade points replace the previous grade in CGPA calculation.
            </p>
          </div>
        </ScrollReveal>
      </div>

      <CelestialDivider />

      {/* Comprehensive Academic Guide & Documentation Section */}
      <ScrollReveal className="bg-white rounded-2xl border border-[#E5E0D5] p-6 sm:p-10 space-y-8 shadow-xs">
        <div className="max-w-3xl space-y-3">
          <h2 className="text-2xl font-black text-slate-900">
            How GPA and CGPA Are Calculated at Virtual University of Pakistan
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Detailed breakdown of HEC standards, credit hour weighting, semester aggregate determination, and transcript evaluation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-slate-600 leading-relaxed">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-700" />
              1. Semester GPA (Grade Point Average) Formula
            </h3>
            <p>
              GPA measures academic performance in a single semester. For each course, its credit hours are multiplied by the grade point earned. The sum of these quality points is then divided by the total number of credit hours attempted during that semester.
            </p>
            <div className="p-3.5 bg-[#0D1B2A] text-amber-200 rounded-xl font-mono text-xs border border-white/10">
              GPA = &sum;(Course Credit Hours &times; Grade Points) / Total Semester Credit Hours
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-700" />
              2. Cumulative CGPA Calculation
            </h3>
            <p>
              CGPA reflects cumulative academic performance across all completed semesters. It is calculated by dividing the sum of all quality points earned across all semesters by the total number of credit hours completed up to that point.
            </p>
            <div className="p-3.5 bg-[#0D1B2A] text-emerald-200 rounded-xl font-mono text-xs border border-white/10">
              CGPA = &sum;(All Quality Points Earned) / Total Completed Degree Credit Hours
            </div>
          </div>
        </div>

        {/* High Frequency Questions */}
        <div className="pt-6 border-t border-[#E5E0D5] space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            Frequently Asked Questions on VU GPA &amp; Degree Completion
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SpotlightCard className="bg-[#FAF8F4] p-5 rounded-2xl border border-[#E5E0D5] space-y-2">
              <h4 className="font-bold text-slate-900 text-sm">
                What is the minimum CGPA required to graduate from Virtual University?
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                For 4-year BS and 2-year ADP programs, the minimum cumulative CGPA required for degree award is <strong>2.00 out of 4.00</strong>. For MS/MPhil programs, the required threshold is 2.50.
              </p>
            </SpotlightCard>

            <SpotlightCard className="bg-[#FAF8F4] p-5 rounded-2xl border border-[#E5E0D5] space-y-2">
              <h4 className="font-bold text-slate-900 text-sm">
                Does an 'F' grade count towards CGPA calculation?
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Yes, an 'F' grade carries 0.00 grade points while the course's credit hours are included in the divisor, which significantly pulls down your CGPA until the course is successfully repeated and cleared.
              </p>
            </SpotlightCard>
          </div>
        </div>
      </ScrollReveal>

      {/* Next steps */}
      <nav aria-label="Next steps" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">Next steps:</span>
        <a href="/handbook" className="inline-flex items-center px-4 min-h-[44px] rounded-xl bg-white border border-[#DDD6C8] hover:border-blue-700 text-slate-800 text-xs font-bold transition-colors">VU Student Handbook</a>
        <a href="/simulator" className="inline-flex items-center px-4 min-h-[44px] rounded-xl bg-white border border-[#DDD6C8] hover:border-blue-700 text-slate-800 text-xs font-bold transition-colors">Passing Simulator</a>
        <a href="/courses" className="inline-flex items-center px-4 min-h-[44px] rounded-xl bg-white border border-[#DDD6C8] hover:border-blue-700 text-slate-800 text-xs font-bold transition-colors">All Courses</a>
      </nav>
    </div>
  );
};
