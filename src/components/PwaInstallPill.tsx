import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { trackPwaInstall } from '../utils/analytics';

// "App install karein" pill (PWA wave). Shows only when the browser
// offers installation (beforeinstallprompt) or on iOS Safari (manual
// Add-to-Home-Screen hint), after a short engagement delay, never when
// already installed, and dismissal persists so it never nags.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'pwa-install-dismissed';

export const PwaInstallPill: React.FC = () => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === '1') return;
    } catch {
      /* private mode — still show once per session */
    }
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) return;

    let timer = 0;
    const showLater = () => {
      timer = window.setTimeout(() => {
        setVisible(true);
        trackPwaInstall('shown');
      }, 12000);
    };

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      showLater();
    };
    window.addEventListener('beforeinstallprompt', onPrompt);

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isSafari = /safari/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
    if (isIos && isSafari) {
      setIosHint(true);
      showLater();
    }
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.clearTimeout(timer);
    };
  }, []);

  if (!visible || (!deferred && !iosHint)) return null;

  const dismiss = () => {
    setVisible(false);
    trackPwaInstall('dismissed');
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* ignore */
    }
  };

  const install = async () => {
    trackPwaInstall('click');
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    trackPwaInstall(choice.outcome);
    setDeferred(null);
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Install MIHORA VU app"
      className="fixed bottom-20 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-6 z-40 sm:max-w-sm rounded-2xl bg-[#0D1B2A] text-white shadow-2xl ring-2 ring-amber-300/70 p-3.5"
    >
      <div className="flex items-start gap-3">
        <span className="shrink-0 rounded-xl bg-amber-300 text-[#0D1B2A] p-2">
          <Download className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold text-sm leading-snug">MIHORA VU app install karein</p>
          <p className="text-xs text-blue-100 leading-snug mt-0.5">
            {iosHint && !deferred
              ? 'Safari mein Share dabakar "Add to Home Screen" chunein — phir ek tap mein khulega.'
              : 'Home screen par icon aa jayega — ek tap mein Demo Exam aur packs, kuch hissa offline bhi.'}
          </p>
          {deferred && (
            <button
              type="button"
              onClick={install}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-amber-300 px-4 font-extrabold text-sm text-[#0D1B2A] transition hover:bg-amber-200 cursor-pointer"
            >
              Install Karein
            </button>
          )}
        </div>
        <button
          type="button"
          aria-label="Dismiss install prompt"
          onClick={dismiss}
          className="shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-full text-blue-100 hover:bg-white/15 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
