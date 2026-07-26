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
] satisfies IntentDefinition[];
