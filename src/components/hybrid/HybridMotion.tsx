import { useEffect } from 'react';

/**
 * Hybrid motion engine — one shared rAF loop per page (theme 62 law).
 * Drives the scroll-scrubbed values both themes share: the great-circle
 * route draw (--route-progress), the germination/root line
 * (--germ-progress) and overall scroll (--hybrid-scroll), lerped at 0.09.
 * Drawer-pull / waypoint reveals run through one IntersectionObserver
 * with a 900ms watchdog so content can never stay invisible. Counters
 * ([data-count-to]) count to their true printed values; the final value
 * is already in the DOM, so no-JS and reduced-motion stay complete.
 */
export const HybridMotion: React.FC = () => {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const root = document.documentElement;
    root.classList.add('hybrid-motion');

    // --- Reveals (drawer-pull + waypoint) with watchdog fallback ---
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const reveal = (el: HTMLElement) => el.classList.add('is-visible');
    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              reveal(entry.target as HTMLElement);
              observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
      );
      revealEls.forEach((el) => observer?.observe(el));
    } else {
      revealEls.forEach(reveal);
    }
    // Watchdog: anything still hidden after 900ms in/near the viewport shows.
    const watchdog = window.setTimeout(() => {
      revealEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.15) reveal(el);
      });
    }, 900);
    // Absolute fallback: nothing remains invisible, ever.
    const absolute = window.setTimeout(() => revealEls.forEach(reveal), 6000);
    // Focus-into-unreached force-reveal (F14): keyboard focus must never
    // land on invisible content.
    const onFocusIn = (e: FocusEvent) => {
      const host = (e.target as HTMLElement).closest?.('[data-reveal]');
      if (host) reveal(host as HTMLElement);
    };
    document.addEventListener('focusin', onFocusIn);

    // --- Counters: count to the true register value once visible ---
    const counters = Array.from(document.querySelectorAll<HTMLElement>('[data-count-to]'));
    const counterState = new Map<HTMLElement, { target: number; start: number; done: boolean }>();
    counters.forEach((el) => {
      const target = Number(el.dataset.countTo || '0');
      if (Number.isFinite(target) && target > 0) {
        counterState.set(el, { target, start: 0, done: false });
      }
    });

    // --- One rAF loop: lerped scroll-scrubbed progress values ---
    let raf = 0;
    let routeP = 0;
    let germP = 0;
    let scrollP = 0;
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    const sectionProgress = (selector: string) => {
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) return 1;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // 0 when the section top reaches 85% of the viewport, 1 when its
      // bottom passes 45% — the route/root finishes drawing mid-screen.
      return clamp01((vh * 0.85 - r.top) / Math.max(1, r.height + vh * 0.4));
    };
    const germDayEls = Array.from(document.querySelectorAll<HTMLElement>('[data-germ-day]'));
    const sowingMonths = Array.from(document.querySelectorAll<HTMLElement>('[data-sowing-month]'));
    const tick = (now: number) => {
      if (document.hidden) { raf = window.requestAnimationFrame(tick); return; }
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      scrollP += (clamp01(window.scrollY / maxScroll) - scrollP) * 0.09;
      routeP += (sectionProgress('[data-route-section]') - routeP) * 0.09;
      germP += (sectionProgress('[data-germ-section]') - germP) * 0.09;
      root.style.setProperty('--hybrid-scroll', scrollP.toFixed(4));
      // Germination day counter 0 -> 14, scrubbed with the route (103-2).
      const germDay = String(Math.round(germP * 14));
      germDayEls.forEach((el) => { if (el.textContent !== germDay) el.textContent = germDay; });
      // Sowing calendar: scroll-linked month marker (103-1).
      const scrollMonth = Math.min(11, Math.floor(scrollP * 12));
      sowingMonths.forEach((el, i) => el.classList.toggle('is-scroll-month', i === scrollMonth));
      root.style.setProperty('--route-progress', routeP.toFixed(4));
      root.style.setProperty('--germ-progress', germP.toFixed(4));

      counterState.forEach((state, el) => {
        if (state.done) return;
        const r = el.getBoundingClientRect();
        if (r.top > window.innerHeight || r.bottom < 0) return;
        if (!state.start) state.start = now;
        const t = clamp01((now - state.start) / 1100);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(state.target * eased).toLocaleString('en-US');
        if (t >= 1) {
          el.textContent = state.target.toLocaleString('en-US');
          state.done = true;
        }
      });

      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(watchdog);
      window.clearTimeout(absolute);
      observer?.disconnect();
      document.removeEventListener('focusin', onFocusIn);
      root.classList.remove('hybrid-motion');
      root.style.removeProperty('--route-progress');
      root.style.removeProperty('--germ-progress');
      root.style.removeProperty('--hybrid-scroll');
    };
  }, []);
  return null;
};
