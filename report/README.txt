《计算机图形学》课程设计报告
浮光之境——暮色海湾 V2.2
施梦颖  2413292  软件学院

一、文件
main.tex    主文档，包含封面信息、版式、页眉页脚和目录
body.tex    正文、公式、图表与实验结果
figure/     南开大学校标及项目实机截图

二、编译
将压缩包完整解压，保持上面的相对目录结构。文件编码为 UTF-8。
在 main.tex 所在的目录中打开终端，选择下面任意一种方式。

1. 使用 TeX Live 完整安装中的 XeLaTeX，依次执行两次以更新目录和图表引用。
   xelatex -interaction=nonstopmode -halt-on-error main.tex
   xelatex -interaction=nonstopmode -halt-on-error main.tex
   如编译器提示交叉引用变化，再编译一次。

2. 使用 Tectonic，执行一次，由工具自动处理多轮编译。
   tectonic main.tex
   首次编译可能需要联网下载宏包与字体，后续可复用缓存。

生成的文件为 main.pdf。项目根目录的“课程设计报告.pdf”即编译结果。
中文使用 ctex 的 Fandol 字体，西文使用 TeX Gyre Termes。正文含中文，请使用 XeTeX 引擎。
文档没有外部参考文献数据库，不需要单独运行 BibTeX。

三、编辑与复现
在 main.tex 中修改 studentname、studentid、college、project、reportdate 等命令即可更新封面。
修改正文或图片后请重新编译。figure/before.png 是 V2.1 旧版对照，其他场景图来自 V2.2。
第 6.2 节的局部放大直接裁取 figure/flat.jpg 与 figure/bay.jpg 的同一片海面，无需额外图片。
复核统计时，使用两张原始 1280×720 截图，横坐标 480 至 629，纵坐标 450 至 549，原点在左上角。
分别取 100×149 对横向邻点和 99×150 对纵向邻点的灰度差绝对值均值，标准差使用总体标准差。
