import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Image → animated GIF, entirely in the browser.
 *
 * Every other converter on the site rides the Canvas API, but no browser can
 * *encode* GIF from a canvas, so this is the one tool that needs a real encoder.
 * `gifenc` is lazy-imported on first build (same pattern as heic2any on the HEIC
 * pages) so the ~9KB never lands on anyone who only reads the page.
 *
 * Three decisions worth knowing about, because they are what separates a GIF
 * that looks right from one that doesn't:
 *
 * 1. ONE GLOBAL PALETTE, sampled across every frame. GIF allows a per-frame
 *    local color table, but adapting the palette frame by frame makes flat
 *    areas shift hue between frames — the classic "boiling" look — and repeats
 *    the table in the file. Sampling all frames once yields a stable palette
 *    and a smaller file.
 *
 * 2. ORDERED DITHERING, optional and on by default. gifenc maps each pixel to
 *    its nearest palette entry with no dithering, which posterizes gradients
 *    into visible bands — skies and shadows are the obvious victims. A 4x4
 *    Bayer offset applied before the mapping trades those bands for fine noise,
 *    which reads as far closer to the original.
 *
 * 3. CONTAIN-FIT ONTO A FIXED CANVAS. GIF requires every frame to share the
 *    logical screen size. Frames are scaled to fit inside the first frame's box
 *    and centered rather than stretched, so mixing aspect ratios pillarboxes
 *    instead of distorting faces.
 */

type Status = 'idle' | 'building' | 'done' | 'error';

interface Frame {
	id: string;
	file: File;
	name: string;
	previewUrl: string;
	width: number;
	height: number;
}

interface GifResult {
	url: string;
	size: number;
	width: number;
	height: number;
	frames: number;
}

const ACCEPTED = 'image/jpeg,image/png,image/webp,image/avif';

/**
 * Frame ceiling. GIF encoding holds every frame's indexed pixels in memory, and
 * the file grows roughly linearly, so a 200-frame drop would spike memory and
 * produce something too large to be useful. This is a soft product limit, not a
 * format one.
 */
const MAX_FRAMES = 60;
/** Past this, warn about output size before spending the user's CPU. */
const FRAME_WARN_COUNT = 30;

/** Output width choices. GIF gets expensive fast, so the default stays modest. */
const WIDTH_OPTIONS = [240, 320, 480, 640, 800] as const;
const DEFAULT_WIDTH = 480;

/** Speed presets, in ms per frame. GIF stores delay in centiseconds. */
const SPEED_OPTIONS = [
	{ label: 'Very slow — 1s', ms: 1000 },
	{ label: 'Slow — 500ms', ms: 500 },
	{ label: 'Medium — 200ms', ms: 200 },
	{ label: 'Fast — 100ms', ms: 100 },
	{ label: 'Very fast — 50ms', ms: 50 },
] as const;
const DEFAULT_DELAY = 200;

/** 4x4 Bayer threshold matrix, the standard ordered-dither kernel. */
const BAYER_4X4 = [
	[0, 8, 2, 10],
	[12, 4, 14, 6],
	[3, 11, 1, 9],
	[15, 7, 13, 5],
];
/**
 * How far dithering may nudge a channel before palette mapping. Tuned by eye:
 * high enough to break up banding in a sky, low enough that flat brand colors
 * don't visibly speckle.
 */
const DITHER_STRENGTH = 22;

function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function makeId(): string {
	return `${Date.now().toString(36)}-${Math.floor(performance.now() * 1000).toString(36)}`;
}

/** Read a file's intrinsic dimensions so the UI can show them before building. */
function readDimensions(file: File): Promise<{ width: number; height: number; url: string }> {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight, url });
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error(`Could not read "${file.name}" — it may not be a supported image.`));
		};
		img.src = url;
	});
}

/** Decode a file into an HTMLImageElement usable as a canvas source. */
function decode(file: File): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			URL.revokeObjectURL(url);
			resolve(img);
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error(`Could not decode "${file.name}".`));
		};
		img.src = url;
	});
}

