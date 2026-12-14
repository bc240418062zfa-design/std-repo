import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../utils/theme';

/**
 * Premium animated theme toggle — a sun/moon pill in the header.
 *
 * Light: sky → amber gradient track, sun in the knob. Dark: deep
 * ink-navy track with twinkling stars, moon in the knob, warm amber
 * glow. The knob slides on a spring; the icons cross-fade + rotate.
 * 44px tall so the tap target is thumb-friendly on phones; the same
 * instance is visible on desktop and mobile (it lives in Navbar
 * Zone 3, which never collapses). Choice persists in localStorage
 * and the <head> init script applies it before first paint.
 */
export const ThemeToggle: React.FC = () => {
  const [theme, toggle] = useTheme();
  const isDark = theme === 'dark';
  // Narrower track on phones (64px vs 76px) frees header room; the
  // knob travel shrinks with it (64-44=20px vs 76-44=32px).
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsPhone(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="theme-toggle group relative h-11 w-[56px] min-[380px]:w-[64px] sm:w-[76px] shrink-0 cursor-pointer rounded-full border border-amber-200/80 bg-gradient-to-r from-sky-200 via-amber-100 to-amber-200 shadow-[inset_0_1px_2px_rgba(255,255,255,0.7),0_2px_8px_-2px_rgba(217,119,6,0.35)] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:border-slate-700 dark:from-[#0B1526] dark:via-[#101E33] dark:to-[#1B2C47] dark:shadow-[inset_0_1px_2px_rgba(148,163,184,0.25),0_0_22px_rgba(251,191,36,0.28)]"
    >
      {/* Stars — dark mode only, twinkling */}
      <span aria-hidden="true" className="theme-toggle-stars">
        <span style={{ top: '7px', left: '12px', animationDelay: '0s' }} />
        <span style={{ top: '22px', left: '20px', animationDelay: '0.7s' }} />
        <span style={{ top: '12px', left: '28px', animationDelay: '1.3s' }} />
      </span>

      {/* Sliding knob with sun / moon */}
      <motion.span
        animate={{ x: isDark ? (isPhone ? 20 : 32) : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className="absolute left-1 top-1/2 -mt-[18px] flex h-9 w-9 items-center justify-center rounded-full bg-white text-amber-500 shadow-[0_2px_6px_rgba(15,23,42,0.25)] ring-1 ring-amber-200/70 transition-colors duration-300 dark:bg-[#0F1B2E] dark:text-amber-300 dark:ring-amber-400/50 dark:shadow-[0_0_12px_rgba(251,191,36,0.45)]"
      >
        <Sun
          aria-hidden="true"
          className={`theme-toggle-icon theme-toggle-sun w-5 h-5 ${isDark ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'}`}
        />
        <Moon
          aria-hidden="true"
          className={`theme-toggle-icon theme-toggle-moon absolute w-5 h-5 ${isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'}`}
        />
      </motion.span>

      {/* Screen-reader-only label for the current state */}
      <span className="sr-only">{isDark ? 'Dark mode on' : 'Light mode on'}</span>
    </button>
  );
};
