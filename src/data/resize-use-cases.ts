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

/** One row of a page-specific spec/dimension table. */
export interface SpecRow {
	/** What the row describes, e.g. "Feed post". */
	label: string;
	/** The size/target value, e.g. "1080 x 1080". */
	value: string;
	/** Optional context for the row. */
	note?: string;
}

/** A page-specific Q&A shown above the generic tool FAQs. */
export interface UseCaseFaq {
	question: string;
	answer: string;
}

export interface ResizeUseCase {
	tool: 'resizer';
	slug: string;
	title: string;
	h1: string;
	description: string;
	presetMode: ResizePresetMode;
	presetWidth?: number;
	presetHeight?: number;
	presetPercent?: number;
	copy: string;
	/** Platform-specific spec table rendered under the copy (de-templating). */
	specs?: SpecRow[];
	/** Platform-specific Q&As merged ahead of the generic tool FAQs. */
	extraFaqs?: UseCaseFaq[];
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
		specs: [
			{ label: 'Feed post (square)', value: '1080 x 1080', note: 'The safe default — fits every feed placement.' },
			{ label: 'Feed post (portrait)', value: '1080 x 1350', note: '4:5 — takes up more screen space in the feed.' },
			{ label: 'Story / Reel', value: '1080 x 1920', note: 'Full-screen 9:16 vertical.' },
			{ label: 'Profile picture', value: '320 x 320', note: 'Stored square, displayed as a circle.' },
		],
		extraFaqs: [
			{
				question: 'Should I use 1080x1080 or 1080x1350 for an Instagram post?',
				answer:
					'Both work. 1080x1080 is a square and never gets cropped; 1080x1350 is portrait and occupies about 25% more vertical space in the feed, which tends to earn more attention. If you want one size that always works, stay with the square.',
			},
			{
				question: "What happens if my image isn't Instagram's size?",
				answer:
					"Instagram rescales images itself. Anything wider than 1.91:1 or taller than 4:5 in the feed gets center-cropped, which can cut off subjects or text. Sizing first means you decide the crop, not Instagram's algorithm.",
			},
		],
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
		specs: [
			{ label: 'Server emoji', value: '128 x 128', note: 'Hard requirement — larger files are rejected on upload.' },
			{ label: 'Sticker', value: '320 x 320', note: 'APNG or GIF for animated stickers; PNG for static.' },
			{ label: 'Server emoji file limit', value: '< 256 KB' },
			{ label: 'Nitro emoji slots per server', value: '50 static + 50 animated', note: 'Free servers get 50 total.' },
		],
		extraFaqs: [
			{
				question: 'Can I use a GIF as a Discord emoji?',
				answer:
					'Yes — but only with Discord Nitro, and it still has to be 128x128 and under 256 KB. Resize your frames to 128x128 here first, then assemble the animation with the Image to GIF tool.',
			},
			{
				question: 'Why does my emoji look blurry after uploading?',
				answer:
					'Discord displays emojis at very small sizes, usually around 22–24 px in chat. Fine detail disappears at that scale — bold shapes and high-contrast edges survive downsizing far better than thin lines or small text.',
			},
		],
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
		specs: [
			{ label: 'In-stream image (post)', value: '1600 x 900', note: '16:9 — displays full-width in the timeline.' },
			{ label: 'Profile header', value: '1500 x 500', note: 'The 3:1 banner strip — see our dedicated header resizer.' },
			{ label: 'Profile picture', value: '400 x 400', note: 'Stored square, displayed as a circle.' },
			{ label: 'Max file size', value: '5 MB', note: '15 MB for GIFs on the web app.' },
		],
		extraFaqs: [
			{
				question: 'What aspect ratio does X show for image posts?',
				answer:
					'Single images post at up to 16:9 in the timeline. Anything wider is cropped to fit; anything narrower shows as a smaller centred tile. Posting at exactly 16:9 keeps your full composition visible.',
			},
			{
				question: "What's the difference between this and the Twitter header size?",
				answer:
					'They are two different assets. A post image is 1600x900 (16:9); the profile header banner is 1500x500 (3:1). This page pre-configures the post size — use the Twitter Header resizer for the banner.',
			},
		],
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
		specs: [
			{ label: 'HD (720p)', value: '1280 x 720' },
			{ label: 'Full HD (1080p)', value: '1920 x 1080', note: 'The most common monitor and TV resolution.' },
			{ label: 'QHD (1440p)', value: '2560 x 1440' },
			{ label: '4K UHD', value: '3840 x 2160' },
		],
		extraFaqs: [
			{
				question: 'Will resizing to 1920x1080 make my wallpaper look stretched?',
				answer:
					'Only if you force a different aspect ratio. 1920x1080 is 16:9, so any 16:9 source fits perfectly. For photos with other ratios, resize with the lock-aspect option to fit within 1920x1080, then add matching background bars rather than distorting the image.',
			},
			{
				question: 'Is 1920x1080 enough for a wallpaper?',
				answer:
					'For a standard 24-inch 1080p monitor it is pixel-perfect. On a 27-inch or 4K display it will still look good from normal viewing distance, but for large 4K screens consider resizing to 3840x2160 instead using the custom-size option.',
			},
		],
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
		specs: [
			{ label: 'Gmail attachment limit', value: '25 MB', note: 'Total per message, across all files.' },
			{ label: 'Outlook attachment limit', value: '20 MB' },
			{ label: 'Yahoo Mail attachment limit', value: '25 MB' },
			{ label: 'Comfortable size for inline photos', value: '< 1 MB', note: 'Loads instantly even on mobile data.' },
			{ label: 'Typical phone photo', value: '2–5 MB', note: 'Why a 50% downscale (≈75% smaller file) helps so much.' },
		],
		extraFaqs: [
			{
				question: 'How much smaller does a 50% scale make the file?',
				answer:
					'Halving width and height removes about three quarters of the pixels, and the file typically shrinks by a similar margin — a 4 MB photo commonly lands around 1 MB. If you need to go further, pair this with the compressor.',
			},
			{
				question: "What's the best image size for email newsletters?",
				answer:
					'Aim for a maximum width of 600–650 px, since that is the content column width in most email clients, and keep each image under ~1 MB. Halving a large photo usually gets close; use the custom-size option if you want an exact width.',
			},
		],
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
		specs: [
			{ label: 'Story / Reel frame', value: '1080 x 1920', note: 'Full-screen 9:16.' },
			{ label: 'Top safe zone', value: '~250 px', note: 'Covered by your profile info and UI — avoid text here.' },
			{ label: 'Bottom safe zone', value: '~310 px', note: 'Covered by the reply box and caption.' },
			{ label: 'Story max length per card', value: '60 seconds' },
		],
		extraFaqs: [
			{
				question: 'What are Instagram Story safe zones?',
				answer:
					'The top ~250 px and bottom ~310 px of a 1080x1920 story get overlaid by Instagram\'s interface — your profile bubble up top and the message/reply bar at the bottom. Keep logos, captions, and buttons inside the middle band so nothing important hides behind the UI.',
			},
			{
				question: 'Is Reel cover the same size as a Story?',
				answer:
					'Yes — both use a 1080x1920 canvas. One resize here covers Stories, Reel frames, and Reel covers. Note that the Reels grid shows a cropped square of your cover, so centre your subject.',
			},
		],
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
		specs: [
			{ label: 'Standard pin (2:3)', value: '1000 x 1500', note: 'The ratio Pinterest recommends and displays fully.' },
			{ label: 'Square pin', value: '1000 x 1000', note: 'Fine, but occupies less feed space.' },
			{ label: 'Max displayed height', value: '~2100 px', note: 'Taller pins get truncated with a fold.' },
			{ label: 'Pin title length', value: '≤ 100 characters' },
		],
		extraFaqs: [
			{
				question: 'Why is 2:3 the best Pinterest ratio?',
				answer:
					"Pinterest's feed is a vertical masonry grid, and 2:3 pins fill their column edge-to-edge without truncation. Wider ratios shrink to leave empty space beside them; much taller ones get cut off after roughly 2100 px, hiding your call-to-action below the fold.",
			},
			{
				question: 'What resolution should Pinterest pins be?',
				answer:
					'1000x1500 is the sweet spot — sharp on high-DPI phones without a bloated file. Pinterest scales down gracefully, so anything at exactly 2:3 between 600x900 and 2000x3000 also works well.',
			},
		],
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
		specs: [
			{ label: 'Thumbnail size', value: '1280 x 720', note: 'Minimum recommended upload size.' },
			{ label: 'Aspect ratio', value: '16:9' },
			{ label: 'Max file size', value: '2 MB' },
			{ label: 'Accepted formats', value: 'JPG, PNG, GIF (non-animated), WebP' },
		],
		extraFaqs: [
			{
				question: 'Can my YouTube thumbnail be bigger than 2 MB?',
				answer:
					'No — YouTube rejects thumbnail uploads over 2 MB. If your 1280x720 image exceeds that (rare, but possible for PNGs with noise or detail), compress it first; at this size a quality ~80 JPEG lands far under the limit.',
			},
			{
				question: 'Is 1280x720 really necessary for a small thumbnail?',
				answer:
					'Yes, because thumbnails render at many sizes — tiny in search results and suggested sidebars, but full-size on the watch page, channel page, and embeds. Starting at 1280x720 keeps text and faces crisp in every placement instead of pixelating when scaled up.',
			},
		],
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
		specs: [
			{ label: 'Upload size (all devices)', value: '2560 x 1440', note: 'The full TV-sized canvas YouTube asks for.' },
			{ label: 'Safe area (all devices)', value: '1546 x 423', note: 'The only strip guaranteed visible on phones — put text/logo here.' },
			{ label: 'Desktop max', value: '2560 x 423' },
			{ label: 'Tablet max', value: '1855 x 423' },
			{ label: 'Max file size', value: '6 MB' },
		],
		extraFaqs: [
			{
				question: "Why is YouTube's banner so big if phones only show a strip?",
				answer:
					'YouTube renders one image across TVs, desktops, tablets, and phones, each cropping it differently. The 2560x1440 upload covers the largest (TV) view; the central 1546x423 safe area is what every device is guaranteed to show, which is why channel art keeps its subject dead-centre.',
			},
			{
				question: 'How do I keep my logo visible on all devices?',
				answer:
					'Resize your artwork to the full 2560x1440 here, then make sure your logo and any text sit inside an imaginary 1546x423 rectangle in the exact centre. Everything outside that box is decoration only.',
			},
		],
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
		specs: [
			{ label: 'Personal profile banner', value: '1584 x 396', note: 'The 4:1 cover strip on your profile.' },
			{ label: 'Company page banner', value: '1128 x 191', note: 'Different asset — wider and shorter.' },
			{ label: 'Profile picture', value: '400 x 400', note: 'Displayed at ~200 x 200, overlaps the banner lower-left.' },
		],
		extraFaqs: [
			{
				question: 'What size is a LinkedIn banner in pixels?',
				answer:
					'A personal profile banner is 1584x396 pixels — an extreme 4:1 ratio. Company pages use a separate 1128x191 banner. This page pre-configures the personal profile size.',
			},
			{
				question: 'Why does my LinkedIn cover look cropped after uploading?',
				answer:
					'LinkedIn scales whatever you upload to fill the 1584x396 frame, centre-cropping the overflow. A standard 3:2 or 16:9 photo loses most of its height that way. Pre-resizing to 1584x396 shows you exactly what viewers will see before you commit.',
			},
		],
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
		specs: [
			{ label: 'Page cover (desktop)', value: '820 x 312' },
			{ label: 'Page cover (mobile)', value: '640 x 360', note: 'Taller and narrower — sides get cropped away.' },
			{ label: 'Profile picture', value: '170 x 170', note: 'On-screen display size; overlaps the cover lower-left.' },
			{ label: 'Event cover', value: '1200 x 628' },
		],
		extraFaqs: [
			{
				question: 'Why does my Facebook cover look different on mobile?',
				answer:
					'Desktop shows an 820x312 landscape strip, but phones render a narrower, taller 640x360 view — so the left and right edges of your image are cropped away on mobile. Keep faces, logos, and text within the central ~640 px to be safe everywhere.',
			},
			{
				question: 'What size should a Facebook group cover be?',
				answer:
					'Group covers use a different ratio than page covers — aim for about 1640x856. This page pre-configures the standard page/profile cover at 820x312; use the custom-size option for a group.',
			},
		],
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
		specs: [
			{ label: 'Profile header', value: '1500 x 500', note: 'The 3:1 banner across the top of profiles.' },
			{ label: 'In-stream image (post)', value: '1600 x 900', note: 'Different asset — see our Twitter post resizer.' },
			{ label: 'Profile picture', value: '400 x 400', note: 'Overlaps the header lower-left.' },
			{ label: 'Max file size', value: '5 MB' },
		],
		extraFaqs: [
			{
				question: 'What size is an X (Twitter) header?',
				answer:
					'The profile header is 1500x500 pixels, a 3:1 strip. It is easy to confuse with the 1600x900 in-stream post size, but they are separate images — this tool pre-sets the 1500x500 header.',
			},
			{
				question: 'How much of my X header is covered by the avatar?',
				answer:
					'Your circular profile photo sits over roughly the left sixth of the header, vertically centred. On top of that, the corners of the banner are rounded in most clients. Treat the centre-right two thirds as your usable canvas.',
			},
		],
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
		specs: [
			{ label: 'Profile picture (upload)', value: '1080 x 1080', note: 'Stored square; displayed as a circle.' },
			{ label: 'Displayed size in feed', value: '~48 x 48 px', note: 'Tiny — bold, simple images read best.' },
			{ label: 'Video / Slideshow frame', value: '1080 x 1920' },
			{ label: 'Photo-mode carousel image', value: '1080 x 1440', note: '4:5 in-feed carousel cards.' },
		],
		extraFaqs: [
			{
				question: 'Why does my TikTok profile picture get cut off?',
				answer:
					'TikTok crops the square upload into a circle. The corners of a 1080x1080 image disappear entirely, and the outer ~10% of each edge is trimmed too. Centre faces and logos with generous margin.',
			},
			{
				question: 'Can people zoom my TikTok profile picture?',
				answer:
					'Tapping an avatar opens a larger view, which is why uploading at 1080x1080 instead of a small screenshot matters — the full-resolution version stays sharp when viewed up close. (Third-party "zoomer" sites exist because most people upload low-res crops.)',
			},
		],
	},
];
