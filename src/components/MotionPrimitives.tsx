import React, { useRef, useState, useEffect } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionTemplate,
  AnimatePresence,
  HTMLMotionProps
} from 'motion/react';
import { ArrowUp } from 'lucide-react';

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface ScrollRevealProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.75,
  distance = 40,
  className = ''
}) => {
  const getInitial = () => {
    switch (direction) {
      case 'up':
        return { opacity: 0, y: distance };
      case 'down':
        return { opacity: 0, y: -distance };
      case 'left':
        return { opacity: 0, x: distance };
      case 'right':
        return { opacity: 0, x: -distance };
      case 'scale':
        return { opacity: 0, scale: 0.94, y: 12 };
      default:
        return { opacity: 0 };
    }
  };

  return (
    <motion.div
      initial={getInitial()}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}

export const StaggerGrid: React.FC<StaggerGridProps> = ({
  children,
  className = '',
  stagger = 0.09
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: 0.03
          }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = ''
}) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 34, scale: 0.965 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.65, ease: EASE_OUT_EXPO }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  onClick?: (e: React.MouseEvent) => void;
  hoverLift?: number;
  /** When given, the card renders as a real <a href> (keyboard-focusable,
      open-in-new-tab works); onClick still runs on a plain left click. */
  href?: string;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(37, 99, 235, 0.10)',
  onClick,
  hoverLift = -5,
  href
}) => {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handlePointerLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (href) {
      // Modified / middle click: let the browser open a new tab and do
      // not navigate the current page via onClick.
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (onClick) e.preventDefault();
    }
    onClick?.(e);
  };

  const background = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;

  const content = (
    <>
      <motion.div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
        style={{ background }}
        aria-hidden="true"
      />
      <div className="relative z-10 h-full flex flex-col justify-between">
        {children}
      </div>
    </>
  );

  const sharedClassName = `celestial-top-glint relative overflow-hidden ${href ? 'block focus-visible:ring-2 focus-visible:ring-blue-600' : ''} ${className}`;

  if (href) {
    return (
      <motion.a
        href={href}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        whileHover={{ y: hoverLift }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
        className={sharedClassName}
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      whileHover={{ y: hoverLift }}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
      className={sharedClassName}
    >
      {content}
    </motion.div>
  );
};

interface AnimatedButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
  magnetic?: boolean;
  shimmer?: boolean;
  className?: string;
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  children,
  magnetic = false,
  shimmer = true,
  className = '',
  onPointerMove,
  onPointerLeave,
  ...props
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 24 });
  const springY = useSpring(y, { stiffness: 320, damping: 24 });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (magnetic) {
      const rect = e.currentTarget.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.16;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.16;
      x.set(Math.max(-6, Math.min(6, dx)));
      y.set(Math.max(-5, Math.min(5, dy)));
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (magnetic) {
      x.set(0);
      y.set(0);
    }
    onPointerLeave?.(e);
  };

  return (
    <motion.button
      style={magnetic ? { x: springX, y: springY } : undefined}
      whileHover={{ y: -2, scale: 1.015 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`${shimmer ? 'btn-shimmer' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

interface AnimatedCounterProps {
  value: number;
  /**
   * Count-up duration in ms (default 1100). Safety contract (14 Dec
   * 2026 upscale): the EXACT value renders first (prerender / no-JS /
   * reduced-motion always exact); the count-up runs once when the
   * counter scrolls into view and always lands on the exact value —
   * cleanup and completion both set the final figure, so no
   * interrupted state can stick on a wrong number. Screen readers
   * get the exact value via aria-label throughout.
   */
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 1100,
  suffix = '',
  prefix = '',
  className = ''
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const played = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || played.current) return;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || played.current) return;
        played.current = true;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 4);
          setDisplay(t >= 1 ? value : Math.round(value * eased));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      setDisplay(value);
    };
  }, [value, duration]);

  return (
    <span
      ref={ref}
      className={`up-counter tabular-nums ${className}`}
      aria-label={`${prefix}${value.toLocaleString()}${suffix}`}
    >
      <span aria-hidden="true">
        {prefix}
        {display.toLocaleString()}
        {suffix}
      </span>
    </span>
  );
};

/**
 * Scroll-reveal engine (14 Dec 2026 upscale): observes every
 * [data-reveal] / [data-reveal-stagger] element, adds .rv-init then
 * .rv-in on first intersection. MutationObserver catches SPA route
 * changes. No-JS / prerender: elements stay fully visible (the init
 * class is only ever added by this hook). Reduced-motion: reveals
 * instantly with no transform (CSS guard + early return here).
 */
export const useScrollReveal = () => {
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('rv-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px 0px -4% 0px' }
    );
    const scan = () => {
      document
        .querySelectorAll('[data-reveal]:not(.rv-init), [data-reveal-stagger]:not(.rv-init)')
        .forEach((el) => {
          el.classList.add('rv-init');
          const dir = el.getAttribute('data-reveal');
          if (dir === 'left' || dir === 'right' || dir === 'scale') el.classList.add(`rv-${dir}`);
          if (reduced) el.classList.add('rv-in');
          else io.observe(el);
        });
    };
    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
};

interface ParallaxLayerProps {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}

export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  offset = 30,
  className = ''
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
};

interface MarqueeItem {
  code: string;
  label: string;
  hint: string;
}

interface CourseMarqueeProps {
  items: MarqueeItem[];
  onSelectCourse: (code: string) => void;
}

export const CourseMarquee: React.FC<CourseMarqueeProps> = ({ items, onSelectCourse }) => {
  const doubled = [...items, ...items];

  return (
    <div className="marquee-wrapper relative overflow-hidden py-3 border-y border-slate-200/85 bg-white dark:bg-[#070D1A] dark:border-slate-800 select-none">
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-[#F7F9FC] via-[#F7F9FC]/80 dark:from-[#070D1A] dark:via-[#070D1A]/80 to-transparent z-10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-[#F7F9FC] via-[#F7F9FC]/80 dark:from-[#070D1A] dark:via-[#070D1A]/80 to-transparent z-10"
        aria-hidden="true"
      />

      <div className="animate-marquee flex items-center gap-3">
        {doubled.map((item, idx) => (
          <motion.button
            key={`${item.code}-${idx}`}
            type="button"
            whileHover={{ y: -2, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onSelectCourse(item.code)}
            className="inline-flex items-center gap-2 sm:gap-2.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg bg-white hover:bg-blue-50/70 border border-slate-200/90 hover:border-blue-400/70 text-xs transition-all cursor-pointer shrink-0 shadow-[0_2px_8px_-3px_rgba(15,23,42,0.06)] hover:shadow-[0_6px_16px_-4px_rgba(37,99,235,0.14)] min-h-[44px]"
          >
            <span className="font-mono font-bold text-blue-700">{item.code}</span>
            <span className="text-slate-700 font-medium whitespace-nowrap">{item.label}</span>
            <span className="hidden sm:inline text-slate-500 font-mono text-xs whitespace-nowrap">· {item.hint}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

interface FloatingScrollTopProps {
  liftForBar?: boolean;
}

export const FloatingScrollTop: React.FC<FloatingScrollTopProps> = ({ liftForBar = false }) => {
  const { scrollY, scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  // MultiDownloadBar is taller on phones (stacked), so lift further.
  const [liftY, setLiftY] = useState(-74);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setLiftY(mq.matches ? -142 : -74);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    // Hide near the page bottom so the button never covers footer text
    // ("study.mihora.tech · www.mihora.tech") or card corners.
    const update = (latest: number) => {
      const nearBottom =
        latest + window.innerHeight >= document.documentElement.scrollHeight - 240;
      setVisible(latest > 360 && !nearBottom);
    };
    const onResize = () => update(window.scrollY);
    const unsubscribe = scrollY.on('change', update);
    update(window.scrollY);
    window.addEventListener('resize', onResize);
    return () => {
      unsubscribe();
      window.removeEventListener('resize', onResize);
    };
  }, [scrollY]);

  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = useTransform(smoothProgress, [0, 1], [circumference, 0]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.75, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: liftForBar ? liftY : 0 }}
          exit={{ opacity: 0, scale: 0.75, y: 16 }}
          whileHover={{ scale: 1.08, y: liftForBar ? liftY - 3 : -3 }}
          whileTap={{ scale: 0.93 }}
          transition={{ type: 'spring', stiffness: 360, damping: 25 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          title="Back to top"
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-5 sm:right-5 z-30 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#060D1F]/95 hover:bg-blue-700 text-white shadow-[0_10px_30px_-6px_rgba(37,99,235,0.45)] border border-sky-400/25 backdrop-blur-md flex items-center justify-center cursor-pointer transition-colors"
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            className="absolute inset-0 -rotate-90 pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="rgba(148,163,184,0.22)"
              strokeWidth="2.5"
            />
            <motion.circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              style={{ strokeDashoffset }}
            />
          </svg>
          <ArrowUp className="w-4 h-4 relative z-10" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};

/**
 * SmoothScroll — Lenis (darkroomengineering/lenis, MIT, ~17.8k stars,
 * ~3-4 kB gz, zero deps) driving buttery inertial scrolling, paired
 * with Motion (motiondivision/motion, MIT, ~36.4k stars) reveals.
 * Guards: prefers-reduced-motion = native scroll untouched; touch
 * devices keep native momentum (Lenis smoothTouch off by default);
 * disabled inside the demo exam room via `enabled={false}`; anchor
 * clicks glide with header offset; nested scrollers opt out with
 * data-lenis-prevent. Cleanup destroys the instance fully.
 */
export const SmoothScroll: React.FC<{ enabled?: boolean }> = ({ enabled = true }) => {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Lenis loads as its own chunk after mount — smooth scroll must not
    // weigh down the first paint (audit 25 Dec 2026).
    let raf = 0;
    let lenis: { raf: (time: number) => void; destroy: () => void } | null = null;
    let cancelled = false;
    import('lenis')
      .then(({ default: Lenis }) => {
        if (cancelled) return;
        lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, anchors: { offset: -92 } });
        const loop = (time: number) => { lenis?.raf(time); raf = requestAnimationFrame(loop); };
        raf = requestAnimationFrame(loop);
      })
      .catch(() => {
        // Native scroll stays — never break the page for an enhancement.
      });
    return () => { cancelled = true; cancelAnimationFrame(raf); lenis?.destroy(); };
  }, [enabled]);
  return null;
};

/** Slim gradient scroll-progress bar (Motion useScroll + spring). */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[90] bg-gradient-to-r from-sky-400 via-blue-600 to-amber-400 pointer-events-none"
    />
  );
};
