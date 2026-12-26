import React, { useCallback, useEffect, useState } from 'react';
import { CONTACT_EMAILS } from '../config/contact';
import { KeyRound, Gauge, ShieldCheck, LogOut, RefreshCw, Ban, Link2, Lock, MonitorSmartphone, ArrowRight } from 'lucide-react';
import { ScrollReveal } from '../components/MotionPrimitives';

// Masked inside the website (17 Dec 2026): students only ever see
// study.mihora.tech/api/dashboard/ — this page talks to the MCQ API
// backend, whose URL never appears in the page UI or in any link.
const API = 'https://api.mihora.tech';
const CONTACT_EMAIL = CONTACT_EMAILS.support;

const inputCls = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100';
const cardCls = 'rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 dark:border-slate-700 dark:bg-slate-900/60 sm:p-6';
const primaryCls = 'min-h-[44px] rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60';
const ghostCls = 'min-h-[44px] rounded-full border border-slate-300 px-5 py-2.5 font-semibold disabled:opacity-60 dark:border-slate-600';

type Account = {
  email: string;
  hasPassword?: boolean;
  passwordUpdatedAt?: string;
  key?: { masked?: string; revoked?: boolean; legacyUnlinked?: boolean } | null;
  usage?: { usedToday: number; limit: number; remaining: number } | null;
};
type Session = { id: string; createdAt: string; current?: boolean; ua?: string };

function getToken(): string {
  try {
    return sessionStorage.getItem('mihora_session') || sessionStorage.getItem('mihora-api-session') || '';
  } catch { return ''; }
}
function setToken(t: string) {
  try { sessionStorage.setItem('mihora_session', t); } catch { /* private mode */ }
  try { sessionStorage.setItem('mihora-api-session', t); } catch { /* private mode */ }
}
function clearToken() {
  try { sessionStorage.removeItem('mihora_session'); } catch { /* ignore */ }
  try { sessionStorage.removeItem('mihora-api-session'); try { localStorage.removeItem('mihora-api-session'); try { localStorage.removeItem('mihora_session'); } catch { /* ignore */ }; } catch { /* ignore */ }; } catch { /* ignore */ }
}

