// Build-time pack-data encoding (Wave A, 17 Dec 2026).
// Runs AFTER prerender (which reads plaintext public/midterm-data/*.json
// for SEO HTML). Encodes dist/midterm-data/*.json to base64(gzip(JSON))
// .txt — same scheme as demo-exam-data — and removes the plaintext JSON
// from dist, so the live site never serves bulk-readable pack JSON.
// Source JSON in public/ stays untouched (repo source of truth).
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const dir = path.resolve('dist/midterm-data');
if (!fs.existsSync(dir)) {
  console.error('encode-pack-data: dist/midterm-data missing');
  process.exit(1);
}
let n = 0;
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.json')) continue;
  const raw = fs.readFileSync(path.join(dir, f));
  // Validate JSON before encoding; fail loudly on corrupt data.
  JSON.parse(raw.toString('utf-8'));
  const enc = zlib.gzipSync(raw, { level: 9 }).toString('base64');
  fs.writeFileSync(path.join(dir, f.replace(/\.json$/, '.txt')), enc, 'utf-8');
  fs.unlinkSync(path.join(dir, f));
  n++;
}
console.log(`encode-pack-data: encoded ${n} pack files to .txt, plaintext JSON removed from dist`);
if (n === 0) process.exit(1);
