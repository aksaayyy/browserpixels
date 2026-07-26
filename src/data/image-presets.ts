/**
 * Social-media platform presets — the shared, tool-agnostic data model that
 * every future preset-based tool (resize, crop, compress, export, AI
 * recommendations) reads from.
 *
 * Phase 1 (this file) is architecture only: it is NOT yet wired into any route,
 * component, or page. The existing ImageResizer and its pSEO use cases
 * (src/data/resize-use-cases.ts) are untouched and continue to work exactly as
 * before. Nothing here is imported by runtime code yet.
 *
 * Design goals:
 *   1. Reusable across tools. A single preset describes one platform target
 *      (e.g. "Instagram post = 1080x1080"). Resize, crop, compress, export, and
 *      AI-recommendation tools all read the same record — they just consume the
 *      fields relevant to them. We never have to fork the data model per tool.
 *   2. Tool-agnostic core. The core interface carries only platform facts:
 *      slug, title, category, width, height, description, keywords. Tool
 *      behavior (how to resize, whether to crop, quality targets) is derived or
 *      layered, not bolted into the preset itself.
 *   3. Optional hints, not hard constraints. `aspectRatio` and `platform` are
 *      provided when useful, but nothing in the core forces a tool to use them.
 *      A resize tool may lock aspect to `width/height`; a crop tool may use the
 *      same ratio as a crop box; a compress tool ignores both. Adding a field
 *      later does not break tools that don't read it.
 *
 * The platform specifications below reflect each platform's documented
 * recommended image dimensions at time of writing. Treat them as targets, not
 * guarantees — platforms revise these periodically and a tool should always let
 * the user override.
 */

/**
 * High-level grouping for browsing/filtering presets in UI and for generating
 * category landing pages later. Keep the set small and stable; new presets map
 * onto an existing category rather than spawning new ones.
 */
export type PresetCategory =
	| 'instagram'
	| 'youtube'
	| 'linkedin'
	| 'facebook'
	| 'x'
	| 'tiktok'
	| 'pinterest';

/**
 * The core preset record. Every field is a platform fact, not a tool behavior.
 *
 * `aspectRatio` is stored as a string ("1:1", "9:16", "16:9") so it can be
 * surfaced to users verbatim and used as a crop-box guide without re-parsing
 * dimensions. It is derived from width/height but kept explicit because some
 * tools (crop, AI recs) reason in ratios rather than pixels.
 *
 * `platform` lets a tool group or label presets by brand without parsing the
 * slug. It is identical to the category for now, but is kept distinct so a
 * future preset could belong to a different category (e.g. "social" while
 * targeting the instagram platform) without churn here.
 */
export interface ImagePreset {
	/** URL-safe slug, unique across all presets. Lowercase, hyphenated. */
	slug: string;
	/** Human-readable name, e.g. "Instagram Post". */
	title: string;
	/** Category bucket for grouping/filtering. */
	category: PresetCategory;
	/** Brand the preset targets (same as category today, kept distinct for future flexibility). */
	platform: string;
	/** Recommended target width in px. */
	width: number;
	/** Recommended target height in px. */
	height: number;
	/** Aspect ratio as a "W:H" string, derived from width/height. */
	aspectRatio: string;
	/** Short, user-facing description of what this preset is for. */
	description: string;
	/** SEO/keyword terms associated with the preset. */
	keywords: string[];
}

/**
 * Build the aspectRatio string from width/height so the data source stays the
 * single source of truth — every preset's ratio is computed, never hand-typed
 * (which would drift from the actual dimensions).
 */
function aspectRatioFor(width: number, height: number): string {
	function gcd(a: number, b: number): number {
		return b === 0 ? a : gcd(b, a % b);
	}
	const g = gcd(width, height);
	return `${width / g}:${height / g}`;
}

/**
 * The preset list. Add new presets by appending a record here — `aspectRatio`
 * is filled in by the factory so you only specify the platform facts.
 *
 * Phase 1 scope: the ten platforms listed in the plan. Do not add more yet.
 */
