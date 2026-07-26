/**
 * Accessor utilities over the preset data in src/data/image-presets.ts.
 *
 * The preset array is the single source of truth; these helpers are the ONLY
 * sanctioned way to look presets up from runtime code. No other module should
 * reach into the raw array or hand-index a preset — route through these so a
 * future storage change (e.g. a Map index, async loading) lives here alone.
 *
 * Phase 1: not imported by any runtime route/component yet. The existing resize
 * tool and its pSEO use cases are untouched and keep working as before.
 */

import { imagePresets, type ImagePreset, type PresetCategory } from '../data/image-presets';

export type { ImagePreset, PresetCategory };

/** Return every preset. The returned array is a shallow copy so callers can sort/filter freely without mutating the source. */
export function getAllPresets(): ImagePreset[] {
	return [...imagePresets];
}

/** Look up a single preset by its slug. Returns undefined when not found — callers decide how to handle a miss. */
export function getPresetBySlug(slug: string): ImagePreset | undefined {
	return imagePresets.find((preset) => preset.slug === slug);
}

/** Return all presets that belong to a given category, e.g. all Instagram targets. */
export function getPresetsByCategory(category: PresetCategory): ImagePreset[] {
	return imagePresets.filter((preset) => preset.category === category);
}
