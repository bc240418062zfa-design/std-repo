/**
 * Pure-JS gzip decoder — fallback for browsers without
 * DecompressionStream (Safari < 16.4, older in-app webviews).
 *
 * This module is lazy-loaded (dynamic import in data.ts) ONLY when
 * DecompressionStream is missing, so modern browsers never download it.
 * It implements just enough of RFC 1952 (gzip container) + RFC 1951
 * (DEFLATE) to decode the demo-exam subject files: stored, fixed-Huffman
 * and dynamic-Huffman blocks. No dependencies.
 */

// Length codes 257..285: base lengths and extra-bit counts (RFC 1951 §3.2.5).
const LENGTH_BASE = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59,
  67, 83, 99, 115, 131, 163, 195, 227, 258,
];
const LENGTH_EXTRA = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5,
  5, 5, 5, 0,
];
// Distance codes 0..29: base distances and extra-bit counts.
const DIST_BASE = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513,
  769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
];
const DIST_EXTRA = [
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10,
  11, 11, 12, 12, 13, 13,
];
// Order in which code-length-code lengths are stored (RFC 1951 §3.2.7).
const CLEN_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

interface Huffman {
  /** counts[len] = number of codes with that bit length. */
  counts: Uint16Array;
  /** Symbols sorted by (length, symbol) — canonical order. */
  symbols: Uint16Array;
}

function buildHuffman(lengths: ArrayLike<number>): Huffman {
  const counts = new Uint16Array(16);
  for (let i = 0; i < lengths.length; i++) counts[lengths[i]]++;
  counts[0] = 0;
  const offsets = new Uint16Array(16);
  for (let len = 1; len < 16; len++) {
    offsets[len] = offsets[len - 1] + counts[len - 1];
  }
  const symbols = new Uint16Array(lengths.length);
  for (let sym = 0; sym < lengths.length; sym++) {
    if (lengths[sym] !== 0) symbols[offsets[lengths[sym]]++] = sym;
  }
  return { counts, symbols };
}

class BitReader {
  private pos = 0;
  private bitBuf = 0;
  private bitLen = 0;

  constructor(private bytes: Uint8Array) {}

  /** Read `n` bits, LSB-first (DEFLATE packs Huffman codes MSB-first within
   *  the code, which the symbol decoder handles by accumulating one bit at
   *  a time). */
  bits(n: number): number {
    while (this.bitLen < n) {
      if (this.pos >= this.bytes.length) throw new Error('inflate: truncated stream');
      this.bitBuf |= this.bytes[this.pos++] << this.bitLen;
      this.bitLen += 8;
    }
    const value = this.bitBuf & ((1 << n) - 1);
    this.bitBuf >>>= n;
    this.bitLen -= n;
    return value;
  }

  alignToByte(): void {
    const drop = this.bitLen % 8;
    this.bitBuf >>>= drop;
    this.bitLen -= drop;
  }

  byte(): number {
    return this.bits(8);
  }

  decode(huff: Huffman): number {
    let code = 0;
    let first = 0;
    let index = 0;
    for (let len = 1; len <= 15; len++) {
      code |= this.bits(1);
      const count = huff.counts[len];
      if (code - first < count) return huff.symbols[index + (code - first)];
      index += count;
      first = (first + count) << 1;
      code <<= 1;
    }
    throw new Error('inflate: invalid Huffman code');
  }
}

function inflateBlock(
  reader: BitReader,
  litHuff: Huffman,
  distHuff: Huffman,
  out: number[],
): void {
  for (;;) {
    const sym = reader.decode(litHuff);
    if (sym < 256) {
      out.push(sym);
    } else if (sym === 256) {
      return;
    } else {
      const lenIdx = sym - 257;
      if (lenIdx >= LENGTH_BASE.length) throw new Error('inflate: bad length code');
      const length = LENGTH_BASE[lenIdx] + reader.bits(LENGTH_EXTRA[lenIdx]);
      const distSym = reader.decode(distHuff);
      if (distSym >= DIST_BASE.length) throw new Error('inflate: bad distance code');
      const dist = DIST_BASE[distSym] + reader.bits(DIST_EXTRA[distSym]);
      if (dist > out.length) throw new Error('inflate: distance too far back');
      let from = out.length - dist;
      for (let i = 0; i < length; i++) out.push(out[from++]);
    }
  }
}

