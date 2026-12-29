<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=zh"><strong>在线体验</strong></a> &ensp;·&ensp;
  <a href="https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html">离线版</a> &ensp;·&ensp;
  <a href="README.md">English</a>
</p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?lang=zh">
    <picture>
      <source media="(max-width: 660px) and (prefers-reduced-motion: reduce)" srcset="docs/media/demo-zh-phone-still.webp">
      <source media="(max-width: 660px)" srcset="docs/media/demo-zh-phone.webp">
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/demo-zh-dark-still.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/demo-zh-dark.webp">
      <img width="100%" alt="RenderSlip 渲染小票 · 按显卡查 AI 视频生成用时。RTX 4060 Laptop 生成 10.13 秒视频，4 步用时 10 分 51 秒，20 步用时 46 分 3 秒。点击查询。" src="docs/media/demo-zh-light.webp">
    </picture>
  </a>
</p>

<p align="center">
  <b>选好显卡和时间预算，查哪些工作流能跑完。</b><br>
  <a href="https://a842869143-source.github.io/renderslip/?view=gpus&amp;clip=10&amp;budget=15&amp;lang=zh">按成片选显卡</a> &ensp;·&ensp;
  <a href="https://a842869143-source.github.io/renderslip/?lang=zh&amp;view=all">23 种配置，161 条实测</a>
</p>

## 多等 5 分钟，能多选几种显卡？

