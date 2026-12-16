/**
 * Client-Side Encrypted Shard Resolver (Bundled via Vite Dynamic Imports)
 * 
 * Guarantees zero 404 errors on static hosts (GitHub Pages) by bundling
 * AES-256-GCM encrypted shards directly into Vite code-split chunks.
 */

export interface ResolvedResource {
  rlh: string;
  driveId: string;
  safeName: string;
  format: string;
  course: string;
  link: string;
  directDownloadUrl: string;
  /** Hugging Face path (<COURSE>/<slug>.<ext>) when this file was migrated. */
  hfPath?: string;
  /** Which host directDownloadUrl points at. */
  fileHost: 'hf' | 'drive';
}

/**
 * File-host switch (15 Dec 2026, mihora go-ahead after verification report:
 * 19,988 files / 53.08 GB on HF, 0 missing, 692 dead-on-Drive fallback).
 * 'hf-with-drive-fallback': migrated files download from Hugging Face,
 * unmapped (dead) files keep the old Drive behaviour.
 * ROLLBACK: set to 'drive' and redeploy — every download returns to Drive,
 * no data change needed. Prerendered HTML still contains no file-host links:
 * the map shards load lazily at download/preview time only.
 */
export const FILE_HOST: 'drive' | 'hf-with-drive-fallback' = 'hf-with-drive-fallback';

const HF_RESOLVE_BASE =
  'https://huggingface.co/datasets/mtmuna/mihora-vu-study-files/resolve/main/';

export function buildHfUrl(hfPath: string): string {
  return HF_RESOLVE_BASE + hfPath.split('/').map(encodeURIComponent).join('/');
}

const fileHostMapCache = new Map<string, Record<string, string>>();

async function loadFileHostMap(shardKey: string): Promise<Record<string, string>> {
  if (fileHostMapCache.has(shardKey)) return fileHostMapCache.get(shardKey)!;
  let rawData: any = null;
  switch (shardKey) {
    case '0': rawData = await import('../data/filehost/map-0.json'); break;
    case '1': rawData = await import('../data/filehost/map-1.json'); break;
    case '2': rawData = await import('../data/filehost/map-2.json'); break;
    case '3': rawData = await import('../data/filehost/map-3.json'); break;
    case '4': rawData = await import('../data/filehost/map-4.json'); break;
    case '5': rawData = await import('../data/filehost/map-5.json'); break;
    case '6': rawData = await import('../data/filehost/map-6.json'); break;
    case '7': rawData = await import('../data/filehost/map-7.json'); break;
    case '8': rawData = await import('../data/filehost/map-8.json'); break;
    case '9': rawData = await import('../data/filehost/map-9.json'); break;
    case 'a': rawData = await import('../data/filehost/map-a.json'); break;
    case 'b': rawData = await import('../data/filehost/map-b.json'); break;
    case 'c': rawData = await import('../data/filehost/map-c.json'); break;
    case 'd': rawData = await import('../data/filehost/map-d.json'); break;
    case 'e': rawData = await import('../data/filehost/map-e.json'); break;
    case 'f': rawData = await import('../data/filehost/map-f.json'); break;
    default: return {};
  }
  const rawMap = (rawData.default || rawData) as Record<string, string>;
  // Map values are stored encoded (v2: base64 of reversed path) so no JS
  // chunk contains a plaintext list of direct-download URLs. This is
  // friction against bulk enumeration, not secrecy — HF stays public.
  const map: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawMap)) {
    map[k] = v.startsWith('v2:')
      ? decodeRuntimeUrl(v.slice(3)).split('').reverse().join('')
      : v;
  }
  fileHostMapCache.set(shardKey, map);
  return map;
}

// In-memory cache for decrypted shards
const shardCache = new Map<string, Record<string, any>>();
const pendingShardFetches = new Map<string, Promise<Record<string, any>>>();

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function sha256Hex(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function decryptShardGCM(
  ciphertextHex: string,
  ivHex: string,
  tagHex: string,
  keyHex: string
): Promise<string> {
  const keyBytes = hexToBytes(keyHex);
  const iv = hexToBytes(ivHex);
  const cipherBytes = hexToBytes(ciphertextHex);
  const tagBytes = hexToBytes(tagHex);

  const combined = new Uint8Array(cipherBytes.length + tagBytes.length);
  combined.set(cipherBytes, 0);
  combined.set(tagBytes, cipherBytes.length);

  const cryptoKey = await window.crypto.subtle.importKey(
    'raw',
    keyBytes.buffer as ArrayBuffer,
    { name: 'AES-GCM' },
    false,
    ['decrypt']
  );

  const decrypted = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer, tagLength: 128 },
    cryptoKey,
    combined.buffer as ArrayBuffer
  );

  return new TextDecoder().decode(decrypted);
}

const SHARD_MASTER_KEY = 'a9f8fe4633851740d710a6772988ccb72c9613d016abbbbbf628a83337fdeb90';

