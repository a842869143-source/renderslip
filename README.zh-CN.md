<p align="center"><img src="public/icon.svg" width="60" height="60" alt=""></p>

<h1 align="center">RenderSlip · 渲染小票</h1>

<p align="center"><b>我的显卡要等多久，才能生成 10 秒视频？</b></p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=zh"><b>直接查配置</b></a> ·
  <a href="README.md">English</a> ·
  <a href="https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html">下载单文件离线版</a> ·
  <a href="https://a842869143-source.github.io/renderslip/?add=1&lang=zh">记录我的实测</a>
</p>

一张 **RTX 4060 Laptop 8 GB**，生成 1024 × 576、10.13 秒的 MiniMax H3 视频，4 步用了 **10 分 51 秒**，20 步用了 **46 分 03 秒**。同一份报告里，提高到 1344 × 768 后，有一次尝试停滞，另一次显存不足。[对比这两次成功记录](https://a842869143-source.github.io/renderslip/c/4060-laptop-10s/?lang=zh) · [查看 YHK-AI 原文](https://github.com/YHK-AI/MiniMax-H3-Benchmark/blob/7ba8d5cec1ae199d27d3a89c907cd937d96e3917/docs/BENCHMARK.md#L27-L33)

选显卡、系统内存、目标时长和最多愿意等多久，直接看谁在什么配置上跑完过。查阅和分享无需账号、API Key、模型下载或安装 ComfyUI。

[![RenderSlip 中文首页，查询 RTX 4060 Laptop 的 10 秒成片记录](docs/media/finder-zh.png)](https://a842869143-source.github.io/renderslip/?lang=zh)

## 先试三个问题

| 想知道什么 | 点进去看什么 |
| --- | --- |
| [只愿意等 10 分钟，还有选择吗？](https://a842869143-source.github.io/renderslip/?gpu=4060l&ram=32&clip=10&budget=10&lang=zh) | 把上限放宽到 11 分钟，或把目标调为 5.17 秒。两种选择各有一条实际记录支持。 |
| [为什么 Wan 2.2 的 4 步反而比 8 步慢？](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/?lang=zh) | 同一份报告的两套工作流也改变了 LoRA 和引导设置，这两条记录无法单独解释步数的影响。 |
| [别人说的 23 秒，第一次就能跑到吗？](https://a842869143-source.github.io/renderslip/c/5090-cold-warm/?lang=zh) | 原文首次运行 53.03 秒，第二次复用了加载好的模型，换种子后用了 23 秒。 |

## 怎么用

1. **查有先例的配置。** 支持按显卡、独立显存档、模型、输入类型、横竖屏、短边、运行环境和冷热状态筛选。没有达标项时，会在同一张卡的记录里寻找只改一项限制就能匹配的选择。
2. **核对参数和原始证据。** 勾选任意两条，点“只看差异”。打开记录可查原文、工作流示例、脚本或样片。部分示例默认参数与目标记录不同，例如首页的 4 步实测引用的是原作者的 20 步模板。
3. **发一张能核对的图。** 分享查询、单条实测或对比链接。保存带二维码的 PNG，或复制可嵌入工作流 README 的徽章。别人可以扫码回到原始记录。
4. **邀请另一张卡复测。** [打开 4060 Laptop 的复测邀请](https://a842869143-source.github.io/renderslip/?retest=h3lab-draft&lang=zh)。表单带上已知视频参数，留空显卡、内存和用时。填写后可以直接导出与原记录并排的对比图。

[![Wan 2.2 的八步和四步对比图，点击查看证据](docs/media/wan-zh.png)](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/?lang=zh)

### 如何贡献和分享

- [手填或导入本机实测](https://a842869143-source.github.io/renderslip/?add=1&lang=zh)。支持 ComfyUI 历史、Comfy-Org benchmark 和 RenderSlip JSON。文件在浏览器本地读取，先检查结果再分享。[操作步骤和隐私说明](docs/import.md)
- 个人链接把有限的参数放在 `#` 后，**拿到链接或二维码的人可以读取或改写这些值**。个人结果会明确标记，进入公共实测库需要单独投稿和复核。请勿上传完整日志、提示词和私人素材。
- [申请补充实测](https://github.com/a842869143-source/renderslip/issues/new?template=request.yml) · [纠错](https://github.com/a842869143-source/renderslip/issues/new?template=correction.yml) · [提交实测](CONTRIBUTING.md)。缺少的显卡、冷启动结果、显存不足和黑屏同样有价值。
- 工作流作者可以在“分享小票”中复制 Markdown，把实测参数放到自己的 README 中。

[![RTX 4060 Laptop 上的 MiniMax H3 实测](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/?lang=zh)

## 收录范围和局限

[实测库](https://a842869143-source.github.io/renderslip/?view=all&lang=zh)首版收录 **23 份公开报告的 161 条记录，覆盖 23 种显卡配置**，涉及 MiniMax H3 及衍生模型、Wan 2.2、LTX、HunyuanVideo。

- 139 条完成且有用时，2 条完成但无用时，20 条失败、停滞或输出无效。
- 140 条提供工作流示例、脚本或教程链接，68 条链接至原作者样片。
- 含单次结果和汇总结果，其中 70 条来自同一份报告。样本分布不均，不能据此推算成功率。我们核对了公开出处，没有在全部硬件上重新实测。
- 达标表示作者在该配置上曾经完成。本站不预测未测硬件的速度、不对画质打分，也不在浏览器运行视频模型。

[查看完整来源与口径](docs/method.md) · [查看原始数据结构](data/README.md)

## 本地运行

日常使用下载 [renderslip.html](https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html)，用浏览器打开即可。数据、字体、图标均已内嵌。打开外部证据、扫码回看网页和发起 GitHub 投稿仍需网络。

参与开发建议使用 Node.js 24 和 npm。

```sh
git clone https://github.com/a842869143-source/renderslip.git
cd renderslip
npm ci
npm run dev
```

浏览器打开 [本地预览](http://127.0.0.1:4173/renderslip/)。`npm run check` 执行类型检查、单元测试和正式构建。`npm run e2e` 在浏览器验证主要流程。更多步骤见[贡献指南](CONTRIBUTING.md)。

## 许可与署名

应用代码采用 [MIT](LICENSE)，项目原创的数据整理和注释按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 分享。部分数据整理自 Roan Weigert 的 [Local AI Video GPU Benchmark (Nov 2026)](https://github.com/roangws/local-ai-video-gpu-benchmark) 和 [GenVidKit](https://github.com/TF6cool/comfyui-video-model-vram)。复用前请看[完整署名、变更和许可说明](docs/method.md#credit-and-reuse)。外部模型、工作流和视频保留各自的许可。RenderSlip 是独立社区项目。
