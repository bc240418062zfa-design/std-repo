import React, { useState } from 'react';
import { Code2, KeyRound, Gauge, Puzzle, ArrowRight } from 'lucide-react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { CelestialPageHeader } from '../components/CelestialBackdrop';

// MIHORA MCQ API + Widget documentation (17 Dec 2026).
// API base: https://mihora-mcq-api.hr-5aa.workers.dev — free tier 500 requests/day/key.

const API = 'https://mihora-mcq-api.hr-5aa.workers.dev';
const CONTACT_EMAIL = 'hr@mihora.tech';

const ENDPOINTS: [string, string, string][] = [
  ['POST', '/v1/signup', 'Self-serve free key signup (form above). One key per email, shown once.'],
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

function SignupForm() {
  const [form, setForm] = useState({ name: '', email: '', website: '', useCase: '', company: '', agree: false });
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [apiKey, setApiKey] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === 'busy') return;
    setState('busy'); setMessage('');
    try {
      const res = await fetch(`${API}/v1/signup`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.apiKey) throw new Error(data.error || 'Signup failed. Please try again or email ' + CONTACT_EMAIL);
      setApiKey(data.apiKey); setState('done');
    } catch (err) {
      setState('error'); setMessage(err instanceof Error ? err.message : 'Signup failed.');
    }
  }
  if (state === 'done') return (
    <div className="mt-4 rounded-xl border border-green-300 bg-green-50 p-4 dark:border-green-700 dark:bg-green-950/40" role="status">
      <p className="font-bold text-green-800 dark:text-green-300">Your free API key (500 requests/day) — save it now, it is shown only once and is not emailed:</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <code className="flex-1 break-all rounded-lg bg-slate-900 px-3 py-2.5 text-[13px] text-green-300">{apiKey}</code>
        <button type="button" className="min-h-[44px] rounded-lg bg-blue-600 px-5 font-semibold text-white"
          onClick={async () => { try { await navigator.clipboard.writeText(apiKey); setCopied(true); } catch { setCopied(false); } }}>
          {copied ? 'Copied ✓' : 'Copy key'}
        </button>
      </div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Use it in the <code>x-api-key</code> header or the widget <code>data-api-key</code> below. Lost keys: email {CONTACT_EMAIL}.</p>
    </div>
  );
  return (
    <form onSubmit={submit} className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60" aria-label="Get a free MIHORA MCQ API key">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Your name
          <input required minLength={2} maxLength={80} autoComplete="name" className={inputCls} value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Ahmed Khan" /></label>
        <label className="text-sm font-semibold">Email (one key per email)
          <input required type="email" maxLength={120} autoComplete="email" className={inputCls} value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" /></label>
        <label className="text-sm font-semibold sm:col-span-2">Website / app
          <input required maxLength={200} className={inputCls} value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://your-site.example or app name" /></label>
        <label className="text-sm font-semibold sm:col-span-2">Use case
          <textarea required minLength={10} maxLength={500} rows={3} className={inputCls} value={form.useCase} onChange={e => set('useCase', e.target.value)} placeholder="e.g. CS201 midterm quiz widget for VU students on my study portal" /></label>
      </div>
      {/* Honeypot: hidden from humans, bots fill it and get a dead key. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label>Company<input tabIndex={-1} autoComplete="off" value={form.company} onChange={e => set('company', e.target.value)} /></label>
      </div>
      <label className="mt-4 flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
        <input required type="checkbox" className="mt-1 h-4 w-4" checked={form.agree} onChange={e => set('agree', e.target.checked)} />
        <span>I agree to show a visible “Powered by MIHORA” credit and not to bulk-download, redistribute or resell the MCQ bank.</span>
      </label>
      {state === 'error' && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">{message}</p>}
      <button type="submit" disabled={state === 'busy'} className="mt-4 min-h-[44px] w-full rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60 sm:w-auto">
        {state === 'busy' ? 'Creating your key…' : 'Get my free API key'}
      </button>
      <p className="mt-2 text-xs text-slate-500">Instant, no email needed. Key is shown once on this screen — copy and save it.</p>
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
          Fill this form and your key appears instantly — no waiting for an email. One key per email,
          500 requests/day. Keys can be revoked if the bank is bulk-scraped or attribution is removed.
          Lost your key or need a higher limit? Email <a className="font-semibold text-blue-600" href={`mailto:${CONTACT_EMAIL}?subject=MCQ%20API%20key%20help`}>{CONTACT_EMAIL}</a>.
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
