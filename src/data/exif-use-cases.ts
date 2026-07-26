/**
 * Programmatic-SEO use-case data for the EXIF / metadata stripper.
 *
 * Each entry powers one landing page at browserpixels.com/[slug], generated via
 * getStaticPaths in src/pages/[slug].astro. Unlike the resizer and compressor,
 * the EXIF tool has no sliders or dimension inputs — it removes all metadata the
 * same way every time — so these pages carry no preset props and the tool
 * renders identically on all five.
 *
 * CONTENT CONTRACT — this family needs the most care of the three.
 *
 * Because the tool has no per-page configuration, the copy and FAQs are the
 * ONLY things distinguishing these five URLs. An audit found the previous
 * templated FAQs were 97% byte-identical across all five pages (168 of 173
 * words) and that `h1` was byte-identical to `title` on every row — five URLs
 * showing one identical tool and one identical FAQ, which is the clearest
 * doorway-page signature on the site.
 *
 * So each row must be anchored in something only it can talk about:
 *   - the FORMAT rows (jpg / png / webp) differ by where the metadata physically
 *     lives in that container — JPEG APPn marker segments, PNG ancillary chunks,
 *     WebP RIFF chunks. That is concrete, technical, and genuinely per-format.
 *   - the INTENT rows (gps / iphone) differ by the situation the reader is in.
 *     `remove-gps-data-from-photos` is the general case of a coordinate pair
 *     embedded in any photo; `remove-location-data-from-iphone-photos` is
 *     specifically iOS behaviour — the Photos share sheet, AirDrop, HEIC, Live
 *     Photos. Keep that split sharp; do not let either drift into being a
 *     generic "remove metadata" page.
 *
 * The site's real differentiator belongs in this copy: the stripper edits the
 * container at the byte level and never re-encodes pixels, so there is zero
 * quality loss. Most competing tools redraw the image onto a canvas and re-save
 * it, which silently recompresses a JPEG. That claim is provable and worth
 * making concretely per format.
 *
 * Keep slugs lowercase-hyphenated and aligned to the search query they target.
 */
import type { UseCaseFaq } from './use-case-faq';

export interface ExifUseCase {
	/** Discriminator telling [slug].astro which React component to render. */
	tool: 'exif';
	slug: string;
	/** Short display label — breadcrumbs, sibling chips, app name. NOT the <title>. */
	title: string;
	/** Visible H1. Should extend `title`, not duplicate it. */
	h1: string;
	/** Meta description — keep under ~155 chars. */
	description: string;
	/** Body paragraphs shown under the tool. See the content contract above. */
	copy: string[];
	/** Page-specific FAQs. See the content contract above. */
	faqs: UseCaseFaq[];
}

