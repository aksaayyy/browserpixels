/**
 * Intent Registry DATA — populated against the types in intent-registry.ts.
 *
 * Each Intent collapses its `keywords[]` onto ONE page identity and binds a
 * Tool (+ optional Preset) to a single SEO surface (seoTitle / seoDescription).
 * This is the anti-cannibalization layer: one (toolId, presetId) pair → one
 * Intent, and one set of keywords → one Intent. Two Future pages cannot target
 * the same intent because the registry makes the pair unique.
 *
 * Population state (this phase): one preset-driven resize intent
 * (instagram-post) + two pure-intent intents (compress, strip-exif) whose tools
 * are not preset-driven, hence `presetId: null`.
 *
 * Cross-checks (to validate against the other three registries before going
 * live — out of scope for this data file):
 *   - `toolId` values exist in tools.data.ts ('resize', 'compress', 'strip-exif').
 *   - `presetId: 'instagram-post'` exists in presets.data.ts.
 *   - `presetId: null` agrees with the referenced tool's `supportsPresets: false`.
 */
import type { IntentDefinition, IntentRegistry } from './intent-registry';

export const intentRegistry: IntentRegistry = [
	{
		/**
		 * Resize an Instagram feed post to 1080×1080. Preset-driven: binds the
		 * `resize` tool to the `instagram-post` preset. The three keyword
		 * variants all resolve to this one identity (no parallel pages).
		 */
		id: 'instagram-feed-resize',
		toolId: 'resize',
		presetId: 'instagram-post',
		keywords: [
			'resize image for instagram',
			'instagram photo resizer',
			'instagram 1080x1080',
		],
		// seoTitle / seoDescription are aligned verbatim with the live,
		// already-indexed page's <title> and meta description (see
		// resize-use-cases.ts → 'resize-image-for-instagram'). The registry is
		// the single source of truth AND the page stays byte-identical — we
		// deliberately did NOT use the longer/more-flowy prose here, because
		// changing an indexed URL's <title> would shift its SERP ranking.
		seoTitle: 'Resize Image for Instagram',
		seoDescription:
			"Instantly resize your photos to Instagram's exact specifications (1080x1080 for feed, 1080x1920 for stories). Free, no upload.",
	},
	{
		/**
		 * Compress an image down to ~1MB. Quality-driven, not preset-driven:
		 * `presetId: null`. The `compress` tool has supportsPresets: false.
		 */
		id: 'compress-to-1mb',
		toolId: 'compress',
		presetId: null,
		keywords: ['compress image to 1mb', 'reduce image size to 1mb'],
		// seoTitle / seoDescription aligned verbatim with the live page
		// (see compress-use-cases.ts → 'compress-image-to-1mb').
		seoTitle: 'Compress Image to 1MB',
		seoDescription:
			'Compress JPG, PNG, or WebP images down under 1MB for email and upload portals. Loads set to the Small (~45% quality) preset. Free, no upload.',
	},
	{
		/**
		 * Remove EXIF metadata. Strips all metadata every time — no preset, no
		 * shape: presetId null, tool strip-exif (supportsPresets: false).
		 */
		id: 'remove-exif-metadata',
		toolId: 'strip-exif',
		presetId: null,
		keywords: ['remove exif metadata', 'strip photo metadata'],
		seoTitle: 'Remove EXIF Metadata',
		seoDescription:
			'Remove EXIF, GPS, XMP, and IPTC metadata from your photos. Byte-level removal, no re-encoding, 100% client-side, free.',
	},

	/* ---------------------------------------------------------------------
	 * Preset-driven resize intents. Unlike the three rows above — whose SEO
	 * copy had to be transcribed verbatim from already-indexed pages — these
	 * routes are new, so the seoTitle/seoDescription here are authored fresh
	 * and this registry is their ONLY source of truth from day one.
	 *
	 * Each binds `resize` to exactly one preset, so Rule 1 (one (tool, preset)
	 * pair → one intent) makes a duplicate page a validation failure rather
	 * than an SEO accident.
	 * ------------------------------------------------------------------- */
	{
		/**
		 * Instagram Story / Reel cover at 1080×1920. The reel-cover keywords
		 * live HERE rather than on a page of their own — same dimensions, same
		 * tool output, so a second page would cannibalize this one (see the
		 * header note in presets.data.ts).
		 */
		id: 'instagram-story-resize',
		toolId: 'resize',
		presetId: 'instagram-story',
		keywords: [
			'resize image for instagram story',
			'instagram story size',
			'instagram reel cover size',
			'1080x1920 resizer',
		],
		seoTitle: 'Resize Image for Instagram Story (1080x1920)',
		seoDescription:
			'Resize photos to 1080x1920 for Instagram Stories and Reel covers. Free, instant, and 100% in your browser — no upload, no sign-up.',
	},
	{
		id: 'pinterest-pin-resize',
		toolId: 'resize',
		presetId: 'pinterest-pin',
		keywords: [
			'resize image for pinterest',
			'pinterest pin size',
			'pinterest image dimensions',
			'1000x1500 resizer',
		],
		seoTitle: 'Resize Image for Pinterest (1000x1500)',
		seoDescription:
			'Resize photos to the 1000x1500 2:3 ratio Pinterest favors in the feed. Free, instant, and 100% in your browser — no upload, no sign-up.',
	},
	{
		id: 'youtube-thumbnail-resize',
		toolId: 'resize',
		presetId: 'youtube-thumbnail',
		keywords: [
			'resize image for youtube thumbnail',
			'youtube thumbnail size',
			'youtube thumbnail dimensions',
			'1280x720 resizer',
		],
		seoTitle: 'Resize Image for YouTube Thumbnail (1280x720)',
		seoDescription:
			'Resize any photo to the 1280x720 YouTube thumbnail standard. Free, instant, and 100% in your browser — no upload, no sign-up.',
	},
	{
		id: 'youtube-banner-resize',
		toolId: 'resize',
		presetId: 'youtube-banner',
		keywords: [
			'resize image for youtube banner',
			'youtube banner size',
			'youtube channel art size',
			'2560x1440 resizer',
		],
		seoTitle: 'Resize Image for YouTube Banner (2560x1440)',
		seoDescription:
			'Resize your channel art to YouTube’s 2560x1440 banner spec. Free, instant, and 100% in your browser — no upload, no sign-up.',
	},
	{
		id: 'linkedin-banner-resize',
		toolId: 'resize',
		presetId: 'linkedin-banner',
		keywords: [
			'resize image for linkedin banner',
			'linkedin banner size',
			'linkedin cover photo size',
			'1584x396 resizer',
		],
		seoTitle: 'Resize Image for LinkedIn Banner (1584x396)',
		seoDescription:
			'Resize your profile cover to LinkedIn’s 1584x396 banner spec. Free, instant, and 100% in your browser — no upload, no sign-up.',
	},
	{
		id: 'facebook-cover-resize',
		toolId: 'resize',
		presetId: 'facebook-cover',
		keywords: [
			'resize image for facebook cover',
			'facebook cover photo size',
			'facebook banner size',
			'820x312 resizer',
		],
		seoTitle: 'Resize Image for Facebook Cover (820x312)',
		seoDescription:
			'Resize your cover photo to Facebook’s 820x312 desktop spec. Free, instant, and 100% in your browser — no upload, no sign-up.',
	},
	{
		id: 'x-header-resize',
		toolId: 'resize',
		presetId: 'x-header',
		keywords: [
			'resize image for twitter header',
			'twitter header size',
			'x header size',
			'1500x500 resizer',
		],
		seoTitle: 'Resize Image for Twitter / X Header (1500x500)',
		seoDescription:
			'Resize your profile banner to the 1500x500 Twitter / X header spec. Free, instant, and 100% in your browser — no upload, no sign-up.',
	},
	{
		id: 'tiktok-profile-resize',
		toolId: 'resize',
		presetId: 'tiktok-profile',
		keywords: [
			'resize image for tiktok profile picture',
			'tiktok profile picture size',
			'tiktok pfp size',
			'tiktok avatar dimensions',
		],
		seoTitle: 'Resize Image for TikTok Profile Picture (1080x1080)',
		seoDescription:
			'Resize your avatar to the 1080x1080 square TikTok profile pictures use. Free, instant, and 100% in your browser — no upload, no sign-up.',
	},
] satisfies IntentDefinition[];
