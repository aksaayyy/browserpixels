/**
 * Programmatic-SEO use-case data for the Image Compressor.
 *
 * Each entry powers one landing page at browserpixels.com/[slug], generated via
 * getStaticPaths in src/pages/[slug].astro. The page leans on the existing
 * ImageCompressor component — the data here just pre-configures it to the
 * quality level the long-tail keyword targets (e.g. "compress image to 1MB" →
 * the Small ~45% preset, which reliably brings a typical JPEG under 1MB), and
 * supplies page-level SEO copy (title, description, H1, JSON-LD).
 *
 * `presetQuality` is the slider value (1–100) the component seeds on mount; it
 * maps 1:1 to `quality/100` passed to the canvas encoder. `presetLabel` is the
 * human label shown in the Quick Presets dropdown, and must match one of the
 * QUALITY_PRESETS labels in ImageCompressor.tsx so the dropdown reflects the
 * same preset the page promised (small / medium / high / max-compression).
 *
 * Keep slugs lowercase-hyphenated and aligned to the search query they target.
 */

export type ToolKind = 'resizer' | 'compressor';

/** One row of a page-specific spec/reference table. */
interface SpecRow {
	label: string;
	value: string;
	note?: string;
}

/** A page-specific Q&A shown above the generic tool FAQs. */
interface UseCaseFaq {
	question: string;
	answer: string;
}

export interface CompressUseCase {
	tool: 'compressor';
	slug: string;
	title: string;
	h1: string;
	description: string;
	presetQuality: number;
	presetLabel: string;
	copy: string;
	specs?: SpecRow[];
	extraFaqs?: UseCaseFaq[];
}

