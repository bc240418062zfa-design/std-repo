// Pack payloads are served encoded: base64(gzip(JSON)) .txt files
// (build-time, scripts/encode-pack-data.ts) — same scheme as
// demo-exam-data. Words inside are verbatim; only transport changes.
export async function fetchPackPayload<T>(dataKey: string): Promise<T> {
  const res = await fetch(`/midterm-data/${encodeURIComponent(dataKey)}.txt`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const encoded = (await res.text()).trim();
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  let text: string;
  if (
    typeof DecompressionStream !== 'undefined' &&
    typeof Blob !== 'undefined' &&
    typeof Blob.prototype.stream === 'function'
  ) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    text = await new Response(stream).text();
  } else {
    const { gunzipToText } = await import('../components/demo-exam/inflateFallback');
    text = gunzipToText(bytes);
  }
  return JSON.parse(text) as T;
}
