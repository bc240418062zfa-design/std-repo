import React from 'react';
import { Code2, KeyRound, Gauge, Puzzle, ArrowRight } from 'lucide-react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { CelestialPageHeader } from '../components/CelestialBackdrop';

// MIHORA MCQ API + Widget documentation (17 Dec 2026).
// API base: https://mihora-mcq-api.hr-5aa.workers.dev — free tier 500 requests/day/key.

const API = 'https://mihora-mcq-api.hr-5aa.workers.dev';
const CONTACT_EMAIL = 'hr@mihora.tech';

const ENDPOINTS: [string, string, string][] = [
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

        <h2 className="mt-10 flex items-center gap-2 text-xl font-bold"><KeyRound size={20} /> 1. Get a free API key</h2>
        <p className="mt-2 text-slate-700">
          Email <a className="font-semibold text-blue-600" href={`mailto:${CONTACT_EMAIL}?subject=MCQ%20API%20key%20request`}>{CONTACT_EMAIL}</a> with
          your name, your website/app link, and the subjects you plan to use. One key per person/site.
          Keys can be revoked if the bank is bulk-scraped or attribution is removed.
        </p>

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
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3">Method</th><th className="p-3">Endpoint</th><th className="p-3">What it does</th></tr></thead>
            <tbody>{ENDPOINTS.map(([m, e, d]) => (
              <tr key={e} className="border-t border-slate-100"><td className="p-3 font-semibold">{m}</td><td className="p-3"><code className="break-all">{e}</code></td><td className="p-3 text-slate-600">{d}</td></tr>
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
