<h1 align="center">
  <img src="docs/readme/lighthouse.svg" width="44" height="44" align="absmiddle" alt="">
  浮光之境 · Luminous Isles
</h1>

<p align="center"><strong>在浏览器里飞越暮色海湾，等灯塔亮起。</strong></p>

<p align="center">
  <img src="docs/readme/version.svg" alt="版本 v2.2">
  <img src="docs/readme/graphics.svg" alt="WebGL 2.0">
  <img src="docs/readme/engine.svg" alt="Three.js r160">
  <img src="docs/readme/offline.svg" alt="支持离线运行">
  <img src="docs/readme/export.svg" alt="支持 4K PNG 导出">
</p>

<p align="center">
  <a href="https://github.com/adminshi/luminous-isles/archive/refs/heads/main.zip"><strong>下载 ZIP</strong></a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#实机画廊">画廊</a> ·
  <a href="#操作指南">操作</a> ·
  <a href="#电影摄影">摄影</a> ·
  <a href="#图形学实现">原理</a> ·
  <a href="#常见问题">FAQ</a>
</p>

<p align="center">
  <a href="docs/readme/golden-hour.jpg"><img src="docs/readme/golden-hour.jpg" width="100%" alt="金色落日映在海面上，帆船驶过花坡与灯塔岛之间，瀑布从崖顶流入海湾"></a>
  <br>
  <sub>海湾全景 · 暮色鎏金 · 2.39:1 银幕画幅　<a href="#电影摄影">拍一张同款日落</a></sub>
</p>

《浮光之境》是我的计算机图形学课程设计，用 **Three.js 和 GLSL** 实时绘制一片低多边形风格的海湾。你可以贴着海面穿过岩拱，沿瀑布向上找到溪流的源头，或转身飞向花坡背后的渔村。

## 快速开始

**完整解压，用桌面版 Edge 或 Chrome 打开 `index.html` 即可。** 浏览器需支持 WebGL 2.0。下载后可离线运行，无需安装 Node.js、配置开发环境或启动服务器。

