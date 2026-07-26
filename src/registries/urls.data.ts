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
 * Population state: three live indexed routes, plus eight preset-driven resize
 * routes shipped new under registry governance. Each `intentId` matches one row
 * in intents.data.ts (registry invariant: one Intent → one URL, one URL → one
 * Intent).
 *
 * On `indexed`: it means "Google has crawled this", NOT "we have deployed it".
 * New routes ship as `indexed: false` and are flipped to true once they appear
 * in Search Console. The flag is what makes a route immutable, so setting it
 * early would freeze a URL we might still want to rename pre-launch — and
 * setting it late on a route Google already has risks a silent rename.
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

	/* New preset-driven resize routes. Flat, one segment, matching the pattern
	   the already-indexed /resize-image-for-instagram established — nested
	   routes were what the Phase 2 pilot got wrong. All `indexed: false` until
	   Search Console confirms a crawl. */
	{
		intentId: 'instagram-story-resize',
		canonicalRoute: '/resize-image-for-instagram-story',
		indexed: false,
		isCanonical: true,
	},
	{
		intentId: 'pinterest-pin-resize',
		canonicalRoute: '/resize-image-for-pinterest',
		indexed: false,
		isCanonical: true,
	},
	{
		intentId: 'youtube-thumbnail-resize',
		canonicalRoute: '/resize-image-for-youtube-thumbnail',
		indexed: false,
		isCanonical: true,
	},
	{
		intentId: 'youtube-banner-resize',
		canonicalRoute: '/resize-image-for-youtube-banner',
		indexed: false,
		isCanonical: true,
	},
	{
		intentId: 'linkedin-banner-resize',
		canonicalRoute: '/resize-image-for-linkedin-banner',
		indexed: false,
		isCanonical: true,
	},
	{
		intentId: 'facebook-cover-resize',
		canonicalRoute: '/resize-image-for-facebook-cover',
		indexed: false,
		isCanonical: true,
	},
	{
		intentId: 'x-header-resize',
		// The already-indexed /resize-image-for-twitter targets the 1600×900
		// in-timeline POST. This is the 1500×500 profile HEADER — a different
		// preset, a different intent, and a distinct slug so neither claims the
		// other's queries.
		canonicalRoute: '/resize-image-for-twitter-header',
		indexed: false,
		isCanonical: true,
	},
	{
		intentId: 'tiktok-profile-resize',
		canonicalRoute: '/resize-image-for-tiktok-profile-picture',
		indexed: false,
		isCanonical: true,
	},
] satisfies UrlDefinition[];
