/**
 * Programmatic-SEO use-case data for the Image Compressor.
 *
 * Each entry powers one landing page at browserpixels.com/[slug], generated via
 * getStaticPaths in src/pages/[slug].astro. The page leans on the existing
 * ImageCompressor component — the data here pre-configures it to the quality
 * level the long-tail keyword targets (e.g. "compress image to 1MB" → the Small
 * ~45% preset, which reliably brings a typical JPEG under 1MB).
 *
 * `presetQuality` is the slider value (1–100) the component seeds on mount; it
 * maps 1:1 to `quality/100` passed to the canvas encoder. `presetLabel` is the
 * human label shown in the Quick Presets dropdown, and must match one of the
 * QUALITY_PRESETS labels in ImageCompressor.tsx so the dropdown reflects the
 * same preset the page promised (small / medium / high / max-compression).
 *
 * CONTENT CONTRACT — see the long note at the top of resize-use-cases.ts. In
 * short: `copy` is an array of paragraphs totalling ~220+ words that could not
 * be pasted onto a sibling page, and `faqs` are questions specific to THIS
 * target. Do not restate the shared "runs in your browser, nothing uploaded"
 * claim — the layout already says it once.
 *
 * Note on the two email-adjacent rows: `compress-image-to-1mb` and
 * `compress-image-for-email` share the same 45% preset, so their copy has to do
 * the work of separating them. One is about hitting a hard numeric ceiling
 * imposed by an upload form; the other is about mail-provider attachment
 * limits and transport encoding. Keep that split sharp.
 *
 * Keep slugs lowercase-hyphenated and aligned to the search query they target.
 */
import type { UseCaseFaq } from './use-case-faq';

export type ToolKind = 'resizer' | 'compressor';

export interface CompressUseCase {
	/** Discriminator telling [slug].astro which React component to render. */
	tool: 'compressor';
	slug: string;
	/** Short display label — breadcrumbs, sibling chips, app name. NOT the <title>. */
	title: string;
	/** Visible H1. Extends `title` with the concrete target. */
	h1: string;
	/** Meta description — keep under ~155 chars. */
	description: string;
	/** Quality slider value (1–100) the component seeds on mount. */
	presetQuality: number;
	/**
	 * Label matching a QUALITY_PRESETS entry in ImageCompressor.tsx, so the
	 * Quick Presets dropdown opens already on the page's preset.
	 */
	presetLabel: string;
	/** Body paragraphs shown under the tool. See the content contract above. */
	copy: string[];
	/** Page-specific FAQs. See the content contract above. */
	faqs: UseCaseFaq[];
}

