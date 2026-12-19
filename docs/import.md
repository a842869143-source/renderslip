# Make a slip from your own run · 记录自己的实测

[Open the form](https://a842869143-source.github.io/renderslip/?add=1) · [中文表单](https://a842869143-source.github.io/renderslip/?add=1&lang=zh) · [Offline release](https://github.com/a842869143-source/renderslip/releases/latest)

## 中文快速上手

1. 不想处理配置文件时，直接手填。请记录模型版本、显卡、输入类型、宽高、时长、步数和实际用时。复测他人记录时，打开“复制求复测链接”生成的邀请，先核对原作者参数。
2. 如果本机运行的是默认端口的 ComfyUI，在同一台机器的浏览器打开 `http://127.0.0.1:8188/history?max_items=10`，将返回的 JSON 存到本机。端口不同就改为自己的端口。不要为了导出而开放公网访问。
3. 点“记录实测”，选择或拖入文件。多条记录按文件末尾优先显示，用尺寸和用时选择。请核对模型、输入类型、显卡、最终输出尺寸、帧率和缓存情况。工作流 JSON 只有图，缺少用时，不能单独导入。
4. 生成成功时确认确实得到新视频，排除重复缓存和黑屏。显存不足、停滞、无效输出或手动取消请单独选择。可填停止前的用时。
5. 预览后按需保存 PNG、JSON 或复制链接。网页不会自动投稿。个人链接的 `#` 后是可读、可改的参数。**拿到链接或带二维码的图就能读取它们。** 如需离线操作，下载发行版中的 `renderslip.html` 后在本地浏览器打开。

**别上传原始历史或 benchmark 文件。** 它们可能含提示词、路径、启动参数和其他敏感值。离线版把字体、图标和数据内嵌在单个 HTML 内。扫描分享图中的二维码、打开资料和发起 GitHub 投稿仍需网络。

## English quick start

1. Enter values by hand, start from a retest invitation or use a local export. A retest invitation carries a reference and the available video settings. It leaves the GPU, system RAM and elapsed time empty.
2. For a default local ComfyUI server, open `http://127.0.0.1:8188/history?max_items=10` on the same machine. Save the JSON response locally. Use your own port if it differs. You do not have to expose a server to the internet.
3. Drop the export into **Add a run**. Select the entry you want and confirm hardware, model version, input, size, seconds, sampling steps and cache state. For the most private workflow, use the standalone HTML offline.
4. Confirm the actual outcome, then preview. Save a PNG or a compact JSON, or copy a personal link. A raw graph alone has no execution time. If it is all you have, enter measured values manually.

## Recognized inputs

The file size limit is 8 MiB. The parser reads JSON locally. It never executes the graph, fetches files named by the graph or connects to your ComfyUI instance.

| Format | Read | Check manually |
| --- | --- | --- |
| ComfyUI history object or dictionary of entries | Matched start and terminal messages, elapsed time in milliseconds converted to seconds, cache count, unambiguous numeric settings on selected video and sampler nodes | Hardware, model, final dimensions, inputs, multiple stages, speed changes and real output |
| Comfy-Org benchmark JSON | Execution time in seconds, uniquely matched device, steps if exactly one sampling block | Time boundary, video settings, model version, success and cache status |
| RenderSlip JSON | Allowed fields of a `renderslip/v1` receipt | Provenance and every self-reported number |

The last 100 recognized history entries are available in reverse file order. Several graph nodes can disagree. The importer leaves uncertain fields blank in many cases, and settings from an intermediate node can still differ from the final clip. It never infers a warm run from cache hits alone. When all recognized sampler nodes are listed as cached or a benchmark has no sampling blocks, the time is cleared. Treat these reports as requiring manual evidence.

For successful runs, check that a new, usable clip was produced. Use the full execution time, with its scope, rather than a sampling-only timer. A failed, interrupted or unusable result can carry time before stop. Retests may change other settings. Always compare the final values.

## What is shared

The retained fields are bounded numbers and predefined identifiers. A slip can include the GPU, RAM, model and edition, input type, mode, runtime, video parameters, outcome, seconds, loading state, peak VRAM, timing scope and the public ID of a reference. The slip contains no original prompt, local filename, seed, arbitrary note, workflow graph, environment dump or user identifier.

Personal URLs put the fields after `#s1=`. This is a readable, editable encoding. A recipient, your browser history, an extension or a service you paste the link into can see them. Data in a QR code is shared with the image. Keep private values out of public searches and submissions. GitHub Pages serves the web version and receives ordinary requests for the site and its assets. The app has no analytics script or submission backend.

Opening a submission draft sends the displayed fields to GitHub. Review the JSON, consent, add public evidence, then decide whether to post. Public inclusion is a separate editorial step. The app never submits a GitHub issue itself.

## Format references

- [ComfyUI HTTP routes](https://docs.comfy.org/development/comfyui-server/comms_routes) and [execution messages](https://docs.comfy.org/development/comfyui-server/comms_messages)
- [ComfyUI event timestamps](https://github.com/Comfy-Org/ComfyUI/blob/3345662d7ab15b79fad722a618152b8d3d4dc7a7/execution.py#L774) and [completion event](https://github.com/Comfy-Org/ComfyUI/blob/3345662d7ab15b79fad722a618152b8d3d4dc7a7/execution.py#L931)
- [Comfy-Org benchmark elapsed time](https://github.com/Comfy-Org/comfyui-benchmark/blob/9da224cbb4673b27b8fe24fd96a08d6ec76e84bd/__init__.py#L558)
- [Importer](../src/import.ts), [allowed fields](../src/receipt.ts) and [synthetic privacy tests](../tests/privacy.test.mjs)

The adapter tests use synthetic exports modeled on these sources. Unusual custom nodes and future schema changes may require manual entry.
