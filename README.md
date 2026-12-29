<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=en"><strong>Open app</strong></a> &ensp;·&ensp;
  <a href="https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html">Offline</a> &ensp;·&ensp;
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=en">
    <picture>
      <source media="(max-width: 660px) and (prefers-reduced-motion: reduce), (min-width: 768px) and (max-width: 919px) and (prefers-reduced-motion: reduce)" srcset="docs/media/demo-en-phone-still.webp">
      <source media="(max-width: 660px), (min-width: 768px) and (max-width: 919px)" srcset="docs/media/demo-en-phone.webp">
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/demo-en-dark-still.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/demo-en-dark.webp">
      <img width="100%" alt="RenderSlip · AI video benchmarks for your GPU. On an RTX 4060 Laptop, a 10.13s clip took 10m 51s at 4 steps and 46m 03s at 20. Open the finder." src="docs/media/demo-en-light.webp">
    </picture>
  </a>
</p>

<p align="center">
  <b>Find an AI video workflow that fits your GPU and time budget.</b><br>
  <a href="https://a842869143-source.github.io/renderslip/?view=gpus&amp;clip=10&amp;budget=15&amp;lang=en">Find GPUs</a> &ensp;·&ensp;
  <a href="https://a842869143-source.github.io/renderslip/?lang=en&amp;view=all">161 runs on 23 GPU setups</a>
</p>

## What do five extra minutes buy you?

