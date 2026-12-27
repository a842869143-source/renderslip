<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=zh">
    <picture>
      <source media="(max-width: 660px)" srcset="docs/media/narrow-zh-dark.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/wide-zh-dark.webp">
      <img width="100%" alt="RenderSlip 渲染小票 · 生成 10 秒 AI 视频要等多久？RTX 4060 Laptop 8 GB 生成 10.13 秒 MiniMax H3 视频，4 步用时 10 分 51 秒，20 步用时 46 分 03 秒。点击查询。" src="docs/media/wide-zh-light.webp">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=zh"><b>在线查询</b></a> &ensp;·&ensp;
  <a href="README.md">English</a> &ensp;·&ensp;
  <a href="https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html">下载离线版</a>
</p>

**RenderSlip 渲染小票**帮你按显卡、内存、成片时长和时间预算挑选 AI 视频工作流。[23 种显卡配置、161 条公开实测](https://a842869143-source.github.io/renderslip/?view=all&lang=zh)，成功和失败都能查。无需注册、API Key 或下载模型。

## 8 GB 显存，10 分钟能出 10 秒视频吗？

**这次多等了 51 秒。** [YHK-AI](https://github.com/YHK-AI/MiniMax-H3-Benchmark/blob/7ba8d5cec1ae199d27d3a89c907cd937d96e3917/docs/BENCHMARK.md#L27-L33) 用 RTX 4060 Laptop 生成 1024 × 576、10.13 秒的 MiniMax H3 视频，4 步花了 **10 分 51 秒**，20 步用了 **46 分 03 秒**。[对比参数和两段样片](https://a842869143-source.github.io/renderslip/c/4060-laptop-10s/?lang=zh)

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?gpu=4060l&amp;ram=32&amp;clip=10&amp;budget=10&amp;lang=zh">
    <picture>
      <source media="(max-width: 660px) and (prefers-reduced-motion: reduce)" srcset="docs/media/demo-zh-phone-still.webp">
      <source media="(max-width: 660px)" srcset="docs/media/demo-zh-phone.webp">
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/demo-zh-dark-still.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/demo-zh-dark.webp">
      <img width="100%" alt="RTX 4060 Laptop 的 10 分钟预算内没有符合条件的记录。改为 11 分钟后，10 分 51 秒的实测达标。点击试试。" src="docs/media/demo-zh-light.webp">
    </picture>
  </a>
</p>

打开[这次查询](https://a842869143-source.github.io/renderslip/?gpu=4060l&ram=32&clip=10&budget=10&lang=zh)，点“**等候上限改为 11 分钟**”就能看到达标记录。要赶在 10 分钟内完成，可以试试“**时长改为 5.17 秒**”。两种选择都有同一张卡的实测支持。

选中记录后，小票上的时间尺会显示剩余或超出的时间。在手机上点开记录就能看到。选择具体显卡时，列表用同一比例显示各条实测的耗时。未计时和未完成的记录都保留原始状态。

## 同一张卡，为什么 4 步反而比 8 步慢？

勾选两条记录，点「对比」后可以选「**只看差异**」。[这组 Wan 2.2 实测](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/?lang=zh)中，4 步方案多花了 **9 分 56 秒**。LoRA 和引导设置也变了，单看步数解释不了用时差异。

[![可扫码的分享小票，RTX 5090 Laptop 生成 5.06 秒 Wan 2.2 视频，分别用了 18 分 55 秒和 28 分 51 秒。](docs/media/wan-zh.png)](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/?lang=zh)

[第一次就能跑到 23 秒吗？](https://a842869143-source.github.io/renderslip/c/5090-cold-warm/?lang=zh) 另一份报告里，首次运行用了 **53.03 秒**。第二次复用了已加载的权重，还换了种子，用时 **23 秒**。

## 让别人也能核对你的实测

- **已经跑过一次？** [手填或导入实测](https://a842869143-source.github.io/renderslip/?add=1&lang=zh)。支持 ComfyUI 历史、Comfy-Org benchmark 和 RenderSlip JSON。文件在浏览器本地读取。[导入字段和隐私说明](docs/import.md)
- **想找另一张卡复测？** [发送复测邀请](https://a842869143-source.github.io/renderslip/?retest=h3lab-draft&lang=zh)。链接带上已知视频参数，显卡、内存和用时留空。对方填完就能导出两次结果的对比图。
- **准备发布工作流？** 打开公共记录，点“分享小票 → 复制 Markdown”，把下方这样的徽章嵌入 README。也可以保存带二维码的 1200 × 630 图片。

[![RTX 4060 Laptop 上的 MiniMax H3 实测](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/?lang=zh)

<details>
<summary>复制这个徽章的 Markdown</summary>

```md
[![RTX 4060 Laptop 上的 MiniMax H3 实测](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/?lang=zh)
```

</details>

拿到个人链接或二维码的人可以读取或改写自报参数。分享前请核对字段，保留好自己的原始记录。请勿上传完整日志、提示词和私人素材。进入公共实测库需要另行投稿和复核。

## 收录范围和局限

[实测库](data/README.md)覆盖 **MiniMax H3 及衍生模型、Wan 2.2、LTX、HunyuanVideo**。23 份公开报告中，139 条完成且有计时，2 条完成但缺少计时，20 条失败、停滞或输出无效。[查看完整界面](docs/media/finder-zh.png) · [查看来源与口径](docs/method.md)

<details>
<summary>如何判断一条实测是否适合参考？</summary>

- 达标表示原作者在该配置上曾经跑完。本站不运行视频模型、不预测未测硬件的速度，也不对画质打分。
- 140 条记录链接到工作流、脚本或教程，68 条链接到原作者的样片。复用前请核对参数，例如首页 4 步实测给出的工作流模板默认值是 20 步。页首的山谷图是 AI 生成的项目封面，实际效果请看各条记录中的样片。
- 收录内容包括单次实测和汇总数据，其中 70 条来自同一份报告。样本分布不均，不能据此推算成功率。我们核对了公开出处，没有在所有设备上独立复测。
- 测量本机执行时间可用 [ComfyUI Benchmark](https://github.com/Comfy-Org/comfyui-benchmark)，检查依赖和显存估计可用 [comfy-preflight](https://github.com/wdfdsyhb/comfy-preflight)。

</details>

**没找到你的显卡？** 首次冷启动、显存不足和黑屏同样有价值。投稿请附公开来源，或可复现的参数和已脱敏的证据。

[提交实测](CONTRIBUTING.md) &ensp;·&ensp; [申请补充实测](https://github.com/a842869143-source/renderslip/issues/new?template=request.yml) &ensp;·&ensp; [纠正记录](https://github.com/a842869143-source/renderslip/issues/new?template=correction.yml)

## 本地运行

下载 [renderslip.html](https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html)，用浏览器打开即可。应用、数据、插画和字体均已内嵌。打开外部证据、扫码回到网页和发起 GitHub 投稿仍需联网。

<details>
<summary>使用 Node.js 24 和 npm 参与开发</summary>

```sh
git clone https://github.com/a842869143-source/renderslip.git
cd renderslip
npm ci
npm run dev
```

打开[本地预览](http://127.0.0.1:4173/renderslip/)。`npm run check` 执行类型检查、测试和正式构建。`npm run e2e` 在浏览器里验证主要流程。[开发和素材生成指南](CONTRIBUTING.md#development)

</details>

---

应用代码采用 [MIT](LICENSE)，项目原创的数据整理和注释按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 分享。部分数据整理自 Roan Weigert 的 [Local AI Video GPU Benchmark (Nov 2026)](https://github.com/roangws/local-ai-video-gpu-benchmark) 和 [GenVidKit](https://github.com/TF6cool/comfyui-video-model-vram)。复用前请看[完整署名、变更和许可说明](docs/method.md#credit-and-reuse)。外部模型、工作流和视频保留各自的许可。RenderSlip 是独立社区项目。