1. [下载完整项目 ZIP](https://github.com/adminshi/luminous-isles/archive/refs/heads/main.zip)，也可以在仓库首页点绿色的 **Code → Download ZIP**。
2. 解压整个压缩包，打开 `luminous-isles-main` 文件夹。保留 `index.html` 同级的 `.js` 文件和 `vendor/` 目录。
3. 双击 `index.html`。如果默认打开的是编辑器，右键选择**打开方式 → Microsoft Edge 或 Google Chrome**。看到画面左上角的「浮光之境」和底部的 **17:42** 就启动成功了。

> **第一次打开，建议先点底部的「巡航」。** 镜头会低飞穿过海蚀拱门，再绕回灯塔。回到起点后按 <kbd>B</kbd> 环视，转过半圈就能看见渔村。按 <kbd>空格</kbd> 可以在喜欢的位置停下。

<details>
<summary>已经安装 Git？也可以用命令行获取项目</summary>

```bash
git clone https://github.com/adminshi/luminous-isles.git
cd luminous-isles
```

在文件管理器中打开这个目录，双击 `index.html`。Windows PowerShell 也可以直接运行 `Start-Process .\index.html`。

</details>

## 实机画廊

点击图片查看 V2.2 实机大图。按 <kbd>P</kbd> 进入摄影模式，选择每张图下方标注的**机位**和**风格**，就能从同一角度取景。

<table>
  <tr>
    <td width="50%" align="center">
      <a href="docs/readme/falls.jpg"><img src="docs/readme/falls.jpg" width="100%" alt="晴天下从斜上方看瀑布从灯塔旁的崖口落入碧海"></a><br>
      <strong>临瀑听潮</strong> · 盛夏晴空
    </td>
    <td width="50%" align="center">
      <a href="report/figure/back.jpg"><img src="report/figure/back.jpg" width="100%" alt="从灯塔背岸回望海蚀拱门、群岛和夕阳下的山脊"></a><br>
      <strong>灯塔背岸</strong> · 暮色鎏金
    </td>
  </tr>
  <tr>
    <td align="center">
      <a href="docs/readme/village.jpg"><img src="docs/readme/village.jpg" width="100%" alt="晚霞映着木栈桥尽头的红顶小屋和亮起的窗户"></a><br>
      <strong>渔村栈桥</strong> · 梦幻黄昏
    </td>
    <td align="center">
      <a href="docs/readme/moonlight.jpg"><img src="docs/readme/moonlight.jpg" width="100%" alt="从海面仰望夜空中旋转的灯塔光束和月光下的瀑布"></a><br>
      <strong>海上仰望</strong> · 月光海湾
    </td>
  </tr>
</table>

## 操作指南

| 想做什么 | 操作 |
| --- | --- |
| 转动视角、靠近或远离 | 按住鼠标拖动，滚动滚轮前进或后退 |
| 自由飞行 | <kbd>W</kbd> / <kbd>S</kbd> 前后，<kbd>A</kbd> / <kbd>D</kbd> 左右，<kbd>Q</kbd> 下降，<kbd>E</kbd> 上升，按住左 <kbd>Shift</kbd> 加速 |
| 沿航线穿越岩拱 | 点击 **巡航**，一圈约 35 秒。拖动画面可随时接管镜头 |
| 原地环视 360° | 按 <kbd>B</kbd>，约 24 秒转一圈。再按一次停止 |
| 暂停或继续 | <kbd>空格</kbd> 暂停动画和自动运镜，仍可手动取景 |
| 回到初始机位 | 按 <kbd>R</kbd>。如需同时恢复时间、天气和画质，刷新页面 |
| 全屏、隐藏界面 | <kbd>F</kbd> 切换全屏，<kbd>H</kbd> 隐藏或显示操作栏 |
| 保存画面 | 点击 **截图** 保存当前画面，或按 <kbd>P</kbd> 进入电影摄影 |

点击底部的时间数字，可以在 **17:42 黄昏 → 22:00 夜晚 → 07:00 清晨 → 12:00 正午** 之间循环切换。也可以在[环境面板](report/figure/panel.jpg)勾选 **昼夜循环**，看夕阳沉入海面、灯塔的光束扫过夜空。

在 **环境** 中还可以选择晴朗、多云、雾天、雨天或雪天。想看波浪怎样影响反光，选晴天，把镜头对准落日下的海面，按空格暂停，再把浪高从 0 拖到 1。原本连成一片的倒影会分散成细碎的亮斑。

## 电影摄影

按 <kbd>P</kbd> 进入，画面默认定格。共有 **8 个预设机位、5 种风格和 4 种画幅**，也可以从当前视角开始构图。

**复现首页的日落**

1. 机位选 **海湾全景**，风格选 **暮色鎏金**，画幅选 **2.39:1 银幕**。
2. 保持视场角 **54°**，将景深强度调到 **0**，让前景花坡和远处的灯塔都清晰可见。
3. 导出宽度选 **1920**，点击 **保存 PNG**。操作面板和三分构图线不会出现在图片中。

想拍 4K 壁纸，把画幅改为 **16:9 宽屏**，导出宽度选 **3840**，即可得到 3840 × 2160 的 PNG。3:2 和方形画幅最高支持 2560 像素宽。再次按 <kbd>P</kbd> 退出，恢复进入摄影前的镜头和环境。

## 图形学实现

岛岸、岩柱、植被和建筑都由代码生成。每一帧先绘制场景并保存深度，再根据视线与波面的交点合成海水，最后处理辉光、色调映射与抗锯齿。

| 模块 | 实现内容 |
| --- | --- |
| [场景建模](world.js) | 环形山脊、岛屿高度场、半椭圆岩拱与植被实例化 |
| [光照与水流](light.js) | 程序化天空、昼夜光照、连续溪流与瀑布、入水飞溅和天气粒子 |
| [海面与后处理](render.js) | 深度重建、波面求交、反射高光、岸边泡沫、景深和色调映射 |
| [相机与交互](app.js) | 地形高度查询、360° 环视和 Catmull–Rom 样条巡航 |
| [摄影与导出](photo.js) | 机位、风格、独立分辨率渲染与 PNG 导出 |

<details>
<summary>对照实验 · 深度图和高度图里的灯塔，为什么一暗一亮？</summary>

在 **环境 → 观察模式** 中依次选择 **深度** 和 **高度**，保持镜头不动。

| 深度 · 离镜头有多远 | 高度 · 离海平面有多高 |
| :---: | :---: |
| ![深度图里近景更亮，远处的灯塔偏暗](report/figure/depth.jpg) | ![高度图里塔顶呈黄色，海面呈蓝色](report/figure/height.jpg) |

灯塔离镜头远，所以在深度图中偏暗。塔顶又高出海面很多，因此在高度图中呈亮黄色。还可以查看线框、法向量和无光照模式。观察结束后切回 **完整渲染** 即可恢复动态海面和天空。

</details>

## 常见问题

**打开后只有代码，或者没有场景？**  
请下载整个 ZIP 并解压，再用浏览器打开电脑上的 `index.html`。只下载这一个文件会缺少脚本和 `vendor/three.min.js`。文件齐全仍黑屏时，请在浏览器设置中开启图形加速，重启浏览器后重试。

**画面卡顿，或者保存大图失败？**  
打开 **环境**，将画质改为 **流畅**，取消 **实时阴影**。导出图片时先用 1920 宽度，确认成功后再提高分辨率。

**画面不动，或找不到操作栏？**  
操作栏隐藏时，按 <kbd>H</kbd> 重新显示。摄影模式默认定格，按 <kbd>空格</kbd> 恢复动画，或按 <kbd>P</kbd> 退出摄影。被树木或岩壁挡住时，按 <kbd>R</kbd> 返回起点。

---

[课程设计报告 PDF](课程设计报告.pdf) · [LaTeX 源码](report/main.tex) · [编译说明](report/README.txt) · [离线使用说明](readme.txt) · [Three.js 许可证](vendor/LICENSE.txt)
