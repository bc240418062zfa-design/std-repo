import React, { useState } from 'react';
import { Code2, KeyRound, Gauge, Puzzle, ArrowRight } from 'lucide-react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { CelestialPageHeader } from '../components/CelestialBackdrop';

// MIHORA MCQ API + Widget documentation (17 Dec 2026).
// API base: https://mihora-mcq-api.hr-5aa.workers.dev — free tier 500 requests/day/key.

const API = 'https://mihora-mcq-api.hr-5aa.workers.dev';
const CONTACT_EMAIL = 'hr@mihora.tech';

const ENDPOINTS: [string, string, string][] = [
  ['POST', '/v1/auth/request-otp', 'Create account / sign in: emails a 6-digit code (form above).'],
  ['POST', '/v1/auth/verify-otp', 'Verify code: issues your free key once (500/day) + dashboard session.'],
  ['POST', '/v1/auth/login', 'Dashboard sign-in with email + password.'],
  ['GET', '/v1/health', 'API status. No key needed.'],
  ['GET', '/v1/subjects', 'All 435 subjects with midterm/finalterm MCQ counts.'],
  ['GET', '/v1/subjects/{code}', 'One subject, e.g. /v1/subjects/CS201.'],
  ['GET', '/v1/subjects/{code}/mcqs?term=midterm&page=1&per_page=50', 'MCQs page by page. term = midterm | finalterm, per_page max 100.'],
  ['GET', '/v1/subjects/{code}/quiz?term=midterm&count=10', 'Random quiz questions. count max 50.'],
  ['GET', '/v1/search?q=computer&subject=CS201', 'Search questions inside one subject.'],
  ['GET', '/v1/usage', 'Your key usage today and remaining quota.'],
  ['GET', '/widget.js', 'Embeddable quiz widget script (see below).'],
];

const Code = ({ children }: { children: string }) => (
  <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-[13px] leading-relaxed text-slate-100"><code>{children}</code></pre>
);

const inputCls = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100';

const DASHBOARD = `${API}/dashboard`;
function pwScore(pw: string) {
  let n = 0;
  if (pw.length >= 10) n++; if (pw.length >= 14) n++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) n++;
  if (/\d/.test(pw)) n++; if (/[^A-Za-z0-9]/.test(pw)) n++;
  return Math.min(n, 5);
}
function genPassword() {
  const sets = ['abcdefghjkmnpqrstuvwxyz', 'ABCDEFGHJKMNPQRSTUVWXYZ', '23456789', '!@#$%^&*_-'];
  const all = sets.join(''); const rnd = new Uint32Array(20); crypto.getRandomValues(rnd);
  const chars = sets.map((set, i) => set[rnd[i] % set.length]);
  for (let i = 4; i < 20; i++) chars.push(all[rnd[i] % all.length]);
  return chars.sort(() => Math.random() - 0.5).join('');
}

