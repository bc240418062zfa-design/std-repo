// Build-time WordPress-variant expansion for phantom redirects.
//
// Root cause of the 20-batch whack-a-mole: Google's "Not found (404)"
// examples rotate through WordPress duplicate-upload names of the SAME
// base slug — base, then -1, then -2, -3, -4 … — and every rotation
// needed a new hand-mapped batch. This module makes every mapped
// legacy slug automatically cover its numbered duplicate variants
// (-1..-9) as generated redirect pages, so the next rotation of a
// known base is already a real page returning HTTP 200 + meta refresh
// instead of a fresh 404.
//
// It generates from the existing maps in src/utils/docRedirects.ts —
// no hand-written entries, and docRedirects.ts itself is untouched.
// Variants inherit the base key's target (already validated). A
// variant that turns out to be a real page is SKIPPED (never written),
// so a variant can never shadow real content; the builders in
// scripts/prerender-routes.ts enforce that.
//
// Scope: only paper-like keys get variants. Template/auth/calculator
// paths (/auth/*, /api/*, /_next/*, /q/*, /category/*, /images/*,
// /sitemap-*.xml, the /4x4-calculator and /average-calculator
// families, /subjects) have no WordPress duplicate forms, so they
// are excluded. Multi-segment doc slugs (the notes chapters,
// 'chemistry-notes/chapter-7-...') are excluded too — they are not
// file names.
//
// Variant forms mirror observed WordPress naming:
//   - 'X-1024x576.png' thumbnail -> 'X-N-1024x576.png' (the -N goes
//     before the size suffix, matching observed files like
//     '...-munir-1-1024x576.png')
//   - 'X.pdf' / 'X.png' -> 'X-N.pdf' (before the extension)
//   - everything else -> 'X-N'
import { DOC_REDIRECTS, SITE_REDIRECTS } from '../src/utils/docRedirects';

export const VARIANT_MIN = 1;
export const VARIANT_MAX = 9;

export interface RedirectVariant {
  /** Variant from-path: a /doc/ slug for kind 'doc', a full path (leading slash) for kind 'site'. */
  from: string;
  /** Redirect target inherited from the base key. */
  target: string;
  /** The mapped key this variant was generated from. */
  base: string;
  kind: 'doc' | 'site';
}

// Site key forms that are NOT paper URLs — numbered variants of these
// are meaningless (auth endpoints, calculator families, template
// routes, the sitemap file). Matched as path prefixes (trailing slash
// ignored) so '/4x4-calculator/calculate/' is excluded too.
const SITE_VARIANT_EXCLUDED_PREFIXES = [
  '/auth/',
  '/api/',
  '/_next/',
  '/q/',
  '/category/',
  '/images/',
  '/4x4-calculator',
  '/average-calculator'
];

const SITE_VARIANT_EXCLUDED_EXACT = new Set(['/subjects', '/sitemap-assignments.xml', '/midterm-prep']);
// '/midterm-prep' is a real former hub route (now a redirect to /prep-hub),
// not a legacy WordPress slug — it has no -1..-9 duplicate forms.

/** Doc slugs are single segments; multi-segment slugs (notes chapters) are not file names. */
export function isDocVariantEligible(slug: string): boolean {
  if (!slug || slug.includes('/')) return false;
  return true;
}

export function isSiteVariantEligible(fromPath: string): boolean {
  const clean = `/${fromPath.replace(/^\/+/, '').replace(/\/+$/, '')}`;
  if (clean === '/' || SITE_VARIANT_EXCLUDED_EXACT.has(clean)) return false;
  for (const prefix of SITE_VARIANT_EXCLUDED_PREFIXES) {
    const p = prefix.replace(/\/+$/, '');
    if (clean === p || clean.startsWith(`${p}/`) || clean.startsWith(p)) return false;
  }
  return true;
}

/** The -1..-9 variant forms of one mapped key. */
export function variantForms(key: string): string[] {
  const out: string[] = [];
  for (let n = VARIANT_MIN; n <= VARIANT_MAX; n++) {
    const thumb = key.match(/^(.*)-(\d+x\d+)(\.[a-z0-9]+)$/i);
    if (thumb) {
      out.push(`${thumb[1]}-${n}-${thumb[2]}${thumb[3]}`);
      continue;
    }
    const ext = key.match(/^(.*)(\.(?:pdf|doc|docx|ppt|pptx|jpg|jpeg|png))$/i);
    if (ext) {
      out.push(`${ext[1]}-${n}${ext[2]}`);
      continue;
    }
    out.push(`${key.replace(/\/+$/, '')}-${n}`);
  }
  return out;
}

