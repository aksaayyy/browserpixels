/**
 * Preset Registry DATA — populated against the types in preset-registry.ts.
 *
 * Each preset carries a `versions[]` history. This phase seeds every preset at
 * version 1 with `active: true` — the migration baseline. When a platform
 * changes its recommended dimensions later, append a version-2 row and flip
 * `active`; never mutate a shipped version, and never re-point an indexed URL.
 *
 * Population state (this phase): the two presets the prompt asked for. The
 * remaining presets in src/data/image-presets.ts migrate in a later phase; the
 * interface is already general enough to hold them.
 */
import type { PresetDefinition, PresetRegistry } from './preset-registry';

export const presetRegistry: PresetRegistry = [
	{
		id: 'instagram-post',
		platform: 'Instagram',
		useCase: 'Feed Post',
		category: 'instagram',
		description: 'Square feed post for Instagram — 1080×1080 px, 1:1 aspect ratio.',
		versions: [
			{
				// v1 baseline — the dimensions every already-indexed
				// Instagram resize page (e.g. /resize-image-for-instagram) was
				// built against. Immutable: if Instagram revises, add v2.
				version: 1,
				width: 1080,
				height: 1080,
				active: true,
			},
		],
		keywords: ['instagram post', 'instagram feed', '1:1 photo', '1080x1080'],
	},
	{
		id: 'youtube-thumbnail',
		platform: 'YouTube',
		useCase: 'Thumbnail',
		category: 'youtube',
		description: 'YouTube video thumbnail — 1280×720 px, 16:9 standard.',
		versions: [
			{
				// v1 baseline. YouTube's 1280×720 max-resolution standard.
				version: 1,
				width: 1280,
				height: 720,
				active: true,
			},
		],
		keywords: ['youtube thumbnail', 'video thumbnail', '16:9 thumbnail', '1280x720'],
	},
] satisfies PresetDefinition[];
