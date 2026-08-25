/**
 * Programmatic-SEO use-case data for the EXIF / metadata stripper.
 *
 * Each entry powers one landing page at browserpixels.com/[slug], generated via
 * getStaticPaths in src/pages/[slug].astro. Unlike the resizer and compressor,
 * the EXIF tool has no sliders or dimension inputs — it nukes all metadata the
 * same way every time — so these pages carry no preset props. The data here
 * just supplies page-level SEO copy (title, description, H1, JSON-LD) tuned to
 * the long-tail query each slug targets, and the page renders the existing
 * MetadataStripper component untouched.
 *
 * Keep slugs lowercase-hyphenated and aligned to the search query they target.
 */

export interface ExifUseCase {
	tool: 'exif';
	slug: string;
	title: string;
	h1: string;
	description: string;
	copy: string;
	/** Format-specific metadata reference table rendered under the copy. */
	specs?: { label: string; value: string; note?: string }[];
	/** Format-specific Q&As merged ahead of the generic tool FAQs. */
	extraFaqs?: { question: string; answer: string }[];
}

export const exifUseCases: ExifUseCase[] = [
	{
		tool: 'exif',
		slug: 'remove-gps-data-from-photos',
		title: 'Remove GPS Data from Photos — Free & Private',
		h1: 'Remove GPS Data from Photos',
		description:
			'Strip hidden GPS coordinates from your photos in one click before you post or share them. Free, 100% in-browser, no upload — your location never leaves your device.',
		copy: 'When location services are on, your phone embeds the exact latitude and longitude of where each photo was taken into the file as EXIF data — invisible in the image, but readable by anyone who has the file. A photo shared to a forum, marketplace, or as a direct file can quietly leak your home or workplace. Drop your photo in and the tool scans it locally, shows you the GPS data it found, and produces a cleaned copy with the coordinates stripped out. Nothing is uploaded, and the pixels are never re-encoded, so there is zero quality loss.',
		specs: [
			{ label: 'What gets removed', value: 'GPS latitude/longitude, GPS timestamp, direction/altitude' },
			{ label: 'What stays', value: 'Pixels, dimensions, quality', note: 'Byte-level removal — no re-encoding.' },
			{ label: 'Also worth knowing', value: 'Screenshots and shared copies usually carry no GPS', note: 'Messaging apps strip metadata on send; direct file shares do not.' },
		],
		extraFaqs: [
			{
				question: 'How do I stop my phone adding GPS to photos in the first place?',
				answer:
					'On iPhone: Settings → Privacy & Security → Location Services → Camera → set to "Never". On Android: Camera app settings → location tags/watermark off. Stripping here is still worthwhile for photos already taken.',
			},
			{
				question: 'Do social networks read EXIF location?',
				answer:
					'Most major platforms (Instagram, Facebook, WhatsApp) re-compress images and drop EXIF automatically. The risk is direct file sharing — email attachments, Discord file uploads, marketplace listings, cloud links — where the original bytes reach the recipient intact.',
			},
		],
	},
	{
		tool: 'exif',
		slug: 'strip-exif-from-jpg',
		title: 'Strip EXIF Data from JPG',
		h1: 'Strip EXIF Data from JPG',
		description:
			'Remove all EXIF metadata from JPG files — camera model, date, GPS, software history. Byte-level removal, no re-encoding, 100% client-side, free.',
		copy: 'JPG is the most metadata-heavy format your camera or phone produces. Every shot carries the camera make and model, the exact date and time, lens and exposure settings, and often GPS coordinates. This tool parses the JPG file at the byte level, strips the EXIF, XMP, and IPTC segments along with any comment markers, and writes out a clean file with every pixel byte untouched. No canvas re-encoding means no recompression and no quality loss — just the tracking data gone.',
		specs: [
			{ label: 'Segments removed', value: 'APP1 (EXIF), APP13 (IPTC/Photoshop IRB), XMP, COM markers' },
			{ label: 'Segments kept', value: 'JFIF structure, quantization/DHT tables, image data', note: 'The decoded image is bit-identical.' },
			{ label: 'Typical size saved', value: '5–100 KB', note: 'Depends on camera model and embedded thumbnail.' },
		],
		extraFaqs: [
			{
				question: 'Why does my JPG contain a second small copy of the photo?',
				answer:
					'Many cameras embed a reduced-size preview inside the EXIF block for faster gallery loading. It survives even after you edit the main image in some software — a classic way "deleted" versions of a photo leak. Byte-level stripping removes that embedded preview along with everything else in the EXIF segment.',
			},
		],
	},
	{
		tool: 'exif',
		slug: 'remove-metadata-from-png',
		title: 'Remove Metadata from PNG',
		h1: 'Remove Metadata from PNG',
		description:
			'Strip text, EXIF, and time chunks from PNG files. Byte-level removal, no re-encoding or quality loss, 100% client-side and free.',
		copy: 'PNG embeds metadata differently than JPG — it tucks it into text chunks (tEXt, iTXt, zTXt), an optional eXIf chunk, and a tIME chunk marking the last edit. Software like Photoshop, Lightroom, and many screen-recording and export tools write author, copyright, and editing-history fields into these chunks. This tool reads the PNG chunk structure, drops the metadata-bearing chunks, and copies the rest through unchanged. The image data is untouched, so exported PNGs keep their exact pixels and transparency.',
		specs: [
			{ label: 'Chunks removed', value: 'tEXt, iTXt, zTXt (text), eXIf, tIME' },
			{ label: 'Chunks kept', value: 'IHDR, PLTE, IDAT, IEND and all others', note: 'Pixel data untouched.' },
			{ label: 'Common sources of PNG metadata', value: 'Photoshop, Lightroom, GIMP, screen recorders, export tools' },
		],
		extraFaqs: [
			{
				question: 'What metadata can a PNG even contain?',
				answer:
					'Different from JPG: PNG stores text chunks — software name/version, author, copyright, description, creation time — plus an optional eXIf chunk carrying camera-style EXIF, and a tIME chunk noting the last modification. Screenshots often include the capturing app and window title in text chunks.',
			},
		],
	},
	{
		tool: 'exif',
		slug: 'remove-location-data-from-iphone-photos',
		title: 'Remove Location Data from iPhone Photos',
		h1: 'Remove Location Data from iPhone Photos',
		description:
			'Clear the hidden GPS location your iPhone bakes into every photo. Free, in-browser, no upload — scrub coordinates before you share.',
		copy: 'iPhones tag every photo with precise GPS coordinates the moment it is taken, plus the device model, software version, and capture settings. Even when you AirDrop or "send as file" a picture, that location rides along inside it. This tool is built for exactly that case: drop one or several iPhone photos in and each is scanned on your device, with the embedded location surfaced as a tag so you can confirm what was there, then stripped to a clean downloadable copy. Because it runs locally, your phone\'s location data is never sent to a server.',
		specs: [
			{ label: 'iPhone metadata removed', value: 'GPS coordinates, altitude, direction, Apple capture settings' },
			{ label: 'Also removed', value: 'Device model, iOS/software version tags', note: 'The fingerprinting data that identifies your hardware.' },
			{ label: 'Batch support', value: 'Drop multiple photos at once', note: 'Each is scanned and cleaned locally.' },
		],
		extraFaqs: [
			{
				question: "Doesn't iPhone already remove location when sharing?",
				answer:
					'Only sometimes. Messages and email offer a "remove location" option or strip metadata when you pick a smaller size, but AirDrop with "All Photos Data", iCloud links, Files app shares, and direct file uploads keep the full EXIF. If you are handing someone the actual file, assume the GPS is still in there unless you stripped it.',
			},
			{
				question: 'How do I check if a photo has location data before stripping?',
				answer:
					'The tool lists every metadata tag it finds before cleaning, so you can see exactly what was embedded — including the raw latitude/longitude. On-device, open a photo, swipe up, and the Maps preview confirms location is present.',
			},
		],
	},
	{
		tool: 'exif',
		slug: 'scrub-camera-data-from-webp',
		title: 'Scrub Camera Data from WebP — Free, No Upload',
		h1: 'Scrub Camera Data from WebP',
		description:
			'Remove EXIF and XMP chunks from WebP files before serving them on the web. Byte-level, no re-encoding, no upload — 100% client-side and free.',
		copy: 'WebP files can carry EXIF and XMP metadata inside their RIFF container — camera data, software fingerprints, and sometimes location — that your users can pull with a single command. If you serve user-generated or camera-exported WebP images, that metadata is a privacy leak and dead bytes you are shipping over the wire. This tool reads the WebP RIFF chunk structure, removes the EXIF and XMP chunks, and writes out a leaner file with the image data bit-for-bit identical and the file size a few bytes lighter.',
		specs: [
			{ label: 'Chunks removed', value: 'EXIF and XMP chunks inside the RIFF container' },
			{ label: 'Chunks kept', value: 'VP8/VP8L/VP8X image data — bit-for-bit identical' },
			{ label: 'Why it matters for the web', value: 'Leaner files, no visitor-accessible camera/software fingerprint', note: 'Anyone can dump WebP chunks with a one-line command.' },
		],
		extraFaqs: [
			{
				question: 'How do I check what metadata a WebP file has?',
				answer:
					'Drop it into the tool above — it parses the RIFF chunk structure and reports any EXIF/XMP chunks before removing them. Command-line users can also inspect chunks with tools like webpinfo.',
			},
		],
	},
];