function definePreset(p: Omit<ImagePreset, 'aspectRatio'>): ImagePreset {
	return { ...p, aspectRatio: aspectRatioFor(p.width, p.height) };
}

export const imagePresets: ImagePreset[] = [
	definePreset({
		slug: 'instagram-post',
		title: 'Instagram Post',
		category: 'instagram',
		platform: 'instagram',
		width: 1080,
		height: 1080,
		description:
			'Square feed post for Instagram — 1080×1080 px, 1:1 aspect ratio.',
		keywords: ['instagram post', 'instagram feed', '1:1 photo', '1080x1080'],
	}),
	definePreset({
		slug: 'instagram-story',
		title: 'Instagram Story',
		category: 'instagram',
		platform: 'instagram',
		width: 1080,
		height: 1920,
		description:
			'Full-screen Instagram Story — 1080×1920 px, 9:16 vertical.',
		keywords: ['instagram story', 'instagram reel', '9:16 photo', '1080x1920'],
	}),
	definePreset({
		slug: 'instagram-reel-cover',
		title: 'Instagram Reel Cover',
		category: 'instagram',
		platform: 'instagram',
		width: 1080,
		height: 1920,
		description:
			'Cover frame for an Instagram Reel — 1080×1920 px, 9:16 vertical.',
		keywords: ['instagram reel cover', 'reel thumbnail', '9:16 cover', '1080x1920'],
	}),
	definePreset({
		slug: 'pinterest-pin',
		title: 'Pinterest Pin',
		category: 'pinterest',
		platform: 'pinterest',
		width: 1000,
		height: 1500,
		description:
			'Standard Pinterest pin — 1000×1500 px, 2:3 vertical, the ratio the feed favors.',
		keywords: ['pinterest pin', 'pinterest image', '2:3 photo', '1000x1500'],
	}),
	definePreset({
		slug: 'youtube-thumbnail',
		title: 'YouTube Thumbnail',
		category: 'youtube',
		platform: 'youtube',
		width: 1280,
		height: 720,
		description:
			'YouTube video thumbnail — 1280×720 px, 16:9, the max-resolution standard.',
		keywords: ['youtube thumbnail', 'video thumbnail', '16:9 thumbnail', '1280x720'],
	}),
	definePreset({
		slug: 'youtube-banner',
		title: 'YouTube Banner',
		category: 'youtube',
		platform: 'youtube',
		width: 2560,
		height: 1440,
		description:
			'YouTube channel banner — 2560×1440 px, 16:9; safe area is narrower so keep key content centered.',
		keywords: ['youtube banner', 'channel art', '16:9 banner', '2560x1440'],
	}),
	definePreset({
		slug: 'linkedin-banner',
		title: 'LinkedIn Banner',
		category: 'linkedin',
		platform: 'linkedin',
		width: 1584,
		height: 396,
		description:
			'LinkedIn profile cover banner — 1584×396 px, a 4:1 wide ribbon.',
		keywords: ['linkedin banner', 'linkedin cover', '4:1 banner', '1584x396'],
	}),
	definePreset({
		slug: 'facebook-cover',
		title: 'Facebook Cover',
		category: 'facebook',
		platform: 'facebook',
		width: 820,
		height: 312,
		description:
			'Facebook cover photo — 820×312 px on desktop; keep key content inside the central safe area.',
		keywords: ['facebook cover', 'cover photo', '820x312'],
	}),
	definePreset({
		slug: 'x-header',
		title: 'X Header',
		category: 'x',
		platform: 'x',
		width: 1500,
		height: 500,
		description:
			'X (Twitter) header banner — 1500×500 px, 3:1 wide ribbon.',
		keywords: ['x header', 'twitter header', 'twitter banner', '3:1 banner', '1500x500'],
	}),
	definePreset({
		slug: 'tiktok-profile',
		title: 'TikTok Profile',
		category: 'tiktok',
		platform: 'tiktok',
		width: 1080,
		height: 1080,
		description:
			'TikTok profile image — 1080×1080 px, 1:1 square; uploaded larger then displayed cropped.',
		keywords: ['tiktok profile', 'tiktok profile picture', '1:1 profile', '1080x1080'],
	}),
];