export const compressUseCases: CompressUseCase[] = [
	{
		tool: 'compressor',
		slug: 'compress-image-to-1mb',
		title: 'Compress Image to 1MB',
		h1: 'Compress Image to 1MB or Less',
		description:
			'Compress JPG, PNG, or WebP images down under 1MB for email and upload portals. Loads set to the Small (~45% quality) preset. Free, no upload.',
		presetQuality: 45,
		presetLabel: 'Small (Email/Web) — ~45%',
		copy: [
			'A 1MB ceiling is one of the most common hard limits on the web — job application portals, government and visa forms, school and university systems, and older content management systems all tend to enforce it, and they enforce it absolutely: one byte over and the upload is refused with an unhelpful error.',
			'The tool opens on the Small preset, around 45% quality, because that reliably brings a typical multi-megabyte phone photo under 1MB in a single pass while remaining perfectly clear on screen. That is not a guarantee, though, and it is worth understanding why: JPEG quality is a compression setting, not a target size. How many bytes a given quality produces depends entirely on the content of the image. A photo of a plain wall compresses to almost nothing; the same quality applied to a detailed crowd scene or dense foliage can still land well over a megabyte, because there is simply more visual information to encode.',
			'This is why the live before-and-after size readout matters more than the preset. Compress once, look at the resulting number, and if you are still above the limit drag the quality lower and compress again. If quality alone will not get you there — which happens with very large or very busy images — reduce the pixel dimensions instead. Halving the width and height removes three quarters of the pixels and cuts the file far more decisively than any quality adjustment, and for a form that only ever displays your photo small, no one will notice.',
			'One trap worth naming: a PNG photograph will often refuse to come down at all, because PNG is lossless and the quality slider has little to work with. Converting it to JPEG first is usually the real fix.',
		],
		faqs: [
			{
				question: 'How do I get an image under exactly 1MB?',
				answer:
					'Compress at the Small preset first, then read the resulting file size shown next to the image. If it is still above 1MB, lower the quality and compress again — it is an iterative check rather than a guarantee, because how many bytes a quality setting produces depends on the image content. If quality alone will not get you there, reduce the dimensions instead.',
			},
			{
				question: 'Why is my image still over 1MB after compressing?',
				answer:
					'Because JPEG quality is a compression setting, not a size target. A busy image — foliage, crowds, fine texture, lots of small detail — contains far more information to encode than a simple one, so the same quality setting yields a much larger file. Either drop the quality further or, more effectively, halve the pixel dimensions, which removes three quarters of the pixels.',
			},
			{
				question: 'Why will my PNG not compress below 1MB?',
				answer:
					'PNG is a lossless format, so a quality slider has very little to work with — it cannot discard visual information the way JPEG does. If your source is a PNG photograph, convert it to JPEG and then compress; that single change usually does more than any amount of slider adjustment.',
			},
			{
				question: 'Which upload forms enforce a 1MB limit?',
				answer:
					'It is common on job application portals, visa and government forms, school and university systems, and older content management systems. These limits are typically absolute rather than advisory — a file a few kilobytes over is rejected outright, which is why checking the final size before submitting is worth the extra few seconds.',
			},
		],
	},
	{
		tool: 'compressor',
		slug: 'compress-image-for-email',
		title: 'Compress Image for Email',
		h1: 'Compress Images for Email Attachments',
		description:
			'Shrink images for email attachments so they actually send. Loads set to the Small (~45% quality) preset. Free, 100% in-browser, no upload.',
		presetQuality: 45,
		presetLabel: 'Small (Email/Web) — ~45%',
		copy: [
			'Email attachment limits are lower than most people assume and behave in a way that catches almost everyone out. Gmail allows about 25MB per message and Outlook about 20MB, but those figures apply after encoding, not to the files on your disk. Attachments are converted to a text-safe form for transport, which inflates them by roughly a third. A set of photos totalling 20MB in your folder can therefore fail against a 25MB limit, which is why "but it is under the limit" is such a common complaint.',
			'Corporate mail servers frequently set far tighter limits than the consumer services do — 10MB is common, and some are stricter still. Because the recipient’s server also gets a say, a message can leave your outbox successfully and still bounce hours later. Compressing generously rather than to the exact edge of a limit is the pragmatic approach.',
			'The Small preset the tool opens on is chosen for this specific case. An emailed photo is nearly always viewed on screen, often inline in the message body at a few hundred pixels wide, so a substantial reduction in encoded quality is genuinely invisible to the recipient while cutting the file to a fraction of its original size. Sending a full-resolution camera file for that purpose is pure waste — it takes longer to upload, longer to download on a phone, and looks identical.',
			'If you are attaching many photos, compress them all and check the running total rather than each file, since the limit applies to the whole message. And when the total is still unwieldy, most providers will offer to substitute a share link, which sidesteps attachment limits completely and is the better answer for genuinely large sets.',
		],
		faqs: [
			{
				question: 'What is the maximum attachment size for Gmail and Outlook?',
				answer:
					'Roughly 25MB for Gmail and 20MB for Outlook per message. Crucially those limits apply after transport encoding, which adds about a third to the size of your files — so a 20MB folder of photos can breach a 25MB limit. Many corporate mail servers set considerably lower caps, often around 10MB.',
			},
			{
				question: 'My email was under the limit but still would not send. Why?',
				answer:
					'Two usual causes. First, attachments are encoded for transport and grow by roughly a third on the way out, so the size that counts is larger than what you see on disk. Second, the recipient’s mail server enforces its own limit, which can be stricter than yours — that is why a message can appear to send and then bounce later.',
			},
			{
				question: 'Will the recipient notice the reduced quality?',
				answer:
					'Very unlikely. An emailed photo is almost always viewed on screen, frequently inline at a few hundred pixels wide, and the Small preset stays clear at that scale. The difference only becomes apparent if they download the image and zoom in, or want to print it large.',
			},
			{
				question: 'Should I compress each photo or check the total?',
				answer:
					'Check the total, because the limit applies to the whole message rather than to individual files. Ten photos that each look reasonable can still add up past the cap. For genuinely large sets, most providers will offer to send a share link instead, which avoids attachment limits altogether.',
			},
		],
	},
	{
		tool: 'compressor',
		slug: 'compress-image-for-web',
		title: 'Compress Image for Web',
		h1: 'Compress Images for Faster Web Pages',
		description:
			'Optimize images for webpages and faster load times. Loads set to the Medium (~70% quality) preset. Free, 100% client-side, no upload.',
		presetQuality: 70,
		presetLabel: 'Medium — ~70%',
		copy: [
			'Images are almost always the heaviest thing on a web page, and page weight translates directly into how long a visitor waits before seeing anything. That wait is measured by Google as Largest Contentful Paint, one of the Core Web Vitals, and on most pages the largest contentful element is an image — so image weight is, in practice, the number that decides whether a page passes.',
			'The Medium preset at around 70% quality is the working default for photographic content on the web. It typically removes 60–80% of a file’s bytes with no difference visible at normal viewing distance, because JPEG discards high-frequency detail that a screen at arm’s length does not resolve anyway. Going much below that starts to show as softness around edges and mottling in flat areas like skies; going much above it spends bytes on fidelity nobody perceives.',
			'Compression is only half the job, though, and the half people forget is dimensions. A 4000-pixel-wide photo displayed in a 800-pixel-wide column is wasting roughly 96% of its pixels no matter how well it is compressed — the browser downloads all of them and throws most away. Resizing to the largest size the image is actually displayed at, and only then compressing, is far more effective than compressing alone.',
			'For a genuinely modern setup, converting to WebP will beat a compressed JPEG by a further 25–35% at equivalent quality, and is supported by every browser in current use. Compressing the JPEG is the quick win; serving WebP is the better one.',
		],
		faqs: [
			{
				question: 'What quality should I compress web images to?',
				answer:
					'Around 70% for photographs. That typically removes 60–80% of the file size with no visible difference at normal viewing distance. Below roughly 50% you start to see softness at edges and mottling in skies; above 80% you are spending bytes on detail a screen does not resolve.',
			},
			{
				question: 'Does compressing images improve Core Web Vitals?',
				answer:
					'Usually yes, because on most pages the Largest Contentful Paint element is an image, and LCP measures how long the visitor waits to see it. Reducing the bytes that have to arrive before that paint happens improves the metric directly. It is generally the single highest-impact change available on an image-heavy page.',
			},
			{
				question: 'Should I resize as well as compress?',
				answer:
					'Yes, and resizing usually matters more. A 4000-pixel-wide image shown in an 800-pixel column wastes about 96% of its pixels — the browser downloads them all and discards most. Resize to the largest size the image is actually displayed at, then compress. Doing both is far more effective than compression alone.',
			},
			{
				question: 'Is WebP better than a compressed JPEG?',
				answer:
					'Yes, typically 25–35% smaller at equivalent visual quality, and every browser in current use displays it. Compressing your JPEG is the quick win; converting to WebP is the bigger one. For a photograph you plan to serve at scale, WebP is worth the extra step.',
			},
		],
	},
	{
		tool: 'compressor',
		slug: 'compress-image-to-100kb',
		title: 'Compress Image to 100KB',
		h1: 'Compress Image to 100KB or Less',
		description:
			'Compress images down to ~100KB for strict upload portals and thumbnails. Loads set to the Maximum Compression (~10% quality) preset. Free, no upload.',
		presetQuality: 10,
		presetLabel: 'Maximum Compression — ~10%',
		copy: [
			'100KB is an aggressive target, and it is worth being honest about what it costs. Some systems genuinely require it — older government and examination portals, certain banking and KYC forms, avatar and thumbnail slots, and legacy databases with a fixed column size. For those, the tool opens on Maximum Compression at around 10% quality, which drives most photographs into that range.',
			'At that setting the losses are visible rather than subtle. JPEG works by dividing the image into 8×8 pixel blocks and simplifying each one, and at very low quality those blocks stop blending into each other: you get blockiness in smooth areas, coloured fringing around high-contrast edges, and a general mottled texture in skies and skin. The image remains perfectly recognisable — which is all a form or a thumbnail needs — but it will not stand up to being viewed large.',
			'Because of that, quality is usually the wrong lever to pull on its own for a 100KB target. Reducing the dimensions first is almost always the better route: a 600×800 image at a respectable 60% quality will often land near 100KB and look markedly better than a full-resolution photo crushed to 10%. Fewer pixels, each well encoded, beats many pixels poorly encoded — and for a document upload or an avatar, 600 pixels is plenty.',
			'Check the resulting size before you submit, and expect to iterate. As with any size target, the byte count a given quality produces depends on how detailed the image is.',
		],
		faqs: [
			{
				question: 'Can any image be compressed to 100KB?',
				answer:
					'Most can, but not all at acceptable quality. The result depends on both dimensions and content: a large, detailed photograph crushed to 100KB will show obvious artifacts. If quality alone will not reach the target, reduce the pixel dimensions — that is usually the difference between a usable file and an unusable one.',
			},
			{
				question: 'Why does my image look blocky at 100KB?',
				answer:
					'That is JPEG at very low quality. The format divides the image into 8×8 pixel blocks and simplifies each one; when quality drops far enough those blocks stop blending, giving blockiness in smooth areas, coloured fringing at sharp edges, and mottling in skies and skin. It is inherent to hitting a very small target, not a fault of the tool.',
			},
			{
				question: 'Is it better to lower quality or reduce dimensions for 100KB?',
				answer:
					'Reduce dimensions. A 600×800 image at 60% quality typically lands near 100KB and looks considerably better than a full-resolution photo crushed to 10%. Fewer well-encoded pixels beat many badly-encoded ones, and for a form upload or avatar, 600 pixels is more than enough.',
			},
			{
				question: 'What needs images this small?',
				answer:
					'Older government and examination portals, some banking and identity-verification forms, avatar and thumbnail slots, and legacy databases with fixed field sizes. These limits usually date from an era of much slower connections and are enforced strictly rather than as guidance.',
			},
		],
	},
	{
		tool: 'compressor',
		slug: 'compress-image-without-losing-quality',
		title: 'Compress Image Without Losing Quality',
		h1: 'Compress Images With No Visible Quality Loss',
		description:
			'Shrink image file size with no visible quality loss. Loads set to the High Quality (~90% quality) preset. Free, 100% client-side, no upload.',
		presetQuality: 90,
		presetLabel: 'High Quality — ~90%',
		copy: [
			'It is worth being precise about what this can and cannot do, because the phrase "without losing quality" means two different things. Truly lossless compression — where every pixel is bit-for-bit identical afterwards — is what PNG and formats like it provide, and it yields only modest savings on photographs. What most people actually want is visually lossless: a substantially smaller file that looks the same to the eye. That is what the High Quality preset at around 90% delivers.',
			'The reason it works is that JPEG at 90% discards information your eye was never going to resolve. The format separates brightness from colour and simplifies fine, high-frequency detail, prioritising the parts of an image human vision is sensitive to. At 90% the discarded detail is genuinely imperceptible at normal viewing distance, while the file typically drops by a third or more — because most cameras and editing tools export at settings well above the point of diminishing returns.',
			'Two honest caveats. First, this is still lossy, so repeatedly compressing an already-compressed JPEG will accumulate damage — always work from the best original you have rather than re-saving the same file over and over. Second, images with sharp text, screenshots of interfaces, line art or flat colour are the wrong material for JPEG at any quality: they show ringing artifacts around hard edges. Keep those as PNG, where lossless compression is genuinely effective on that kind of content.',
			'If you need a guarantee of pixel-identical output rather than visual equivalence, do not use a quality slider at all — convert to PNG instead.',
		],
		faqs: [
			{
				question: 'Can you really compress an image without losing quality?',
				answer:
					'Not literally, if you mean bit-for-bit identical — that requires a lossless format like PNG, which saves little on photographs. What is achievable is visually lossless: at around 90% JPEG quality the discarded detail is imperceptible at normal viewing distance while the file often shrinks by a third or more. That is what this preset targets.',
			},
			{
				question: 'How can the file get smaller if nothing looks different?',
				answer:
					'Because most cameras and editing tools export at quality settings well past the point of visible benefit, so there is slack to reclaim. JPEG also separates brightness from colour and simplifies fine high-frequency detail that human vision is comparatively insensitive to — bytes get spent on information your eye does not use.',
			},
			{
				question: 'Does compressing the same image repeatedly damage it?',
				answer:
					'Yes. Each pass is lossy, and the losses accumulate — a file re-saved many times develops visible softness and artifacting even at high quality settings. Always compress from the best original you have rather than re-compressing a file you already compressed.',
			},
			{
				question: 'Is this suitable for screenshots and graphics?',
				answer:
					'No. JPEG handles hard edges badly at any quality, producing halos and ringing around text and line art. Screenshots, interface captures, logos and flat-colour graphics should stay as PNG, where lossless compression is actually efficient on that kind of content.',
			},
		],
	},
];