/**
 * Nudge each channel by a position-dependent offset before palette mapping.
 * Pixels that sit between two palette entries then land on different sides in a
 * fine checker pattern, which the eye integrates back into the in-between color
 * instead of seeing a hard band.
 *
 * Mutates in place — the buffer is a throwaway copy owned by the caller.
 */
function ditherInPlace(rgba: Uint8ClampedArray, width: number, height: number): void {
	for (let y = 0; y < height; y++) {
		const row = BAYER_4X4[y & 3];
		for (let x = 0; x < width; x++) {
			// Map the matrix cell to roughly -0.5..+0.5, then scale.
			const offset = ((row[x & 3] + 0.5) / 16 - 0.5) * DITHER_STRENGTH;
			const i = (y * width + x) * 4;
			// Assigning past 255 or below 0 is clamped by Uint8ClampedArray.
			rgba[i] = rgba[i] + offset;
			rgba[i + 1] = rgba[i + 1] + offset;
			rgba[i + 2] = rgba[i + 2] + offset;
		}
	}
}

/**
 * Collect a strided sample of pixels across all frames to quantize once.
 *
 * Sampling rather than concatenating every pixel keeps palette generation fast
 * on long sequences; a fixed stride over the whole set still represents each
 * frame proportionally, which is what matters for a shared palette.
 */
function samplePixels(frames: Uint8ClampedArray[], targetPixels = 60000): Uint8Array {
	const totalPixels = frames.reduce((sum, f) => sum + f.length / 4, 0);
	const stride = Math.max(1, Math.floor(totalPixels / targetPixels));
	const out = new Uint8Array(Math.ceil(totalPixels / stride) * 4);
	let w = 0;
	let counter = 0;
	for (const frame of frames) {
		const pixels = frame.length / 4;
		for (let p = 0; p < pixels; p++) {
			if (counter++ % stride !== 0) continue;
			const i = p * 4;
			out[w++] = frame[i];
			out[w++] = frame[i + 1];
			out[w++] = frame[i + 2];
			out[w++] = 255; // opaque: frames are composited onto white below
		}
	}
	return out.subarray(0, w - (w % 4));
}

