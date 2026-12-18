# Shadeclip

[**Try the live editor**](https://shadeclip-nadir.nadyi-s-0679.chatgpt.site) · [Mobile screenshot](docs/mobile.png) · [MIT](LICENSE)

Cover a booking reference, phone number or address in a screenshot. Inspect the exact PNG you are about to share, then save a new copy at the source resolution.

![Shadeclip showing opaque covers on a fictional train ticket](docs/desktop.png)

## Try the sample ticket

1. Open the editor. Two fields on a fictional ticket are covered.
2. Select **Undo** and **Redo** to inspect the second field. Drag over the seat number to add a third cover.
3. Use **Zoom in** and **Pan** on a small screen. Switch back to **Draw** to edit. For exact placement, enter pixel coordinates from the image's top-left corner.
4. Choose **Review PNG**. Tap the preview to inspect at full resolution. Download the result after checking every edge.

## Work offline

Extract the repository and open `index.html` in a modern browser. No account, build step or backend is needed. Use **Open image** or paste an image from your clipboard. Selecting another file replaces the current edits. Use only one image at a time.

## What the file contains

Each filled rectangle replaces pixels on the output canvas. Edges round outward to whole pixels. The browser encodes the flattened canvas as a fresh PNG on a white background. The original file stays unchanged. The exported PNG contains no editable cover layers.

This is a **manual** redaction tool. It cannot tell whether a name is repeated elsewhere, whether text is still readable near an edge or whether nearby context reveals the hidden value. Always inspect the exported image. A sample ticket is generated locally from fictional data.

## Limits and tests

- Still JPEG, PNG or WebP. Up to 20 MiB, 20 million pixels and 8192 pixels per side. Browser decoding precedes the pixel checks. Large files can exceed the memory available on a phone.
- Undo history lives in memory. Refreshing the tab discards it.
- Run `node --test` with Node.js 22 or 24. The optional [browser checks](scripts/browser.cjs) reopen a downloaded sample and verify the RGB values inside a cover.

[Contributing](CONTRIBUTING.md) · [Privacy](SECURITY.md) · [Release notes](CHANGELOG.md)

MIT © 2026 Nadir Nawaz