生成至少 10 秒的视频，其他条件不限。公开报告里，[10 分钟内跑完](https://a842869143-source.github.io/renderslip/?view=gpus&clip=10&budget=10&lang=zh)的有 **3 种配置**，[15 分钟内跑完](https://a842869143-source.github.io/renderslip/?view=gpus&clip=10&budget=15&lang=zh)的有 **8 种**。实际上，[14 分钟](https://a842869143-source.github.io/renderslip/?view=gpus&clip=10&budget=14&lang=zh)就有这 8 种。点开图表，试试自己的预算。

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/?view=gpus&amp;clip=10&amp;budget=15&amp;lang=zh">
    <picture>
      <source media="(max-width: 660px)" srcset="docs/media/budget-narrow-zh.webp">
      <img width="100%" alt="至少 10 秒的视频，10 到 15 分钟各档达标配置依次为 3、5、5、6、8、8 种。点击选显卡。" src="docs/media/budget-wide-zh.webp">
    </picture>
  </a>
</p>

[并排看四条 MiniMax H3 实测](https://a842869143-source.github.io/renderslip/?compare=h3lab-draft~ajay-fov~b580-10s~play-metro&lang=zh&ref=ajay-fov) · [看失败与未计时的尝试](https://a842869143-source.github.io/renderslip/?view=gpus&clip=10&budget=15&tab=failed&lang=zh) · [只看带样片的记录](https://a842869143-source.github.io/renderslip/?view=all&samples=true&lang=zh)

点任一用时条设为参照，勾选「只看差异」核对尺寸、加载状态和计时口径。可以保存带二维码的对比图，或导出附原始来源的 CSV。条件不同的记录无法直接给显卡排快慢。

## 三组实测对比

点开小票查看参数和原始报告。每组横条按本组最长用时缩放。

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/c/4060-laptop-10s/?lang=zh">
    <picture>
      <source media="(max-width: 660px)" srcset="docs/media/narrow-zh-dark.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/wide-zh-dark.webp">
      <img width="100%" alt="RTX 4060 Laptop，8 GB 显存。MiniMax H3 生成 10.13 秒视频，4 步用时 10 分 51 秒，20 步用时 46 分 3 秒。查看参数和样片。" src="docs/media/wide-zh-light.webp">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/?lang=zh">
    <picture>
      <source media="(max-width: 660px)" srcset="docs/media/wan-narrow-zh-dark.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/wan-wide-zh-dark.webp">
      <img width="100%" alt="RTX 5090 Laptop 上的 Wan 2.2，8 步用时 18 分 55 秒，4 步用时 28 分 51 秒。LoRA 和引导设置也有变化。对比工作流。" src="docs/media/wan-wide-zh-light.webp">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://a842869143-source.github.io/renderslip/c/5090-cold-warm/?lang=zh">
    <picture>
      <source media="(max-width: 660px)" srcset="docs/media/warm-narrow-zh-dark.webp">
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/warm-wide-zh-dark.webp">
      <img width="100%" alt="RTX 5090 上的 MiniMax H3，首次运行 53.03 秒，再次运行 23 秒。第二次复用已加载的权重，也换了种子。对比两次运行。" src="docs/media/warm-wide-zh-light.webp">
    </picture>
  </a>
</p>

<details>
<summary><strong>8 GB 显存，10 分钟够吗？</strong></summary>

[试试把预算设成 10 分钟](https://a842869143-source.github.io/renderslip/?gpu=4060l&ram=32&clip=10&budget=10&lang=zh)。[YHK-AI 的报告](https://github.com/YHK-AI/MiniMax-H3-Benchmark/blob/7ba8d5cec1ae199d27d3a89c907cd937d96e3917/docs/BENCHMARK.md#L27-L33)里，4 步生成 1024 × 576、10.13 秒的视频用了 **10 分 51 秒**。点「**等候上限改为 11 分钟**」就能找到这条记录。要在 10 分钟内完成，可以试试「**时长改为 5.17 秒**」。[对照两段原始样片](https://a842869143-source.github.io/renderslip/c/4060-laptop-10s/?lang=zh)。

</details>

## 分享一条实测

- **[导入或手填结果](https://a842869143-source.github.io/renderslip/?add=1&lang=zh)**。支持 ComfyUI 历史、Comfy-Org benchmark 和 RenderSlip JSON，文件在浏览器本地读取。[查看导入字段](docs/import.md)
- **[邀请朋友复测](https://a842869143-source.github.io/renderslip/?retest=h3lab-draft&lang=zh)**。链接保留视频参数，显卡、内存和用时留空，方便换一台机器对照。
- **[给工作流加上实测徽章](https://a842869143-source.github.io/renderslip/r/h3lab-draft/?lang=zh)**。打开公共记录，点「分享小票」，可以复制 Markdown 徽章或导出带二维码的图片。

拿到个人链接或二维码的人可以读取或改写自报参数。分享前请核对字段，别把完整日志、提示词和私人素材上传到 GitHub。公开收录需要另行投稿和复核。

<details>
<summary>预览分享图片，复制 Markdown 徽章</summary>

[![带二维码的 Wan 2.2 对比小票，扫码查看两组实测。](docs/media/wan-zh.png)](https://a842869143-source.github.io/renderslip/c/wan-fewer-steps/?lang=zh)

[![RTX 4060 Laptop 上的 MiniMax H3 实测](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/?lang=zh)

```md
[![RTX 4060 Laptop 上的 MiniMax H3 实测](https://a842869143-source.github.io/renderslip/badges/h3lab-draft.svg)](https://a842869143-source.github.io/renderslip/r/h3lab-draft/?lang=zh)
```

</details>

## 数据和使用说明

[实测库](data/README.md)覆盖 MiniMax H3 及衍生模型、Wan 2.2、LTX 和 HunyuanVideo。**23 份公开报告共 161 条记录**，其中 139 条完成且有计时，2 条完成但缺少计时，20 条失败、停滞或输出无效。

<details>
<summary>实测来源、样片与使用限制</summary>

- 达标表示原作者在对应配置上曾经跑完。本站不运行模型、不预测未测硬件的速度，也不对画质打分。
- 140 条记录附有工作流、脚本或教程，68 条附有样片。首页 4 步实测的工作流模板默认设置为 20 步，复用前请先核对原始参数。
- 有 70 条记录来自同一份报告。单次实测和多次运行的汇总数据都在库中，不能用这些数字推算成功率。我们没有在每种设备上独立复测。
- 橙色电影票、山谷和营地封面是 AI 生成的项目配图。首页录屏来自实际离线版，记录中的样片链接指向原作者的成片。

[查看来源与计时口径](docs/method.md) · [测量 ComfyUI 用时](https://github.com/Comfy-Org/comfyui-benchmark) · [检查依赖和显存](https://github.com/wdfdsyhb/comfy-preflight)

</details>

<details>
<summary>离线运行和 30 秒演示</summary>

无需注册、API Key 或下载模型。下载 [renderslip.html](https://github.com/a842869143-source/renderslip/releases/latest/download/renderslip.html)，用浏览器打开即可。应用、数据、插画和字体都在同一个文件中。查看外部来源、在线样片和向 GitHub 投稿仍需联网。

[下载 30 秒中文演示 MP4](https://github.com/a842869143-source/renderslip/releases/latest/download/RenderSlip-zh.mp4) · [完整界面截图](docs/media/finder-zh.png) · [选显卡页](docs/media/guide-zh.png) · [最新版本和数据包](https://github.com/a842869143-source/renderslip/releases/latest)

</details>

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

**没找到你的显卡？** 冷启动、显存不足和黑屏记录也很有用。请附公开来源，或能复现的参数和已脱敏的证据。

[提交实测](CONTRIBUTING.md) · [申请补充实测](https://github.com/a842869143-source/renderslip/issues/new?template=request.yml) · [纠正记录](https://github.com/a842869143-source/renderslip/issues/new?template=correction.yml)

---

应用代码采用 [MIT](LICENSE)，项目原创的数据整理和注释按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 分享。部分数据整理自 Roan Weigert 的 [Local AI Video GPU Benchmark (Nov 2026)](https://github.com/roangws/local-ai-video-gpu-benchmark) 和 [GenVidKit](https://github.com/TF6cool/comfyui-video-model-vram)。复用前请看[完整署名、变更和许可说明](docs/method.md#credit-and-reuse)。外部模型、工作流和视频保留各自的许可。RenderSlip 是独立社区项目。
