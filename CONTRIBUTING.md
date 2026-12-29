# Contributing · 如何贡献

Small corrections and failed attempts are welcome. English and Chinese are both fine. You do not need to run someone else's graph to report an error.

- [Request a missing measurement](https://github.com/a842869143-source/renderslip/issues/new?template=request.yml) with the GPU, model, clip size and time you care about.
- [Correct an existing row](https://github.com/a842869143-source/renderslip/issues/new?template=correction.yml) with a public reference and the field to change.
- [Create a slip locally](https://a842869143-source.github.io/renderslip/?add=1) or [propose a measured run](https://github.com/a842869143-source/renderslip/issues/new?template=run.yml).

**Keep raw histories, workflows, logs, credentials, prompts, private images and local paths out of issues.** Supply a public report you can share, or a reproducible description and a redacted measurement. Personal links are self-reported and mutable. They cannot by themselves establish a public measurement.

支持中文投稿。请提供可核对的公开记录，注明显卡、模型及版本、输入类型、尺寸、时长、步数、冷热状态和计时范围。失败时注明失败阶段和类型，别把失败前用时写成成功用时。请勿粘贴原始日志或带私密信息的文件。投稿前核对自己的数据，并确认有权按 CC BY 4.0 贡献相应内容。

## A useful experiment

[Retest the 4060 Laptop example](https://a842869143-source.github.io/renderslip/?retest=h3lab-draft&lang=en) on another setup. If you already use that model, keep the same 1024 × 576 size, 243 frames, 24 fps, 4 steps and input mode or record the difference. The example graph defaults to 20 steps. State what changed and whether this was a first run. A new output with loaded weights and a completely reused output are different cases. Please do not download a model just to contribute.

## Review checklist

1. Check the source, test conditions, device identity, timing scope, output and rights. Direct evidence takes priority over a repost. Look for existing entries for the same observation.
2. Preserve author and source credit. Use an immutable commit and line with a short numeric or outcome anchor for GitHub reports when possible. Distinguish a public example from the exact measured graph. A link is sufficient. Do not vendor third-party media or model weights.
3. Add the source, GPU or bilingual note to [catalog.json](data/catalog.json) as needed. Add an entry with a stable unique ID in [runs.json](data/runs.json). Keep previous public IDs usable. If a new GPU was previously listed only for personal reports, preserve its key and move it out of `extraDevices`.
4. Normalize to seconds. Leave missing fields absent. Timed completions, untimed completions, errors, stalls and bad output have distinct meanings. A repeated average needs its count and range. Never reinterpret an artificial cap as a physical card.
5. Update [method and attribution](docs/method.md), coverage numbers and the source checker for new formats. Recheck related links. Maintainers review the evidence before merging.

## Development

Use Node.js 24 and npm. From a fresh checkout run `npm ci`, then `npm run dev` to rebuild on file changes. Reload the page after an edit. The development build skips static social images and the standalone HTML.

```sh
npm run check
npm run e2e
npm start
```

The check runs TypeScript, Node tests and a full build. Browser tests use Chrome on standard Windows installations. With another system Chrome installation set `BROWSER_CHANNEL=chrome`. Alternatively install Chromium with `npx playwright install chromium` on Linux or macOS. Run the browser tests with port 4173 free. The preview uses [localhost](http://127.0.0.1:4173/renderslip/).

- To refresh the README, use the steps in [Artwork](#artwork). The browser tests check mobile, desktop and reduced-motion media selection, and independently scan the QR codes in the two committed comparisons.
- The optional upstream audit is `python scripts/verify_sources.py` with Python 3.10+ and an authenticated GitHub CLI. Only run it on a trusted checkout.
- The public URL, owner and default sharing destination are in [core.ts](src/core.ts). Set them to your own before publishing a fork. The publishing job is restricted to this repository's main branch.
- Original software contributions are MIT. Original data contributions and annotations are CC BY 4.0. Include attribution for any adapted material.

### Artwork

The repository includes the finished images. Normal builds do not require an image service, FFmpeg or a browser. For new artwork use a browser with a Simplified Chinese font installed. The scripts use the same Chrome or Chromium setup as the browser tests.

1. Run `npm run artwork` to render the GPU budget charts, the three linked comparisons, the two Wan QR cards, the website cover and [GitHub link preview](docs/media/social-preview.png). Use `npm run artwork -- --guide` to rebuild only the four budget images. The numbers come from the catalogue. The QR codes use the public site in [core.ts](src/core.ts). Preview a change without replacing the committed images with `npm run artwork -- --preview`.
2. Run `npm run build` to bundle the site. Run `npm run walkthrough` to record the 4060 Laptop example from that offline build. FFmpeg with `libwebp_anim` must be on PATH. Desktop clicks alternate between two runs, and the phone recording opens the second run’s details. The script checks the over-budget state. Inspect each step as a still image with `npm run walkthrough -- --preview`.
3. Run `npm run e2e` locally. Check the English and Chinese previews under `.temp/screens` before copying `finder-*.png` and `guide-*.png` to [docs/media](docs/media). An additional check against the public site is available with `RENDERSLIP_URL` set to its HTTPS URL including the trailing slash.

The [orange ticket](scripts/art/tickets.webp), [mountain panorama](public/expedition.webp) and [base camp](public/basecamp.webp) are AI-generated illustrations for RenderSlip. The screen recording uses the actual app. For benchmark outputs, follow the sample links on individual records.

GitHub can replace media queries containing `prefers-color-scheme` to match a reader's chosen theme. Keep the mobile and reduced-motion rules first and independent of the desktop theme query. Preview both READMEs at phone and desktop widths. The English repository landing page also uses narrow images at 768–919 px because GitHub shows the repository sidebar. When updating the repository’s social preview, select the generated 1280 × 640 PNG in the GitHub settings. Committing an image alone does not update that setting.
