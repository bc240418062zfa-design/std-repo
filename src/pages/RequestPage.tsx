import React, { useEffect, useState } from 'react';
import { CONTACT_EMAILS } from '../config/contact';

// Masked inside the website (17 Dec 2026): students only ever see
// study.mihora.tech/request/ — the form posts to the requests backend
// API, whose URL never appears in the page UI.
const REQUESTS_API = 'https://mihora-complaints.hr-5aa.workers.dev';

const CATEGORIES = [
  'Assignment request',
  'GDB request',
  'Complaint',
  'Something not working',
  'Contact owner / Other',
] as const;
const PRIORITIES = ['Low', 'Normal', 'High', 'Urgent'] as const;
const MAX_ATTACH = 2 * 1024 * 1024;

const inputCls =
  'w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 transition focus:border-indigo-500 focus:outline-none focus:ring-[3px] focus:ring-indigo-500/20';
const labelCls = 'mb-1.5 mt-5 block text-sm font-semibold text-slate-900 first:mt-0';

export function RequestPage({ onNavigateHome }: { onNavigateHome: () => void }) {
  const [category, setCategory] = useState<string>('Complaint');
  const [priority, setPriority] = useState<string>('Normal');
  const [subject, setSubject] = useState('');
  const [page, setPage] = useState('');
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string; id?: string } | null>(null);

  const [trackId, setTrackId] = useState('');
  const [trackBusy, setTrackBusy] = useState(false);
  const [trackResult, setTrackResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('page')) setPage((q.get('page') || '').slice(0, 300));
    if (q.get('subject')) setSubject((q.get('subject') || '').slice(0, 20).toUpperCase());
    const type = (q.get('type') || '').toLowerCase();
    if (type) {
      const hit = CATEGORIES.find((c) => c.toLowerCase().includes(type));
      if (hit) setCategory(hit);
    }
    if (q.get('id')) setTrackId(q.get('id') || '');
    document.title = 'Request / Report a Problem | MIHORA VU Study';
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    if (message.trim().length < 10) {
      setResult({ ok: false, text: 'Please write a little more detail (at least 10 characters) so we can help properly.' });
      return;
    }
    if (file && file.size > MAX_ATTACH) {
      setResult({ ok: false, text: 'Attachment is larger than 2 MB. Please choose a smaller file.' });
      return;
    }
    const fd = new FormData();
    fd.append('category', category);
    fd.append('priority', priority);
    fd.append('subject', subject);
    fd.append('page', page);
    fd.append('message', message);
    fd.append('name', name);
    fd.append('email', email);
    fd.append('website', website);
    if (file) fd.append('file', file);
    setBusy(true);
    try {
      const r = await fetch(`${REQUESTS_API}/api/complaints`, { method: 'POST', body: fd });
      const d = await r.json().catch(() => ({} as Record<string, string>));
      if (r.ok) {
        setResult({
          ok: true,
          id: d.id,
          text: `Received, thank you! Your tracking ID is ${d.id}. Save it — you can check the status below anytime.`,
        });
        setMessage('');
        setFile(null);
        setTrackId(d.id || '');
      } else {
        setResult({ ok: false, text: d.error || 'Something went wrong. Please try again.' });
      }
    } catch {
      setResult({ ok: false, text: 'Network error. Please check your connection and try again.' });
    }
    setBusy(false);
  }

  async function checkStatus() {
    const id = trackId.trim().toLowerCase();
    setTrackResult(null);
    if (!id) {
      setTrackResult({ ok: false, text: 'Please enter your tracking ID.' });
      return;
    }
    setTrackBusy(true);
    try {
      const r = await fetch(`${REQUESTS_API}/api/status?id=${encodeURIComponent(id)}`);
      const d = await r.json().catch(() => ({} as Record<string, string>));
      if (r.ok) {
        setTrackResult({
          ok: true,
          text: `${d.category}${d.subject ? ` · ${d.subject}` : ''} — status: ${
            d.status === 'resolved' ? 'Resolved' : 'Open — we are looking into it'
          }. Sent on ${new Date(Number(d.createdAt)).toLocaleString()}.`,
        });
      } else {
        setTrackResult({ ok: false, text: d.error || 'Not found.' });
      }
    } catch {
      setTrackResult({ ok: false, text: 'Network error. Please try again.' });
    }
    setTrackBusy(false);
  }

  return (
    <main className="mx-auto w-full max-w-[660px] px-4 pb-16 pt-6 sm:pt-10">
      <div className="mb-6 rounded-[20px] bg-gradient-to-br from-indigo-600 to-purple-600 p-6 text-white shadow-[0_12px_32px_rgba(79,70,229,0.28)] sm:p-7">
        <span className="mb-3 inline-block rounded-full border border-white/35 bg-white/20 px-3 py-0.5 text-[12.5px] font-semibold">
          No sign-in needed
        </span>
        <h1 className="mb-2 text-[26px] font-extrabold tracking-tight">How can we help?</h1>
        <p className="text-[14.5px] leading-relaxed text-white/95">
          Request an assignment or GDB, report a problem, or contact the owner. You will get a
          tracking ID to check your request status anytime.
        </p>
      </div>

      <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(17,24,39,0.05)] sm:p-6">
        <form onSubmit={submit} noValidate>
          <span className={labelCls}>What is this about? *</span>
          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Request type">
            {CATEGORIES.map((c, i) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={category === c}
                onClick={() => setCategory(c)}
                className={`flex min-h-[52px] items-center justify-center rounded-[14px] border-[1.5px] px-3 py-3 text-center text-[14.5px] font-semibold transition ${
                  i === CATEGORIES.length - 1 ? 'col-span-2' : ''
                } ${
                  category === c
                    ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 text-indigo-700 ring-[3px] ring-indigo-500/15'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-indigo-300'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid gap-x-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="req-subject" className={labelCls}>Subject code (if any)</label>
              <input
                id="req-subject"
                className={`${inputCls} uppercase`}
                maxLength={20}
                placeholder="e.g. CS201"
                value={subject}
                onChange={(e) => setSubject(e.target.value.toUpperCase())}
              />
            </div>
            <div>
              <label htmlFor="req-priority" className={labelCls}>Priority</label>
              <select
                id="req-priority"
                className={inputCls}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <label htmlFor="req-page" className={labelCls}>Page link (if about a specific page)</label>
          <input
            id="req-page"
            className={inputCls}
            maxLength={300}
            placeholder="Paste the page link here"
            value={page}
            onChange={(e) => setPage(e.target.value)}
          />

          <label htmlFor="req-message" className={labelCls}>Your message *</label>
          <textarea
            id="req-message"
            className={`${inputCls} min-h-[130px] resize-y`}
            maxLength={2000}
            required
            placeholder="Explain clearly — assignment/GDB question, what is not working, or your complaint..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <label htmlFor="req-file" className={labelCls}>
            Attachment (optional, max 2 MB — screenshot, PDF, DOC)
          </label>
          <input
            id="req-file"
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.doc,.docx,.txt"
            className={inputCls}
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <p className="mt-1.5 text-[12.5px] text-slate-500">
            {file
              ? `Selected: ${file.name} (${(file.size / 1024).toFixed(0)} KB)${file.size > MAX_ATTACH ? ' — too large, max 2 MB' : ''}`
              : 'Images, PDF, Word or text files up to 2 MB.'}
          </p>

          <div className="grid gap-x-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="req-name" className={labelCls}>Your name (optional)</label>
              <input
                id="req-name"
                className={inputCls}
                maxLength={80}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="req-email" className={labelCls}>Your email (optional)</label>
              <input
                id="req-email"
                type="email"
                className={inputCls}
                maxLength={120}
                autoComplete="email"
                placeholder="Only if you want a reply"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
            <label>
              Leave this empty
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="mt-6 min-h-[52px] w-full rounded-[14px] bg-gradient-to-br from-indigo-600 to-purple-600 px-4 py-3.5 text-base font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)] transition disabled:opacity-60 disabled:shadow-none"
          >
            {busy ? 'Sending...' : 'Send request'}
          </button>
          {result && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-4 rounded-xl border px-4 py-3.5 text-[14.5px] leading-relaxed ${
                result.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {result.text}
            </div>
          )}
        </form>
      </div>

      <div className="mt-6 rounded-[20px] border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(17,24,39,0.05)] sm:p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Check your request status</h2>
        <label htmlFor="req-track" className={labelCls}>Tracking ID</label>
        <input
          id="req-track"
          className={`${inputCls} lowercase`}
          maxLength={20}
          placeholder="e.g. a1b2c3d4"
          value={trackId}
          onChange={(e) => setTrackId(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') checkStatus();
          }}
        />
        <button
          type="button"
          disabled={trackBusy}
          onClick={checkStatus}
          className="mt-4 min-h-[48px] w-full rounded-[14px] bg-slate-900 px-4 py-3 text-base font-bold text-white transition disabled:opacity-60"
        >
          {trackBusy ? 'Checking...' : 'Check status'}
        </button>
        {trackResult && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-4 rounded-xl border px-4 py-3.5 text-[14.5px] leading-relaxed ${
              trackResult.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {trackResult.text}
          </div>
        )}
      </div>

      <p className="mt-5 text-center text-[13px] leading-relaxed text-slate-500">
        Prefer email? Write to{' '}
        <a href={`mailto:${CONTACT_EMAILS.support}`} className="font-semibold text-indigo-600 hover:underline">{CONTACT_EMAILS.support}</a>.
        <br />
        One request per 50 minutes, so every request gets proper attention.
        <br />
        <button type="button" onClick={onNavigateHome} className="font-semibold text-indigo-600 hover:underline">
          Back to homepage
        </button>
      </p>
    </main>
  );
}