export default function GifMaker() {
	const [frames, setFrames] = useState<Frame[]>([]);
	const [status, setStatus] = useState<Status>('idle');
	const [errorMessage, setErrorMessage] = useState<string | undefined>();
	const [isDragging, setIsDragging] = useState(false);
	const [progress, setProgress] = useState(0);
	const [progressLabel, setProgressLabel] = useState('');
	const [result, setResult] = useState<GifResult | null>(null);

	const [targetWidth, setTargetWidth] = useState<number>(DEFAULT_WIDTH);
	const [delayMs, setDelayMs] = useState<number>(DEFAULT_DELAY);
	const [loop, setLoop] = useState(true);
	const [dither, setDither] = useState(true);

	const inputRef = useRef<HTMLInputElement>(null);
	// Kept in a ref so the unmount cleanup sees current values without
	// re-registering the effect on every state change.
	const cleanupRef = useRef<{ frames: Frame[]; result: GifResult | null }>({
		frames: [],
		result: null,
	});
	cleanupRef.current = { frames, result };

	useEffect(() => {
		return () => {
			cleanupRef.current.frames.forEach((f) => URL.revokeObjectURL(f.previewUrl));
			if (cleanupRef.current.result) URL.revokeObjectURL(cleanupRef.current.result.url);
		};
	}, []);

	/** Drop a stale result: any change to frames or settings invalidates it. */
	const invalidate = useCallback(() => {
		setResult((prev) => {
			if (prev) URL.revokeObjectURL(prev.url);
			return null;
		});
		setStatus('idle');
	}, []);

	const addFiles = useCallback(
		async (fileList: FileList | File[]) => {
			setErrorMessage(undefined);
			const incoming = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
			if (incoming.length === 0) {
				setErrorMessage('No supported images found. Use JPG, PNG, WebP, or AVIF files.');
				return;
			}
			invalidate();

			const room = MAX_FRAMES - frames.length;
			if (room <= 0) {
				setErrorMessage(`Frame limit reached (${MAX_FRAMES}). Remove a frame to add another.`);
				return;
			}
			const accepted = incoming.slice(0, room);
			const dropped = incoming.length - accepted.length;

			const loaded: Frame[] = [];
			const failed: string[] = [];
			for (const file of accepted) {
				try {
					const { width, height, url } = await readDimensions(file);
					loaded.push({ id: makeId(), file, name: file.name, previewUrl: url, width, height });
				} catch {
					failed.push(file.name);
				}
			}

			// Files arrive in whatever order the OS hands them over, which for a
			// numbered sequence is often not 1,2,3. Sort by name using numeric
			// collation so frame-2 precedes frame-10.
			loaded.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

			setFrames((prev) => [...prev, ...loaded]);

			const notes: string[] = [];
			if (failed.length) notes.push(`Skipped unreadable: ${failed.join(', ')}`);
			if (dropped > 0) notes.push(`Only the first ${accepted.length} were added (limit ${MAX_FRAMES}).`);
			if (notes.length) setErrorMessage(notes.join(' '));
		},
		[frames.length, invalidate]
	);

	const move = (index: number, direction: -1 | 1) => {
		invalidate();
		setFrames((prev) => {
			const next = [...prev];
			const target = index + direction;
			if (target < 0 || target >= next.length) return prev;
			[next[index], next[target]] = [next[target], next[index]];
			return next;
		});
	};

	const remove = (id: string) => {
		invalidate();
		setFrames((prev) => {
			const target = prev.find((f) => f.id === id);
			if (target) URL.revokeObjectURL(target.previewUrl);
			return prev.filter((f) => f.id !== id);
		});
	};

	const clearAll = () => {
		invalidate();
		frames.forEach((f) => URL.revokeObjectURL(f.previewUrl));
		setFrames([]);
		setErrorMessage(undefined);
	};

	const build = useCallback(async () => {
		if (frames.length === 0) return;
		setStatus('building');
		setErrorMessage(undefined);
		setProgress(0);
		setProgressLabel('Loading encoder…');
		invalidate();
		setStatus('building');

		try {
			const { GIFEncoder, quantize, applyPalette } = await import('gifenc');

			// The first frame defines the GIF's logical screen. Scale it down to
			// the chosen width (never up — upscaling only adds bytes).
			const first = frames[0];
			const scale = Math.min(1, targetWidth / first.width);
			const outW = Math.max(1, Math.round(first.width * scale));
			const outH = Math.max(1, Math.round(first.height * scale));

			const canvas = document.createElement('canvas');
			canvas.width = outW;
			canvas.height = outH;
			const ctx = canvas.getContext('2d', { willReadFrequently: true });
			if (!ctx) throw new Error('Could not get a canvas context.');

			// Pass 1 — rasterize every frame to the shared canvas size.
			const rasterized: Uint8ClampedArray[] = [];
			for (let i = 0; i < frames.length; i++) {
				setProgressLabel(`Preparing frame ${i + 1} of ${frames.length}…`);
				setProgress(Math.round(((i + 1) / frames.length) * 45));
				const img = await decode(frames[i].file);
				// GIF has no real alpha blending here, so composite onto white
				// rather than leaving undrawn regions black.
				ctx.fillStyle = '#ffffff';
				ctx.fillRect(0, 0, outW, outH);
				// Contain-fit: preserve each frame's aspect ratio and center it.
				const fit = Math.min(outW / img.naturalWidth, outH / img.naturalHeight);
				const dw = img.naturalWidth * fit;
				const dh = img.naturalHeight * fit;
				ctx.drawImage(img, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
				rasterized.push(ctx.getImageData(0, 0, outW, outH).data);
				// Yield so React can paint the progress bar.
				await new Promise((r) => setTimeout(r, 0));
			}

			// Pass 2 — one palette for the whole animation.
			setProgressLabel('Building color palette…');
			setProgress(50);
			await new Promise((r) => setTimeout(r, 0));
			const palette = quantize(samplePixels(rasterized), 256, { format: 'rgb565' });

			// Pass 3 — map each frame through that palette and encode.
			const gif = GIFEncoder();
			for (let i = 0; i < rasterized.length; i++) {
				setProgressLabel(`Encoding frame ${i + 1} of ${rasterized.length}…`);
				setProgress(50 + Math.round(((i + 1) / rasterized.length) * 45));
				// Copy before dithering so the source frame stays pristine (a
				// rebuild with dithering off must not reuse nudged pixels).
				const pixels = dither
					? (new Uint8ClampedArray(rasterized[i]) as Uint8ClampedArray)
					: rasterized[i];
				if (dither) ditherInPlace(pixels, outW, outH);
				const indexed = applyPalette(pixels, palette, 'rgb565');
				gif.writeFrame(indexed, outW, outH, {
					// Palette on frame 1 only: that writes the GLOBAL color table.
					// Repeating it per frame would emit redundant local tables.
					palette: i === 0 ? palette : undefined,
					delay: delayMs,
					// Only read from the first frame. 0 loops forever, -1 plays once.
					repeat: loop ? 0 : -1,
				});
				await new Promise((r) => setTimeout(r, 0));
			}
			gif.finish();

			const bytes = gif.bytes();
			const blob = new Blob([bytes as unknown as BlobPart], { type: 'image/gif' });
			setResult({
				url: URL.createObjectURL(blob),
				size: blob.size,
				width: outW,
				height: outH,
				frames: rasterized.length,
			});
			setProgress(100);
			setProgressLabel('');
			setStatus('done');
		} catch (err) {
			setStatus('error');
			setProgressLabel('');
			setErrorMessage(err instanceof Error ? err.message : 'Could not create the GIF.');
		}
	}, [frames, targetWidth, delayMs, loop, dither, invalidate]);

	const download = () => {
		if (!result) return;
		const a = document.createElement('a');
		a.href = result.url;
		a.download = 'animation.gif';
		document.body.appendChild(a);
		a.click();
		a.remove();
	};

	const busy = status === 'building';
	const totalSeconds = ((frames.length * delayMs) / 1000).toFixed(1);

	return (
		<div className="w-full">
			{/* Drop zone */}
			<div
				onDragOver={(e) => {
					e.preventDefault();
					setIsDragging(true);
				}}
				onDragLeave={() => setIsDragging(false)}
				onDrop={(e) => {
					e.preventDefault();
					setIsDragging(false);
					if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
				}}
				onClick={() => !busy && inputRef.current?.click()}
				role="button"
				tabIndex={0}
				aria-label="Drop images here or click to browse"
				onKeyDown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						inputRef.current?.click();
					}
				}}
				className={[
					'group relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-all duration-300',
					busy ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
					isDragging
						? 'border-emerald-500 bg-emerald-50/60 ring-4 ring-emerald-500/10 dark:border-emerald-400 dark:bg-emerald-950/50'
						: 'border-neutral-300 bg-neutral-50/40 hover:border-neutral-400 hover:bg-neutral-50 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-slate-600 dark:hover:bg-slate-900/70',
				].join(' ')}
			>
				<input
					ref={inputRef}
					type="file"
					accept={ACCEPTED}
					multiple
					onChange={(e) => {
						if (e.target.files) addFiles(e.target.files);
						e.target.value = '';
					}}
					className="hidden"
				/>
				<span
					className={[
						'flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-300',
						isDragging
							? 'bg-emerald-500 text-white dark:bg-emerald-400'
							: 'bg-neutral-200 text-neutral-500 group-hover:bg-neutral-300 dark:bg-slate-700 dark:text-slate-400 dark:group-hover:bg-slate-600',
					].join(' ')}
				>
					<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
						<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
						<polyline points="17 8 12 3 7 8" />
						<line x1="12" y1="3" x2="12" y2="15" />
					</svg>
				</span>
				<p className="text-base font-semibold text-neutral-900 transition-colors duration-300 dark:text-white">
					Drag &amp; drop your images here or{' '}
					<span className="text-emerald-600 underline-offset-2 group-hover:underline dark:text-emerald-400">
						click to browse
					</span>
				</p>
				<p className="text-sm text-neutral-500 transition-colors duration-300 dark:text-slate-400">
					JPG · PNG · WebP · AVIF — add up to {MAX_FRAMES} frames, in any order
				</p>
			</div>

			{errorMessage && (
				<p
					role="alert"
					className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800 transition-colors duration-300 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
				>
					{errorMessage}
				</p>
			)}

			{frames.length > 0 && (
				<>
					{/* Frame strip */}
					<div className="mt-6">
						<div className="mb-3 flex items-center justify-between gap-3">
							<span className="text-sm font-medium text-neutral-500 transition-colors duration-300 dark:text-slate-400">
								<span className="text-neutral-900 dark:text-white">{frames.length}</span>{' '}
								{frames.length === 1 ? 'frame' : 'frames'} · {totalSeconds}s total
							</span>
							<button
								type="button"
								onClick={clearAll}
								disabled={busy}
								className="rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-600 transition-colors duration-300 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
							>
								Clear all
							</button>
						</div>

						<ol className="grid gap-2.5">
							{frames.map((frame, index) => (
								<li
									key={frame.id}
									className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3 shadow-sm transition-colors duration-300 dark:border-slate-700 dark:bg-slate-800"
								>
									<span className="flex h-6 w-6 flex-none items-center justify-center rounded-md bg-neutral-100 text-xs font-semibold text-neutral-600 dark:bg-slate-700 dark:text-slate-300">
										{index + 1}
									</span>
									<img
										src={frame.previewUrl}
										alt=""
										className="h-14 w-14 flex-none rounded-lg bg-neutral-100 object-cover ring-1 ring-black/5 dark:bg-slate-700 dark:ring-white/10"
									/>
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-semibold text-neutral-900 transition-colors duration-300 dark:text-white">
											{frame.name}
										</p>
										<p className="mt-0.5 text-xs text-neutral-500 transition-colors duration-300 dark:text-slate-400">
											{frame.width}×{frame.height} · {formatBytes(frame.file.size)}
										</p>
									</div>
									<div className="flex flex-none gap-1.5">
										<button
											type="button"
											onClick={() => move(index, -1)}
											disabled={busy || index === 0}
											aria-label={`Move ${frame.name} earlier`}
											className="inline-flex items-center rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-neutral-500 transition-colors duration-300 hover:bg-neutral-50 hover:text-neutral-800 disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
										>
											<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
												<polyline points="18 15 12 9 6 15" />
											</svg>
										</button>
										<button
											type="button"
											onClick={() => move(index, 1)}
											disabled={busy || index === frames.length - 1}
											aria-label={`Move ${frame.name} later`}
											className="inline-flex items-center rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-neutral-500 transition-colors duration-300 hover:bg-neutral-50 hover:text-neutral-800 disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
										>
											<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
												<polyline points="6 9 12 15 18 9" />
											</svg>
										</button>
										<button
											type="button"
											onClick={() => remove(frame.id)}
											disabled={busy}
											aria-label={`Remove ${frame.name}`}
											className="inline-flex items-center rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-neutral-400 transition-colors duration-300 hover:bg-neutral-50 hover:text-neutral-700 disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500 dark:hover:bg-slate-700"
										>
											<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
												<line x1="18" y1="6" x2="6" y2="18" />
												<line x1="6" y1="6" x2="18" y2="18" />
											</svg>
										</button>
									</div>
								</li>
							))}
						</ol>

						{frames.length > FRAME_WARN_COUNT && (
							<p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
								{frames.length} frames will produce a large GIF. Consider a smaller width, or trimming
								frames, if the result needs to be shared over email or chat.
							</p>
						)}
					</div>

					{/* Settings */}
					<div className="mt-6 grid gap-4 rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 transition-colors duration-300 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-900/40">
						<div>
							<label
								htmlFor="gif-speed"
								className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-slate-400"
							>
								Frame delay
							</label>
							<select
								id="gif-speed"
								value={delayMs}
								disabled={busy}
								onChange={(e) => {
									setDelayMs(Number(e.target.value));
									invalidate();
								}}
								className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 transition-colors duration-300 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
							>
								{SPEED_OPTIONS.map((o) => (
									<option key={o.ms} value={o.ms}>
										{o.label}
									</option>
								))}
							</select>
						</div>

						<div>
							<label
								htmlFor="gif-width"
								className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-slate-400"
							>
								Max width
							</label>
							<select
								id="gif-width"
								value={targetWidth}
								disabled={busy}
								onChange={(e) => {
									setTargetWidth(Number(e.target.value));
									invalidate();
								}}
								className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 transition-colors duration-300 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
							>
								{WIDTH_OPTIONS.map((w) => (
									<option key={w} value={w}>
										{w}px wide
									</option>
								))}
							</select>
						</div>

						<label className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-slate-300">
							<input
								type="checkbox"
								checked={loop}
								disabled={busy}
								onChange={(e) => {
									setLoop(e.target.checked);
									invalidate();
								}}
								className="mt-0.5 h-4 w-4 flex-none rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500/40 dark:border-slate-600 dark:bg-slate-800"
							/>
							<span>
								<span className="font-medium">Loop forever</span>
								<span className="block text-xs text-neutral-500 dark:text-slate-400">
									Uncheck to play the animation once and stop.
								</span>
							</span>
						</label>

						<label className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-slate-300">
							<input
								type="checkbox"
								checked={dither}
								disabled={busy}
								onChange={(e) => {
									setDither(e.target.checked);
									invalidate();
								}}
								className="mt-0.5 h-4 w-4 flex-none rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500/40 dark:border-slate-600 dark:bg-slate-800"
							/>
							<span>
								<span className="font-medium">Smooth gradients</span>
								<span className="block text-xs text-neutral-500 dark:text-slate-400">
									Reduces colour banding in skies and shadows, but increases file size. Turn off for
									flat graphics or a smaller GIF.
								</span>
							</span>
						</label>
					</div>

					{/* Build */}
					<button
						type="button"
						onClick={build}
						disabled={busy}
						className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-300 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-500 dark:hover:bg-emerald-400"
					>
						{busy ? (
							<>
								<span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
								{progressLabel || 'Working…'}
							</>
						) : (
							<>
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
									<polygon points="5 3 19 12 5 21 5 3" />
								</svg>
								{result ? 'Rebuild GIF' : 'Create GIF'}
							</>
						)}
					</button>

					{busy && (
						<div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-slate-700">
							<div
								className="h-full rounded-full bg-emerald-500 transition-[width] duration-200 ease-out dark:bg-emerald-400"
								style={{ width: `${progress}%` }}
							/>
						</div>
					)}
				</>
			)}

			{/* Result */}
			{result && status === 'done' && (
				<div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 transition-colors duration-300 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:p-5">
					<div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
						{/* The browser animates this, so it doubles as the preview. */}
						<img
							src={result.url}
							alt="Preview of the generated animated GIF"
							className="max-w-full flex-none rounded-lg bg-white ring-1 ring-black/5 dark:ring-white/10"
							style={{ width: Math.min(result.width, 240) }}
						/>
						<div className="min-w-0 flex-1 text-center sm:text-left">
							<p className="text-sm font-semibold text-neutral-900 dark:text-white">
								Your GIF is ready
							</p>
							<p className="mt-1 text-xs text-neutral-600 dark:text-slate-300">
								{result.width}×{result.height} · {result.frames}{' '}
								{result.frames === 1 ? 'frame' : 'frames'} · {formatBytes(result.size)} ·{' '}
								{loop ? 'loops forever' : 'plays once'}
							</p>
							<button
								type="button"
								onClick={download}
								className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-neutral-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
							>
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
									<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
									<polyline points="7 10 12 15 17 10" />
									<line x1="12" y1="15" x2="12" y2="3" />
								</svg>
								Download GIF
							</button>
						</div>
					</div>
				</div>
			)}

			<p className="mt-4 flex items-start gap-2 text-xs text-neutral-500 transition-colors duration-300 dark:text-slate-400">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-none text-emerald-500" aria-hidden="true">
					<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
					<path d="M9 12l2 2 4-4" />
				</svg>
				<span>
					100% Private — your images are encoded into a GIF locally in your browser and never uploaded
					to a server.
				</span>
			</p>
		</div>
	);
}
