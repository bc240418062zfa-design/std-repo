// Single source for the /doc/ library size fallback.
// The library catalog (resources.json, 28,328 records) loads as its own
// chunk after mount, so counts shown before it arrives use this fallback.
// Keep in sync with the prerender script's totalResourceCount default
// (scripts/prerender-routes.ts) and with resources.json.
export const TOTAL_RESOURCES_FALLBACK = 28328;
