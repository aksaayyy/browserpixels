/**
 * Tool Registry — what BrowserPixels can DO.
 *
 * Single responsibility: enumerate the discrete tools the platform offers
 * (resize, crop, compress, export, …) and the capabilities each one carries —
 * which UI engine renders it, which file types it accepts, which it outputs,
 * and whether it is driven by platform presets.
 *
 * A Tool is a *capability*, not a page. It does not know about URLs, SEO, or
 * presets directly; it only declares whether presets apply to it at all
 * (`supportsPresets`). The other three registries reference a tool by its `id`.
 *
 * Decoupling note: registries reference each other by string id only, never by
 * importing each other's interfaces, so the four registries stay independently
 * versionable and there is no import cycle. A `toolId` here is the foreign key
 * the other registries key on.
 */

/**
 * The rendering engine a tool uses. This maps to an existing React component
 * (the "engine"). Keeping it as a string union, not an imported component,
 * means the registry is pure data — build code resolves the string to a
 * component in one place.
 *
 * Mirrors the components already in src/components/ today:
 *   - 'resize'     → ImageResizer.tsx
 *   - 'compress'   → ImageCompressor.tsx
 *   - 'strip-exif' → MetadataStripper.tsx
 *   - 'convert'    → ImageConverter.tsx
 * New engines (crop, export, …) get added here as they are built.
 */
export type ToolEngine =
	| 'resize'
	| 'crop'
	| 'compress'
	| 'export'
	| 'strip-exif'
	| 'convert';

/**
 * A single image format a tool can take in or give out. A separate union (not
 * `string`) keeps the accepted/output sets type-checked against real formats
 * so a typo like 'jpgg' fails the build.
 */
export type ImageFormat = 'jpeg' | 'png' | 'webp' | 'heic' | 'avif' | 'gif';

/**
 * A mutable entry in the Tool Registry should carry a stable `id` — once a
 * tool is shipped and other registries reference it, the id never changes
 * (rename happens via display fields, not the id).
 *
 * Field contract:
 *   - `id`           stable identity key (foreign key for Intent Registry).
 *   - `name`         human label, safe to change ("Resize", "Image Resizer").
 *   - `engine`        determines which React component renders the tool.
 *   - `accepts`       inputs the tool will decode; constrained by ImageFormat.
 *   - `outputs`       formats the tool can re-encode out to.
 *   - `supportsPresets` whether this tool is driven by platform presets
 *                    (resize/crop/export → true; compress's quality presets
 *                    and exif stripping → false: they are tunable-intent, not
 *                    platform-shape, tools).
 */
export interface ToolDefinition {
	id: string;
	name: string;
	engine: ToolEngine;
	accepts: ImageFormat[];
	outputs: ImageFormat[];
	supportsPresets: boolean;
}

/**
 * The Tool Registry itself: an array of ToolDefinition. Exported as a typed
 * record so callers cannot index an unknown tool id without a build error.
 * (Population happens in a later phase — this file is interfaces only.)
 */
export type ToolRegistry = ToolDefinition[];
