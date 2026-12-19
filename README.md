<p align="center"><img src="public/icon.svg" width="60" height="60" alt=""></p>

<h1 align="center">RenderSlip</h1>

<p align="center"><b>Can my GPU render a 10-second AI video before I finish my coffee?</b></p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=en"><b>Try the finder</b></a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html">Download one offline HTML file</a> ·
  <a href="https://a842869143-source.github.io/renderslip/?add=1&lang=en">Make a slip</a>
</p>

On an **RTX 4060 Laptop with 8 GB VRAM**, YHK-AI reported **10m 51s** to make a 10.13s clip at 1024 × 576 with MiniMax H3. The same test at 20 steps took **46m 03s**. A larger attempt stalled. [Compare the settings](https://a842869143-source.github.io/renderslip/c/4060-laptop-10s/) or [read the original report](https://github.com/YHK-AI/MiniMax-H3-Benchmark/blob/7ba8d5cec1ae199d27d3a89c907cd937d96e3917/docs/BENCHMARK.md#L27-L33).

RenderSlip looks up published runs by GPU, system RAM, clip length and time budget. A match means someone reported meeting those targets on that setup. No account, installation, API key or model download is needed to look around.

[![RenderSlip finder showing the 8 GB query, matching row and published evidence](docs/media/finder-en.png)](https://a842869143-source.github.io/renderslip/?lang=en)

## Try three real questions

| Question | What to look for |
| --- | --- |
| [What if I only have 10 minutes?](https://a842869143-source.github.io/renderslip/?gpu=4060l&ram=32&clip=10&budget=10&lang=en) | Change just one limit. Allow 11 minutes, or consider a measured 5.17s clip. |
| [Why did the 4-step Wan graph take longer?](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/) | The two 720p graphs also changed guidance and LoRA. Check the evidence before generalizing. |
| [What does a warm start save?](https://a842869143-source.github.io/renderslip/c/5090-cold-warm/) | A 53.03s first run and a 23s repeat used different loading conditions and seeds. |

## Bring evidence to a conversation

1. **Find a setup.** Filter by device, input, model family, runtime, size and loading state. Inspect timeouts, out-of-memory events and bad output next to successful runs. When no match exists, try a one-limit change backed by a timed result on that device.
2. **Check the details.** Select any two rows and show only the differences. Follow the source, graph, script or sample links. An example workflow can have different defaults. Settings and times come from its author.
3. **Share the result.** Copy the query or comparison, save a 1200 × 630 PNG with a QR code, or embed a linked badge. [Invite a retest](https://a842869143-source.github.io/renderslip/?retest=h3lab-draft&lang=en) with the original settings and empty hardware and timing fields.
4. **Return a measurement.** Enter it manually or import local ComfyUI history, Comfy-Org benchmark output or RenderSlip JSON. The personal slip stays separate from the reviewed catalogue. [Import and privacy guide](docs/import.md)

[![Comparison of a slower 4-step Wan 2.2 run with an 8-step run on a 5090 Laptop](docs/media/wan-en.png)](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/)

### Put a result in a workflow README

[![RenderSlip, MiniMax H3 on RTX 4060 Laptop](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/)

```md
[![RenderSlip, MiniMax H3 on RTX 4060 Laptop](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/)
```

The **Share slip → Copy Markdown** button generates the badge for your selected public record. For a personal result, first check the fields, then copy its link or share the image. Anyone with the URL or QR code can read and change a self-report. Never publish raw history files.

## How much data is here?

The first release indexes **161 records, 23 source reports and 23 GPU setups**. It covers MiniMax H3 and derivatives, Wan 2.2, LTX and HunyuanVideo. [Browse all reports](https://a842869143-source.github.io/renderslip/?view=all&lang=en) or inspect [the data](data/README.md).

- 139 timed completions, 2 untimed completions and 20 failures or unusable results.
- 140 rows link to example workflows, scripts or guides. 68 include links to sample output.
- The source mix is uneven. Rows include individual attempts and aggregates, and 70 come from a single report. These counts cannot establish success rates. RenderSlip has not independently rerun this dataset.

The [source register](docs/method.md) gives revisions, assumptions, selection limits and credit. This project complements [ComfyUI Benchmark](https://github.com/Comfy-Org/comfyui-benchmark) for measuring local executions and [comfy-preflight](https://github.com/wdfdsyhb/comfy-preflight) for checking dependencies and memory estimates. RenderSlip helps choose a workflow by inspecting what happened on real setups. It does not run the models or grade video quality.

## Contribute a missing result

[Ask for a measurement](https://github.com/a842869143-source/renderslip/issues/new?template=request.yml) · [Correct a record](https://github.com/a842869143-source/renderslip/issues/new?template=correction.yml) · [Contribute a run](CONTRIBUTING.md)

A first cold run, a failed attempt or a retest on an unlisted GPU can be especially useful. Public submissions go through GitHub and require review. Please include a public source or a reproducible setup with redacted evidence.

## Run locally

For everyday use, open [renderslip.html](https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html) in a modern browser. The HTML includes the app, graphics, font and data. The scanner links and third-party sources still need the internet.

For development, use Node.js 24 and npm.

```sh
git clone https://github.com/a842869143-source/renderslip.git
cd renderslip
npm ci
npm run dev
```

Open [127.0.0.1:4173/renderslip/](http://127.0.0.1:4173/renderslip/). Run `npm run check` for types, tests and the complete static build. Run `npm run e2e` with Chrome or Playwright Chromium. [Build, test and source audit notes](CONTRIBUTING.md)

## Licenses

The application code is [MIT](LICENSE). Original catalogue annotations are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted facts include Roan Weigert, [Local AI Video GPU Benchmark (Nov 2026)](https://github.com/roangws/local-ai-video-gpu-benchmark), and [GenVidKit](https://github.com/TF6cool/comfyui-video-model-vram). The [full credit and reuse notes](docs/method.md#credit-and-reuse) describe changes. External models, workflows and videos retain their original terms. RenderSlip is an independent community project.
