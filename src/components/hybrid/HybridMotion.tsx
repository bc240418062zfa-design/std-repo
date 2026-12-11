import { useEffect } from 'react';

/**
 * Hybrid motion engine — one shared rAF loop per page (theme 62 law).
 * Drives the scroll-scrubbed values both themes share: the great-circle
 * route draw (--route-progress), the germination/root line
 * (--germ-progress) and overall scroll (--hybrid-scroll), lerped at 0.09.
 * Drawer-pull / waypoint reveals run through one IntersectionObserver
 * with watchdogs so content can never stay invisible. Counters
 * ([data-count-to]) count to their true printed values; the final value
 * is already in the DOM, so no-JS and reduced-motion stay complete.
 *
 * Stage 3 reveal repair: reveal targets are registered continuously,
 * not only on mount. Filtering, searching, resetting, or changing term
 * can remount a Prep Hub section while it is off-screen; the old
 * mount-only NodeList never observed that new section, so the global
 * hidden state stranded it invisibly. A MutationObserver now registers
 * every added [data-reveal] node (including descendants), reveals it
 * immediately when it is already in/near the viewport, and gives every
 * registered node its own absolute fallback.
 */
export const HybridMotion: React.FC = () => {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const root = document.documentElement;
    root.classList.add('hybrid-motion');

    // --- Reveals (drawer-pull + waypoint) with watchdog fallback ---
    const reveal = (el: HTMLElement) => el.classList.add('is-visible');
    const registered = new WeakSet<HTMLElement>();
    const fallbackTimers = new Set<number>();
    let observer: IntersectionObserver | null = null;

    const revealIfNearViewport = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      // In/near the viewport, or already jumped past: both must reveal.
      // A giant section can never reach a fractional threshold, and a
      // jump-scroll can move a target from below to above without an
      // intersecting frame for IntersectionObserver to report.
      if (r.bottom < 0 || r.top < window.innerHeight * 1.15) {
        reveal(el);
        observer?.unobserve(el);
        return true;
      }
      return false;
    };

    const registerReveal = (el: HTMLElement) => {
      if (registered.has(el) || el.classList.contains('is-visible')) return;
      registered.add(el);

      if (observer) {
        observer.observe(el);
        // IntersectionObserver reports asynchronously. If a filter change
        // remounts a section already on screen (or a jump-scroll lands on
        // it before the first callback), do not leave even one blank frame
        // dependent on that callback.
        revealIfNearViewport(el);
      } else {
        reveal(el);
      }

      // Absolute fallback per element: a reveal target added at any time
      // can remain in its pre-reveal state for at most six seconds, even
      // if it was created off-screen and the observer is interrupted.
      const fallback = window.setTimeout(() => {
        fallbackTimers.delete(fallback);
        reveal(el);
        observer?.unobserve(el);
      }, 6000);
      fallbackTimers.add(fallback);
    };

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
        { threshold: 0, rootMargin: '0px 0px -6% 0px' }
      );
    }

    const registerRevealTree = (node: Node) => {
      if (!(node instanceof HTMLElement)) return;
      if (node.matches('[data-reveal]')) registerReveal(node);
      node
        .querySelectorAll<HTMLElement>('[data-reveal]')
        .forEach(registerReveal);
    };

    document
      .querySelectorAll<HTMLElement>('[data-reveal]')
      .forEach(registerReveal);

    // Dynamic sections/cards are the important case: React may replace a
    // whole section after a filter/search/reset while HybridMotion stays
    // mounted. Observe additions for the lifetime of the page.
    let mutationObserver: MutationObserver | null = null;
    if ('MutationObserver' in window) {
      mutationObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          mutation.addedNodes.forEach(registerRevealTree);
        }
      });
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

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
    let lastRevealScan = 0;
    const tick = (now: number) => {
      if (document.hidden) { raf = window.requestAnimationFrame(tick); return; }
      // Safety scan (throttled): covers jump-over scrolling and any
      // remounted reveal target the observer/mutation path missed.
      if (now - lastRevealScan > 200) {
        lastRevealScan = now;
        document
          .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)')
          .forEach((el) => {
            registerReveal(el);
            revealIfNearViewport(el);
          });
      }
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
      fallbackTimers.forEach((timer) => window.clearTimeout(timer));
      fallbackTimers.clear();
      mutationObserver?.disconnect();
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