function cleanSitePath(fromPath: string): string {
  return `/${fromPath.replace(/^\/+/, '').replace(/\/+$/, '')}`;
}

/**
 * Variants of the TARGETS: every real /doc/ page a mapping points to
 * also gets its own -1..-9 variants, in /doc/ form and in root form.
 * This closes the other half of the rotation — Google enumerates the
 * duplicates of the REAL base just as it does of the phantom ones
 * (e.g. cs411-grand-quiz-...-pdf is a real file whose -2/-3 are real
 * and whose -4 was a batch-20 phantom; -1 and -5..-9 would otherwise
 * each need their own batch). Variants that turn out to be real files
 * or already-mapped keys are deduped here and skipped by the builders.
 * Hub targets (/past-papers, /courses/*, …) are not file slugs, so
 * they get no variants. Prefix forms (/download/, /view-pdf/, …) of
 * target variants are deliberately NOT generated — that cross-product
 * is a follow-up if a rotation ever shows one.
 */
export function expandTargetVariants(): RedirectVariant[] {
  const targets = new Set<string>();
  for (const target of [...Object.values(DOC_REDIRECTS), ...Object.values(SITE_REDIRECTS)]) {
    if (target.startsWith('/doc/')) {
      targets.add(target.slice(5).replace(/\/+$/, ''));
    }
  }
  const variants: RedirectVariant[] = [];
  const seen = new Set<string>();
  for (const slug of targets) {
    for (let n = VARIANT_MIN; n <= VARIANT_MAX; n++) {
      const docFrom = `${slug}-${n}`;
      if (!DOC_REDIRECTS[docFrom] && !seen.has(`doc:${docFrom}`)) {
        seen.add(`doc:${docFrom}`);
        variants.push({ from: docFrom, target: `/doc/${slug}`, base: slug, kind: 'doc' });
      }
      const siteFrom = `/${slug}-${n}`;
      if (
        !SITE_REDIRECTS[siteFrom] &&
        !SITE_REDIRECTS[`${siteFrom}/`] &&
        !seen.has(`site:${siteFrom}`)
      ) {
        seen.add(`site:${siteFrom}`);
        variants.push({ from: siteFrom, target: `/doc/${slug}`, base: slug, kind: 'site' });
      }
    }
  }
  return variants;
}

/**
 * Every -1..-9 variant of every eligible mapped key. Deduped against
 * the explicit maps (a variant that is already a mapped key is not
 * generated twice) and against itself. Collision with a real page is
 * checked by the builders in scripts/prerender-routes.ts, which skip
 * such variants instead of writing them.
 */
export function expandRedirectVariants(): RedirectVariant[] {
  const variants: RedirectVariant[] = [];
  const seen = new Set<string>();

  for (const [slug, target] of Object.entries(DOC_REDIRECTS)) {
    if (!isDocVariantEligible(slug)) continue;
    for (const v of variantForms(slug)) {
      if (DOC_REDIRECTS[v]) continue;
      if (seen.has(`doc:${v}`)) continue;
      seen.add(`doc:${v}`);
      variants.push({ from: v, target, base: slug, kind: 'doc' });
    }
  }

  for (const [fromPath, target] of Object.entries(SITE_REDIRECTS)) {
    if (!isSiteVariantEligible(fromPath)) continue;
    for (const v of variantForms(fromPath)) {
      const clean = cleanSitePath(v);
      if (
        SITE_REDIRECTS[v] ||
        SITE_REDIRECTS[`${v}/`] ||
        SITE_REDIRECTS[clean] ||
        SITE_REDIRECTS[`${clean}/`]
      ) {
        continue;
      }
      if (seen.has(`site:${clean}`)) continue;
      seen.add(`site:${clean}`);
      variants.push({ from: v, target, base: fromPath, kind: 'site' });
    }
  }

  return variants;
}
