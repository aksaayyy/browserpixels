/**
 * Tool Registry DATA — populated against the types in tool-registry.ts.
 *
 * This file is pure configuration: no logic, no imports of components. The
 * `engine` string union is resolved to a React component at the single routing
 * seam later, so this data stays serializable and audit-friendly.
 *
 * Population state (this phase): the three tools BrowserPixels ships today.
 * Add crop/export/etc. as their engines land.
 */
import type { ToolDefinition, ToolRegistry } from './tool-registry';

export const toolRegistry: ToolRegistry = [
	{
		/**
		 * The Image Resizer. Driven by platform presets (Instagram Post,
		 * YouTube Thumbnail, …) — `supportsPresets: true` so the Intent Registry
		 * is allowed to bind a presetId to resize-driven intents.
		 */
		id: 'resize',
		name: 'Resize Image',
		engine: 'resize',
		accepts: ['jpeg', 'png', 'webp'],
		outputs: ['jpeg', 'png', 'webp'],
		supportsPresets: true,
	},
	{
		/**
		 * The Image Compressor. Quality-driven (small/medium/high/max), not
		 * platform-shape-driven, so `supportsPresets: false`; its intents carry
		 * presetId: null.
		 */
		id: 'compress',
		name: 'Compress Image',
		engine: 'compress',
		accepts: ['jpeg', 'png', 'webp'],
		outputs: ['jpeg', 'png', 'webp'],
		supportsPresets: false,
	},
	{
		/**
		 * The EXIF / metadata stripper. Strips all metadata the same way every
		 * time — no sliders, no presets. `supportsPresets: false`.
		 */
		id: 'strip-exif',
		name: 'Strip EXIF & Metadata',
		engine: 'strip-exif',
		accepts: ['jpeg', 'png', 'webp', 'heic', 'avif'],
		outputs: ['jpeg', 'png', 'webp'],
		supportsPresets: false,
	},
	{
		/**
		 * The format converter. A format pair is not a platform shape, so
		 * `supportsPresets: false` and its intents carry presetId: null — what
		 * distinguishes them is their keywords.
		 *
		 * Unlike the other three, this tool is not rendered through
		 * [slug].astro's engine map: each format pair is a standalone page that
		 * composes FormatConverter.astro (or, for HEIC, the React
		 * ImageConverter, which needs the heic2any WASM decoder). It is
		 * registered here so its routes get the same URL and keyword governance
		 * as everything else.
		 *
		 * `accepts` includes heic/avif because the pages collectively decode
		 * them; `outputs` excludes avif because no browser canvas can encode it.
		 * `gif` IS an output — not via canvas, which cannot encode it, but via
		 * the gifenc encoder the /convert-to-gif page lazy-loads.
		 */
		id: 'convert',
		name: 'Convert Image Format',
		engine: 'convert',
		accepts: ['jpeg', 'png', 'webp', 'heic', 'avif'],
		outputs: ['jpeg', 'png', 'webp', 'gif'],
		supportsPresets: false,
	},
] satisfies ToolDefinition[];
