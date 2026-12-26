import React, { useEffect, useState } from 'react';
import { DEMO_EXAM_QUESTION_COUNT_TOTAL, DEMO_EXAM_SUBJECT_COUNT } from '../components/demo-exam/stats';
import { CONTACT_EMAILS } from '../config/contact';
import { Code2, KeyRound, Gauge, Puzzle, ArrowRight, Zap, ShieldCheck, Package } from 'lucide-react';
import { ScrollReveal } from '../components/MotionPrimitives';

// MIHORA MCQ API + Widget documentation (17 Dec 2026).
// API base: https://api.mihora.tech — free tier 5,000 requests/day/key, 50,000 records/day/key.

const API = 'https://api.mihora.tech';
const CONTACT_EMAIL = CONTACT_EMAILS.support;

const ENDPOINTS: [string, string, string][] = [
  ['POST', '/v1/auth/request-otp', 'Create account / sign in: emails a 6-digit code (form above).'],
  ['POST', '/v1/auth/verify-otp', 'Verify code: issues your free key once (5,000/day) + dashboard session.'],
  ['POST', '/v1/auth/login', 'Dashboard sign-in with email + password.'],
  ['GET', '/v1/health', 'API status. No key needed.'],
  ['GET', '/v1/catalog', 'Discovery: every subject + per-term counts + extraction examples.'],
  ['GET', '/v1/quiz?term=midterm&count=10', 'Mixed quiz from ALL subjects. count default 10, max 50; term default midterm.'],
  ['GET', '/v1/subjects', 'All 435 subjects with midterm/finalterm MCQ counts.'],
  ['GET', '/v1/subjects/{code}', 'One subject, e.g. /v1/subjects/CS201.'],
  ['GET', '/v1/subjects/{code}/mcqs?term=midterm&page=1&per_page=50', 'MCQs page by page. term = midterm | finalterm (default midterm), page default 1, per_page default 50, max 100.'],
  ['GET', '/v1/subjects/{code}/quiz?term=midterm&count=10', 'Random quiz questions for one subject. count default 28, max 50; term default midterm.'],
  ['GET', '/v1/search?q=computer&subject=CS201', 'Search questions inside one subject. Both q and subject are required (no global search yet); page default 1, per_page default 50, max 50.'],
  ['GET', '/v1/usage', 'Your key usage today and remaining quota.'],
  ['GET', '/widget.js', 'Embeddable quiz widget script (see below).'],
];

const ERRORS: [string, string, string][] = [
  ['400', 'Bad request', 'Invalid or missing parameter — e.g. term other than midterm/finalterm, count outside 1–50, per_page over the max, or /v1/search without both q and subject. The error message names the parameter; fix it and retry.'],
  ['401', 'Unauthorized', 'API key missing, invalid or revoked. Send a valid key in the x-api-key header (or Authorization: Bearer YOUR_API_KEY). Get or regenerate a key above / in the dashboard.'],
  ['403', 'Forbidden', 'Key suspended, or a sign-in/signup request from a disallowed origin (account actions only work from study.mihora.tech/api/). Email support@mihora.tech if your key is suspended.'],
  ['404', 'Not found', 'Unknown endpoint, unknown subject code, or no MCQs for that subject/term. Check the code against /v1/catalog.'],
  ['410', 'Gone', 'Old instant-signup endpoint (/v1/signup) is closed. Create your account with email verification on this page instead.'],
  ['415', 'Unsupported media type', 'POST body was not JSON. Send Content-Type: application/json with a JSON body.'],
  ['429', 'Too many requests', 'Rate limit hit: 60 requests/minute per key, 5,000 requests/day per key, or 50,000 MCQ records/day per key. Wait for the Retry-After header (seconds) before retrying; daily limits reset at midnight UTC.'],
];

const Code = ({ children }: { children: string }) => (
  <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-[13px] leading-relaxed text-slate-100"><code>{children}</code></pre>
);

const inputCls = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100';

