# 纸上算法 · 数据结构开放自习室

**在线学习：** https://data-structures-open-lab.ziyanan117.chatgpt.site

**网页版与源码** | 免登录 · MIT License

面向零基础学习者的中文交互课程。由用户提供的既有 HTML 带练平台整理扩充。静态网站、无需登录、无服务器端个人数据，不包含教材或试卷扫描件。

## 开始使用
- 解压后直接打开 `dist/index.html`，或者在目录中运行 `python -m http.server 8000 --directory dist`，浏览器进入 `http://localhost:8000`。
- 四天带练 24 节；22 个算法分步演示（输入可自定义）；80 道单选练习；8 个 C 代码跟踪题；交互树画板；14 页原创复习速查。
- 随机选择题训练可选择范围、题量及限时，并将错题加入错题本。练习题非正式试题。
- 学习记录保存在浏览器 localStorage，换浏览器或设备请先导出 JSON 备份。清除网站数据会清除进度。代码跟踪不运行用户输入的程序。

## 修改与部署
`dist/index.html`：界面结构与原基础样式；`dist/enhancements.css`：新增自习室主题及响应式样式。
`dist/tree-pad.js`：画树；`dist/linear-tree.js`：线性结构及二叉树算法；`dist/sorting-search.js`：排序、查找与外排。
`dist/app.js`：原课程、题库、速查及功能；`dist/extra-quiz.js`：原创新增练习；`dist/enhancements.js`：学习总览、模拟训练、代码跟踪与自动演示。

无需构建依赖。将 dist 内容上传任意静态网站服务即可。不要公开私有教材、个人笔记、原课程资料或学校试卷扫描件。源代码和本项目原创内容使用 MIT 许可证，参考教材不属于此许可证授权范围。
章节及书页参考严蔚敏、吴伟民《数据结构（C语言版）》清华大学出版社。课程比例为参考，不代表正式考试。教材与考试材料请通过学校或授权渠道获取。

## 验证
`node tests/smoke.cjs` 测试默认输入的全部算法演示和题库字段结构。