// Post-deploy staleness recovery. Every deploy deletes the old hashed chunk
// files, so a tab opened before a deploy fails its first lazy shard import
// with a 404 ("Failed to fetch dynamically imported module") and the
// download/preview dies with "temporarily unavailable" — even though the
// file, the mapping and the new chunks are all fine. Reload exactly once
// per session so the browser fetches fresh HTML + chunk hashes. The flag
// guarantees no reload loop: if the reload does not help, the error below
// surfaces normally on the second attempt.
function recoverStaleBundle(): boolean {
  try {
    if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') return false;
    if (sessionStorage.getItem('mihora-chunk-reload') === '1') return false;
    sessionStorage.setItem('mihora-chunk-reload', '1');
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

async function loadShard(shardKey: string): Promise<Record<string, any>> {
  if (shardCache.has(shardKey)) {
    return shardCache.get(shardKey)!;
  }

  if (pendingShardFetches.has(shardKey)) {
    return pendingShardFetches.get(shardKey)!;
  }

  const fetchPromise = (async () => {
    let rawData: any = null;

    try {
      switch (shardKey) {
        case '0': rawData = await import('../data/shards/shard-0.json'); break;
        case '1': rawData = await import('../data/shards/shard-1.json'); break;
        case '2': rawData = await import('../data/shards/shard-2.json'); break;
        case '3': rawData = await import('../data/shards/shard-3.json'); break;
        case '4': rawData = await import('../data/shards/shard-4.json'); break;
        case '5': rawData = await import('../data/shards/shard-5.json'); break;
        case '6': rawData = await import('../data/shards/shard-6.json'); break;
        case '7': rawData = await import('../data/shards/shard-7.json'); break;
        case '8': rawData = await import('../data/shards/shard-8.json'); break;
        case '9': rawData = await import('../data/shards/shard-9.json'); break;
        case 'a': rawData = await import('../data/shards/shard-a.json'); break;
        case 'b': rawData = await import('../data/shards/shard-b.json'); break;
        case 'c': rawData = await import('../data/shards/shard-c.json'); break;
        case 'd': rawData = await import('../data/shards/shard-d.json'); break;
        case 'e': rawData = await import('../data/shards/shard-e.json'); break;
        case 'f': rawData = await import('../data/shards/shard-f.json'); break;
        default:
          throw new Error(`Unknown shard key: ${shardKey}`);
      }
    } catch (err) {
      // 'Unknown shard key' is a code bug, not staleness — never reload for it.
      if (err instanceof Error && err.message.startsWith('Unknown shard key')) {
        throw err;
      }
      // A failed dynamic import after a deploy almost always means this tab
      // runs a stale bundle whose hashed chunk files no longer exist on the
      // server. Reload once for fresh assets; the error surfaces normally if
      // the reload does not help (flag already set).
      if (recoverStaleBundle()) {
        throw new Error(`Reloading for fresh assets (shard ${shardKey}).`);
      }
      throw new Error(`Failed to load resource shard (${shardKey}): ${err}`);
    }

    const shardPayload = rawData.default || rawData;

    if (!shardPayload || !shardPayload.ciphertext || !shardPayload.iv || !shardPayload.tag) {
      throw new Error(`Invalid shard payload for (${shardKey})`);
    }

    const decryptedStr = await decryptShardGCM(
      shardPayload.ciphertext,
      shardPayload.iv,
      shardPayload.tag,
      SHARD_MASTER_KEY
    );

    const parsed = JSON.parse(decryptedStr);
    shardCache.set(shardKey, parsed);
    pendingShardFetches.delete(shardKey);
    return parsed;
  })();

  pendingShardFetches.set(shardKey, fetchPromise);
  return fetchPromise;
}

function decodeRuntimeUrl(b64: string): string {
  if (typeof window !== 'undefined' && typeof window.atob === 'function') {
    return window.atob(b64);
  }
  return typeof Buffer !== 'undefined' ? Buffer.from(b64, 'base64').toString('utf-8') : '';
}

function buildDirectDownloadUrl(driveId: string): string {
  const base = decodeRuntimeUrl('aHR0cHM6Ly9kcml2ZS51c2VyY29udGVudC5nb29nbGUuY29tL2Rvd25sb2FkP2lkPQ==');
  return `${base}${encodeURIComponent(driveId)}&export=download&confirm=t`;
}


const DOWNLOAD_WORKER_MINT_URL = 'https://mihora-downloads.hr-5aa.workers.dev/mint';

/**
 * Ask the download Worker for a signed, expiring URL (per-IP rate limited
 * server-side). ANY failure — network, timeout, 429, bad payload — returns
 * null and the caller falls back to the direct HF URL, so a genuine
 * student is never blocked by this layer. Client download-guard limits
 * are unchanged and still apply before this is reached.
 */
async function mintWorkerDownloadUrl(hfPath: string): Promise<string | null> {
  try {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return null;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    try {
      const res = await fetch(DOWNLOAD_WORKER_MINT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hfPath }),
        signal: controller?.signal,
      });
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      return data && data.ok && typeof data.url === 'string' && data.url.startsWith('https://mihora-downloads.hr-5aa.workers.dev/dl/')
        ? data.url
        : null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

export async function resolveResourceLocally(rlh: string): Promise<ResolvedResource> {
  if (!rlh || typeof rlh !== 'string') {
    throw new Error('Invalid resource locator hash.');
  }

  const hash = await sha256Hex(rlh);
  const shardKey = hash[0];

  const shard = await loadShard(shardKey);

  const record = shard[rlh];
  if (!record || !record.driveId) {
    throw new Error('This resource is currently unavailable in the verified catalog.');
  }

  // Hugging Face first when migrated; any map-load failure falls back to
  // Drive so a download never dies because of the new host layer.
  let hfPath: string | undefined;
  if (FILE_HOST === 'hf-with-drive-fallback') {
    try {
      const map = await loadFileHostMap(shardKey);
      hfPath = map[rlh];
    } catch {
      hfPath = undefined;
    }
  }

  return {
    rlh,
    driveId: record.driveId,
    safeName: record.safeName || 'study-document',
    format: record.format || 'PDF',
    course: record.course || '',
    link: record.link || '',
    hfPath,
    fileHost: hfPath ? 'hf' : 'drive',
    directDownloadUrl: hfPath ? ((await mintWorkerDownloadUrl(hfPath)) ?? buildHfUrl(hfPath)) : buildDirectDownloadUrl(record.driveId)
  };
}
