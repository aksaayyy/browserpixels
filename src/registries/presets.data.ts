/**
 * Preset Registry DATA — populated against the types in preset-registry.ts.
 *
 * Each preset carries a `versions[]` history. This phase seeds every preset at
 * version 1 with `active: true` — the migration baseline. When a platform
 * changes its recommended dimensions later, append a version-2 row and flip
 * `active`; never mutate a shipped version, and never re-point an indexed URL.
 *
 * Population state: the nine platform targets that back a live landing page.
 *
 * Deliberately NOT migrated from src/data/image-presets.ts: `instagram-reel-cover`.
 * It is 1080×1920 — byte-identical to `instagram-story` — so a separate preset
 * would license a second page with the same tool output and heavily overlapping
 * queries ("instagram story size" / "instagram reel cover size"). That is the
 * cannibalization this registry exists to prevent, and Rule 1 of the Intent
 * Registry (one (tool, preset) pair → one intent) cannot catch it because the
 * presetIds differ. The reel-cover keywords are folded into the story intent
 * instead, so one page answers both.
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
	{
		id: 'instagram-story',
		platform: 'Instagram',
		useCase: 'Story / Reel',
		category: 'instagram',
		description: 'Full-screen Instagram Story or Reel cover — 1080×1920 px, 9:16 vertical.',
		versions: [
			{
				// v1 baseline. Also the canonical spec for Reel covers, which
				// share these dimensions — see the file header on why they do
				// not get a preset (and therefore a page) of their own.
				version: 1,
				width: 1080,
				height: 1920,
				active: true,
			},
		],
		keywords: [
			'instagram story',
			'instagram reel cover',
			'reel thumbnail',
			'9:16 photo',
			'1080x1920',
		],
	},
	{
		id: 'pinterest-pin',
		platform: 'Pinterest',
		useCase: 'Standard Pin',
		category: 'pinterest',
		description: 'Standard Pinterest pin — 1000×1500 px, 2:3 vertical, the ratio the feed favors.',
		versions: [
			{
				version: 1,
				width: 1000,
				height: 1500,
				active: true,
			},
		],
		keywords: ['pinterest pin', 'pinterest image', '2:3 photo', '1000x1500'],
	},
	{
		id: 'youtube-banner',
		platform: 'YouTube',
		useCase: 'Channel Banner',
		category: 'youtube',
		description:
			'YouTube channel banner — 2560×1440 px, 16:9; the safe area is narrower, so keep key content centered.',
		versions: [
			{
				version: 1,
				width: 2560,
				height: 1440,
				active: true,
			},
		],
		keywords: ['youtube banner', 'channel art', 'youtube cover', '2560x1440'],
	},
	{
		id: 'linkedin-banner',
		platform: 'LinkedIn',
		useCase: 'Profile Banner',
		category: 'linkedin',
		description: 'LinkedIn profile cover banner — 1584×396 px, a 4:1 wide ribbon.',
		versions: [
			{
				version: 1,
				width: 1584,
				height: 396,
				active: true,
			},
		],
		keywords: ['linkedin banner', 'linkedin cover photo', '4:1 banner', '1584x396'],
	},
	{
		id: 'facebook-cover',
		platform: 'Facebook',
		useCase: 'Cover Photo',
		category: 'facebook',
		description:
			'Facebook cover photo — 820×312 px on desktop; keep key content inside the central safe area.',
		versions: [
			{
				version: 1,
				width: 820,
				height: 312,
				active: true,
			},
		],
		keywords: ['facebook cover', 'facebook cover photo', 'fb banner', '820x312'],
	},
	{
		id: 'x-header',
		platform: 'X',
		useCase: 'Profile Header',
		category: 'x',
		description: 'X (Twitter) profile header banner — 1500×500 px, 3:1 wide ribbon.',
		versions: [
			{
				version: 1,
				width: 1500,
				height: 500,
				active: true,
			},
		],
		keywords: ['x header', 'twitter header', 'twitter banner', '3:1 banner', '1500x500'],
	},
	{
		id: 'tiktok-profile',
		platform: 'TikTok',
		useCase: 'Profile Picture',
		category: 'tiktok',
		description:
			'TikTok profile image — 1080×1080 px, 1:1 square; uploaded larger, then displayed cropped to a circle.',
		versions: [
			{
				version: 1,
				width: 1080,
				height: 1080,
				active: true,
			},
		],
		keywords: ['tiktok profile picture', 'tiktok pfp', 'tiktok avatar', '1080x1080'],
	},
	{
		id: 'discord-emoji',
		platform: 'Discord',
		useCase: 'Custom Emoji',
		category: 'discord',
		description: 'Discord custom server emoji — 128×128 px, 1:1 square.',
		versions: [
			{
				// v1 baseline — the dimensions the already-indexed
				// /resize-image-for-discord-emoji page was built against.
				version: 1,
				width: 128,
				height: 128,
				active: true,
			},
		],
		keywords: ['discord emoji', 'custom emoji', 'server emoji', '128x128'],
	},
	{
		id: 'x-post',
		platform: 'X',
		useCase: 'In-Timeline Post',
		category: 'x',
		description: 'X (Twitter) single-image post — 1600×900 px, 16:9, shown full-width in the timeline.',
		versions: [
			{
				// v1 baseline — dimensions of the already-indexed
				// /resize-image-for-twitter page. Distinct from `x-header`
				// (1500×500), which is the profile banner, not a post image.
				version: 1,
				width: 1600,
				height: 900,
				active: true,
			},
		],
		keywords: ['twitter post image', 'x post image', 'twitter 16:9', '1600x900'],
	},
	{
		id: 'hd-wallpaper',
		platform: 'Desktop',
		useCase: 'HD Wallpaper (1080p)',
		category: 'desktop',
		description: 'Full-HD desktop wallpaper — 1920×1080 px, 16:9, the 1080p monitor standard.',
		versions: [
			{
				// v1 baseline — dimensions of the already-indexed
				// /resize-image-to-1920x1080 page.
				version: 1,
				width: 1920,
				height: 1080,
				active: true,
			},
		],
		keywords: ['hd wallpaper', '1080p wallpaper', 'desktop background', '1920x1080'],
	},
] satisfies PresetDefinition[];
