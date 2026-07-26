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
		seoTitle: 'Resize Image for Instagram (1080x1080) — Free',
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
		seoTitle: 'Compress Image to 1MB — Free, No Upload',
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
		// Transcribed from what /remove-exif-metadata actually shipped as a
		// literal, because this row was previously ORPHANED — the page hardcoded
		// its own title and never called requireRoute(), so nothing read the
		// registry copy. It is also the best-ranking page on the site (position
		// ~7.5), so the live description is preserved verbatim rather than
		// "improved". The title is the one deliberate edit: the literal was 65
		// characters and truncated in results, so the tail was trimmed while the
		// leading keyword phrase was kept intact.
		seoTitle: 'Remove EXIF & GPS Metadata from Photos — Free',
		seoDescription:
			'Strip EXIF, GPS location, and hidden metadata from JPG, PNG, and WebP photos for free, 100% in your browser. No uploads, no quality loss, no sign-up.',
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

	/* =====================================================================
	 * Migration batch: the remaining [slug].astro-driven routes. With these,
	 * every route that template generates is registry-governed (24/24).
	 *
	 * CRITICAL: every route below is ALREADY LIVE AND INDEXED. Registering an
	 * intent is what makes resolveRoute start supplying the page's <title> and
	 * meta description, so each seoTitle/seoDescription here is transcribed
	 * VERBATIM from the corresponding row in src/data/*-use-cases.ts. Rewriting
	 * one — even to something better — would change an indexed page's SERP
	 * snippet and move its ranking. Improve copy in a deliberate, measured
	 * change, never as a side effect of migrating it.
	 * =================================================================== */

	/* --- Resize: the four routes predating the preset-driven batch -------- */
	{
		id: 'discord-emoji-resize',
		toolId: 'resize',
		presetId: 'discord-emoji',
		keywords: ['resize image for discord emoji', 'discord emoji size', 'make a discord emoji'],
		seoTitle: 'Resize Image for Discord Emoji (128x128)',
		seoDescription:
			'Make a Discord emoji from any photo. Resize to 128x128 instantly in your browser.',
	},
	{
		/** The 1600×900 in-timeline post. The 1500×500 profile banner is a
		 *  separate intent (`x-header-resize`) on its own slug. */
		id: 'twitter-post-resize',
		toolId: 'resize',
		presetId: 'x-post',
		keywords: ['resize image for twitter', 'twitter post image size', 'x post image size'],
		seoTitle: 'Resize Image for Twitter / X Posts (1600x900)',
		seoDescription:
			'Resize photos for Twitter / X posts and banners. Set your image to 1600x900 instantly in your browser, free.',
	},
	{
		id: 'hd-wallpaper-resize',
		toolId: 'resize',
		presetId: 'hd-wallpaper',
		keywords: ['resize image to 1920x1080', 'hd wallpaper resizer', '1080p wallpaper size'],
		seoTitle: 'Resize Image to 1920x1080 (HD Wallpaper)',
		seoDescription:
			'Turn any photo into a 1920x1080 HD desktop wallpaper. Resize to 1080p instantly in your browser, free and private.',
	},
	{
		/** Percent-mode: a 50% scale has no platform shape, so presetId is null
		 *  and the page keeps taking its percentage from the use-case row. */
		id: 'email-resize',
		toolId: 'resize',
		presetId: null,
		keywords: ['resize image for email', 'shrink photo for email attachment'],
		seoTitle: 'Resize Image for Email — Free, No Upload',
		seoDescription:
			'Shrink photos for email attachments so they actually send. Scale images down 50% instantly in your browser, free.',
	},

	/* --- Compress: quality-driven, so presetId is null throughout --------- */
	{
		id: 'compress-for-email',
		toolId: 'compress',
		presetId: null,
		keywords: ['compress image for email', 'reduce photo size for email'],
		seoTitle: 'Compress Image for Email — Free, No Upload',
		seoDescription:
			'Shrink images for email attachments so they actually send. Loads set to the Small (~45% quality) preset. Free, 100% in-browser, no upload.',
	},
	{
		id: 'compress-for-web',
		toolId: 'compress',
		presetId: null,
		keywords: ['compress image for web', 'optimize image for website', 'compress image for page speed'],
		seoTitle: 'Compress Image for Web — Free, No Upload',
		seoDescription:
			'Optimize images for webpages and faster load times. Loads set to the Medium (~70% quality) preset. Free, 100% client-side, no upload.',
	},
	{
		id: 'compress-to-100kb',
		toolId: 'compress',
		presetId: null,
		keywords: ['compress image to 100kb', 'reduce image size to 100kb'],
		seoTitle: 'Compress Image to 100KB — Free, No Upload',
		seoDescription:
			'Compress images down to ~100KB for strict upload portals and thumbnails. Loads set to the Maximum Compression (~10% quality) preset. Free, no upload.',
	},
	{
		id: 'compress-without-quality-loss',
		toolId: 'compress',
		presetId: null,
		keywords: [
			'compress image without losing quality',
			'lossless looking image compression',
			'reduce file size no quality loss',
		],
		seoTitle: 'Compress Image Without Losing Quality — Free',
		seoDescription:
			'Shrink image file size with no visible quality loss. Loads set to the High Quality (~90% quality) preset. Free, 100% client-side, no upload.',
	},

	/* --- EXIF / metadata: no presets, no shape --------------------------- */
	{
		id: 'remove-gps-from-photos',
		toolId: 'strip-exif',
		presetId: null,
		keywords: ['remove gps data from photos', 'remove geotag from photo', 'delete location from picture'],
		seoTitle: 'Remove GPS Data from Photos — Free, No Upload',
		seoDescription:
			'Strip the hidden GPS coordinates from your photos before you post or share them. Free, 100% in-browser, no upload — your location never leaves your device.',
	},
	{
		id: 'strip-exif-from-jpg',
		toolId: 'strip-exif',
		presetId: null,
		keywords: ['strip exif from jpg', 'remove exif from jpeg', 'clear jpg camera data'],
		seoTitle: 'Strip EXIF Data from JPG — Free, No Upload',
		seoDescription:
			'Remove all EXIF metadata from JPG files — camera model, date, GPS, software history. Byte-level removal, no re-encoding, 100% client-side, free.',
	},
	{
		id: 'remove-metadata-from-png',
		toolId: 'strip-exif',
		presetId: null,
		keywords: ['remove metadata from png', 'strip png text chunks', 'clear png author data'],
		seoTitle: 'Remove Metadata from PNG — Free, No Upload',
		seoDescription:
			'Strip text, EXIF, and time chunks from PNG files. Byte-level removal, no re-encoding or quality loss, 100% client-side and free.',
	},
	{
		id: 'remove-location-from-iphone-photos',
		toolId: 'strip-exif',
		presetId: null,
		keywords: [
			'remove location data from iphone photos',
			'strip gps from iphone photo',
			'remove location before airdrop',
		],
		seoTitle: 'Remove Location Data from iPhone Photos — Free',
		seoDescription:
			'Clear the hidden GPS location your iPhone bakes into every photo. Free, in-browser, no upload — scrub coordinates before you share.',
	},
	{
		id: 'scrub-camera-data-from-webp',
		toolId: 'strip-exif',
		presetId: null,
		keywords: ['scrub camera data from webp', 'remove exif from webp', 'strip webp xmp chunks'],
		seoTitle: 'Scrub Camera Data from WebP — Free, No Upload',
		seoDescription:
			'Remove EXIF and XMP chunks from WebP files before serving them on the web. Byte-level, no re-encoding, 100% client-side and free.',
	},

	/* =====================================================================
	 * Format-converter intents. These pages do NOT render through
	 * [slug].astro — each is a standalone .astro file — but they read their
	 * title and description from here via requireRoute(), so the registry is
	 * a source of truth that is actually consumed rather than merely
	 * declared. A registered route that loses its binding fails the build.
	 *
	 * All bind (convert, null): the converter is not preset-driven, so what
	 * separates these ten intents is their keywords, which Rule 8 enforces
	 * as unique.
	 *
	 * seoTitle/seoDescription were transcribed mechanically from each page's
	 * source, not retyped, so no dash or entity could drift in the copy.
	 * ===================================================================== */
	{
		id: 'heic-to-jpg-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert heic to jpg', 'heic to jpg converter', 'change heic to jpg'],
		seoTitle:
			'HEIC to JPG Converter — Free & Private | BrowserPixels',
		seoDescription:
			'Convert HEIC to JPG free, 100% in your browser. No uploads, no sign-up — works on iPhone, Windows and Mac. Open your iPhone photos anywhere.',
	},
	{
		id: 'heic-to-png-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert heic to png', 'heic to png converter'],
		seoTitle:
			'HEIC to PNG Converter — Free & Lossless | BrowserPixels',
		seoDescription:
			'Convert HEIC to PNG free, 100% in your browser. Lossless, with transparency preserved. No uploads, no sign-up — works on iPhone and Windows.',
	},
	{
		id: 'jpg-to-png-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert jpg to png', 'jpg to png converter', 'jpeg to png'],
		seoTitle:
			'JPG to PNG Converter — Free & Private | BrowserPixels',
		seoDescription:
			'Convert JPG images to PNG losslessly in your browser. 100% free, no uploads, completely private — no quality loss, no watermark.',
	},
	{
		id: 'png-to-jpg-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert png to jpg', 'png to jpg converter', 'png to jpeg'],
		seoTitle:
			'PNG to JPG Converter — Free & Private | BrowserPixels',
		seoDescription:
			'Convert PNG images to JPG instantly in your browser. Transparent areas become a clean white background. 100% free, no uploads, completely private.',
	},
	{
		id: 'webp-to-jpg-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert webp to jpg', 'webp to jpg converter', '.webp to jpg'],
		seoTitle:
			'WebP to JPG Converter — Free & Private | BrowserPixels',
		seoDescription:
			'Convert WebP images to JPG or PNG format instantly in your browser. 100% free, no uploads, completely private.',
	},
	{
		id: 'webp-to-png-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert webp to png', 'webp to png converter'],
		seoTitle:
			'WebP to PNG Converter — Free & Private | BrowserPixels',
		seoDescription:
			'Convert WebP images to PNG losslessly in your browser with transparency preserved. 100% free, no uploads, completely private.',
	},
	{
		id: 'avif-to-jpg-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert avif to jpg', 'avif to jpg converter', 'open avif file'],
		seoTitle:
			'AVIF to JPG Converter — Free & Private | BrowserPixels',
		seoDescription:
			'Convert AVIF images to JPG in your browser. 100% free, no uploads, completely private — turn modern AVIF files into universal JPGs instantly.',
	},
	{
		id: 'avif-to-png-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert avif to png', 'avif to png converter'],
		seoTitle:
			'AVIF to PNG Converter — Free & Private | BrowserPixels',
		seoDescription:
			'Convert AVIF images to lossless PNG in your browser. 100% free, no uploads, completely private — transparency preserved, no quality loss.',
	},
	{
		id: 'jpg-to-webp-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert jpg to webp', 'jpg to webp converter', 'jpeg to webp'],
		seoTitle:
			'JPG to WebP Converter — Free & Private | BrowserPixels',
		seoDescription:
			'Convert JPG images to WebP in your browser and cut file sizes 25–35%. 100% free, no uploads, completely private — perfect for faster websites.',
	},
	{
		id: 'png-to-webp-convert',
		toolId: 'convert',
		presetId: null,
		keywords: ['convert png to webp', 'png to webp converter'],
		seoTitle:
			'PNG to WebP Converter — Free & Private | BrowserPixels',
		seoDescription:
			'Convert PNG images to WebP in your browser — often 60–90% smaller, transparency preserved. 100% free, no uploads, completely private.',
	},
	{
		/**
		 * Animated GIF assembly. Bound to `convert` because the user intent is
		 * "get my images into GIF", but it is the one converter that cannot use
		 * the canvas encoder — no browser can encode GIF — so the page loads the
		 * gifenc library instead of composing FormatConverter.astro.
		 */
		id: 'images-to-gif-convert',
		toolId: 'convert',
		presetId: null,
		keywords: [
			'image to gif',
			'make a gif from images',
			'animated gif maker',
			'jpg to gif',
			'png to gif',
		],
		seoTitle: 'Image to GIF Maker — Free & Private | BrowserPixels',
		seoDescription:
			'Turn a sequence of photos into a looping animated GIF in your browser. Reorder frames, set the speed, preview instantly. 100% free, no uploads.',
	},
] satisfies IntentDefinition[];
