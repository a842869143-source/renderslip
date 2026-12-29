# Reading the evidence · 如何读实测

[Open the finder](https://a842869143-source.github.io/renderslip/) · [中文首页](../README.zh-CN.md) · [Report a correction](https://github.com/a842869143-source/renderslip/issues/new?template=correction.yml)

RenderSlip indexes observations by other authors. A row may represent a single attempt or a statistic over several attempts. We check the cited material and preserve meaningful disagreements. We have not rerun these benchmarks on the listed GPUs.

这里收录的是作者公开的测试结果。记录可能来自一次运行，也可能是多次运行的均值。我们核对原文和参数，没有在每种显卡上亲自复现。没有命中时，只说明当前收录范围内缺少符合条件的记录。

## Coverage on 2026-12-19

| Count | What it describes |
| ---: | --- |
| 161 | Records across 23 source reports and 23 GPU setups |
| 139 | Completed with a usable time, including 3 means and 10 approximate times |
| 2 | Completed with no published execution time |
| 20 | 15 reported failures, 3 out-of-memory results, 1 stall, 1 unusable output |
| 140 | Records linking to an example graph, script or guide |
| 68 | Records linking to a sample at the source |
| 94 / 43 / 19 / 5 | MiniMax H3 and derivatives / LTX / Wan 2.2 / HunyuanVideo |

This is a convenience sample. A single report accounts for 70 records. More entries for one card can mean that an author tried more configurations. The table cannot estimate a likelihood of success, a quality score or the fastest card for an arbitrary video.

## What the filters mean

1. Device, model family, input, runtime, orientation, minimum short side, example availability, sample clip availability and load state narrow the records. If a dimension is missing, the record cannot satisfy an explicit size or orientation requirement. Desktop, laptop, capped and shared-memory setups have separate identifiers. Grouping by VRAM only includes cards with a stated dedicated capacity.
2. Only a completed output with time can match. A specified clip-length minimum requires a recorded duration. A RAM ceiling requires a known host capacity at or below the requested nominal number. 32 GB and 32 GiB are treated as one capacity class for filtering. The displayed units preserve the report. A host with 64 GB does not establish that 64 GB is required. Host peak and installed capacity are separate fields.
3. A time limit in minutes is compared to recorded seconds before formatting. A displayed 10m 51s can represent 650.96 seconds. We retain source precision, including rounded clip lengths or nominal duration, and convert explicitly stated frames and fps where appropriate. No missing fps is invented.
4. The first status on a row follows host capacity, clip length, time, then missing values. The full settings explain why a row may miss more than one limit. Unusable output, errors and stalls stay visible in the failure group. Time spent before a stop is never ranked as completion time.
5. When one GPU has no match, the app tries relaxing **one** of the time, clip length, size or RAM limits at a time. Every suggestion corresponds to a timed row that meets the other limits. Time suggestions round up to whole minutes. A suggestion changes the search. It never estimates how a modified graph would perform.
6. A link to an example can lead to an author's template with different defaults. Check weights, frames, resolution, steps, custom nodes and offload settings before use. External files and software remain under the control of their authors. The app does not install or execute them.

## Find GPUs · 按目标选显卡

Each column counts GPU setup IDs with at least one qualifying completion. Every bar keeps the other filters fixed. A setup counts once even when several workflows qualify. The next useful limit rounds the shortest time on a previously excluded setup up to a whole minute. A shorter limit preserves at least one completed run on each matching setup. Slower alternatives on the same device can disappear. Both suggestions use whole minutes and no interpolation. The shortest reported run on each setup is shown first. Different inputs, output sizes and measurement boundaries prevent fair speed rankings.

- **Matched** includes all qualifying records grouped by setup. The default ordering uses dedicated VRAM where known, then elapsed time. This describes the hardware on record, not a minimum VRAM requirement.
- **Over budget** only includes setups without a qualifying completion inside the limit, but with one outside it. A slower alternative on a setup that already matched remains in the [full catalogue](https://a842869143-source.github.io/renderslip/?view=all&lang=en).
- **Excluded** counts individual failures, unusable results and untimed completions. These retain hardware, RAM, length and other filters. For failed runs, length is the intended output. A failure has no completion time.

图表按显卡配置去重。每档只改变用时上限，同一配置即使有多条达标记录也只计一次。缩短预算的建议按整分钟给出，保留每种达标配置的至少一条记录，较慢的工作流可能被筛掉。默认按有记录的独立显存容量、再按用时排序。显存容量指测试环境，不能推断最低显存要求。「超预算」只列所有符合其他条件的完成记录均超时的配置。「未计入」按记录计数，保留其余筛选条件，失败按目标时长筛选。

## Compare and export · 对比和导出

Select two to four public records across views. With three or four, choose a reference bar to highlight changed cells. The shared link and QR code retain the run order and reference. The difference filter only changes the displayed table. Blank fields mean unreported values. The two-run examples also identify relevant changes in the original conditions.

CSV export includes all public rows in the active category, including other pages and collapsed groups. The comparison export uses the selection in order. Files use UTF-8 with a BOM. Completion time and elapsed time before failure have separate columns in seconds. Check the author, original link, timing method and licence before reuse. Personal imports are excluded.

可以跨页面勾选 2 至 4 条公开记录。三至四条对比能切换参照，链接和二维码保留顺序及参照项。「只看差异」仅影响表格显示。CSV 导出当前分类的全部记录，包括折叠行和其他分页。对比页按勾选顺序导出。完成用时和中止前用时分列，单位为秒。个人导入内容不会写入公开记录的 CSV。

## Timing and interpretation

| Field | Meaning |
| --- | --- |
| `wall` | End-to-end timing as described by the source. Boundaries can vary, including muxing, encoding or file writes. |
| `exec` | Prompt or graph execution. Queueing and download time can be outside this measurement. |
| `reported` | Author's elapsed time with less precise boundaries. |
| `mean` | An aggregate with its reported repetition count and range. |
| `approx` | An approximate value. Treat a match near the cutoff cautiously. |
| `none` | No completion time. A failed run may instead have `spent` in seconds. |
| `cold`, `warm`, `unknown` | Loading state as described. Loaded weights may be reused between warm runs. A fully cached output is excluded as fresh generation. |

对比两条记录时，先检查分辨率、帧数、模型版本、输入类型、冷热状态和计时起止点。短片的目标时长与生成耗时是不同量。显存限制值、独立显存容量、主存峰值和机器安装的内存也要分开看。选中“只看差异”可以缩小表格，但双方都没报告的字段仍然未知。

### Examples where details matter

- [4060 Laptop, 8 GB](https://a842869143-source.github.io/renderslip/c/4060-laptop-10s/) — YHK-AI used the same 1024 × 576, 243-frame setup for 4 and 20 steps. The linked API graph defaults to 20 steps. Two larger attempts ended differently. One stalled and the other exhausted memory. [Original rows](https://github.com/YHK-AI/MiniMax-H3-Benchmark/blob/7ba8d5cec1ae199d27d3a89c907cd937d96e3917/docs/BENCHMARK.md#L27-L33)
- [Wan 2.2, I2V](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/) — IguaNaZonE published 1,135 seconds for 8 steps and 1,731 seconds for a 4-step version with other changes. The graphs are sold separately. We link the public measurements only. [Original discussion](https://github.com/Comfy-Org/ComfyUI/discussions/16408)
- [Cold and warm](https://a842869143-source.github.io/renderslip/c/5090-cold-warm/) — ChrisJohnson89 reported 53.03 and 23 seconds. The second run changed the seed and reused loaded weights. [Original rows](https://github.com/ChrisJohnson89/minimax-h3-comfyui/blob/0409aa4b18767cd7d18de66442671e6dfe7f2ea4/README.md#L20-L21)

## Source register

Follow a row's evidence link for the relevant line. Commit links fix the cited revision. The discussion is editable. “Other outcomes” includes failed, stalled and unusable attempts. Two additional successful probes have no time.

| Source key | Author and report | Revision | Rows | Timed | Other outcomes |
| --- | --- | --- | ---: | ---: | ---: |
| `h3lab` | [YHK-AI](https://github.com/YHK-AI/MiniMax-H3-Benchmark/blob/7ba8d5cec1ae199d27d3a89c907cd937d96e3917/docs/BENCHMARK.md) | `7ba8d5c` | 7 | 3 | 2 |
| `chris` | [ChrisJohnson89](https://github.com/ChrisJohnson89/minimax-h3-comfyui/blob/0409aa4b18767cd7d18de66442671e6dfe7f2ea4/README.md) | `0409aa4` | 4 | 4 | 0 |
| `low8` | [0937BOY](https://github.com/0937BOY/minimax-h3-8gb-benchmark/blob/973bdb00cd8dcb70abf6720704e946df1f36925d/README.md) | `973bdb0` | 3 | 3 | 0 |
| `pi` | [pixelaigc](https://github.com/pixelaigc/ComfyUI-MiniMax-H3-pi-H3-Workflow/blob/981f2a4de6a0fc5edd873a5124dc1759cba8c4ab/README.md) | `981f2a4` | 2 | 2 | 0 |
| `kasei` | [kasei-san](https://github.com/kasei-san/minimax-h3-comfyui-workflows/blob/656fbda1add5dec7bd10ac3a603de170349653ca/README.md) | `656fbda` | 4 | 4 | 0 |
| `blue` | [sepiablue-ai](https://github.com/sepiablue-ai/minimax_h3_workflows/blob/e109075413044448b6aeb9993383b973bcd6f4c9/README.md) | `e109075` | 6 | 6 | 0 |
| `play` | [pengchengwanli2024](https://github.com/pengchengwanli2024/minimax-h3-comfyui-playbook/blob/39e098eea2b62f107f43e6858770d001393eb291/docs/benchmarks.md) | `39e098e` | 11 | 11 | 0 |
| `b580` | [dtyssen](https://github.com/dtyssen/minimax-h3-intel-arc-b580-cookbook/blob/dbaf6f9125a3e472fb1bef4db22fc2f9eafa21a3/README.md) | `dbaf6f9` | 5 | 5 | 0 |
| `strix` | [JH427](https://github.com/JH427/minimax-h3-comfyui-acceleration/blob/a8f4109d8e5bb4468b650a788e46bb49bce47374/README.md) | `a8f4109` | 4 | 4 | 0 |
| `cap` | [Tomiigo](https://github.com/Tomiigo/minimax-h3-16gb/blob/b059dfc34d12482c8348e7e44166e16b2fd48fc5/README.md) | `b059dfc` | 1 | 1 | 0 |
| `ajay` | [Ajay9o9](https://github.com/Ajay9o9/runs-on-a-3060/blob/cb93e71893684c689dd463fdb36f1ed6be6dadb5/video/minimax-h3.md) | `cb93e71` | 3 | 2 | 1 |
| `genkit` | [GenVidKit](https://github.com/TF6cool/comfyui-video-model-vram/blob/44ebc2cc180bf534a280fcf95fb873a2bd4e0539/README.md) | `44ebc2c` | 3 | 3 | 0 |
| `metal` | [wesleysimplicio](https://github.com/wesleysimplicio/comfyui-applesilicon-optimized/blob/74140ad1b844a005c08fea35d2947f6144b400ea/benchmarks/m5-ultra-wan22.md) | `74140ad` | 6 | 6 | 0 |
| `arc` | [whyissodifficult](https://github.com/whyissodifficult/wan22-arc140t/blob/79bebc75fb5e013f141e8439174a9606e585fda8/README.md) | `79bebc7` | 1 | 1 | 0 |
| `super` | [QQSSYY8818](https://github.com/QQSSYY8818/comfyui-16gb-video-guide/blob/8f65673c0104114f8893b64534ef895438cdb083/README.md) | `8f65673` | 5 | 5 | 0 |
| `roan` | [Roan Weigert](https://github.com/roangws/local-ai-video-gpu-benchmark/blob/a211df2922a8c94b77a738a9478c14108afcc0b0/data/results.csv) | `a211df2` | 70 | 55 | 15 |
| `wan24` | [IguaNaZonE](https://github.com/Comfy-Org/ComfyUI/discussions/16408) | Discussion #16408 | 2 | 2 | 0 |
| `lab3090` | [sayomiyori](https://github.com/sayomiyori/rtx3090-videogen-lab/blob/2d49a40056eb55c988102a96020db010bfedeee0/README.md) | `2d49a40` | 3 | 3 | 0 |
| `kablex` | [Kablex](https://github.com/Kablex/ComfyUI-Ref2VA-VSA/blob/323a0a5f7c636cc70f95464145732f81f04a72e9/README.md) | `323a0a5` | 4 | 4 | 0 |
| `sun` | [Sunwood-ai-labs](https://github.com/Sunwood-ai-labs/minimax-h3-experiment-lab/blob/990d700f1cb5ce7e977a6a9c49dd622fd1ea9055/verification-log.md) | `990d700` | 11 | 9 | 2 |
| `fuse` | [ByronLeeeee](https://github.com/ByronLeeeee/ComfyUI-MiniMax-H3-Optimization-Suite/blob/de62f42e0f597c23cb44abca0940a6a89089bad5/EVALUATION_REPORT.md) | `de62f42` | 2 | 2 | 0 |
| `flash` | [tespio](https://github.com/tespio/hyperflow-h3-flash-16gb/blob/377230e94c39a507a13ad2376541ba3faa5438e3/README.md) | `377230e` | 3 | 3 | 0 |
| `rdna` | [happymy](https://github.com/happymy/MinimaxH3-7900xtx/blob/753b8faacd1b169c2fe54c1381ccfc9294bb64e6/plan4/0.49.2-%E6%80%A7%E8%83%BD%E6%B5%8B%E8%AF%95-2026-12-18.md) | `753b8fa` | 1 | 1 | 0 |

## Credit and reuse

**Roan Weigert, Local AI Video GPU Benchmark (Nov 2026), https://github.com/roangws/local-ai-video-gpu-benchmark**. The `roan` records adapt selected facts from the [original CSV](https://github.com/roangws/local-ai-video-gpu-benchmark/blob/a211df2922a8c94b77a738a9478c14108afcc0b0/data/results.csv) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We converted minutes to seconds, separated failed attempts from completions, normalized hardware names and added bilingual context. See the [author's data terms](https://github.com/roangws/local-ai-video-gpu-benchmark/blob/a211df2922a8c94b77a738a9478c14108afcc0b0/LICENSE-DATA.md).

The `genkit` records adapt [GenVidKit's ComfyUI video model VRAM reference](https://github.com/TF6cool/comfyui-video-model-vram/blob/44ebc2cc180bf534a280fcf95fb873a2bd4e0539/README.md) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We normalized time and memory fields and split two timings into separate entries. Original reports by [GenVidKit](https://www.genvidkit.com/blog/minimax-h3-rtx-3060) and [かみもと](https://note.com/sepiablue/n/n85331fa19947) remain credited.

RenderSlip's **original annotations and selection** are offered under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent the contributors hold rights. Keep credit, links, license notices and information on changes when reusing licensed data. The [MIT software license](../LICENSE) covers project code. External reports, videos, workflows, models and other third-party content retain their respective terms. Their inclusion implies no endorsement. Only index entries and links are distributed here.

## Verification

From a trusted checkout, run `python scripts/verify_sources.py` with Python 3.10+ and an authenticated GitHub CLI. It reads the cited public reports via the GitHub API and checks each recorded anchor, the time conversions and the referenced GitHub artifact paths. This pass checked 161 records and 115 distinct paths in their source reports. The script does not execute graphs, inspect video quality, verify every label, or validate the contents of external articles. For corrections include a public link and the field in question.
