/**
 * Programmatic-SEO use-case data for the Image Resizer.
 *
 * Each entry powers one landing page at browserpixels.com/[slug], generated via
 * getStaticPaths in src/pages/[slug].astro. The page leans on the existing
 * ImageResizer component — the data here just pre-configures it to the exact
 * dimensions the long-tail keyword targets (e.g. "resize image for instagram"
 * → 1080×1080).
 *
 * `presetMode` mirrors the component's modes:
 *   - 'exact'   → dimensions mode with specific width/height (aspect unlocked
 *                 so a square target forces a square crop even from a wide
 *                 source, e.g. a Discord emoji must be 128×128 exactly).
 *   - 'percent' → percentage scale, uses presetPercent instead.
 *
 * CONTENT CONTRACT — read before adding a row.
 *
 * `copy` and `faqs` are the ONLY substantial text a generated page carries;
 * everything else on the page is shared with its siblings. An audit found the
 * older rows contributing as little as 54 unique words against ~357 shared,
 * and the FAQs (previously built as template literals in [slug].astro) were
 * 90–97% byte-identical across siblings — which is the textbook doorway-page
 * signature, and matched the observed rankings: substantial pages on this site
 * sat at positions 1–7 while these sat at 58–69.
 *
 * So, per row:
 *   - `copy` is an ARRAY of paragraphs, and should total roughly 220+ words of
 *     prose that could not be copy-pasted onto a sibling page. Platform
 *     specifics are what make it unique: where the platform crops, what its
 *     safe area is, what the file-size ceiling is, why the dimension is that
 *     number. Generic "runs in your browser, nothing is uploaded" claims are
 *     already stated once in the shared layout — do not repeat them here.
 *   - `faqs` are page-specific questions someone would actually type. Do NOT
 *     write "does this upload my photo?" on all thirteen pages; write the
 *     question unique to this target ("why is my Discord emoji blurry?").
 *
 * Keep slugs lowercase-hyphenated and aligned to the search query they target.
 */

import type { UseCaseFaq } from './use-case-faq';

export type ResizePresetMode = 'exact' | 'percent';

