/**
 * Intent Registry — the search intent, the single page identity.
 *
 * Single responsibility: collapse a set of synonymous search queries onto ONE
 * page identity. "resize instagram photo", "instagram image size 1080", and
 * "square resize for ig" are all the same intent — they map to one Intent, and
 * that one Intent maps to one URL (via the URL Registry). This registry is the
 * anti-cannibalization layer: by design, two intents cannot resolve to the same
 * URL, and one (tool, preset) pair cannot spawn two intents — because that is
 * exactly the duplicate-content bug the Phase 2 pilot hit.
 *
 * An Intent is the binding point between the four registries: it references a
 * Tool (id) and — when the tool is preset-driven — a Preset (id), and it
 * carries the SEO presentation that is identical for every keyword variant in
 * its `keywords` set.
 *
 * Decoupling note: references by string id only. `toolId` and `presetId` are
 * foreign keys; not imported structs — keeps the four registries cycle-free
 * and independently versionable.
 */

/**
 * A search-intent identity. Field contract:
 *   - `id`             stable identity, foreign key for the URL Registry.
 *                      Once a page is shipped under an intent's URL, the id is
 *                      frozen (same immutability rule as tool/preset ids).
 *   - `toolId`         which Tool this intent is served by (e.g. 'resize').
 *   - `presetId`       which Preset drives this intent, when the tool is
 *                      preset-driven (resize/crop/export). Null for pure-intent
 *                      use cases that have no platform-shape backing them —
 *                      today's compress-to-1mb and exif-strip use cases.
 *   - `keywords`       the synonymous queries this one page answers. All of
 *                      these are served by the SAME page; the serif set is the
 *                      search demand, the Intent is the supply answer.
 *   - `seoTitle`       <title> for the page answering this intent.
 *   - `seoDescription` meta description for the page answering this intent.
 *
 * Invariants, all enforced by scripts/validate-registry.ts:
 *   1. (toolId, presetId) is unique among intents WHERE presetId IS NOT NULL —
 *      no two intents for the same tool+preset. (This is what the pilot
 *      violated.) The null-preset case is deliberately excluded: for a
 *      supportsPresets:false tool every intent carries presetId: null by
 *      contract, so (compress, null) is shared by every compress intent and
 *      uniqueness there would be unsatisfiable, not a defect. What separates
 *      those intents is their keywords — which invariant 2 governs.
 *   2. No two intents share a keyword string — a keyword points to exactly one
 *      intent, or keyword-to-page mapping is ambiguous (cannibalization). This
 *      is the check that actually protects the null-preset tools.
 *
 * Note what neither invariant can catch: two DIFFERENT presetIds describing
 * identical dimensions (e.g. an instagram-story and an instagram-reel-cover
 * both at 1080×1920) would pass both rules while producing two pages with the
 * same tool output. That one is a human judgment call at authoring time — see
 * the header note in presets.data.ts.
 */
export interface IntentDefinition {
	id: string;
	toolId: string;
	presetId: string | null;
	keywords: string[];
	seoTitle: string;
	seoDescription: string;
}

/** The Intent Registry: an array of IntentDefinition. Interfaces only. */
export type IntentRegistry = IntentDefinition[];
