<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=en">
    <picture>
      <source media="(max-width: 660px)" srcset="docs/media/narrow-en-dark.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/wide-en-dark.webp">
      <img width="100%" alt="RenderSlip · How long to render 10s of AI video? On a laptop RTX 4060, a 10.13s MiniMax H3 clip took 10m 51s at 4 steps and 46m 03s at 20 steps. Open the finder." src="docs/media/wide-en-light.webp">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=en"><b>Try it live</b></a> &ensp;·&ensp;
  <a href="README.zh-CN.md">简体中文</a> &ensp;·&ensp;
  <a href="https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html">Offline HTML</a>
</p>

**RenderSlip** helps you pick an AI video workflow for your GPU and time budget. Search [161 published runs on 23 GPU setups](https://a842869143-source.github.io/renderslip/?view=all&lang=en), including failed attempts. No sign-up, API key or model download.

## Ten seconds of video in ten minutes?

**51 seconds over budget.** [YHK-AI](https://github.com/YHK-AI/MiniMax-H3-Benchmark/blob/7ba8d5cec1ae199d27d3a89c907cd937d96e3917/docs/BENCHMARK.md#L27-L33) used an 8 GB RTX 4060 Laptop to render a 10.13s clip at 1024 × 576. MiniMax H3 took **10m 51s** at 4 steps and **46m 03s** at 20. [Compare settings and samples](https://a842869143-source.github.io/renderslip/c/4060-laptop-10s/).

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?gpu=4060l&amp;ram=32&amp;clip=10&amp;budget=10&amp;lang=en">
    <picture>
      <source media="(max-width: 660px) and (prefers-reduced-motion: reduce)" srcset="docs/media/demo-en-phone-still.webp">
      <source media="(max-width: 660px)" srcset="docs/media/demo-en-phone.webp">
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/demo-en-dark-still.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/demo-en-dark.webp">
      <img width="100%" alt="On the RTX 4060 Laptop, allowing 11 minutes instead of 10 includes a reported 10m 51s run. Open the ten-minute query." src="docs/media/demo-en-light.webp">
    </picture>
  </a>
</p>

[Try this search](https://a842869143-source.github.io/renderslip/?gpu=4060l&ram=32&clip=10&budget=10&lang=en). Choose **Allow 11 min** to include the run above, or **Try 5.17s clips** to stay under ten minutes. Both choices come from measurements on the same GPU.

Choose a run to see how much time was left or how far it went over budget. On a phone, tap the row for the same time scale. For a single GPU, the bars in the results list share a scale. Untimed and unfinished runs keep their reported status.

## Compare the settings behind a number

Select any two runs, open **Compare** and check **Only differences**. In [this Wan 2.2 test](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/), four steps took **9m 56s longer** than eight. LoRA and guidance changed too, so the timings cannot isolate the effect of step count.

[![Shareable comparison. Two Wan 2.2 workflows made 5.06s clips in 18m 55s and 28m 51s on an RTX 5090 Laptop.](docs/media/wan-en.png)](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/)

[First run or warm start?](https://a842869143-source.github.io/renderslip/c/5090-cold-warm/) One report shows **53.03s** on first use and **23s** on the repeat. The second run reused loaded weights and changed the seed.

## Share a measurement

- **Have a run?** [Enter the numbers or import a file](https://a842869143-source.github.io/renderslip/?add=1&lang=en). ComfyUI history, Comfy-Org benchmark output and RenderSlip JSON are read locally. [Supported fields and privacy](docs/import.md)
- **Want a second GPU?** [Invite a retest](https://a842869143-source.github.io/renderslip/?retest=h3lab-draft&lang=en). The link carries video settings and leaves hardware and timing blank. The recipient can export the two results side by side.
- **Publishing a workflow?** Choose **Share slip → Copy Markdown** on a public result to embed a linked badge. Or save the 1200 × 630 image with a QR code.

[![RenderSlip, MiniMax H3 on RTX 4060 Laptop](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/)

<details>
<summary>Copy this Markdown badge</summary>

```md
[![RenderSlip, MiniMax H3 on RTX 4060 Laptop](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/)
```

</details>

Anyone with a personal link or QR code can read and change the self-report. Review the fields first. Keep raw logs, prompts and private media off GitHub. Public submissions go through a separate review.

## Coverage and limits

The [catalogue](data/README.md) covers **MiniMax H3 and derivatives, Wan 2.2, LTX and HunyuanVideo**. Across 23 public reports, 139 records have completion times, 2 finished without a time and 20 failed or produced unusable output. [Explore the full finder](docs/media/finder-en.png) · [Read the source register](docs/method.md)

<details>
<summary>What counts as evidence?</summary>

- A match means a source reported meeting the limits on that setup. RenderSlip indexes published results. It does not run the models, predict missing speeds or score video quality.
- 140 records link to a workflow, script or guide and 68 link to sample output. Check the report before running a graph. The MiniMax H3 4-step example links to a template that defaults to 20 steps. The mountain panorama is AI-generated cover art. Sample links go to the original authors.
- The catalogue includes individual attempts and aggregates. One report accounts for 70 records. The sample cannot establish a success rate. We have not independently reproduced the entire catalogue.
- To measure executions, see [ComfyUI Benchmark](https://github.com/Comfy-Org/comfyui-benchmark). To check dependencies and memory estimates, see [comfy-preflight](https://github.com/wdfdsyhb/comfy-preflight).

</details>

**Missing your GPU?** Cold starts, out-of-memory errors and unusable outputs are especially helpful. Include a public source or reproducible settings and redacted evidence.

[Contribute a run](CONTRIBUTING.md) &ensp;·&ensp; [Request a measurement](https://github.com/a842869143-source/renderslip/issues/new?template=request.yml) &ensp;·&ensp; [Correct a record](https://github.com/a842869143-source/renderslip/issues/new?template=correction.yml)

## Run locally

Download [renderslip.html](https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html) and open it in a browser. The app, data, artwork and font are bundled. Following external evidence, opening a scanned public link and submitting to GitHub still require internet access.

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

---

The application code is [MIT](LICENSE). Original catalogue annotations are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted facts include Roan Weigert, [Local AI Video GPU Benchmark (Nov 2026)](https://github.com/roangws/local-ai-video-gpu-benchmark), and [GenVidKit](https://github.com/TF6cool/comfyui-video-model-vram). The [full credit and reuse notes](docs/method.md#credit-and-reuse) describe changes. External models, workflows and videos retain their original terms. RenderSlip is an independent community project.