export interface ResizeUseCase {
	/** Discriminator telling [slug].astro which React component to render. */
	tool: 'resizer';
	slug: string;
	/** Short display label — breadcrumbs, sibling chips, app name. NOT the <title>. */
	title: string;
	/** Visible H1. Extends `title` with the concrete target. */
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
	/** Body paragraphs shown under the tool. See the content contract above. */
	copy: string[];
	/** Page-specific FAQs. See the content contract above. */
	faqs: UseCaseFaq[];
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
		copy: [
			'Instagram serves feed images at a maximum of 1080 pixels wide. That single number explains most of the quality complaints people have about the platform: if you upload a 4000-pixel photo straight off a camera, Instagram downsamples it on its own servers with a fairly aggressive compressor, and the result is softer than if you had resized it yourself first. Handing Instagram a file that is already 1080×1080 means it has no resampling left to do, so what you see is what gets posted.',
			'Square is not the only ratio the feed accepts — portrait 4:5 (1080×1350) and landscape 1.91:1 both work, and portrait actually occupies more vertical space in the scroll. But square remains the safest choice when the same image also needs to work as a grid thumbnail, because the grid crops everything to 1:1 regardless. If your photo is not already square, resizing to 1080×1080 will change its proportions, so decide first whether you want the whole frame squeezed or would rather crop to the square you actually want and then resize.',
			'One practical note on file size: Instagram accepts large uploads but re-encodes anything it considers heavy, so there is little benefit in exporting a 10MB square. A 1080×1080 JPEG at reasonable quality lands comfortably under 1MB and survives the platform’s own compression pass better than an oversized file does.',
		],
		faqs: [
			{
				question: 'What size should an Instagram post be?',
				answer:
					'1080×1080 pixels for a square post. Instagram caps feed images at 1080 pixels wide, so anything larger is downsampled by Instagram itself. Portrait posts are 1080×1350 and landscape are 1080×566, but the profile grid crops every post to a square, so 1:1 is the safest choice if the grid view matters to you.',
			},
			{
				question: 'Why do my Instagram photos look blurry after posting?',
				answer:
					'Almost always because they were uploaded larger than 1080 pixels wide. Instagram resizes them down on its own servers using a compressor tuned for bandwidth rather than fidelity, and that pass softens fine detail and introduces artifacts around edges and text. Resizing to exactly 1080×1080 before you upload removes that step, so Instagram has nothing left to resample.',
			},
			{
				question: 'Will resizing to a square crop my photo or squash it?',
				answer:
					'This tool resizes rather than crops, so a rectangular photo becomes square by changing its proportions — faces will look slightly wider or narrower. If you want to keep proportions correct, crop the image to the square area you want first, then resize that to 1080×1080.',
			},
			{
				question: 'Is 1080x1080 also right for a Reel or Story?',
				answer:
					'No. Reels and Stories are full-screen vertical at 1080×1920 (9:16), which is a completely different shape. Use the Instagram Story resizer for those — a square image posted to a Story will appear letterboxed with large blank bands above and below it.',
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
		copy: [
			'Discord stores custom emoji at 128×128 pixels and rejects uploads over 256KB. Both limits matter: the pixel dimensions decide whether your emoji looks crisp, and the file-size ceiling is what causes most upload failures. Resizing to exactly 128×128 handles both at once, because a square that small is almost always well under the size cap even before any compression.',
			'The reason to resize rather than let Discord do it is upscaling. If you upload something smaller than 128×128, Discord stretches it up to fill the slot and the result is visibly soft — this is the single most common cause of a blurry emoji. Uploading something much larger is less harmful but not free either, since Discord’s own downscale is a quick one and fine detail in a busy image tends to smear. Start from the largest, cleanest source you have and resize it down once.',
			'Emoji are also displayed tiny — roughly 22 pixels in a message line, a little larger in the picker and when an emoji is sent on its own. Anything with thin lines or small lettering effectively disappears at that scale, so simple high-contrast shapes read far better than a detailed photograph. A useful check is to shrink your candidate to about 32 pixels and see whether it is still recognisable; if not, crop tighter on the subject before resizing.',
			'Finally, note that a standard server has 50 static emoji slots, and Boosting raises that. Animated emoji use the same 128×128 target but require an animated GIF and Nitro to use outside the server they live in.',
		],
		faqs: [
			{
				question: 'What size does a Discord emoji have to be?',
				answer:
					'128×128 pixels, and the file must be under 256KB. Discord will accept other dimensions and rescale them, but it displays at 128×128, so anything else either gets upscaled (blurry) or downscaled by Discord rather than by you.',
			},
			{
				question: 'Why is my Discord emoji blurry?',
				answer:
					'Usually because the source was smaller than 128×128 and Discord upscaled it to fit. Upscaling cannot add detail that was not there, so the result looks soft no matter what. The fix is to start from an image at least 128 pixels on its shorter side. The other common cause is a busy or detailed image — at the ~22 pixels an emoji occupies in a message, fine detail turns to mush regardless of resolution.',
			},
			{
				question: 'Why does Discord say my emoji is too big?',
				answer:
					'The 256KB limit is on file size, not dimensions, so a large or highly detailed image can breach it even at modest dimensions — and animated GIFs breach it easily. Resizing to 128×128 usually solves it outright; if an animated emoji is still too large, reduce its frame count or colours.',
			},
			{
				question: 'How many custom emoji can a Discord server have?',
				answer:
					'50 static emoji on an unboosted server, with more slots unlocked at each Boost level. Animated emoji have their own separate allowance. Server Boosting is what raises both, not the emoji dimensions.',
			},
		],
	},
	{
		tool: 'resizer',
		slug: 'resize-image-for-twitter',
		title: 'Resize Image for Twitter / X',
		h1: 'Resize Image for Twitter / X (1600 x 900)',
		description:
			'Resize photos for Twitter / X posts and banners. Set your image to 1600x900 instantly in your browser, free.',
		presetMode: 'exact',
		presetWidth: 1600,
		presetHeight: 900,
		copy: [
			'A single image attached to a post on X is displayed at a 16:9 ratio in the timeline, and 1600×900 is the practical target for that shape — large enough to stay sharp when the timeline renders it at full width on a desktop display, small enough to avoid the platform re-encoding it heavily.',
			'The reason the ratio matters more than the pixel count is the timeline crop. X does not letterbox a mismatched image; it crops it to fit the 16:9 preview box, choosing the region itself. A tall portrait photo posted without resizing will show a horizontal slice through its middle, and if your subject was near the top or bottom of the frame it simply will not appear until someone taps to expand. Sizing to 16:9 yourself means the preview shows the composition you chose.',
			'This is a different job from your profile banner, which is a much wider 3:1 strip at 1500×500 — if that is what you are after, use the Twitter / X header resizer instead. It is also worth knowing that X applies a file-size ceiling of 5MB for JPEG and PNG on the web (higher for GIFs), and that uploading a PNG photograph is usually a mistake: it will be several times larger than the equivalent JPEG for no visible benefit, and more likely to be re-compressed.',
		],
		faqs: [
			{
				question: 'What image size is best for a post on X (Twitter)?',
				answer:
					'1600×900 pixels — a 16:9 ratio, which is the shape X uses for a single-image preview in the timeline. Any 16:9 dimensions work; 1600×900 is a good balance between staying sharp on a wide desktop display and not being so large that the platform re-compresses it aggressively.',
			},
			{
				question: 'Why does Twitter / X crop my image in the timeline?',
				answer:
					'Because the timeline preview box is a fixed 16:9 shape and X crops anything that does not match it, picking the region itself rather than showing the whole frame. Portrait photos suffer most — you get a horizontal band from the middle. Resizing to 16:9 first means the preview matches what you intended, and the full image is still there when someone taps it.',
			},
			{
				question: 'Is 1600x900 the same as the Twitter header size?',
				answer:
					'No, and this is a common mix-up. 1600×900 is for an image inside a post. The profile header banner across the top of your page is 1500×500, a much wider 3:1 strip. Using one where the other belongs results in heavy cropping.',
			},
			{
				question: 'Should I upload JPG or PNG to X?',
				answer:
					'JPG for photographs. X caps web uploads at 5MB for JPEG and PNG, and a PNG photo can be several times larger than the same image as a JPEG with no visible quality gain — which makes it far more likely to be re-compressed on the way in. PNG is the right choice only for graphics with flat colour, sharp text, or transparency.',
			},
		],
	},
	{
		tool: 'resizer',
		slug: 'resize-image-to-1920x1080',
		title: 'Resize Image to 1920x1080',
		h1: 'Resize Image to 1920 x 1080 (HD Wallpaper)',
		description:
			'Turn any photo into a 1920x1080 HD desktop wallpaper. Resize to 1080p instantly in your browser, free and private.',
		presetMode: 'exact',
		presetWidth: 1920,
		presetHeight: 1080,
		copy: [
			'1920×1080 — "Full HD" or 1080p — is still the most common desktop resolution in use, which makes it the default target for a wallpaper. Matching your monitor exactly means the operating system does no scaling of its own, so the image is displayed pixel for pixel as you prepared it.',
			'The catch is aspect ratio. 1920×1080 is 16:9, and a great many photographs are not: phone cameras typically shoot 4:3, most mirrorless and DSLR bodies shoot 3:2, and anything from a square crop is 1:1. Resizing a 3:2 photo to 16:9 stretches it horizontally, which is subtle on landscapes and immediately obvious on faces and architecture. If your source is not already 16:9, crop it to 16:9 first and then resize — you will lose some of the frame, but nothing will be distorted.',
			'Two things that do not matter here, despite often being mentioned: DPI and print resolution are irrelevant for a screen wallpaper, since a display maps image pixels to screen pixels and ignores the metadata entirely. And there is no benefit to preparing a wallpaper larger than your monitor unless you have a higher-resolution display — a 4K image on a 1080p screen is simply downscaled at every redraw. If you do run a 1440p or 4K panel, target 2560×1440 or 3840×2160 instead.',
		],
		faqs: [
			{
				question: 'Is 1920x1080 the right size for a desktop wallpaper?',
				answer:
					'It is if your monitor is 1080p, which most still are. The goal is to match your display exactly so the operating system does no scaling. If you run a 1440p or 4K screen, target 2560×1440 or 3840×2160 instead — a 1920×1080 image on a 4K panel will be upscaled and look soft.',
			},
			{
				question: 'Why does my wallpaper look stretched after resizing?',
				answer:
					'Because the source was not 16:9. Phone cameras usually shoot 4:3 and most system cameras shoot 3:2, and forcing either into 1920×1080 stretches it horizontally — mild on a landscape, very visible on faces and straight lines. Crop to 16:9 first, then resize, and nothing will be distorted.',
			},
			{
				question: 'Does DPI matter for a wallpaper?',
				answer:
					'No. DPI is a print concept. A display maps image pixels directly onto screen pixels and ignores the DPI value stored in the file, so only the pixel dimensions matter. You can safely disregard any advice about setting 72 or 300 DPI for screen use.',
			},
			{
				question: 'Should I make my wallpaper bigger than my screen just in case?',
				answer:
					'There is no benefit on a matching display — the system downscales it on every redraw, which costs memory and can soften the result. Prepare at your actual resolution. The one exception is if you expect to move the image to a higher-resolution monitor later, in which case keep the original file and resize again then.',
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
		copy: [
			'Email was never designed to move large files, and the limits are lower than most people expect: Gmail and Outlook both cap a message at around 20–25MB, and many corporate mail servers are stricter still. Worse, attachments are encoded for transport in a way that inflates them by roughly a third, so a folder of photos that looks like 20MB on disk can breach a 25MB limit once sent.',
			'Halving an image’s dimensions is the most reliable single fix, because file size scales with pixel count rather than with width. A 50% scale removes three quarters of the pixels, which typically cuts the file to somewhere between a fifth and a third of its original size. A 4000×3000 photo from a phone becomes 2000×1500 — still far more detail than any recipient needs to view it on screen, and often enough to reprint at postcard size.',
			'Percentage scaling is used here rather than fixed dimensions deliberately: a batch of photos from one camera will all shrink proportionally without you needing to know or match their individual sizes, and nothing gets distorted because the ratio never changes.',
			'If the result is still too large, the other lever is compression rather than dimensions — re-encoding at a lower quality keeps the pixel count and trades some fidelity for size. For anything really big, sending a share link instead of an attachment avoids the problem entirely, and is what most mail providers will suggest anyway once you cross their limit.',
		],
		faqs: [
			{
				question: 'What is the maximum image size I can email?',
				answer:
					'Gmail and Outlook both allow roughly 20–25MB per message, and many workplace mail servers set a lower limit. Note that attachments are encoded for transport in a way that adds about a third to their size, so aim to stay meaningfully under the stated cap rather than right at it.',
			},
			{
				question: 'Why halve the dimensions instead of picking an exact size?',
				answer:
					'Because a percentage works across a whole batch without you needing to know each photo’s dimensions, and it can never distort anything since the aspect ratio is preserved. It is also more effective than it sounds: halving width and height removes three quarters of the pixels, which usually cuts file size to a fifth or a third.',
			},
			{
				question: 'Will scaling to 50% make my photos look bad?',
				answer:
					'Not for viewing on a screen. A typical phone photo is around 4000 pixels wide, and even a large desktop display shows an email image at well under 1000 pixels, so half size still has detail to spare. It only becomes a limitation if the recipient needs to print large or crop in heavily.',
			},
			{
				question: 'What if the image is still too big after resizing?',
				answer:
					'Compress it rather than shrinking it further — that keeps the dimensions and trades a little image quality for a smaller file, which is usually the better compromise. For very large files or many photos at once, a share link avoids attachment limits altogether.',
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
	 * seoTitle), plus `h1`, `copy` and `faqs`.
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
		copy: [
			'Instagram Stories and Reels fill the entire phone screen at a 9:16 ratio, which works out to 1080×1920 pixels. Anything shorter than that is placed on a plain background with grey bands above and below it; anything wider is cropped inward from the sides, frequently straight through whatever you wanted people to look at.',
			'The part that catches most people out is not the canvas size but the safe area. Instagram overlays its own interface on top of your image: your account name and the progress bars sit across the top, and the reply box, share controls and any link sticker sit across the bottom. Between them they cover roughly the top and bottom 250 pixels of a 1920-pixel-tall frame. Text or a logo placed inside those bands will be partly hidden behind Instagram’s own controls, so keep anything important within the central portion — call it the middle 1080×1420 — even though the image itself needs to be the full height.',
			'A Reel cover uses these same 1080×1920 dimensions, so one resize covers both. Be aware, though, that the cover is also shown as a cropped square in your profile grid, and Instagram takes that square from the centre of the frame — so a cover whose text sits low will read fine in the Reel but be cut off in the grid.',
			'Stories are re-encoded on upload the same way feed posts are, so there is no advantage in exporting something enormous. A 1080×1920 JPEG is the right file to hand over.',
		],
		faqs: [
			{
				question: 'What size is an Instagram Story?',
				answer:
					'1080×1920 pixels, a 9:16 vertical ratio that fills the phone screen. Images that are not 9:16 are either letterboxed with grey bands or cropped in from the sides, so matching the ratio matters more than the exact pixel count.',
			},
			{
				question: 'What is the safe area for an Instagram Story?',
				answer:
					'Keep anything important out of roughly the top and bottom 250 pixels. Instagram puts your username and the progress bars across the top, and the reply box, share buttons and link stickers across the bottom. The image should still be the full 1080×1920 — it is only your text and logos that need to stay within the central band.',
			},
			{
				question: 'Is a Reel cover the same size as a Story?',
				answer:
					'Yes, both are 1080×1920, so a single resize serves both. One caveat: your profile grid shows the Reel cover cropped to a centre square, so a cover with text near the bottom will look right in the Reel itself but get cut off in the grid view.',
			},
			{
				question: 'Why does my Story have grey bars at the top and bottom?',
				answer:
					'Because the image is not tall enough for a 9:16 frame — a square or landscape photo cannot fill a full-screen vertical canvas, so Instagram pads it. Resizing to 1080×1920 removes the bars, though it will change the proportions of a non-vertical photo; crop to 9:16 first if that matters.',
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
		copy: [
			'Pinterest is a vertical, masonry-style feed, and it rewards tall images by giving them more room. The ratio it recommends is 2:3, which at a sensible resolution means 1000×1500 pixels. A pin at that shape occupies noticeably more of a scrolling screen than a square would, and the more space a pin takes, the more likely it is to be seen and saved.',
			'There is a limit to how far that logic goes. Pins substantially taller than 2:3 get truncated in the feed with a "see more" affordance, so an extremely long graphic is shown as a fragment and its lower portion — often where the payoff sits — never appears unless someone opens it. Going the other way, squarer images are not penalised as such, they simply win less attention because they scroll past faster.',
			'Because Pinterest images are frequently text-led rather than purely photographic, resolution matters differently here than on other platforms. A 1000-pixel-wide canvas gives text room to stay legible when the feed renders a pin small, and the feed is where nearly all discovery happens. If you are placing a headline on the image, check it at around a third of full size, which is roughly what a phone feed shows.',
			'One durable habit worth adopting: 2:3 is a ratio, not a fixed size. 1000×1500 and 800×1200 are the same shape, so if you already work at a different resolution you only need to match the proportion.',
		],
		faqs: [
			{
				question: 'What is the best image size for Pinterest?',
				answer:
					'1000×1500 pixels, a 2:3 vertical ratio — that is the shape Pinterest recommends and gives the most feed space to. Any 2:3 dimensions work equally well, since the feed scales pins to its column width; 1000 pixels wide simply leaves enough resolution for text to stay legible.',
			},
			{
				question: 'Can a Pinterest pin be too tall?',
				answer:
					'Yes. Pins much taller than 2:3 are truncated in the feed behind a "see more" cut, so anything below that fold is invisible unless someone opens the pin. Very long infographic-style pins routinely lose their conclusion this way. Stay near 2:3 and put the important content high.',
			},
			{
				question: 'Do square images work on Pinterest?',
				answer:
					'They work, but they underperform. Pinterest is a vertical feed and a square pin occupies less screen height than a 2:3 one, so it scrolls past faster and attracts fewer saves. If you only have a square image, resizing to 2:3 will change its proportions — cropping to 2:3 instead preserves them.',
			},
			{
				question: 'Will text on my pin still be readable?',
				answer:
					'Check it at about a third of full size, which approximates a phone feed. The feed is where almost all discovery happens, and text sized comfortably in a 1000-pixel canvas can become unreadable when scaled to a narrow column. Larger type and higher contrast survive that scaling.',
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
		copy: [
			'YouTube asks for custom thumbnails at 1280×720 — 16:9, matching the video frame. That is the resolution YouTube stores and serves at full size, and every smaller rendering is derived from it, so starting there means your thumbnail stays sharp everywhere it appears. YouTube also requires a minimum width of 640 pixels and caps the file at 2MB.',
			'The design constraint that actually decides whether a thumbnail works is how small it gets shown. In search results and the sidebar, a thumbnail can render around 246×138 pixels; in some mobile contexts smaller still. At that scale a 1280-pixel-wide canvas is being displayed at under a fifth of its size, and anything fine simply vanishes. This is why effective thumbnails use very few words in very large type, one clear subject, and strong contrast — decisions that look almost crude at full size but are what survive the shrink.',
			'Two overlays are worth designing around. A duration badge sits in the bottom-right corner of every thumbnail, and a progress bar appears along the bottom edge for videos a viewer has already started, so the lower-right region is unreliable for text. And if the video is part of a series or playlist, additional interface can encroach further.',
			'Finally, thumbnails are re-encoded by YouTube on upload. Exporting a PNG for a photographic thumbnail therefore buys nothing except a larger file that is more likely to hit the 2MB ceiling; a good-quality JPEG at 1280×720 is the pragmatic choice, with PNG reserved for thumbnails that are mostly flat colour and text.',
		],
		faqs: [
			{
				question: 'What size should a YouTube thumbnail be?',
				answer:
					'1280×720 pixels at a 16:9 ratio. YouTube requires at least 640 pixels of width and a file under 2MB. 1280×720 is the resolution YouTube serves at full size and scales all smaller renderings from, so it is the right place to start.',
			},
			{
				question: 'Why does my thumbnail look cluttered in search results?',
				answer:
					'Because search results and the sidebar render thumbnails at roughly 246×138 pixels — under a fifth of the 1280-pixel canvas you designed on. Small text, thin lines and busy backgrounds disappear at that size. Use a handful of words in large type, one clear subject and high contrast, then preview at about 25% to check it holds up.',
			},
			{
				question: 'What part of a YouTube thumbnail gets covered up?',
				answer:
					'The bottom-right corner carries the video duration badge, and a red progress bar runs along the bottom edge for anyone who has already started watching. Keep text and faces out of that lower-right region. Playlist and series interface can cover more.',
			},
			{
				question: 'Should a YouTube thumbnail be a JPG or a PNG?',
				answer:
					'JPG for anything photographic. YouTube re-encodes thumbnails on upload, so a PNG gains you no fidelity while being much larger and more likely to breach the 2MB limit. PNG is worth it only when the thumbnail is mostly flat colour and sharp text, where it can actually look cleaner.',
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
		copy: [
			'YouTube channel art is uploaded at 2560×1440 and then cropped differently on every device that displays it, which makes it the most misunderstood image spec on the platform. A television shows nearly the full 2560×1440 canvas. A desktop browser shows a wide central strip. A phone shows a much smaller central region, roughly 1546×423 pixels.',
			'That last number is the one to design to. Everything essential — channel name, logo, tagline, upload schedule — has to sit inside that central 1546×423 area, because it is the only part of the image guaranteed to be visible everywhere. The remaining space is not wasted, though: it is what fills a TV or a wide desktop, so it should carry colour, texture or imagery that extends the design outward rather than being left blank.',
			'The practical consequence is that a photograph rarely works as channel art without preparation. Resizing an ordinary landscape photo to 2560×1440 produces something where the subject lands outside the mobile safe area and is invisible to most visitors. The reliable approach is to build the piece at 2560×1440 with the important content deliberately centred, or to crop a photo so that its subject falls within the middle strip before resizing.',
			'YouTube caps banner uploads at 6MB, which is easy to exceed at this resolution if you export a PNG. A JPEG at good quality is the sensible format unless your design depends on flat colour and crisp text.',
		],
		faqs: [
			{
				question: 'What size is a YouTube channel banner?',
				answer:
					'Upload at 2560×1440 pixels, under 6MB. That is the full canvas, but it is not what most people see — YouTube crops it per device, so the upload size and the visible size are different things.',
			},
			{
				question: 'What is the safe area for YouTube channel art?',
				answer:
					'The central 1546×423 pixels. That is the region visible on mobile, and therefore the only part guaranteed to show everywhere. Keep your channel name, logo and any text inside it. The surrounding area still matters — it is what fills a TV or wide desktop — so extend your background outward rather than leaving it empty.',
			},
			{
				question: 'Why is my YouTube banner cut off on my phone?',
				answer:
					'Because mobile shows only a central strip of roughly 1546×423 out of the 2560×1440 you uploaded. Nothing is wrong with the file; the crop is by design. Anything you need visible has to sit within that central area.',
			},
			{
				question: 'Can I just resize a normal photo to 2560x1440 for my banner?',
				answer:
					'You can, but it usually disappoints. A typical photo resized to these dimensions puts its subject outside the mobile safe area, so most visitors never see it. Either crop so the subject falls in the central strip before resizing, or design the banner at 2560×1440 with the important content deliberately centred.',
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
		copy: [
			'A LinkedIn profile banner is 1584×396 pixels — a 4:1 ribbon, and an unusually extreme shape. Almost nothing you already own is 4:1, so an ordinary photograph dropped in unprepared gets reduced to a narrow horizontal slice, typically through the middle of whatever it was showing. Resizing to exactly 1584×396 at least lets you see what actually survives before you commit.',
			'Your profile photo overlaps the banner, and where it sits differs by layout: on desktop it sits over the lower-left, on mobile it moves toward the lower-centre-left. Either way the bottom-left region of the banner is unreliable. Text placed there will be partly hidden behind your own headshot — a very common and easily avoided mistake. The safest composition puts any words in the middle or right portion, with the left side carrying background only.',
			'Because the strip is so short vertically, small type is unusually punishing here. There are only 396 pixels of height to work with even before you account for padding, and LinkedIn renders the banner considerably smaller than its stored size on most screens. A short phrase in large type reads; a paragraph does not.',
			'One more practical detail: LinkedIn re-compresses banners, and dark, subtly graded backgrounds are where that shows most, often as visible banding across what should be a smooth gradient. Flat colours, or images with genuine texture, hold up better than a soft gradient does.',
		],
		faqs: [
			{
				question: 'What size is a LinkedIn banner?',
				answer:
					'1584×396 pixels, a 4:1 ratio. It is an unusually wide, short shape, which is why ordinary photos rarely translate well without being cropped or designed for it first.',
			},
			{
				question: 'Where does my profile photo cover the LinkedIn banner?',
				answer:
					'Over the lower-left on desktop, and nearer the lower-centre-left on mobile. Treat the bottom-left of the banner as unusable for anything important — text placed there ends up behind your own headshot. Put words in the middle or right portion instead.',
			},
			{
				question: 'Why does my LinkedIn banner look cropped or zoomed?',
				answer:
					'Because the source was not 4:1. Resizing a normal photo to 1584×396 either squashes it or, if you crop instead, keeps only a narrow horizontal band. Choose deliberately: crop to 4:1 first to control which band you keep, or use an image that was designed for the ratio.',
			},
			{
				question: 'Why does my banner look blotchy after uploading?',
				answer:
					'LinkedIn re-compresses uploaded banners, and smooth dark gradients are where that compression is most visible — usually as banding. Flat colour fields or images with real texture survive it much better than a soft gradient does.',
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
		copy: [
			'A Facebook cover photo displays at 820×312 pixels on desktop, and that is the size to prepare. Mobile is the complication: Facebook shows a taller, narrower crop there, closer to 640×360, taken from the centre of the image. So the two layouts do not show the same thing — the desktop view includes more of the left and right edges, and the mobile view includes more vertically.',
			'The consequence is a safe area in the middle. Anything that must be visible to everyone — a logo, a name, a date — should sit centrally, away from both the outer left and right (cut on mobile) and the extreme top and bottom (cut on desktop). Designs that place text hard against one edge reliably lose it for some portion of visitors.',
			'It is also worth knowing that Facebook re-encodes cover photos fairly aggressively, and 820 pixels is not a lot of width to begin with. Fine detail and small text tend to come out softer than they went in. Uploading a somewhat larger image at the same 820:312 proportion can help, because Facebook downscales from a better original, but the ratio has to match or you are back to cropping.',
			'A last small thing that trips people up: a cover photo is not a profile picture, and the profile picture overlaps the cover’s lower-left on desktop. Keep that corner clear of anything you need read.',
		],
		faqs: [
			{
				question: 'What size is a Facebook cover photo?',
				answer:
					'820×312 pixels on desktop. Mobile shows a different crop — roughly 640×360 taken from the centre — so the two views do not display the same region of your image.',
			},
			{
				question: 'Why does my Facebook cover look different on my phone?',
				answer:
					'Because Facebook crops the cover differently per layout. Desktop shows a wider, shorter region; mobile shows a taller, narrower one from the centre. Anything near the left or right edge is trimmed on mobile, and anything near the top or bottom is trimmed on desktop. Keeping important content central is the only way to satisfy both.',
			},
			{
				question: 'Why is my cover photo blurry?',
				answer:
					'Facebook re-compresses cover photos, and at only 820 pixels wide there is not much detail to lose before it shows. Small text suffers most. Uploading a larger image at the same 820:312 proportion gives Facebook a better original to downscale from, which usually helps — but the ratio must match or it will be cropped.',
			},
			{
				question: 'Does my profile picture cover part of the banner?',
				answer:
					'Yes, on desktop it overlaps the lower-left of the cover photo. Keep that corner free of text or logos. On mobile the profile photo is positioned differently again, which is another reason to keep essential content in the middle.',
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
		copy: [
			'The header banner across the top of an X profile is 1500×500 pixels, a 3:1 strip. This is a different thing from the 1600×900 image you attach to a post, and mixing the two up is the most common reason a banner arrives badly cropped — a 16:9 image forced into a 3:1 frame loses roughly half its height.',
			'Two overlays shape where you can put anything. Your avatar sits over the lower-left of the banner, large enough to obscure a meaningful portion of it, and the banner’s corners are rounded off by the interface. Beyond that, X crops the banner’s height differently depending on viewport and layout, so the vertical extremes are not dependable either. The reliable region is the centre and centre-right, and the safest composition treats the left third as background that happens to sit behind your profile photo.',
			'Because the strip is short, this is not a good place for detail. A 500-pixel height rendered smaller on most screens leaves little room for anything but a short phrase in large type, or a simple graphic. Photographs with a clear horizon or a strong horizontal structure tend to work; busy scenes read as noise.',
			'X applies its usual 5MB ceiling for JPEG and PNG here. At 1500×500 that is generous for a JPEG and easy to exceed with a PNG photograph, so JPEG is the default unless your banner is flat colour and text.',
		],
		faqs: [
			{
				question: 'What size is a Twitter / X header?',
				answer:
					'1500×500 pixels, a 3:1 ratio. Note this is the profile banner, not a post image — an image attached to a post is 16:9, usually 1600×900. Using one in place of the other results in heavy cropping.',
			},
			{
				question: 'Where does the profile picture sit on an X header?',
				answer:
					'Over the lower-left of the banner, and it covers a meaningful area. The interface also rounds off the banner’s corners. Treat the left third as background and keep any text in the centre or centre-right.',
			},
			{
				question: 'Why is my X header cropped at the top and bottom?',
				answer:
					'X adjusts the banner’s visible height depending on layout and viewport, so the vertical extremes are never guaranteed. Design for the middle band and avoid placing text near the top or bottom edge, even though the file itself should be the full 500 pixels tall.',
			},
			{
				question: 'Can I use my post image as a header?',
				answer:
					'Not without recropping. A post image is 16:9 and a header is 3:1 — a much wider, shorter shape. Resizing 1600×900 to 1500×500 squashes it noticeably; cropping to 3:1 first keeps proportions correct but discards about half the height.',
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
		copy: [
			'TikTok stores your profile picture as a square and displays it as a circle. Uploading 1080×1080 gives it a high-quality square to work from, which matters because the same file is shown at wildly different sizes: a large circle on your profile page, a small one beside every comment you leave, and a very small one in a video’s side rail.',
			'The circular mask is the thing to design around. A circle inscribed in a square leaves the four corners outside the visible area, so roughly 21% of your image is never seen — and anything you place near a corner is simply cut. Faces and logos need to be centred and given some breathing room; a composition that fills the square edge to edge will lose its extremities.',
			'Scale is the other constraint. Because the avatar appears beside comments at a very small size, detail that reads clearly on your profile page can become an indistinct blob elsewhere. A tight crop on a face, or a simple high-contrast mark, holds up. A full-body photo or a logo with a tagline does not — the tagline is illegible at every size except the profile view.',
			'It is worth being clear that this is not the same as the 1080×1920 vertical frame TikTok videos use, nor the square feed post used on other platforms. It is only the avatar. If you want a square Instagram feed image instead, that is a different target with a different composition even though the pixel dimensions happen to match.',
		],
		faqs: [
			{
				question: 'What size is a TikTok profile picture?',
				answer:
					'Upload a 1080×1080 square. TikTok stores it square and displays it inside a circular mask, and the same file is reused at sizes from a large profile circle down to a tiny avatar next to comments — so starting at 1080×1080 keeps it sharp everywhere.',
			},
			{
				question: 'Why is my TikTok profile picture cut off around the edges?',
				answer:
					'Because it is displayed as a circle cut from your square. A circle inside a square excludes the corners, so about 21% of the image is never visible. Centre your face or logo and leave margin around it — anything near a corner will be clipped.',
			},
			{
				question: 'Why does my avatar look unclear next to comments?',
				answer:
					'The avatar renders very small in comment threads and video side rails, far smaller than on your profile page. Detailed photos and any text — a tagline especially — become unreadable at that size. A tight crop on a face or a simple high-contrast symbol survives the scale-down.',
			},
			{
				question: 'Is this the same as the size for a TikTok video?',
				answer:
					'No. TikTok videos are vertical 1080×1920 (9:16) full-screen. This 1080×1080 square is only for the profile avatar. They are unrelated targets and an image made for one will not suit the other.',
			},
		],
	},
];
