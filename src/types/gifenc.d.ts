/**
 * Type declarations for `gifenc`, which ships JS only (no bundled .d.ts).
 *
 * Hand-written against gifenc 1.0.3's actual exports. Kept deliberately narrow:
 * only the three symbols GifMaker uses are declared, so this stays easy to
 * verify against the library rather than being a speculative full surface.
 *
 * Encoding notes that are not obvious from the signatures:
 *   - `writeFrame` takes `delay` in MILLISECONDS and internally rounds to GIF's
 *     centisecond resolution, so delays are effectively quantized to 10ms.
 *   - The FIRST frame must carry a `palette`; that palette becomes the GIF's
 *     global color table. Passing a palette on a later frame emits a *local*
 *     color table for that frame instead — which is why sharing one global
 *     palette means omitting it on every frame after the first.
 *   - `repeat: 0` writes the Netscape loop-forever block; `repeat: -1` omits it
 *     entirely, giving a GIF that plays once.
 */
declare module 'gifenc' {
	/** A palette entry is [r, g, b] or [r, g, b, a], each 0–255. */
	export type GifPalette = number[][];

	/**
	 * Pixel packing used to bucket colors. 'rgb565' is the default and the right
	 * choice for opaque frames; 'rgba4444' is required if alpha must survive.
	 */
	export type GifPaletteFormat = 'rgb565' | 'rgb444' | 'rgba4444';

	export interface QuantizeOptions {
		format?: GifPaletteFormat;
		/** Collapse alpha to fully-on/fully-off, optionally at a custom threshold. */
		oneBitAlpha?: boolean | number;
		clearAlpha?: boolean;
		clearAlphaThreshold?: number;
		clearAlphaColor?: number;
		useSqrt?: boolean;
	}

	export interface WriteFrameOptions {
		/** Required on the first frame; becomes the global color table. */
		palette?: GifPalette;
		/** Frame duration in milliseconds (rounded to 10ms by the GIF format). */
		delay?: number;
		/** 0 = loop forever, -1 = play once. Only read on the first frame. */
		repeat?: number;
		transparent?: boolean;
		transparentIndex?: number;
		colorDepth?: number;
		dispose?: number;
		/** Only meaningful when the encoder was created with `auto: false`. */
		first?: boolean;
	}

	export interface GifEncoderInstance {
		reset(): void;
		/** Writes the GIF trailer byte. Call once, after the last frame. */
		finish(): void;
		bytes(): Uint8Array;
		bytesView(): Uint8Array;
		readonly buffer: ArrayBuffer;
		writeFrame(
			index: Uint8Array,
			width: number,
			height: number,
			options?: WriteFrameOptions
		): void;
	}

	export function GIFEncoder(options?: {
		initialCapacity?: number;
		/** When true (default) the header is emitted automatically on frame 1. */
		auto?: boolean;
	}): GifEncoderInstance;

	/** Builds an adaptive palette of at most `maxColors` entries. */
	export function quantize(
		rgba: Uint8Array | Uint8ClampedArray,
		maxColors: number,
		options?: QuantizeOptions
	): GifPalette;

	/** Maps RGBA pixels to palette indices via nearest-color (no dithering). */
	export function applyPalette(
		rgba: Uint8Array | Uint8ClampedArray,
		palette: GifPalette,
		format?: GifPaletteFormat
	): Uint8Array;
}
