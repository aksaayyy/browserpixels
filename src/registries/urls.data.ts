/**
 * URL Registry DATA — populated against the types in url-registry.ts.
 *
 * Maps each Intent to exactly one canonical route, flagged `indexed: true`
 * because every one of these routes is already deployed and in Google's index.
 * Indexed routes are IMMUTABLE: the canonicalRoute here may not change without
 * a redirect plan, which this registry refuses by policy. That is the
 * never-redirect strategy — the Phase 2 pilot's nested URL was never added here,
 * so it never became canonical, which is exactly why it didn't cannibalize.
 *
 * Population state (this phase): the three live, indexed routes the prompt
 * asked for. Each `intentId` matches one row in intents.data.ts (registry
 * invariant: one Intent → one URL, one URL → one Intent).
 *
 * Cross-checks (validate before going live, out of scope for this data file):
 *   - `intentId` exists in intents.data.ts.
 *   - `canonicalRoute` is unique across the whole registry.
 *   - `indexed: true` rows are byte-identical to the previous release (mutation
 *     of an indexed route = fail the build).
 */
import type { UrlDefinition, UrlRegistry } from './url-registry';

export const urlRegistry: UrlRegistry = [
	{
		intentId: 'instagram-feed-resize',
		canonicalRoute: '/resize-image-for-instagram',
		indexed: true,
		isCanonical: true,
	},
	{
		intentId: 'compress-to-1mb',
		canonicalRoute: '/compress-image-to-1mb',
		indexed: true,
		isCanonical: true,
	},
	{
		intentId: 'remove-exif-metadata',
		canonicalRoute: '/remove-exif-metadata',
		indexed: true,
		isCanonical: true,
	},
] satisfies UrlDefinition[];