For clips of at least 10 seconds, **3 GPU setups** have a recorded finish [within 10 minutes](https://a842869143-source.github.io/renderslip/?view=gpus&clip=10&budget=10&lang=en). Allow [15 minutes](https://a842869143-source.github.io/renderslip/?view=gpus&clip=10&budget=15&lang=en) and that grows to **8** with all other filters open. All eight already qualify [at 14 minutes](https://a842869143-source.github.io/renderslip/?view=gpus&clip=10&budget=14&lang=en). Open the chart to try your own budget.

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?view=gpus&amp;clip=10&amp;budget=15&amp;lang=en">
    <picture>
      <source media="(max-width: 660px), (min-width: 768px) and (max-width: 919px)" srcset="docs/media/budget-narrow-en.webp">
      <img width="100%" alt="For clips of at least 10s, 3, 5, 5, 6, 8 and 8 setups finish within 10 through 15 minutes respectively. Find GPUs." src="docs/media/budget-wide-en.webp">
    </picture>
  </a>
</p>

[Compare four MiniMax H3 runs](https://a842869143-source.github.io/renderslip/?compare=h3lab-draft~ajay-fov~b580-10s~play-metro&lang=en&ref=ajay-fov) · [See failures and untimed runs](https://a842869143-source.github.io/renderslip/?view=gpus&clip=10&budget=15&tab=failed&lang=en) · [Browse sample clips](https://a842869143-source.github.io/renderslip/?view=all&samples=true&lang=en)

Pick a reference and turn on **Only differences** to check resolution, loading and timing. Save a comparison with a QR code or export the records and sources as CSV. The runs use different settings, so they cannot establish a GPU speed ranking.

## Compare runs

Open a ticket to see the settings and source. Each pair has its own time scale.

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/c/4060-laptop-10s/">
    <picture>
      <source media="(max-width: 660px), (min-width: 768px) and (max-width: 919px)" srcset="docs/media/narrow-en-dark.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/wide-en-dark.webp">
      <img width="100%" alt="RTX 4060 Laptop, MiniMax H3, 8 GB. Same prompt and seed. 4 steps took 10m 51s and 20 steps took 46m 03s. Compare settings and samples." src="docs/media/wide-en-light.webp">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/">
    <picture>
      <source media="(max-width: 660px), (min-width: 768px) and (max-width: 919px)" srcset="docs/media/wan-narrow-en-dark.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/wan-wide-en-dark.webp">
      <img width="100%" alt="RTX 5090 Laptop, Wan 2.2. 8 steps took 18m 55s and 4 steps took 28m 51s. LoRA and guidance also changed. Compare the workflows." src="docs/media/wan-wide-en-light.webp">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/c/5090-cold-warm/">
    <picture>
      <source media="(max-width: 660px), (min-width: 768px) and (max-width: 919px)" srcset="docs/media/warm-narrow-en-dark.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/warm-wide-en-dark.webp">
      <img width="100%" alt="RTX 5090, MiniMax H3. First run 53.03s, repeat 23s. The second run reused weights and changed the seed. Compare the two runs." src="docs/media/warm-wide-en-light.webp">
    </picture>
  </a>
</p>

<details>
<summary><strong>Can 8 GB do it in ten minutes?</strong></summary>

[Try a ten-minute limit](https://a842869143-source.github.io/renderslip/?gpu=4060l&ram=32&clip=10&budget=10&lang=en). In [YHK-AI’s report](https://github.com/YHK-AI/MiniMax-H3-Benchmark/blob/7ba8d5cec1ae199d27d3a89c907cd937d96e3917/docs/BENCHMARK.md#L27-L33), the 4-step run took **10m 51s** to render 10.13s at 1024 × 576. Select **Allow 11 min** to find it, or **Try 5.17s clips** to stay under ten minutes. [Compare both samples](https://a842869143-source.github.io/renderslip/c/4060-laptop-10s/).

</details>

## Share a run

- **[Import a result](https://a842869143-source.github.io/renderslip/?add=1&lang=en)** or enter the numbers. ComfyUI history, Comfy-Org benchmark output and RenderSlip JSON are read locally. [Supported fields](docs/import.md)
- **[Invite a retest](https://a842869143-source.github.io/renderslip/?retest=h3lab-draft&lang=en)** on someone else’s GPU. The link carries the video settings and leaves hardware and timing blank.
- **[Embed a badge](https://a842869143-source.github.io/renderslip/r/h3lab-draft/)** in your README. Choose **Share slip** on any public result to copy the Markdown or save a QR image.

Anyone with your personal link or QR code can read and edit the self-report. Check the fields before sharing. Keep raw logs, prompts and private media off GitHub. Catalogue entries require a separate review.

<details>
<summary>Preview a QR card and copy a Markdown badge</summary>

[![Wan 2.2 comparison with a QR code pointing to both runs.](docs/media/wan-en.png)](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/)

[![RenderSlip, MiniMax H3 on RTX 4060 Laptop](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/)

```md
[![RenderSlip, MiniMax H3 on RTX 4060 Laptop](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/)
```

</details>

## Data and setup

The [catalogue](data/README.md) covers MiniMax H3 and derivatives, Wan 2.2, LTX and HunyuanVideo. Of **161 records from 23 public reports**, 139 have a completion time, 2 finished without a time and 20 failed or produced unusable output.

<details>
<summary>Sources, sample videos and limits</summary>

- A match means the source reported meeting your limits on that setup. RenderSlip indexes results. It does not run models, estimate missing speeds or score video quality.
- 140 records link to a workflow, script or guide. 68 link to sample output. The 4-step MiniMax H3 example links to a template that defaults to 20 steps. Check the source before reusing a graph.
- One report accounts for 70 records. Individual attempts and aggregates appear together. These figures do not establish a success rate. We have not independently reproduced the full catalogue.
- The orange ticket, mountain and base camp are AI-generated illustrations. The finder recording uses the actual offline app. Sample links go to the authors’ outputs.

[Source register](docs/method.md) · [Measure a ComfyUI execution](https://github.com/Comfy-Org/comfyui-benchmark) · [Check dependencies](https://github.com/wdfdsyhb/comfy-preflight)

</details>

<details>
<summary>Offline edition and 30-second walkthrough</summary>

No sign-in, API key or model download required. Open [renderslip.html](https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html) in a browser. The app, catalogue, artwork and font are bundled. External sources, online samples and GitHub submissions require internet access.

[Download the 30s MP4](https://github.com/a842869143-source/renderslip/releases/latest/download/RenderSlip-en.mp4) · [Full screenshot](docs/media/finder-en.png) · [Find GPUs screenshot](docs/media/guide-en.png) · [Releases and data files](https://github.com/a842869143-source/renderslip/releases/latest)

</details>

<details>
<summary>Develop with Node.js 24 and npm</summary>

```sh
git clone https://github.com/a842869143-source/renderslip.git
cd renderslip
npm ci
npm run dev
```

Open [the local preview](http://127.0.0.1:4173/renderslip/). Run `npm run check` for types, tests and the full build. Run `npm run e2e` with Chrome or Playwright Chromium. [Build and artwork guide](CONTRIBUTING.md#development)

</details>

**Missing a GPU?** Failed runs, cold starts and black frames are useful too. Include the original report or reproducible settings and redacted evidence.

[Contribute a run](CONTRIBUTING.md) · [Request a measurement](https://github.com/a842869143-source/renderslip/issues/new?template=request.yml) · [Correct a record](https://github.com/a842869143-source/renderslip/issues/new?template=correction.yml)

---

The application code is [MIT](LICENSE). Original catalogue annotations are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted facts include Roan Weigert, [Local AI Video GPU Benchmark (Nov 2026)](https://github.com/roangws/local-ai-video-gpu-benchmark), and [GenVidKit](https://github.com/TF6cool/comfyui-video-model-vram). The [full credit and reuse notes](docs/method.md#credit-and-reuse) describe changes. External models, workflows and videos retain their original terms. RenderSlip is an independent community project.
