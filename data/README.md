# Catalogue data

- [catalog.json](catalog.json) maps GPU identifiers, model families, source revisions and bilingual notes.
- [runs.json](runs.json) holds one entry per indexed observation or published aggregate. Join `src`, `note`, `family` and `gpu` to the catalogue. Look up a stable row with `id`.
- [Method, attribution and licenses](../docs/method.md) explains coverage, timing, normalization, credit and reuse. The underlying reports belong to their authors.

Times and clip lengths are in seconds. A failed attempt may have `spent` and has no `time`. Absent fields are unknown. Some records represent several measurements.

Adaptations include Roan Weigert, [Local AI Video GPU Benchmark (Nov 2026)](https://github.com/roangws/local-ai-video-gpu-benchmark), and [GenVidKit](https://github.com/TF6cool/comfyui-video-model-vram), both [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). RenderSlip normalized units and added bilingual annotations. Preserve source credits and see the linked method before redistribution.
