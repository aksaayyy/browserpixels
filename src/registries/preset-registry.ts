/**
 * Preset Registry — the platform truth, versioned.
 *
 * Single responsibility: hold the authoritative specification for a platform
 * target (Instagram Post, YouTube Thumbnail, …), including its dimensions
 * history. Each preset carries a `versions[]` array so that when a platform
 * changes its recommended size (Instagram revising a ratio, YouTube bumping a
 * resolution) we append a new version and bump `active` rather than rewriting
 * history — preserving the dimensions every already-indexed page was built
 * against, and letting a future audit answer "what size did this page use on
 * date X?".
 *
 * This registry is the upgrade path for src/data/image-presets.ts: the flat
 * `width`/`height`/`aspectRatio` fields there become the `active` version's
 * numbers here, with the version history layered on top. The old file remains
 * the data source until a migration phase wires this in.
 *
 * Decoupling note: reference other registries by string id only. A `toolId`
 * is not carried here because a preset is tool-agnostic identity — the same
 * Instagram Post preset feeds resize, crop, and export tools. The Intent
 * Registry is what binds (tool, preset) together.
 */

/**
 * The visual/shape category a preset falls into — used for grouping and for
 * deriving aspect-ratio-derived copy ("vertical", "square", "wide banner").
 * Mirrors the `category` field already on ImagePreset in src/data/image-presets.ts,
 * kept here so the registry is self-contained.
 */
export type PresetCategory =
	| 'instagram'
	| 'youtube'
	| 'linkedin'
	| 'facebook'
	| 'x'
	| 'tiktok'
	| 'pinterest'
	| 'discord'
	// Not a social platform: a device/output target (desktop wallpapers, print
	// sizes later). Preset shape is platform-agnostic, so a non-social target
	// fits the same record — it just groups under its own category.
	| 'desktop';

/**
 * One historical snapshot of a platform's recommended dimensions. Only one
 * version per preset has `active: true` at any time; the active version is
 * what new pages are generated from and what the UI pre-fills. Older versions
 * stay immutable so already-indexed pages can keep citing their original spec
 * verbatim if we ever need to reproduce them.
 *
 *   - `version`  integer, monotonically increasing per preset (1, 2, 3…).
 *   - `width`    recommended target width in px for this version.
 *   - `height`   recommended target height in px for this version.
 *   - `active`   true for exactly one version per preset.
 */
export interface PresetVersion {
	version: number;
	width: number;
	height: number;
	active: boolean;
}

/**
 * A single platform specification. Field contract:
 *   - `id`         stable identity (e.g. 'instagram-post'); foreign key for the
 *                  Intent Registry. Once a page is generated under a slug
 *                  derived from this id, the id is frozen.
 *   - `platform`   brand the preset targets ('instagram', 'youtube', …).
 *   - `useCase`    short label for the specific target within the platform
 *                  ('Post', 'Story', 'Reel Cover', 'Thumbnail') — together
 *                  `platform` + `useCase` names the intent ("Instagram Post").
 *   - `category`   shape/grouping bucket for UI filtering.
 *   - `description` user-facing description of what the preset is for.
 *   - `versions`    ordered history of dimension specs; exactly one is active.
 *   - `keywords`   SEO/keyword terms associated with the preset.
 *
 * No flat `width`/`height` on the preset itself — those live on the active
 * version, so the data model bakes in the "active version is the source of
 * truth for dimensions" invariant at the type level.
 */
export interface PresetDefinition {
	id: string;
	platform: string;
	useCase: string;
	category: PresetCategory;
	description: string;
	versions: PresetVersion[];
	keywords: string[];
}

/**
 * Convenience: the dimensions of a preset's currently-active version, or null
 * if the preset's versions array is empty/malformed. Provided as a helper type
 * shape future accessor layers can implement against; not populated here.
 */
export interface ResolvedPresetDimensions {
	width: number;
	height: number;
	aspectRatio: string;
	version: number;
}

/** The Preset Registry: an array of PresetDefinition. Interfaces only. */
export type PresetRegistry = PresetDefinition[];
