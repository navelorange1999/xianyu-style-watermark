# Xianyu Style Watermark

A browser-local photo editor inspired by the sold overlays on Xianyu. Drop a JPEG, PNG or WebP, enter a caption, adjust the pale overlay opacity, and download the stamped PNG at the original display dimensions. The page displays a pre-rendered version of the stamped camera sample while the editor loads the original photo. Once the canvas is ready, the same sample can be edited and exported.

## Local use

With Node.js 22.13 or newer, Corepack and Python 3 installed, run these commands from the repository root.

```sh
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm run dev
```

Open http://127.0.0.1:5173. The local build includes the FFmpeg worker and its single-threaded WebAssembly engine. Once dependencies are installed, editing and exporting work offline. With a prebuilt copy of `dist/`, running `python3 scripts/serve.py` is sufficient.

## Rendering

The browser decodes the image and applies its orientation. Canvas draws the personalized transparent stamp with the device's fonts. FFmpeg's overlay filter composites the stamp with the photo and encodes a single PNG frame. The same stamp geometry is used for the live preview and full-resolution export. Image bytes stay in memory and the worker is terminated after each export.

The editor accepts up to 16 megapixels with a maximum side of 8192 pixels. Customize the default treatment in `site/stamp.js`.

## Build

`pnpm run build` generates a self-contained local build in `dist/`. The shared demo workflow calls `scripts/build-demo.sh` with a demo slug and release SHA to generate immutable asset paths and the shared shell slots. To stay within the gateway's per-file size limit, gateway releases fetch the pinned FFmpeg WebAssembly binary from jsDelivr on export. Local builds serve it from disk.

The sample camera photograph comes from [Unsplash](https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f) under the [Unsplash License](https://unsplash.com/license). FFmpeg dependency versions are recorded in pnpm-lock.yaml. License information ships in each dependency's package.