export const compressUseCases: CompressUseCase[] = [
	{
		tool: 'compressor',
		slug: 'compress-image-to-1mb',
		title: 'Compress Image to 1MB',
		h1: 'Compress Image to 1MB',
		description:
			'Compress JPG, PNG, or WebP images down under 1MB for email and upload portals. Loads set to the Small (~45% quality) preset. Free, no upload.',
		presetQuality: 45,
		presetLabel: 'Small (Email/Web) — ~45%',
		copy: 'Many email clients and upload forms reject anything over 1MB. The Small preset (~45% quality) reliably brings a typical multi-megabyte JPEG down under 1MB while staying perfectly viewable. The tool loads already set to that preset — drop your photo in and download a sub-1MB copy in one click.',
		specs: [
			{ label: 'Typical phone photo (12 MP)', value: '3–5 MB', note: 'What most cameras hand you straight off the phone.' },
			{ label: 'After Small preset (~45%)', value: '≈ 0.5–1 MB', note: 'Under the common 1 MB upload ceiling.' },
			{ label: 'Where the 1 MB limit appears', value: 'Visa/gov portals, CMS uploads, email inline images' },
		],
		extraFaqs: [
			{
				question: 'How many pixels is a 1 MB image?',
				answer:
					'There is no fixed answer — file size depends on compression and image content, not just dimensions. As a rule of thumb, a high-quality JPEG stores roughly one photo pixel per ~2–3 bytes, so 1 MB lands somewhere around a 1600x1200 to 2000x1500 photo. Try our MB-to-pixels calculator for estimates at other sizes.',
			},
			{
				question: 'Will compressing to under 1MB be visibly worse?',
				answer:
					'At ~45% quality a typical photo keeps detail that looks fine on screens; artifacts only creep in on heavy textures or fine text. If the result must look pristine, drag the slider up until the live size readout just dips under your target instead of using the fixed preset.',
			},
		],
	},
	{
		tool: 'compressor',
		slug: 'compress-image-for-email',
		title: 'Compress Image for Email',
		h1: 'Compress Image for Email',
		description:
			'Shrink images for email attachments so they actually send. Loads set to the Small (~45% quality) preset. Free, 100% in-browser, no upload.',
		presetQuality: 45,
		presetLabel: 'Small (Email/Web) — ~45%',
		copy: 'Email providers cap attachment size and slowly load oversized inline images. Scaling quality down to the Small preset (~45%) cuts the file enough to sail through most inboxes without a visible drop in quality on screen. The tool opens already configured to that preset.',
		specs: [
			{ label: 'Gmail', value: '25 MB', note: 'Per message, all attachments combined.' },
			{ label: 'Outlook', value: '20 MB' },
			{ label: 'Inline newsletter images', value: '< 200 KB each', note: 'Best practice for load speed.' },
			{ label: 'Recommended total per email', value: '< 10 MB', note: 'Keeps you clear of corporate spam filters.' },
		],
		extraFaqs: [
			{
				question: 'Should I compress images or resize them for email?',
				answer:
					'Usually both, in order. Resizing removes pixels you never needed (a phone photo viewed in an email pane rarely needs its full 4000 px width), then compression squeezes what remains. Halving the dimensions alone cuts file size by about 75%.',
			},
		],
	},
	{
		tool: 'compressor',
		slug: 'compress-image-for-web',
		title: 'Compress Image for Web',
		h1: 'Compress Image for Web',
		description:
			'Optimize images for webpages and faster load times. Loads set to the Medium (~70% quality) preset. Free, 100% client-side, no upload.',
		presetQuality: 70,
		presetLabel: 'Medium — ~70%',
		copy: 'A web image needs to load fast, not win a print award. The Medium preset (~70% quality) is the sweet spot for most photos — files typically shrink 60–80% with no artifacts you can see at normal viewing distance. The tool loads already set to that preset, so you can drop a hero image in and ship the optimized copy.',
		specs: [
			{ label: 'Hero image budget', value: '< 200 KB', note: 'Core Web Vitals-friendly target for above-the-fold art.' },
			{ label: 'Content image budget', value: '< 100 KB' },
			{ label: 'Thumbnail / avatar', value: '< 30 KB' },
			{ label: 'Faster alternative for photos', value: 'Convert to WebP', note: 'Typically another 25–35% off vs JPEG at equal quality.' },
		],
		extraFaqs: [
			{
				question: 'What quality setting is best for web images?',
				answer:
					'Most photography looks identical to the original anywhere between 60% and 80% JPEG/WebP quality; below ~50% artifacts start showing in skies and skin tones. Start at 70%, then step down while watching the live size readout — the first drop you can actually see marks your floor.',
			},
		],
	},
	{
		tool: 'compressor',
		slug: 'compress-image-to-100kb',
		title: 'Compress Image to 100KB',
		h1: 'Compress Image to 100KB',
		description:
			'Compress images down to ~100KB for strict upload portals and thumbnails. Loads set to the Maximum Compression (~10% quality) preset. Free, no upload.',
		presetQuality: 10,
		presetLabel: 'Maximum Compression — ~10%',
		copy: 'Some forms and databases enforce a hard ~100KB ceiling. The Maximum Compression preset (~10% quality) drives a typical JPEG down to that ballpark — visibility drops but the image stays usable as a thumbnail or avatar. The tool opens already on that preset; the live before/after size tells you whether you hit the target.',
		specs: [
			{ label: 'Common 100 KB limiters', value: 'Gov exam forms, visa portals, legacy CMSes' },
			{ label: 'Passport-photo specs (typical)', value: '10–240 KB', note: 'Check your specific portal — they vary.' },
			{ label: 'Tip', value: 'Resize first, compress second', note: 'A 600x600 source hits 100 KB far more cleanly than a full-res photo.' },
		],
		extraFaqs: [
			{
				question: "My file still isn't under 100KB — what now?",
				answer:
					'Size matters more than quality at this level. Resize the image down first (for ID photos, something like 600x600 px is plenty), then run the compressor. A small image needs very little quality sacrifice to reach 100 KB; a 4000-pixel-wide phone photo cannot get there gracefully.',
			},
		],
	},
	{
		tool: 'compressor',
		slug: 'compress-image-without-losing-quality',
		title: 'Compress Image Without Losing Quality',
		h1: 'Compress Image Without Losing Quality',
		description:
			'Shrink image file size with no visible quality loss. Loads set to the High Quality (~90% quality) preset. Free, 100% client-side, no upload.',
		presetQuality: 90,
		presetLabel: 'High Quality — ~90%',
		copy: '"Compress without losing quality" really means "drop file size where the eye can\'t tell." The High Quality preset (~90%) re-encodes at a level indistinguishable from the original at normal viewing distance, while still trimming bytes the encoder was wasting. The tool loads already set to that preset — re-save your image leaner without the visible cost.',
		specs: [
			{ label: 'High Quality (~90%)', value: 'Typically 20–40% smaller', note: 'Visually lossless for photos.' },
			{ label: 'True lossless option', value: 'Convert to WebP or PNG-optimized', note: 'Mathematically identical pixels, smaller file.' },
			{ label: 'Avoid', value: 'Repeated re-saving of JPEGs', note: 'Every generation compounds artifacts — compress once from the original.' },
		],
		extraFaqs: [
			{
				question: 'Is "visually lossless" really lossless?',
				answer:
					'Strictly no — JPEG at 90% still discards information, just detail your eyes cannot distinguish at normal viewing distance. If you need mathematically identical pixels (archiving, further editing), use a true lossless format conversion instead; if you need a smaller photo that looks identical on screen, ~90% is the right tool.',
			},
		],
	},
];