function inflate(bytes: Uint8Array): Uint8Array {
  const reader = new BitReader(bytes);
  const out: number[] = [];
  let final = false;
  while (!final) {
    final = reader.bits(1) === 1;
    const type = reader.bits(2);
    if (type === 0) {
      // Stored block.
      reader.alignToByte();
      const len = reader.byte() | (reader.byte() << 8);
      reader.byte();
      reader.byte(); // NLEN (one's complement of LEN) — not verified.
      for (let i = 0; i < len; i++) out.push(reader.byte());
    } else if (type === 1 || type === 2) {
      let litHuff: Huffman;
      let distHuff: Huffman;
      if (type === 1) {
        // Fixed Huffman tables (RFC 1951 §3.2.6).
        const litLengths = new Uint8Array(288);
        litLengths.fill(8, 0, 144);
        litLengths.fill(9, 144, 256);
        litLengths.fill(7, 256, 280);
        litLengths.fill(8, 280, 288);
        const distLengths = new Uint8Array(32).fill(5);
        litHuff = buildHuffman(litLengths);
        distHuff = buildHuffman(distLengths);
      } else {
        // Dynamic Huffman tables (RFC 1951 §3.2.7).
        const hlit = reader.bits(5) + 257;
        const hdist = reader.bits(5) + 1;
        const hclen = reader.bits(4) + 4;
        const clenLengths = new Uint8Array(19);
        for (let i = 0; i < hclen; i++) {
          clenLengths[CLEN_ORDER[i]] = reader.bits(3);
        }
        const clenHuff = buildHuffman(clenLengths);
        const lengths = new Uint8Array(hlit + hdist);
        let i = 0;
        while (i < lengths.length) {
          const sym = reader.decode(clenHuff);
          if (sym < 16) {
            lengths[i++] = sym;
          } else if (sym === 16) {
            if (i === 0) throw new Error('inflate: repeat with no previous length');
            const prev = lengths[i - 1];
            const repeat = 3 + reader.bits(2);
            for (let r = 0; r < repeat; r++) lengths[i++] = prev;
          } else if (sym === 17) {
            i += 3 + reader.bits(3);
          } else {
            i += 11 + reader.bits(7);
          }
        }
        if (i > lengths.length) throw new Error('inflate: code lengths overflow');
        litHuff = buildHuffman(lengths.subarray(0, hlit));
        distHuff = buildHuffman(lengths.subarray(hlit));
      }
      inflateBlock(reader, litHuff, distHuff, out);
    } else {
      throw new Error('inflate: invalid block type');
    }
  }
  return Uint8Array.from(out);
}

/**
 * Decode a gzip byte stream to text. Skips the gzip header (including
 * optional FEXTRA/FNAME/FCOMMENT/FHCRC fields) and the CRC32/ISIZE
 * trailer; the payload JSON parse downstream is the integrity check.
 */
export function gunzipToText(bytes: Uint8Array): string {
  if (bytes.length < 18 || bytes[0] !== 0x1f || bytes[1] !== 0x8b || bytes[2] !== 8) {
    throw new Error('gunzip: not a gzip stream');
  }
  const flags = bytes[3];
  let pos = 10;
  if (flags & 0x04) {
    // FEXTRA
    const xlen = bytes[pos] | (bytes[pos + 1] << 8);
    pos += 2 + xlen;
  }
  if (flags & 0x08) {
    // FNAME, zero-terminated
    while (pos < bytes.length && bytes[pos++] !== 0) { /* skip */ }
  }
  if (flags & 0x10) {
    // FCOMMENT, zero-terminated
    while (pos < bytes.length && bytes[pos++] !== 0) { /* skip */ }
  }
  if (flags & 0x02) pos += 2; // FHCRC
  const inflated = inflate(bytes.subarray(pos, bytes.length - 8));
  return new TextDecoder('utf-8').decode(inflated);
}
