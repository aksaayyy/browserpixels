# BrowserPixels

Privacy-first, browser-based image processing: compress, convert, resize, and strip metadata — all on your device.

## Overview

BrowserPixels is a web app for common image tasks: compression, format conversion, resizing, animated GIF creation, and EXIF/metadata removal. Every task runs entirely in the browser — images are processed locally with the Canvas API and client-side encoders, and user files never leave the device.

No uploads. No sign-up. No server round-trips.

## Features

- **Image compression** — Reduce the file size of JPG, PNG, and WebP images with a quality slider and a live before/after size comparison.
- **Format conversion** — Convert between HEIC, WebP, JPG, PNG, and AVIF:
  - HEIC to JPG / HEIC to PNG
  - WebP to JPG / WebP to PNG
  - JPG to PNG / JPG to WebP
  - PNG to JPG / PNG to WebP
  - AVIF to JPG / AVIF to PNG
- **Image resizing** — Resize images to exact pixel dimensions (or preset ratios) with aspect-ratio lock.
- **GIF maker** — Turn a sequence of images into an animated GIF with a shared global palette, optional ordered dithering, and contain-fit framing.
- **EXIF / metadata stripping** — Remove hidden GPS, EXIF, XMP, and camera metadata from JPG, PNG, and WebP files. Byte-level surgery leaves every pixel byte untouched — the output is bit-for-bit the same image without the tracking data. Supports batch processing with ZIP download.

## How it works

The site is a fully static Astro build. There is no application server, no database, and no API. Each tool is a client-side React component that reads the selected file as a `Blob`, processes it with browser APIs, and hands the result back as a `Blob`/object URL for download:

- Compression and resizing use the native Canvas API (`createImageBitmap` + `canvas.toBlob`).
- HEIC decoding uses `heic2any`; GIF encoding uses `gifenc` (lazy-imported so the encoder only loads when a tool is actually used).
- Metadata stripping parses raw byte streams directly — JPEG marker segments, PNG chunks, and WebP RIFF chunks — so the pixels are never re-encoded.

Because processing happens locally, files never transit a network, never touch a server, and are never stored. The privacy story is enforced by the architecture: there is nothing to leak to.

## Tech stack

- [Astro](https://astro.build) — static site generation and routing
- [React](https://react.dev) — interactive tool components
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com) — styling
- [gifenc](https://github.com/mattdesl/gifenc) — client-side GIF encoding
- [heic2any](https://github.com/catdad-experiments/heic2any) — client-side HEIC decoding
- [jszip](https://stuk.github.io/jszip/) — batch download packaging
- [wrangler](https://developers.cloudflare.com/workers/) — Cloudflare Workers Static Assets deployment

## Quick start

Requires Node.js 22.12+.

```sh
npm install
npm run dev      # start the dev server at localhost:4321
npm run build    # build the production site into dist/
npm run preview  # preview the production build locally
npm run validate # run the build-time registry validator (scripts/validate-registry.ts)
```

## Deployment

The site is a static build deployed as [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) (`wrangler.toml` at the repo root serves `dist/` directly from the edge).

```sh
npm run deploy   # astro build && wrangler deploy
```

Because there is no server-side code, the same `dist/` output can be hosted on any static host (Netlify, Vercel, GitHub Pages, etc.) without changes.

## Project structure

```text
/
├── public/            Static assets — favicons, site.webmanifest, robots.txt
├── scripts/
│   └── validate-registry.ts   Build-time validator for the SEO registries
├── src/
│   ├── components/    Tool UI (ImageCompressor, ImageConverter, ImageResizer,
│   │                  GifMaker, MetadataStripper, FormatConverter, ThemeToggle)
│   ├── data/          Use-case and preset content for the tools
│   ├── layouts/       Layout.astro — head, SEO/JSON-LD, site footer
│   ├── lib/           Client-side processing (compress-image, resize-image, metadata)
│   ├── pages/         Astro routes — one per tool, plus info pages
│   ├── registries/    Intent/tool/preset/URL registries and the routing resolver
│   ├── styles/        Global CSS
│   └── types/         Shared TypeScript types
├── astro.config.mjs
├── package.json
├── tsconfig.json
└── wrangler.toml      Cloudflare Workers Static Assets deploy configuration
```

## License

[MIT](./LICENSE)