const DASHBOARD = '/api/dashboard/';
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
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => { if (cooldown <= 0) return; const t = setTimeout(() => setCooldown(c => c - 1), 1000); return () => clearTimeout(t); }, [cooldown]);
  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));
  const score = pwScore(form.password);
  const scoreLabel = ['', 'Weak', 'Weak', 'Okay', 'Strong', 'Excellent'][score];
  async function call(path: string, body: unknown) {
    let res: Response;
    try { res = await fetch(`${API}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); }
    catch { throw new Error('Connection problem — please check your internet and try again.'); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again or email ' + CONTACT_EMAIL);
    return data;
  }
  async function requestOtp(e?: React.FormEvent) {
    e?.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      await call('/v1/auth/request-otp', { name: form.name, email: form.email, website: form.website, useCase: form.useCase, company: form.company, agree: form.agree, password: form.password });
      setStep('otp'); setCooldown(60); setMessage(`We emailed a 6-digit code to ${form.email}. It expires in 10 minutes.`);
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Could not send the code.'); }
    setBusy(false);
  }
  async function verify(e: React.FormEvent) {
    e.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      const data = await call('/v1/auth/verify-otp', { email: form.email, otp });
      if (data.sessionToken) { try { sessionStorage.setItem('mihora-api-session', data.sessionToken); } catch { /* private mode */ } }
      setApiKey(data.key?.apiKey || ''); setStep('done');
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Verification failed.'); }
    setBusy(false);
  }
  if (step === 'done') return (
    <div className="mt-4 rounded-xl border border-green-300 bg-green-50 p-4 dark:border-green-700 dark:bg-green-950/40" role="status">
      <p className="font-bold text-green-800 dark:text-green-300">Email verified — your account is ready.</p>
      {apiKey ? <>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">Your free API key (5,000 requests/day) — save it now, the full key is shown only once:</p>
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
        <button type="button" disabled={busy || cooldown > 0} onClick={() => requestOtp()} className="min-h-[44px] rounded-full border border-slate-300 px-5 py-2.5 font-semibold disabled:opacity-60">{busy ? 'Sending…' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}</button>
        <button type="button" disabled={busy} onClick={() => { setStep('form'); setMessage(''); }} className="min-h-[44px] rounded-full px-4 py-2.5 font-semibold text-blue-700 dark:text-blue-300">Edit details</button>
      </div>
      <p className="mt-2 text-xs text-slate-500">No email? Check spam, wait a minute, then resend. Still stuck: {CONTACT_EMAIL}.</p>
    </form>
  );
  return (
    <form onSubmit={requestOtp} className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 dark:border-slate-700 dark:bg-slate-900/60 sm:p-6" aria-label="Create a free MIHORA MCQ API account">
      <p className="font-bold">Create your free account</p>
      <p className="mt-1 text-sm text-slate-500">Step 1 of 2 — then we email you a 6-digit verification code.</p>
      <div className="mt-4 flex gap-2" aria-hidden="true">
        {[['1','Account',true],['2','Email code',false],['3','API key',false]].map(([n,l,on])=>(
          <div key={n as string} className="flex-1 text-center text-xs font-bold text-slate-500">
            <span className={`mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-full ${on?'bg-blue-600 text-white':'bg-blue-50 text-blue-700'}`}>{n}</span>{l}
          </div>))}
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Your name
          <input required minLength={2} maxLength={80} autoComplete="name" className={inputCls} value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Ahmed Khan" /></label>
        <label className="text-sm font-semibold">Email (we send a verification code)
          <input required type="email" maxLength={120} autoComplete="email" className={inputCls} value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" /></label>
        <label className="text-sm font-semibold sm:col-span-2">Website / app (optional)
          <input maxLength={200} className={inputCls} value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://your-site.example or app name" /></label>
        <label className="text-sm font-semibold sm:col-span-2">Use case (optional)
          <textarea maxLength={500} rows={3} className={inputCls} value={form.useCase} onChange={e => set('useCase', e.target.value)} placeholder="e.g. CS201 midterm quiz widget for VU students on my study portal" /></label>
        <div className="sm:col-span-2">
          <label className="text-sm font-semibold" htmlFor="api-password">Set a password (optional, for dashboard sign-in)</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input id="api-password" type={showPw ? 'text' : 'password'} minLength={10} maxLength={128} autoComplete="new-password"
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
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
      <ScrollReveal>
        <section className="rounded-[2rem] bg-[radial-gradient(600px_300px_at_50%_0,#dbeafe,transparent)] px-4 py-10 text-center dark:bg-none sm:px-8">
          <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-[13px] font-bold text-blue-700">● Free for every VU student — 5,000 requests/day</span>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-slate-900 dark:text-white sm:text-6xl">
            Put VU MCQs in your<br /><span className="bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-600 bg-clip-text text-transparent">own website or app</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            {DEMO_EXAM_QUESTION_COUNT_TOTAL.toLocaleString()} midterm &amp; finalterm MCQs across {DEMO_EXAM_SUBJECT_COUNT} subjects. One API key, one script tag — a ready quiz with “Powered by MIHORA” credit built in.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="#get-api-key" className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-7 py-3 text-base font-extrabold text-white shadow-lg shadow-blue-600/25 transition hover:opacity-90">
              <KeyRound size={18} /> Get a free API key — sign up
            </a>
            <a href="/api/dashboard/" className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border-2 border-blue-600 px-7 py-3 text-base font-extrabold text-blue-700 transition hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-950/40">
              Sign in / manage my key
            </a>
          </div>
          <p className="mt-3 text-[13px] text-slate-400">No card · Email verification · Live data, auto-updated</p>
        </section>

        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="API at a glance">
          {[[DEMO_EXAM_QUESTION_COUNT_TOTAL.toLocaleString(),'MCQs'],[String(DEMO_EXAM_SUBJECT_COUNT),'Subjects'],['5,000/day','Free per key'],['1 tag','Widget embed']].map(([v,l])=>(
            <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900/60">
              <strong className="block text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">{v}</strong>
              <span className="text-[13px] font-semibold text-slate-500">{l}</span>
            </div>))}
        </section>

        <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">
          Machine-readable spec: <a className="font-bold text-blue-700 underline" href="/openapi.json">openapi.json</a> (OpenAPI 3.1 — import it into Postman, Insomnia or your code generator).
        </p>

        <h2 id="get-api-key" className="mt-10 flex scroll-mt-24 items-center gap-2 text-xl font-bold"><KeyRound size={20} /> 1. Get a free API key</h2>
        <p className="mt-2 text-slate-700">
          Create your account (password optional — for dashboard sign-in) and verify your email with the 6-digit code we send you — then your key is issued. One key per email,
          5,000 requests/day. Keys can be revoked if the bank is bulk-scraped or attribution is removed.
          Sign in to the dashboard anytime to view usage, regenerate or revoke your key. Lost access or need a higher limit? Email <a className="font-semibold text-blue-600" href={`mailto:${CONTACT_EMAIL}?subject=MCQ%20API%20key%20help`}>{CONTACT_EMAIL}</a>.
        </p>
        <div className="grid min-w-0 gap-6 lg:grid-cols-[1.05fr_.95fr]">
          <div className="min-w-0"><SignupForm /></div>
          <div className="min-w-0">
            <div className="mt-4 overflow-x-auto rounded-2xl bg-[#0b1220] p-5 font-mono text-[13px] leading-relaxed text-blue-100"><pre>{`<script src="${API}/widget.js"
  data-api-key="YOUR_API_KEY"
  data-term="midterm"
  data-count="10"></script>

// or call the API directly
const res = await fetch(
  '${API}/v1/subjects/CS201/quiz?term=midterm&count=10',
  { headers: { 'x-api-key': 'YOUR_API_KEY' } });`}</pre></div>
            <div className="mt-4 grid gap-3">
              {[
                [Zap,'Always fresh','New MCQs on MIHORA appear in the API & widget within minutes — no stale copies.'],
                [ShieldCheck,'Your key, your control','Dashboard with usage, regenerate & revoke. Password + email code sign-in.'],
                [Package,'npm package','npm install mihora-mcq — client + widget embed helper.'],
              ].map(([Icon,t,d]:any)=>(
                <div key={t} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900/60">
                  <strong className="flex items-center gap-2 text-slate-900 dark:text-white"><Icon size={17} className="text-blue-600" />{t}</strong>
                  <span className="mt-1 block text-sm leading-relaxed text-slate-500">{d}</span>
                </div>))}
            </div>
          </div>
        </div>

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

        <h3 className="mt-8 flex items-center gap-2 text-lg font-bold"><Package size={18} /> Or use the npm package</h3>
        <p className="mt-2 text-slate-700">
          <a className="font-semibold text-blue-600 underline" href="https://www.npmjs.com/package/mihora-mcq" target="_blank" rel="noopener">mihora-mcq on npm</a> — a small client + widget embed helper (Node 18+ / browser):
        </p>
        <div className="mt-3"><Code>{`npm install mihora-mcq`}</Code></div>
        <div className="mt-3"><Code>{`import { createClient, embedWidget } from 'mihora-mcq';

const api = createClient('YOUR_API_KEY');
const quiz = await api.quiz('CS201', { term: 'midterm', count: 10 });
console.log(quiz.mcqs, quiz.attribution);
// also: api.subjects() · api.mcqs('CS201') · api.search('pointer', 'CS201') · api.usage()

// Browser: inject the embeddable widget instead
embedWidget({ apiKey: 'YOUR_API_KEY', subject: 'CS201', term: 'midterm', count: 10 });`}</Code></div>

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
          No coding needed. Paste this one tag into your website and a ready quiz with access to all 435 subjects appears, with the
          “Powered by MIHORA · Made in collaboration with MIHORA” credit built in.
        </p>
        <div className="mt-3"><Code>{`<script src="${API}/widget.js"
  data-api-key="YOUR_API_KEY"
  data-term="midterm"
  data-count="10"></script>`}</Code></div>
        <p className="mt-2 text-sm text-slate-600">One tag = all 435 subjects: students pick any subject (or mixed All Subjects) inside the widget. Optional <code>data-subject="CS201"</code> starts on one subject; <code>data-term</code> midterm/finalterm, <code>data-count</code> up to 50.</p>

        <h2 className="mt-10 text-xl font-bold">Attribution badge</h2>
        <p className="mt-2 text-slate-700">Using the API directly? Paste this badge on your site:</p>
        <div className="mt-3"><Code>{`<a href="https://study.mihora.tech" target="_blank" rel="noopener"
   style="display:inline-block;padding:6px 12px;border-radius:999px;background:#2563eb;color:#fff;font:600 13px system-ui;text-decoration:none">
  Powered by MIHORA
</a>`}</Code></div>

        <h2 className="mt-10 flex items-center gap-2 text-xl font-bold"><Gauge size={20} /> 5. Limits &amp; rules</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6 text-slate-700">
          <li>Free tier: <strong>5,000 requests/day per key</strong>, <strong>60 requests/minute per key</strong> and <strong>50,000 MCQ records/day per key</strong> (daily limits reset at midnight UTC). Check <code>/v1/usage</code>; responses include <code>x-ratelimit-limit</code>, <code>x-ratelimit-remaining</code>, <code>x-ratelimit-minute-remaining</code>, <code>x-records-limit</code> and <code>x-records-remaining</code> headers.</li>
          <li>Attribution is required: visible “Powered by MIHORA” credit linking to study.mihora.tech on every page/app using the data.</li>
          <li>No bulk downloading or redistributing the full MCQ bank, and no reselling the raw data.</li>
          <li>MCQ wording is served exactly as stored on MIHORA VU Study — please report any wrong answer to {CONTACT_EMAIL}.</li>
        </ul>

        <h2 className="mt-10 text-xl font-bold">6. Error codes</h2>
        <p className="mt-2 text-slate-700">Errors return JSON like <code className="rounded bg-slate-100 px-1">{'{ "error": "…" }'}</code> with an attribution block. On <strong>429</strong>, respect the <code className="rounded bg-slate-100 px-1">Retry-After</code> header (seconds to wait) instead of retrying immediately.</p>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3">Status</th><th className="p-3">Meaning</th><th className="p-3">What to do</th></tr></thead>
            <tbody>{ERRORS.map(([c, m, d]) => (
              <tr key={c} className="border-t border-slate-100"><td className="p-3 font-semibold">{c}</td><td className="p-3 font-semibold">{m}</td><td className="p-3 text-slate-600">{d}</td></tr>
            ))}</tbody>
          </table>
        </div>


        <h2 className="mt-10 text-xl font-bold">7. Copy-paste examples for every method</h2>
        <p className="mt-2 text-slate-700">The same calls used in a real outside-developer test site. Replace <code className="rounded bg-slate-100 px-1">YOUR_API_KEY</code> with your key. Widget embed is in section 4 and MCQs pagination in section 2; everything else is below.</p>
        <div className="mt-3"><Code>{`const API = '${API}';
const KEY = 'YOUR_API_KEY';

async function call(path) {
  const res = await fetch(API + path, { headers: { 'x-api-key': KEY } });
  const data = await res.json();
  if (!res.ok) throw new Error(res.status + ': ' + (data.error || 'Request failed'));
  return { data, remaining: res.headers.get('x-ratelimit-remaining') };
}

// Catalog — every subject + per-term counts (discovery)
const catalog = await call('/v1/catalog');

// Subjects — all 435 subjects with counts
const subjects = await call('/v1/subjects');

// Mixed quiz — random questions from ALL subjects
const mixed = await call('/v1/quiz?term=midterm&count=5');

// Subject quiz — random questions for one subject
const subjectQuiz = await call('/v1/subjects/CS201/quiz?term=midterm&count=5');

// Search — inside one subject (q and subject both required)
const found = await call('/v1/search?q=computer&subject=CS201');

// Usage — today's usage, remaining quota and rate headers
const usage = await call('/v1/usage');
console.log(usage.data, 'requests remaining:', usage.remaining);`}</Code></div>
        <p className="mt-4 text-slate-700"><strong>Error handling:</strong> always check <code className="rounded bg-slate-100 px-1">res.ok</code> before using the data — errors come back as JSON with an <code className="rounded bg-slate-100 px-1">error</code> message (see section 6):</p>
        <div className="mt-3"><Code>{`try {
  const { data } = await call('/v1/subjects/CS201/quiz?term=midterm&count=5');
  console.log(data.mcqs);
} catch (err) {
  // 401 invalid/revoked key · 404 unknown subject · 400 missing parameter · 429 rate limit
  console.error(err.message);
}`}</Code></div>


        <h2 className="mt-10 text-xl font-bold">8. Building with AI? Copy-paste this prompt</h2>
        <p className="mt-2 text-slate-700">Get your free key in section 1 above, then give this prompt to your AI coding assistant (ChatGPT, Claude, Cursor, Copilot…) with your key pasted in. It embeds everything for you — no manual setup:</p>
        <div className="mt-3"><Code>{`Add the MIHORA MCQ API to my website/app. My API key is: YOUR_API_KEY

Base URL: ${API}
Send the key in the "x-api-key" header on every API call.

What to build (pick what fits my site, default: widget + one quiz page):
1. Widget (easiest, one tag, ready-made UI with all 435 subjects):
   <script src="${API}/widget.js" data-api-key="YOUR_API_KEY" data-term="midterm" data-count="10"></script>
   Optional data-subject="CS201" starts on one subject.
2. Or call the API directly:
   GET /v1/catalog — every subject + per-term counts (discovery)
   GET /v1/subjects — all 435 subjects with counts
   GET /v1/quiz?term=midterm&count=5 — mixed quiz from all subjects
   GET /v1/subjects/{code}/quiz?term=midterm&count=5 — subject quiz
   GET /v1/subjects/{code}/mcqs?term=midterm&page=1&per_page=50 — MCQs page by page
   GET /v1/search?q=computer&subject=CS201 — search inside one subject
   GET /v1/usage — my usage and remaining quota

Rules you must follow:
- Do NOT break my existing UI, layout, styling or responsiveness. Match my site's design, fonts and colours; test at phone width (390px) and desktop.
- Keep the "Powered by MIHORA" attribution visible, linking to https://study.mihora.tech — it is required by the API terms. Never remove or hide it.
- Handle errors properly: check res.ok, show the JSON "error" message to the user, handle 401 (bad key), 404 (unknown subject), 400 (missing parameter) and 429 (rate limit — wait for the Retry-After header).
- Limits: 5,000 requests/day, 60/minute and 50,000 MCQ records/day per key. Cache subject/catalog lists instead of refetching on every render; never bulk-download the whole bank.
- Show loading and empty states. Never expose my key anywhere except the widget tag / x-api-key header, and never commit it to a public repo for server-side use.
- MCQ wording must be shown exactly as the API returns it — do not rewrite questions or options.

WhatsApp bots: a ready-made WhatsApp bot prompt is coming soon (not available yet). Until then, you can still build one with this API: interactive setup (subject menu, midterm/finalterm choice, one MCQ at a time with answer buttons/replies, score at the end) so it works just like a web app inside WhatsApp. Use /v1/subjects for the menu, /v1/subjects/{code}/quiz for questions, keep session state per user, respect the same limits and attribution.

When done, tell me exactly which files you changed and how to test it.`}</Code></div>
        <p className="mt-2 text-sm text-slate-600"><strong>WhatsApp bots — prompt coming soon:</strong> a ready-made WhatsApp bot prompt is on its way and not available yet. The same API can already power an interactive WhatsApp bot (subject menu, midterm/finalterm choice, one MCQ at a time with replies/buttons, final score — just like a web app inside WhatsApp), and the prompt above tells your AI how to build it.</p>
        <p className="mt-2 text-sm text-slate-600">Tip: replace <code>YOUR_API_KEY</code> in both places before sending. Your AI does the rest — widget, quiz, search and error handling — without touching your design.</p>

        <button onClick={onNavigateHome} className="mt-10 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white">
          Practice MCQs on MIHORA <ArrowRight size={16} />
        </button>
      </ScrollReveal>
    </div>
  );
}
