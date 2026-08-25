/**
 * Programmatic-SEO use-case data for the Image Resizer.
 *
 * Each entry powers one landing page at browserpixels.com/[slug], generated via
 * getStaticPaths in src/pages/[slug].astro. The page leans on the existing
 * ImageResizer component — the data here just pre-configures it to the exact
 * dimensions the long-tail keyword targets (e.g. "resize image for instagram"
 * → 1080×1080), and supplies page-level SEO copy (title, description, H1,
 * JSON-LD).
 *
 * `presetMode` mirrors the component's modes:
 *   - 'exact'   → dimensions mode with specific width/height (aspect unlocked
 *                 so a square target forces a square crop even from a wide
 *                 source, e.g. a Discord emoji must be 128×128 exactly).
 *   - 'percent' → percentage scale, uses presetPercent instead.
 *
 * Keep slugs lowercase-hyphenated and aligned to the search query they target.
 */

export type ResizePresetMode = 'exact' | 'percent';

export interface ResizeUseCase {
	/** Discriminator telling [slug].astro which React component to render. */
	tool: 'resizer';
	slug: string;
	/** <title> text for the page. Keep under ~60 chars. */
	title: string;
	/** Visible H1. */
	h1: string;
	/** Meta description — keep under ~155 chars. */
	description: string;
	presetMode: ResizePresetMode;
	/** Target width in px (exact mode). */
	presetWidth?: number;
	/** Target height in px (exact mode). */
	presetHeight?: number;
	/** Percent scale (percent mode). */
	presetPercent?: number;
	/** Body copy paragraph shown under the tool. */
	copy: string;
}