export const exifUseCases: ExifUseCase[] = [
	{
		tool: 'exif',
		slug: 'remove-gps-data-from-photos',
		title: 'Remove GPS Data from Photos',
		h1: 'Remove GPS & Location Data from Photos',
		description:
			'Strip the hidden GPS coordinates from your photos before you post or share them. Free, 100% in-browser, no upload — your location never leaves your device.',
		copy: [
			'When location services are enabled, a camera writes the latitude and longitude of every shot into the file itself, alongside the altitude and often a timestamp accurate to the second. None of it is visible in the image. All of it is readable by anyone who receives the file, using nothing more exotic than the file properties dialog built into Windows and macOS.',
			'The exposure this creates is specific and easy to underestimate. Coordinates are precise to a few metres, which is the difference between "a city" and "a particular front door". A photo of something for sale, posted to a marketplace or forum, can carry the address it was taken at. A set of holiday pictures can reconstruct a route and its dates. Pictures of children can identify a school or a home. The risk is not that any single photo is revealing but that the coordinates are exact, permanent, and travel silently with every copy.',
			'It is worth knowing that most large social platforms strip metadata when they process an upload, so posting to them is usually safe on this front. What is not safe is sending the original file — email attachments, messaging apps in "send as file" or document mode, cloud folder links, and anything uploaded to a smaller site or forum that has no processing pipeline of its own. Those all preserve EXIF exactly as your camera wrote it.',
			'This tool works on the file structure rather than the picture: it locates the metadata segments, removes them, and copies every pixel byte through untouched. Because there is no re-encoding step, a cleaned JPEG is not recompressed and loses no quality at all — which is the important difference from tools that redraw your image onto a canvas to strip it.',
		],
		faqs: [
			{
				question: 'How can I tell if a photo contains GPS coordinates?',
				answer:
					'Right-click the file and open Properties → Details on Windows, or select it and press Command-I on macOS; if location was recorded you will see latitude and longitude listed. This tool also shows you what it found before you download the cleaned copy, so you can confirm the coordinates were there and are now gone.',
			},
			{
				question: 'How precise is the location stored in a photo?',
				answer:
					'Typically accurate to within a few metres, because it comes from the device GPS. That is precise enough to identify a specific building or entrance rather than just a neighbourhood, which is why it matters more than people expect — especially on photos of a home, a workplace, or anything being sold.',
			},
			{
				question: 'Do social networks already remove GPS data?',
				answer:
					'Most large platforms do strip metadata when they process an upload, so posting there is generally safe. The risk lies elsewhere: emailing the original, sending it through a messaging app as a file or document rather than as a photo, sharing a cloud folder link, or uploading to a smaller forum with no processing pipeline. Those preserve the coordinates intact.',
			},
			{
				question: 'Does removing GPS data change the image itself?',
				answer:
					'No. The tool edits the file container, cutting out the metadata segments while copying every pixel byte through unchanged, so the picture is bit-for-bit identical and there is no recompression. Tools that strip metadata by redrawing the image onto a canvas do re-encode it, which quietly costs quality on a JPEG.',
			},
		],
	},
	{
		tool: 'exif',
		slug: 'strip-exif-from-jpg',
		title: 'Strip EXIF Data from JPG',
		h1: 'Strip EXIF & Metadata from JPG Files',
		description:
			'Remove all EXIF metadata from JPG files — camera model, date, GPS, software history. Byte-level removal, no re-encoding, 100% client-side, free.',
		copy: [
			'JPEG is the most metadata-laden format in everyday use, because the container was designed to be extensible and the industry has been enthusiastically extending it for thirty years. A JPEG is a sequence of marker segments, and the metadata lives in the ones labelled APPn: EXIF sits in APP1, XMP in another APP1 segment with a different identifier, Photoshop and IPTC data in APP13, colour profiles in APP2, and JPEG comments in their own COM marker.',
			'What accumulates in there is more than most people expect. Camera make, model and serial number. Lens, focal length, aperture, shutter speed and ISO. The exact capture timestamp. GPS coordinates and altitude. Orientation. And a software history — every editor that touched the file may have added its own record, so a photo can carry a trail of the applications and versions used on it. Embedded thumbnails are a particular quirk: the small preview stored in EXIF is not regenerated when you edit, so a cropped photo can still contain a thumbnail showing the original uncropped frame.',
			'The removal here is done at the byte level. The tool walks the marker structure, drops the APPn and COM segments that carry metadata, and writes out the remaining segments unchanged — critically including the compressed scan data that is the actual picture. Nothing is decoded and nothing is re-encoded, so the result is pixel-for-pixel identical to the original and the file simply gets smaller by however many bytes the metadata occupied.',
			'That distinction matters most on JPEG precisely because JPEG is lossy. A tool that strips metadata by decoding the image to a canvas and re-saving it runs the file through the compressor a second time, adding artifacts that were not there before. Stripping bytes avoids that entirely.',
		],
		faqs: [
			{
				question: 'Where is EXIF data stored inside a JPG file?',
				answer:
					'In marker segments near the start of the file. EXIF lives in an APP1 segment, XMP in a separate APP1 with a different identifier, Photoshop and IPTC data in APP13, colour profiles in APP2, and plain comments in a COM marker. The picture itself is separate compressed scan data, which is why the metadata can be cut out without touching the image.',
			},
			{
				question: 'Does stripping EXIF from a JPG reduce its quality?',
				answer:
					'Not with this tool. It removes the marker segments and copies the compressed image data through untouched, so the result is pixel-for-pixel identical and only smaller by the size of the metadata. This matters specifically on JPEG: any tool that strips metadata by decoding to a canvas and re-saving puts the image through the lossy compressor a second time.',
			},
			{
				question: 'What exactly does a JPG from my camera contain?',
				answer:
					'Typically the camera make, model and sometimes serial number; lens, focal length, aperture, shutter speed and ISO; the precise capture time; GPS coordinates if location was on; orientation; and a record of software that has edited the file. Many also embed a small preview thumbnail.',
			},
			{
				question: 'Can a cropped JPG still show the original image?',
				answer:
					'Sometimes, yes. EXIF can hold an embedded preview thumbnail, and some editors do not regenerate it when the image is cropped — so the thumbnail can still show the uncropped frame. It has caused real disclosures. Removing the metadata removes that thumbnail along with everything else.',
			},
		],
	},
	{
		tool: 'exif',
		slug: 'remove-metadata-from-png',
		title: 'Remove Metadata from PNG',
		h1: 'Remove Text & EXIF Metadata from PNG Files',
		description:
			'Strip text, EXIF, and time chunks from PNG files. Byte-level removal, no re-encoding or quality loss, 100% client-side and free.',
		copy: [
			'PNG stores metadata quite differently from JPEG, and the difference matters if you want it gone. A PNG is a sequence of typed chunks, each marked as critical or ancillary. The image itself lives in the critical chunks; metadata lives in ancillary ones that a decoder is free to ignore — which is exactly why they can be removed safely.',
			'The chunks that carry information about you are the text chunks tEXt, iTXt and zTXt, an optional eXIf chunk added in a later revision of the spec, and tIME, which records when the file was last modified. Design and screenshot tools are prolific writers of these: Photoshop, Illustrator, Figma exports, Lightroom, and many screen-capture utilities embed author names, copyright strings, software versions, colour profile descriptions, and sometimes an entire XMP document describing the editing history. It is common for a PNG exported from a design tool to name the person and the software that made it.',
			'Screenshots deserve a specific mention, because they are the PNG people share most and the ones least suspected of carrying anything. Depending on the capture tool, a screenshot can include a creation timestamp and the name of the application that took it — occasionally alongside a username embedded in a path.',
			'Removal is a matter of dropping the ancillary metadata chunks and copying the critical ones through byte for byte. The compressed image data is never decoded or re-deflated, so the result is exactly the same picture, with transparency and colour intact. Because PNG is lossless there is no recompression risk in principle, but there is still a real benefit to not rewriting the pixel data: the file is untouched apart from the removal, and the alpha channel cannot be altered.',
		],
		faqs: [
			{
				question: 'What metadata does a PNG file contain?',
				answer:
					'Text chunks (tEXt, iTXt, zTXt) holding things like author, copyright, software name and sometimes a full XMP editing history; an optional eXIf chunk carrying camera-style data including GPS; and a tIME chunk recording the last modification date. Design tools and screenshot utilities are the most common sources.',
			},
			{
				question: 'Do PNG screenshots contain personal information?',
				answer:
					'They can. Depending on the capture tool a screenshot may carry a creation timestamp and the name of the application that produced it, and occasionally a username picked up from a file path. It is less than a camera photo contains, but it is not nothing — and screenshots are shared far more freely.',
			},
			{
				question: 'Can PNG files contain GPS coordinates?',
				answer:
					'Yes, if they include an eXIf chunk — a later addition to the PNG specification that carries the same kind of data as JPEG EXIF, GPS included. It is most likely on a PNG that was converted from a camera photo, since the conversion can bring the original EXIF across.',
			},
			{
				question: 'Will removing PNG metadata affect transparency or quality?',
				answer:
					'No. Only the ancillary metadata chunks are dropped; the critical chunks holding the image are copied through byte for byte, without being decoded or re-compressed. Pixels and the alpha channel are exactly as they were, and the file is simply smaller by the size of what was removed.',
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
		copy: [
			'iPhones record location on every shot by default, and iOS surfaces it back to you constantly — the Places album, the map under a photo’s info panel, and search by location all work because the coordinates are written into each file. That is convenient inside your own library and a liability the moment a file leaves it.',
			'What confuses people is that iOS behaves differently depending on how you share. The Photos share sheet has an Options control at the top, and turning off Location there strips coordinates from that particular share — genuinely useful, but easy to miss and it does not persist as a default. AirDrop and "Save to Files" send the original file with everything intact. Messages and Mail attachments generally keep it too. So a photo can be safe when posted to Instagram and fully tagged when AirDropped to the person sitting next to you.',
			'There is also a format wrinkle unique to Apple. iPhones shoot HEIC by default, and HEIC stores metadata in its own container structure. Converting a HEIC to JPG does not reliably discard that metadata — many converters faithfully carry EXIF across, including GPS. So "I converted it, so it must be clean" is not a safe assumption; convert first if you need a JPG, then strip the result.',
			'Live Photos are worth a separate thought, because each one is a still plus a short video, and the video component carries its own metadata. Sharing a Live Photo as a Live Photo shares both parts.',
			'Turning off location for the camera entirely — Settings, Privacy & Security, Location Services, Camera — prevents the problem at source, at the cost of the Places album. For photos you have already taken, stripping the file is the fix, and doing it here re-encodes nothing, so the picture is untouched.',
		],
		faqs: [
			{
				question: 'How do I stop my iPhone from saving location in photos?',
				answer:
					'Settings → Privacy & Security → Location Services → Camera, and set it to Never. New photos will then carry no coordinates. The trade-off is that the Places album and location-based search stop working. It does not affect photos already in your library — those still contain their original coordinates.',
			},
			{
				question: 'Does the iPhone share sheet remove location?',
				answer:
					'It can, but only if you use it. Tap Options at the top of the share sheet and turn Location off, and coordinates are excluded from that share. It is not a persistent default, so it must be set each time, and it does not apply to AirDrop or "Save to Files", which send the original file complete with its metadata.',
			},
			{
				question: 'Does converting HEIC to JPG remove the GPS data?',
				answer:
					'Not reliably. Many converters carry EXIF — GPS included — across into the JPEG, because preserving metadata is usually considered a feature. Treat conversion and stripping as two separate steps: convert to JPG if you need it, then strip the metadata from the result and verify what was found.',
			},
			{
				question: 'Do Live Photos carry extra metadata?',
				answer:
					'Yes. A Live Photo is a still image plus a short video, and the video component has metadata of its own. Sharing it as a Live Photo shares both parts. Sharing it as a still — or duplicating it as a still first — reduces what travels with it.',
			},
		],
	},
	{
		tool: 'exif',
		slug: 'scrub-camera-data-from-webp',
		title: 'Scrub Camera Data from WebP',
		h1: 'Scrub Camera & EXIF Data from WebP Files',
		description:
			'Remove EXIF and XMP chunks from WebP files before serving them on the web. Byte-level, no re-encoding, 100% client-side and free.',
		copy: [
			'WebP is built on the RIFF container format, the same chunked structure used by WAV audio, and metadata lives in named chunks alongside the image data. The two that matter are EXIF and XMP. Because WebP is overwhelmingly a format for publishing rather than capture, its metadata usually arrives by inheritance: you convert a camera JPEG to WebP for your site, and the converter dutifully copies the EXIF across — GPS, camera serial, capture time and all — into the new file.',
			'That makes it a publishing problem rather than a personal one, and a slightly worse one for it. Metadata on a photo you email reaches one recipient; metadata on a WebP served from your website is available to everyone who loads the page, permanently, and can be extracted with a single command. If your site publishes user-submitted photos, or product images shot in-house, you may be serving your own or your customers’ coordinates without ever intending to.',
			'There is a second, unglamorous reason to strip it: bytes. The entire point of WebP is transfer size, and an inherited EXIF block with an embedded thumbnail can be several kilobytes on an image that is only a few tens of kilobytes to begin with. Removing it is a straightforward reduction on every request, on a format chosen specifically to reduce them.',
			'The tool reads the RIFF chunk layout, removes the EXIF and XMP chunks, and copies the remaining chunks — including the compressed image data — through unchanged. Nothing is decoded, so a lossy WebP is not re-compressed and a lossless one stays lossless. Alpha is preserved. The output is the same image, a little lighter, with nothing left to extract.',
		],
		faqs: [
			{
				question: 'Can WebP files contain EXIF data?',
				answer:
					'Yes. WebP uses the RIFF container format and can hold EXIF and XMP chunks alongside the image data. Most commonly the metadata is inherited during conversion — a camera JPEG converted to WebP typically brings its EXIF, including GPS, across into the new file.',
			},
			{
				question: 'Why does metadata on a WebP matter more than on other formats?',
				answer:
					'Because WebP is mainly a format for publishing. Metadata on an emailed photo reaches one person; metadata on a WebP served from your website is available to every visitor, indefinitely, and takes one command to extract. Sites publishing user-submitted or in-house product photos are the usual accidental case.',
			},
			{
				question: 'How much file size does stripping WebP metadata save?',
				answer:
					'Usually a few kilobytes, occasionally more when an embedded preview thumbnail came across during conversion. That is minor in absolute terms but meaningful on an image of a few tens of kilobytes — and WebP is chosen precisely to reduce transfer size, so it is bytes worth reclaiming on every request.',
			},
			{
				question: 'Does stripping a WebP re-compress it?',
				answer:
					'No. The tool removes the EXIF and XMP chunks and copies the remaining chunks, including the compressed image data, through unchanged. A lossy WebP is not put through the encoder again and a lossless one stays lossless. Transparency is preserved exactly.',
			},
		],
	},
];