// One coherent flow (17 Dec 2026): account form + password -> email OTP ->
// verified account + API key shown once -> dashboard to manage/revoke.
// No instant unverified key.
function SignupForm() {
  const [form, setForm] = useState({ name: '', email: '', website: '', useCase: '', company: '', password: '', agree: false });
  const [step, setStep] = useState<'form' | 'otp' | 'done'>('form');
  const [busy, setBusy] = useState(false);
  const [otp, setOtp] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));
  const score = pwScore(form.password);
  const scoreLabel = ['', 'Weak', 'Weak', 'Okay', 'Strong', 'Excellent'][score];
  async function call(path: string, body: unknown) {
    const res = await fetch(`${API}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again or email ' + CONTACT_EMAIL);
    return data;
  }
  async function requestOtp(e?: React.FormEvent) {
    e?.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      await call('/v1/auth/request-otp', { name: form.name, email: form.email, website: form.website, useCase: form.useCase, company: form.company, agree: form.agree, password: form.password });
      setStep('otp'); setMessage(`We emailed a 6-digit code to ${form.email}. It expires in 10 minutes.`);
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Could not send the code.'); }
    setBusy(false);
  }
  async function verify(e: React.FormEvent) {
    e.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      const data = await call('/v1/auth/verify-otp', { email: form.email, otp });
      if (data.sessionToken) { try { localStorage.setItem('mihora-api-session', data.sessionToken); } catch { /* private mode */ } }
      setApiKey(data.key?.apiKey || ''); setStep('done');
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Verification failed.'); }
    setBusy(false);
  }
  if (step === 'done') return (
    <div className="mt-4 rounded-xl border border-green-300 bg-green-50 p-4 dark:border-green-700 dark:bg-green-950/40" role="status">
      <p className="font-bold text-green-800 dark:text-green-300">Email verified — your account is ready.</p>
      {apiKey ? <>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">Your free API key (500 requests/day) — save it now, the full key is shown only once:</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <code className="flex-1 break-all rounded-lg bg-slate-900 px-3 py-2.5 text-[13px] text-green-300">{apiKey}</code>
          <button type="button" className="min-h-[44px] rounded-lg bg-blue-600 px-5 font-semibold text-white"
            onClick={async () => { try { await navigator.clipboard.writeText(apiKey); setCopied(true); } catch { setCopied(false); } }}>
            {copied ? 'Copied ✓' : 'Copy key'}
          </button>
        </div>
      </> : <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">You already have a key for this email — sign in to the dashboard to view usage or regenerate it.</p>}
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Use the key in the <code>x-api-key</code> header or the widget <code>data-api-key</code> below.
        Manage, revoke or regenerate it anytime in the <a className="font-semibold text-blue-600 underline" href={DASHBOARD}>API dashboard</a> (sign in with your email + password, or an email code).</p>
    </div>
  );
  if (step === 'otp') return (
    <form onSubmit={verify} className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60" aria-label="Verify your email">
      <p className="font-bold">Step 2 of 2 — verify your email</p>
      {message && <p role="status" className="mt-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800 dark:bg-blue-950/50 dark:text-blue-200">{message}</p>}
      <label className="mt-3 block text-sm font-semibold">6-digit code from your email
        <input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className={inputCls}
          value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} placeholder="123456" /></label>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="min-h-[44px] rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60">
          {busy ? 'Verifying…' : 'Verify & get my API key'}</button>
        <button type="button" disabled={busy} onClick={() => requestOtp()} className="min-h-[44px] rounded-full border border-slate-300 px-5 py-2.5 font-semibold disabled:opacity-60">Resend code</button>
        <button type="button" disabled={busy} onClick={() => { setStep('form'); setMessage(''); }} className="min-h-[44px] rounded-full px-4 py-2.5 font-semibold text-blue-700 dark:text-blue-300">Edit details</button>
      </div>
      <p className="mt-2 text-xs text-slate-500">No email? Check spam, wait a minute, then resend. Still stuck: {CONTACT_EMAIL}.</p>
    </form>
  );
  return (
    <form onSubmit={requestOtp} className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60" aria-label="Create a free MIHORA MCQ API account">
      <p className="font-bold">Step 1 of 2 — create your account</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Your name
          <input required minLength={2} maxLength={80} autoComplete="name" className={inputCls} value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Ahmed Khan" /></label>
        <label className="text-sm font-semibold">Email (we send a verification code)
          <input required type="email" maxLength={120} autoComplete="email" className={inputCls} value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" /></label>
        <label className="text-sm font-semibold sm:col-span-2">Website / app
          <input required maxLength={200} className={inputCls} value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://your-site.example or app name" /></label>
        <label className="text-sm font-semibold sm:col-span-2">Use case
          <textarea required minLength={10} maxLength={500} rows={3} className={inputCls} value={form.useCase} onChange={e => set('useCase', e.target.value)} placeholder="e.g. CS201 midterm quiz widget for VU students on my study portal" /></label>
        <div className="sm:col-span-2">
          <label className="text-sm font-semibold" htmlFor="api-password">Set a password (for dashboard sign-in)</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input id="api-password" required type={showPw ? 'text' : 'password'} minLength={10} maxLength={128} autoComplete="new-password"
              className={inputCls} value={form.password} onChange={e => set('password', e.target.value)} placeholder="At least 10 characters" />
            <button type="button" className="mt-1 min-h-[44px] shrink-0 rounded-lg border border-slate-300 px-4 font-semibold" onClick={() => { set('password', genPassword()); setShowPw(true); }}>Generate strong password</button>
            <button type="button" className="mt-1 min-h-[44px] shrink-0 rounded-lg border border-slate-300 px-4 font-semibold" onClick={() => setShowPw(v => !v)}>{showPw ? 'Hide' : 'Show'}</button>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
            <div className={`h-full transition-all ${score >= 4 ? 'bg-green-500' : score >= 3 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${score * 20}%` }} />
          </div>
          <p className="mt-1 text-xs text-slate-500">{form.password ? `Password strength: ${scoreLabel}. Use lowercase, UPPERCASE, numbers and symbols.` : 'Use lowercase, UPPERCASE, numbers and symbols — or generate one and save it in your password manager.'}</p>
        </div>
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label>Company<input tabIndex={-1} autoComplete="off" value={form.company} onChange={e => set('company', e.target.value)} /></label>
      </div>
      <label className="mt-4 flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
        <input required type="checkbox" className="mt-1 h-4 w-4" checked={form.agree} onChange={e => set('agree', e.target.checked)} />
        <span>I agree to show a visible “Powered by MIHORA” credit and not to bulk-download, redistribute or resell the MCQ bank.</span>
      </label>
      {message && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">{message}</p>}
      <button type="submit" disabled={busy} className="mt-4 min-h-[44px] w-full rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60 sm:w-auto">
        {busy ? 'Sending code…' : 'Email me a verification code'}
      </button>
      <p className="mt-2 text-xs text-slate-500">Step 2: enter the 6-digit code we email you — then your API key is issued. Already have an account? <a className="font-semibold text-blue-600 underline" href={DASHBOARD}>Sign in / manage my key</a>.</p>
    </form>
  );
}

export function ApiDocsPage({ onNavigateHome }: { onNavigateHome: () => void }) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10">
      <CelestialPageHeader kickerText="Developers" title="MIHORA MCQ API" description="269,224 MCQs · 435 subjects · free for students" />
      <ScrollReveal>
        <p className="mt-6 text-slate-700">
          Build your own quiz app, portal or website with Virtual University MCQs from MIHORA VU Study.
          The API is free with attribution: <strong>500 requests per day per API key</strong>, every response
          carries a MIHORA attribution block, and your site must show a visible “Powered by MIHORA” credit
          linking to study.mihora.tech.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href="#get-api-key" className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-base font-bold text-white shadow-md transition hover:bg-blue-500">
            <KeyRound size={18} /> Get a free API key — sign up
          </a>
          <a href="https://mihora-mcq-api.hr-5aa.workers.dev/dashboard" className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border-2 border-blue-600 px-6 py-3 text-base font-bold text-blue-700 transition hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-950/40">
            Sign in / manage my key
          </a>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">New here? Create your free account below in under a minute. Already have a key? Sign in to the dashboard to view usage, regenerate or revoke it.</p>

        <h2 id="get-api-key" className="mt-10 flex scroll-mt-24 items-center gap-2 text-xl font-bold"><KeyRound size={20} /> 1. Get a free API key</h2>
        <p className="mt-2 text-slate-700">
          Create your account, set a password, and verify your email with the 6-digit code we send you — then your key is issued. One key per email,
          500 requests/day. Keys can be revoked if the bank is bulk-scraped or attribution is removed.
          Sign in to the dashboard anytime to view usage, regenerate or revoke your key. Lost access or need a higher limit? Email <a className="font-semibold text-blue-600" href={`mailto:${CONTACT_EMAIL}?subject=MCQ%20API%20key%20help`}>{CONTACT_EMAIL}</a>.
        </p>
        <SignupForm />

        <h2 className="mt-10 flex items-center gap-2 text-xl font-bold"><Code2 size={20} /> 2. Quickstart</h2>
        <p className="mt-2 text-slate-700">Base URL: <code className="rounded bg-slate-100 px-1">{API}</code>. Send your key in the <code className="rounded bg-slate-100 px-1">x-api-key</code> header.</p>
        <div className="mt-3"><Code>{`curl -H "x-api-key: YOUR_API_KEY" \\
  ${API}/v1/subjects/CS201/quiz?term=midterm&count=10`}</Code></div>
        <div className="mt-3"><Code>{`const res = await fetch(
  '${API}/v1/subjects/CS201/mcqs?term=midterm&page=1&per_page=50',
  { headers: { 'x-api-key': 'YOUR_API_KEY' } }
);
const data = await res.json();
// data.mcqs -> [{ number, topic, question, options, correctIndex, unit }]
// data.attribution -> { source: 'MIHORA VU Study', url: 'https://study.mihora.tech' }`}</Code></div>

        <h2 className="mt-10 text-xl font-bold">3. Endpoints</h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3">Method</th><th className="p-3">Endpoint</th><th className="p-3">What it does</th></tr></thead>
            <tbody>{ENDPOINTS.map(([m, e, d]) => (
              <tr key={e} className="border-t border-slate-100"><td className="p-3 font-semibold">{m}</td><td className="p-3"><code className="whitespace-nowrap">{e}</code></td><td className="p-3 text-slate-600">{d}</td></tr>
            ))}</tbody>
          </table>
        </div>

        <h2 className="mt-10 flex items-center gap-2 text-xl font-bold"><Puzzle size={20} /> 4. Embeddable widget — one script tag</h2>
        <p className="mt-2 text-slate-700">
          No coding needed. Paste this into your website and a ready quiz appears, with the
          “Powered by MIHORA · Made in collaboration with MIHORA” credit built in.
        </p>
        <div className="mt-3"><Code>{`<script src="${API}/widget.js"
  data-api-key="YOUR_API_KEY"
  data-subject="CS201"
  data-term="midterm"
  data-count="10"></script>`}</Code></div>
        <p className="mt-2 text-sm text-slate-600">Change <code>data-subject</code> to any subject code, <code>data-term</code> to midterm/finalterm, <code>data-count</code> up to 50.</p>

        <h2 className="mt-10 text-xl font-bold">Attribution badge</h2>
        <p className="mt-2 text-slate-700">Using the API directly? Paste this badge on your site:</p>
        <div className="mt-3"><Code>{`<a href="https://study.mihora.tech" target="_blank" rel="noopener"
   style="display:inline-block;padding:6px 12px;border-radius:999px;background:#2563eb;color:#fff;font:600 13px system-ui;text-decoration:none">
  Powered by MIHORA
</a>`}</Code></div>

        <h2 className="mt-10 flex items-center gap-2 text-xl font-bold"><Gauge size={20} /> 5. Limits &amp; rules</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6 text-slate-700">
          <li>Free tier: <strong>500 requests/day per key</strong>. Check <code>/v1/usage</code>; responses include <code>x-ratelimit-limit</code> and <code>x-ratelimit-remaining</code> headers.</li>
          <li>Attribution is required: visible “Powered by MIHORA” credit linking to study.mihora.tech on every page/app using the data.</li>
          <li>No bulk downloading or redistributing the full MCQ bank, and no reselling the raw data.</li>
          <li>MCQ wording is served exactly as stored on MIHORA VU Study — please report any wrong answer to {CONTACT_EMAIL}.</li>
        </ul>

        <button onClick={onNavigateHome} className="mt-10 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white">
          Practice MCQs on MIHORA <ArrowRight size={16} />
        </button>
      </ScrollReveal>
    </div>
  );
}