export const resizeUseCases: ResizeUseCase[] = [
	{
		tool: 'resizer',
		slug: 'resize-image-for-instagram',
		title: 'Resize Image for Instagram',
		h1: 'Resize Image for Instagram (1080 x 1080)',
		description:
			"Instantly resize your photos to Instagram's exact specifications (1080x1080 for feed, 1080x1920 for stories). Free, no upload.",
		presetMode: 'exact',
		presetWidth: 1080,
		presetHeight: 1080,
		copy: 'Instagram requires specific dimensions for posts and stories. If your image is too large, it crops awkwardly. Our tool automatically sets your image to 1080x1080 so it fits perfectly in your feed.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-discord-emoji',
		title: 'Resize Image for Discord Emoji',
		h1: 'Resize Image for Discord Emoji (128 x 128)',
		description:
			'Make a Discord emoji from any photo. Resize to 128x128 instantly in your browser.',
		presetMode: 'exact',
		presetWidth: 128,
		presetHeight: 128,
		copy: 'Discord emojis must be exactly 128x128 pixels. Upload your image, and our tool will automatically apply the 128x128 preset so you can download it and upload it straight to your Discord server.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-twitter',
		title: 'Resize Image for Twitter / X (1600 x 900) — Free',
		h1: 'Resize Image for Twitter / X (1600 x 900)',
		description:
			'Resize photos for Twitter / X posts to the perfect 1600x900 size instantly in your browser. Free, no sign-up, nothing uploaded.',
		presetMode: 'exact',
		presetWidth: 1600,
		presetHeight: 900,
		copy: 'Twitter / X renders single-image posts at a 16:9 ratio. Uploading an image already sized to 1600x900 means it shows full-width in the timeline without cropping or compression surprises. Drop your photo and the tool loads pre-set to 1600x900.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-to-1920x1080',
		title: 'Resize Image to 1920x1080 (HD Wallpaper)',
		h1: 'Resize Image to 1920 x 1080 (HD Wallpaper)',
		description:
			'Turn any photo into a 1920x1080 HD desktop wallpaper. Resize to 1080p instantly in your browser, free and private.',
		presetMode: 'exact',
		presetWidth: 1920,
		presetHeight: 1080,
		copy: 'A full-HD desktop wallpaper is 1920x1080 pixels. Our tool loads pre-configured to exactly that size, so you can drop in your photo and download a wallpaper-resolution image ready for a 1080p monitor.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-email',
		title: 'Resize Image for Email',
		h1: 'Resize Image for Email (Scale Down 50%)',
		description:
			'Shrink photos for email attachments so they actually send. Scale images down 50% instantly in your browser, free.',
		presetMode: 'percent',
		presetPercent: 50,
		copy: 'Email providers reject attachments that are too large, and oversized inline images take forever to load. Scaling an image down to 50% of its original dimensions is a reliable way to cut the file size enough for it to sail through. Load a photo and the tool is already set to a 50% scale.',
	},

	/* ---------------------------------------------------------------------
	 * Registry-governed rows. Every entry below has a matching Preset, Intent,
	 * and URL row in src/registries/ — `npm run validate` fails the build if a
	 * binding goes missing or two of them claim the same search intent.
	 *
	 * Division of ownership for these rows: the registry owns identity (the
	 * canonical route), the <title>/meta description, and the target
	 * dimensions — [slug].astro reads width/height from the active preset
	 * version, so `presetWidth`/`presetHeight` here are a fallback, not the
	 * source of truth. This file owns page CONTENT: `title` is the short
	 * display label used for breadcrumbs, sibling chips, and the app name (not
	 * the <title> tag, which is the registry's longer, dimension-bearing
	 * seoTitle), plus `h1` and `copy`.
	 * ------------------------------------------------------------------- */
	{
		tool: 'resizer',
		slug: 'resize-image-for-instagram-story',
		title: 'Resize Image for Instagram Story',
		h1: 'Resize Image for Instagram Story (1080 x 1920)',
		description:
			'Resize photos to 1080x1920 for Instagram Stories and Reel covers. Free, instant, and 100% in your browser — no upload, no sign-up.',
		presetMode: 'exact',
		presetWidth: 1080,
		presetHeight: 1920,
		copy: 'Instagram Stories and Reels fill the whole phone screen at a 9:16 ratio, which works out to 1080x1920 pixels. Anything shorter gets letterboxed with grey bars; anything wider gets cropped in from the sides, often straight through the subject. The same 1080x1920 frame is what a Reel cover uses, so one resize covers both. Drop your photo and the tool is already set to 1080x1920.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-pinterest',
		title: 'Resize Image for Pinterest',
		h1: 'Resize Image for Pinterest (1000 x 1500)',
		description:
			'Resize photos to the 1000x1500 2:3 ratio Pinterest favors in the feed. Free, instant, and 100% in your browser — no upload, no sign-up.',
		presetMode: 'exact',
		presetWidth: 1000,
		presetHeight: 1500,
		copy: 'Pinterest is a vertical feed, and it gives the most space to pins at a 2:3 ratio — 1000x1500 pixels is the standard target. Squarer images take up less of the scroll and get passed over; much taller ones get truncated with a "see more" fold. Drop your photo and the tool is already set to 1000x1500.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-youtube-thumbnail',
		title: 'Resize Image for YouTube Thumbnail',
		h1: 'Resize Image for YouTube Thumbnail (1280 x 720)',
		description:
			'Resize any photo to the 1280x720 YouTube thumbnail standard. Free, instant, and 100% in your browser — no upload, no sign-up.',
		presetMode: 'exact',
		presetWidth: 1280,
		presetHeight: 720,
		copy: 'YouTube asks for custom thumbnails at 1280x720 — 16:9, the same ratio as the video itself. That is the resolution YouTube serves at full size and scales down from for search results and sidebars, so starting at 1280x720 means your thumbnail stays sharp everywhere it appears. Drop your image and the tool is already set to 1280x720.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-youtube-banner',
		title: 'Resize Image for YouTube Banner',
		h1: 'Resize Image for YouTube Banner (2560 x 1440)',
		description:
			'Resize your channel art to YouTube’s 2560x1440 banner spec. Free, instant, and 100% in your browser — no upload, no sign-up.',
		presetMode: 'exact',
		presetWidth: 2560,
		presetHeight: 1440,
		copy: 'YouTube channel art is uploaded at 2560x1440 and then cropped differently on every device — TV shows the full width, while phones show only a central strip roughly 1546x423. That is why the full 2560x1440 canvas is required but your logo and text need to sit in the middle. Drop your image and the tool is already set to 2560x1440.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-linkedin-banner',
		title: 'Resize Image for LinkedIn Banner',
		h1: 'Resize Image for LinkedIn Banner (1584 x 396)',
		description:
			'Resize your profile cover to LinkedIn’s 1584x396 banner spec. Free, instant, and 100% in your browser — no upload, no sign-up.',
		presetMode: 'exact',
		presetWidth: 1584,
		presetHeight: 396,
		copy: 'A LinkedIn profile banner is a wide 4:1 ribbon at 1584x396 pixels. It is an unusual shape, so a normal photo dropped in unedited ends up cropped to a thin slice through the middle. Resizing to exactly 1584x396 first lets you see what actually survives. Note that your profile photo overlaps the lower-left corner, so keep text clear of it. Drop your image and the tool is already set to 1584x396.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-facebook-cover',
		title: 'Resize Image for Facebook Cover',
		h1: 'Resize Image for Facebook Cover (820 x 312)',
		description:
			'Resize your cover photo to Facebook’s 820x312 desktop spec. Free, instant, and 100% in your browser — no upload, no sign-up.',
		presetMode: 'exact',
		presetWidth: 820,
		presetHeight: 312,
		copy: 'A Facebook cover photo displays at 820x312 pixels on desktop and gets cropped narrower on mobile, where roughly the outer edges are trimmed away. Sizing to 820x312 up front means you control the composition instead of letting Facebook pick a crop, and keeping anything important centred keeps it visible on phones too. Drop your image and the tool is already set to 820x312.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-twitter-header',
		title: 'Resize Image for Twitter / X Header',
		h1: 'Resize Image for Twitter / X Header (1500 x 500)',
		description:
			'Resize your profile banner to the 1500x500 Twitter / X header spec. Free, instant, and 100% in your browser — no upload, no sign-up.',
		presetMode: 'exact',
		presetWidth: 1500,
		presetHeight: 500,
		copy: 'The header banner across the top of an X profile is a 3:1 strip at 1500x500 pixels — a different thing from the 1600x900 image you attach to a post. Because your avatar sits over the lower-left of the banner and the corners are rounded off, resize to 1500x500 first and keep the important part of the picture centred. Drop your image and the tool is already set to 1500x500.',
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-tiktok-profile-picture',
		title: 'Resize Image for TikTok Profile Picture',
		h1: 'Resize Image for TikTok Profile Picture (1080 x 1080)',
		description:
			'Resize your avatar to the 1080x1080 square TikTok profile pictures use. Free, instant, and 100% in your browser — no upload, no sign-up.',
		presetMode: 'exact',
		presetWidth: 1080,
		presetHeight: 1080,
		copy: 'TikTok displays your profile picture as a small circle, but it stores a square — upload at 1080x1080 and it stays sharp everywhere, including the larger view on your profile page. Because the visible area is a circle inscribed in that square, anything in the corners gets clipped, so centre your face or logo. Drop your image and the tool is already set to 1080x1080.',
	},
];