async function call(path: string, body?: unknown) {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch { throw new Error('Connection problem — please check your internet and try again.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again or email ' + CONTACT_EMAIL);
  return data;
}

export function ApiDashboardPage({ onNavigateHome }: { onNavigateHome: () => void }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [newKey, setNewKey] = useState('');
  const [copied, setCopied] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [otpStep, setOtpStep] = useState<'' | 'login' | 'reset'>('');
  const [otp, setOtp] = useState('');
  const [resetPassword, setResetPassword] = useState('');

  const [linkKey, setLinkKey] = useState('');
  const [curPw, setCurPw] = useState('');
  const [chgPw, setChgPw] = useState('');

  const loadAccount = useCallback(async () => {
    const data = await call('/v1/account');
    setAccount(data.account);
    try {
      const sd = await call('/v1/account/sessions');
      setSessions(sd.sessions || []);
    } catch { setSessions([]); }
  }, []);

  useEffect(() => {
    (async () => {
      if (getToken()) {
        try { await loadAccount(); }
        catch { clearToken(); }
      }
      setLoading(false);
    })();
  }, [loadAccount]);

  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError(''); setMessage('');
    try { await fn(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong.'); }
    setBusy(false);
  }

  const passwordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const d = await call('/v1/auth/login', { email, password });
      setToken(d.sessionToken);
      setPassword('');
      await loadAccount();
      setMessage('Logged in.');
    });
  };

  const sendOtp = (mode: 'login' | 'reset') => run(async () => {
    const d = await call('/v1/auth/request-otp', mode === 'reset' ? { email, purpose: 'reset' } : { email });
    setOtpStep(mode);
    setMessage(d.message || `We emailed a 6-digit code to ${email}. It expires in 10 minutes.`);
  });

  const verifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const body: Record<string, string> = { email, otp };
      if (otpStep === 'reset') body.newPassword = resetPassword;
      const d = await call('/v1/auth/verify-otp', body);
      setToken(d.sessionToken);
      if (d.key?.apiKey) setNewKey(d.key.apiKey);
      setOtp(''); setResetPassword(''); setOtpStep('');
      await loadAccount();
      setMessage(otpStep === 'reset' ? 'Password reset — you are logged in. Other sessions were signed out.' : 'Logged in.');
    });
  };

  const logout = () => run(async () => {
    try { await call('/v1/auth/logout', {}); } catch { /* session may already be gone */ }
    clearToken();
    setAccount(null); setSessions([]); setNewKey('');
    setMessage('Signed out.');
  });

  const regenerate = () => {
    if (!window.confirm('Old key will stop working. Continue?')) return;
    run(async () => {
      const d = await call('/v1/account/regenerate', {});
      setNewKey(d.apiKey || '');
      setCopied(false);
      await loadAccount();
      setMessage(d.note || 'New API key created — save it now, it is shown only once.');
    });
  };

  const revoke = () => {
    if (!window.confirm('Revoke your key? Apps using it will stop working.')) return;
    run(async () => {
      await call('/v1/account/revoke', {});
      setNewKey('');
      await loadAccount();
      setMessage('Key revoked.');
    });
  };

  const usage = account?.usage;
  const usagePct = usage && usage.limit ? Math.min(100, (usage.usedToday / usage.limit) * 100) : 0;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-12">
      <ScrollReveal>
        <section className="rounded-[2rem] bg-[radial-gradient(600px_300px_at_50%_0,#dbeafe,transparent)] px-4 py-10 text-center dark:bg-none sm:px-8">
          <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-[13px] font-bold text-blue-700">● MIHORA MCQ API — your account</span>
          <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-black leading-[1.05] tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            API <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-600 bg-clip-text text-transparent">Dashboard</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Sign in to view today's usage, regenerate or revoke your free API key (500 requests/day).
          </p>
        </section>

        {message && <p role="status" className="mt-6 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-800 dark:bg-green-950/40 dark:text-green-300">{message}</p>}
        {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">{error}</p>}

        {newKey && (
          <div className="mt-6 rounded-xl border border-green-300 bg-green-50 p-4 dark:border-green-700 dark:bg-green-950/40" role="status">
            <p className="font-bold text-green-800 dark:text-green-300">Your API key — save it now, the full key is shown only once:</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <code className="flex-1 break-all rounded-lg bg-slate-900 px-3 py-2.5 text-[13px] text-green-300">{newKey}</code>
              <button type="button" className={primaryCls}
                onClick={async () => { try { await navigator.clipboard.writeText(newKey); setCopied(true); } catch { setCopied(false); } }}>
                {copied ? 'Copied ✓' : 'Copy key'}
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <p className="mt-8 text-center font-semibold text-slate-500">Loading your dashboard…</p>
        ) : !account ? (
          <div className={`${cardCls} mt-6`}>
            <h2 className="flex items-center gap-2 text-xl font-bold"><KeyRound size={20} /> Sign in</h2>
            <p className="mt-1 text-sm text-slate-500">With your email + password, or with a 6-digit email code. No account yet? <a className="font-semibold text-blue-600 underline" href="/api/#get-api-key">Get a free API key</a>.</p>
            <form onSubmit={passwordLogin} className="mt-4" aria-label="API dashboard sign in">
              <label className="block text-sm font-semibold">Email
                <input required type="email" maxLength={120} autoComplete="email" className={inputCls}
                  value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
              <label className="mt-4 block text-sm font-semibold" htmlFor="dash-password">Password</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input id="dash-password" type={showPw ? 'text' : 'password'} maxLength={128} autoComplete="current-password"
                  className={inputCls} value={password} onChange={e => setPassword(e.target.value)} placeholder="Your dashboard password" />
                <button type="button" className={`${ghostCls} mt-1 shrink-0`} onClick={() => setShowPw(v => !v)}>{showPw ? 'Hide' : 'Show'}</button>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="submit" disabled={busy} className={primaryCls}>{busy ? 'Signing in…' : 'Sign in with password'}</button>
                <button type="button" disabled={busy || !email} className={ghostCls} onClick={() => sendOtp('login')}>Email me a sign-in code</button>
                <button type="button" disabled={busy || !email} className="min-h-[44px] rounded-full px-4 py-2.5 font-semibold text-blue-700 disabled:opacity-60 dark:text-blue-300" onClick={() => sendOtp('reset')}>Forgot password?</button>
              </div>
            </form>
            {otpStep && (
              <form onSubmit={verifyOtp} className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60" aria-label="Verify email code">
                <p className="font-bold">{otpStep === 'reset' ? 'Reset your password' : 'Enter your sign-in code'}</p>
                <label className="mt-3 block text-sm font-semibold">6-digit code from your email
                  <input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className={inputCls}
                    value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} placeholder="123456" /></label>
                {otpStep === 'reset' && (
                  <label className="mt-3 block text-sm font-semibold">New password (at least 10 characters)
                    <input required type="password" minLength={10} maxLength={128} autoComplete="new-password" className={inputCls}
                      value={resetPassword} onChange={e => setResetPassword(e.target.value)} placeholder="New password" /></label>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="submit" disabled={busy} className={primaryCls}>{busy ? 'Verifying…' : otpStep === 'reset' ? 'Reset password & sign in' : 'Verify & sign in'}</button>
                  <button type="button" disabled={busy} className={ghostCls} onClick={() => sendOtp(otpStep)}>Resend code</button>
                </div>
                <p className="mt-2 text-xs text-slate-500">No email? Check spam, wait a minute, then resend. Still stuck: {CONTACT_EMAIL}.</p>
              </form>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-6">
            <div className={cardCls}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-bold"><ShieldCheck size={20} /> Your account</h2>
                  <p className="mt-1 font-semibold text-slate-700 dark:text-slate-200">{account.email}</p>
                </div>
                <button type="button" disabled={busy} className={ghostCls} onClick={logout}><span className="inline-flex items-center gap-2"><LogOut size={16} /> Sign out</span></button>
              </div>
              {account.key?.masked ? (
                <p className="mt-4 text-sm text-slate-700 dark:text-slate-200">Key: <code className="rounded bg-slate-100 px-2 py-1 dark:bg-slate-800">{account.key.masked}</code>{account.key.revoked ? ' (revoked)' : ''}</p>
              ) : (
                <p className="mt-4 text-sm text-slate-700 dark:text-slate-200">No key yet — regenerate below to create one.</p>
              )}
              {account.key?.legacyUnlinked && (
                <div className="mt-4 rounded-xl bg-amber-50 p-4 dark:bg-amber-950/40">
                  <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Your key was issued before email-code login — paste it here to link it for usage and revoke controls.</p>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input className={inputCls} value={linkKey} onChange={e => setLinkKey(e.target.value)} placeholder="Paste your existing API key" aria-label="Existing API key" />
                    <button type="button" disabled={busy || !linkKey} className={`${primaryCls} mt-1 shrink-0`}
                      onClick={() => run(async () => { await call('/v1/account/link-key', { apiKey: linkKey }); setLinkKey(''); await loadAccount(); setMessage('Key linked.'); })}>
                      <span className="inline-flex items-center gap-2"><Link2 size={16} /> Link key</span>
                    </button>
                  </div>
                </div>
              )}
              {usage && (
                <div className="mt-5">
                  <p className="flex items-center gap-2 text-sm font-semibold"><Gauge size={16} /> Usage today: {usage.usedToday} / {usage.limit} ({usage.remaining} remaining)</p>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
                    <div className="h-full bg-blue-600 transition-all" style={{ width: `${usagePct}%` }} />
                  </div>
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                <button type="button" disabled={busy} className={primaryCls} onClick={regenerate}><span className="inline-flex items-center gap-2"><RefreshCw size={16} /> Regenerate key</span></button>
                <button type="button" disabled={busy} className="min-h-[44px] rounded-full border border-red-300 px-5 py-2.5 font-semibold text-red-700 disabled:opacity-60 dark:border-red-700 dark:text-red-300" onClick={revoke}><span className="inline-flex items-center gap-2"><Ban size={16} /> Revoke key</span></button>
                <a href="/api/" className={`${ghostCls} inline-flex items-center`}>API docs &amp; widget</a>
              </div>
            </div>

            <div className={cardCls}>
              <h2 className="flex items-center gap-2 text-xl font-bold"><Lock size={20} /> Password</h2>
              <p className="mt-1 text-sm text-slate-500">
                {account.hasPassword
                  ? `Password is set${account.passwordUpdatedAt ? ` (updated ${account.passwordUpdatedAt.slice(0, 10)})` : ''}.`
                  : 'No password set yet — set one below, or keep using email codes.'}
              </p>
              <form className="mt-4 grid gap-4 sm:grid-cols-2" aria-label="Change password"
                onSubmit={e => { e.preventDefault(); run(async () => {
                  const d = await call('/v1/account/change-password', { currentPassword: curPw || undefined, newPassword: chgPw });
                  setCurPw(''); setChgPw('');
                  await loadAccount();
                  setMessage(d.message || 'Password updated.');
                }); }}>
                {account.hasPassword && (
                  <label className="text-sm font-semibold">Current password
                    <input required type="password" maxLength={128} autoComplete="current-password" className={inputCls}
                      value={curPw} onChange={e => setCurPw(e.target.value)} placeholder="Current password" /></label>
                )}
                <label className="text-sm font-semibold">New password (at least 10 characters)
                  <input required type="password" minLength={10} maxLength={128} autoComplete="new-password" className={inputCls}
                    value={chgPw} onChange={e => setChgPw(e.target.value)} placeholder="New password" /></label>
                <div className="sm:col-span-2">
                  <button type="submit" disabled={busy} className={primaryCls}>{busy ? 'Saving…' : account.hasPassword ? 'Change password' : 'Set password'}</button>
                </div>
              </form>
            </div>

            <div className={cardCls}>
              <h2 className="flex items-center gap-2 text-xl font-bold"><MonitorSmartphone size={20} /> Signed-in sessions</h2>
              {sessions.length ? (
                <ul className="mt-4 grid gap-3">
                  {sessions.map(s => (
                    <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                      <span className="text-sm">
                        <strong>{s.createdAt.slice(0, 16).replace('T', ' ')} UTC</strong>{s.current ? ' (this device)' : ''}
                        <span className="block text-xs text-slate-500">{s.ua || 'Unknown device'}</span>
                      </span>
                      {!s.current && (
                        <button type="button" disabled={busy} className={ghostCls}
                          onClick={() => run(async () => { await call('/v1/account/revoke-session', { id: s.id }); await loadAccount(); setMessage('Session signed out.'); })}>
                          Sign out
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-sm text-slate-500">No sessions listed.</p>}
              {sessions.length > 1 && (
                <button type="button" disabled={busy} className={`${ghostCls} mt-4`}
                  onClick={() => run(async () => { const d = await call('/v1/account/revoke-all-sessions', {}); await loadAccount(); setMessage(`Signed out ${d.revoked} other session(s).`); })}>
                  Sign out all other sessions
                </button>
              )}
            </div>
          </div>
        )}

        <button onClick={onNavigateHome} className="mt-10 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white">
          Practice MCQs on MIHORA <ArrowRight size={16} />
        </button>
      </ScrollReveal>
    </div>
  );
}
