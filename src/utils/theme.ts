import { useCallback, useEffect, useState } from 'react';

export type ThemeName = 'light' | 'dark';

/** localStorage key for the explicit theme choice. */
export const THEME_STORAGE_KEY = 'mihora-theme';

/**
 * Inline init script (string) injected into <head> by the HTML templates
 * (scripts/generate-index-html.ts, scripts/doc-prerender-template.ts).
 * Runs synchronously before first paint so there is no flash of the
 * wrong theme. DEFAULT IS ALWAYS LIGHT (user order 11 Dec 2026): dark
 * applies only when the user explicitly chose it (saved 'dark'); the OS
 * preference is never followed. Kept in sync with applyTheme() below —
 * same key, same class, same meta.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k='${THEME_STORAGE_KEY}';var s=null;try{s=localStorage.getItem(k)}catch(e){}var d=s==='dark';var el=document.documentElement;if(d){el.classList.add('dark')}else{el.classList.remove('dark')}var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute('content',d?'#070D1A':'#001738')}}catch(e){}})();`;

export function getStoredTheme(): ThemeName | null {
  try {
    const s = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (s === 'dark' || s === 'light') return s;
  } catch {
    /* storage unavailable (private mode) — fall through to light */
  }
  return null;
}

/**
 * The OS preference, kept only as a helper. It is NOT used to pick the
 * default theme: the default is always light (user order 11 Dec 2026);
 * dark applies only on an explicit saved choice or toggle.
 */
export function getSystemTheme(): ThemeName {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function resolveTheme(): ThemeName {
  return getStoredTheme() ?? 'light';
}

export function getCurrentTheme(): ThemeName {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function setThemeColorMeta(theme: ThemeName): void {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#070D1A' : '#001738');
}

/**
 * Apply a theme: toggles the `dark` class on <html> (Tailwind v4
 * class-based dark variant), persists the choice, and syncs the
 * theme-color meta. A short-lived `theme-transition` class on <html>
 * animates background/border/text-colour changes so the flip feels
 * smooth instead of a hard cut.
 */
export function applyTheme(theme: ThemeName, opts?: { persist?: boolean }): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  setThemeColorMeta(theme);
  if (opts?.persist !== false) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* storage unavailable — theme still applies for this visit */
    }
  }
  root.classList.add('theme-transition');
  window.setTimeout(() => root.classList.remove('theme-transition'), 350);
  window.dispatchEvent(new CustomEvent('mihora-theme-change', { detail: theme }));
}

export function toggleTheme(): ThemeName {
  const next: ThemeName = getCurrentTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  return next;
}

/**
 * React hook: current theme + toggle, kept in sync across every
 * ThemeToggle instance (header + anywhere else) via the custom event
 * and the storage event (another tab). The OS preference is NOT
 * followed: the default is always light and dark applies only on an
 * explicit saved choice or toggle (user order 11 Dec 2026).
 */
export function useTheme(): [ThemeName, () => void] {
  const [theme, setTheme] = useState<ThemeName>(() => {
    if (typeof document === 'undefined') return 'light';
    return getCurrentTheme();
  });

  useEffect(() => {
    // Safety net: if the <head> init script never ran (stale cached
    // HTML), apply the resolved theme once on mount.
    const resolved = resolveTheme();
    if (getCurrentTheme() !== resolved) applyTheme(resolved, { persist: false });
    setTheme(getCurrentTheme());

    const onChange = (e: Event) => setTheme((e as CustomEvent<ThemeName>).detail);
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) setTheme(resolveTheme());
    };
    window.addEventListener('mihora-theme-change', onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('mihora-theme-change', onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggle = useCallback(() => toggleTheme(), []);
  return [theme, toggle];
}
