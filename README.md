# LuminaMD

一款轻量级、零核心依赖的现代科技文档风 Markdown 前端渲染引擎（Stripe / Linear / Craft 视觉语言），专为技术文档、博客与 AI 流式对话场景设计。

## 核心特性

- **现代科技文档视觉系统**：内置 Craft/Stripe 极简白与 Linear 深邃暗黑双主题（完整 `--lmd-*` CSS 变量体系），支持中英文混排光学间距优化。
- **富媒体核心套件**：
  - **极致代码块**：语言色点、文件名徽章、行号、指定行高亮 (`{2,5-7}`)、Diff 增删 (`// [!code ++]` / `// [!code --]`)、自动换行、超长折叠、一键复制。
  - **KaTeX 数学公式**：行内 `$...$` 与块级 `$$...$$`，悬停一键复制 LaTeX 源码，智能排除 `$19.99` 等货币文本。
  - **Mermaid 图表**：随亮暗主题自动切换配色，支持「图表 / 源码」切换、全屏灯箱放大、SVG 矢量下载与流式骨架屏。
  - **Callout / GitHub Alerts**：支持 `> [!NOTE|TIP|IMPORTANT|WARNING|CAUTION]` 与 `:::info|tip|warning|danger|success` 容器。
  - **ScrollSpy 目录大纲与图片灯箱**：自动生成中文友好锚点与滑动指示器目录；独立图片自动升级为带图注 `<figure>` 并支持灯箱缩放。
- **零闪烁 AI 流式渲染 (`StreamRenderer`)**：
  - 顶层块级 FNV-1a 哈希缓存，已完成块 100% DOM 零重建（Mermaid、KaTeX、折叠状态与代码滚动位置绝不闪烁）。
  - 流式未闭合语法自愈（自动闭合未完成代码块、公式、容器、粗体/高亮/行内代码与不完整链接）。
- **进阶扩展语法**：
  - 同步选项卡 `::::tabs{group="pkg"}` + `@tab` / `===`
  - 动画折叠卡片 `:::details 标题` / `:::details[open]`
  - 脚注悬浮预览弹窗 `[^1]`
  - `==荧光高亮==`、`++下划线++`、`^上标^`、`~下标~`、`[[⌘]]` 按键帽、`::badge[Label]{type=success}`、`::progress[85%]{label="进度"}` 以及 GFM 任务清单自动完成率进度条。
- **高品质导出（零服务端）**：
  - `exportHtml()` — 单文件独立排版 HTML
  - `exportPdf()` — A4 打印级 PDF（自动防分页截断）
  - `exportImage()` — 2x Retina 高清长图（带 Craft/Linear 卡片外框）

## 快速开始

### 1. 基础渲染与挂载

```js
import LuminaMD from './src/index.js';
import './src/styles/lumina-md.css';

const engine = new LuminaMD({
  theme: 'light', // 'light' | 'dark'
  cjkSpacing: true,
  taskProgress: true,
  autoCollapseLines: 22,
});

const { headings } = await engine.mount(document.querySelector('#content'), markdown);

// 挂载联动目录大纲
const toc = engine.mountToc(document.querySelector('#toc'), document.querySelector('#content'));
toc.update(headings);
```

### 2. AI 流式增量渲染

```js
const stream = engine.createStream(document.querySelector('#ai-answer'), {
  showCaret: true,
  autoScroll: true,
  onUpdate({ headings, blockCount }) {
    toc.update(headings);
  },
});

for await (const token of sseStream) {
  stream.append(token);
}
await stream.finish();
```

### 3. 手动注入 KaTeX / Mermaid（离线或打包场景）

```js
import katex from 'katex';
import mermaid from 'mermaid';

engine.useKaTeX(katex).useMermaid(mermaid);
```

### 4. 一键导出

```js
engine.exportHtml(container, { title: '架构文档', filename: 'doc.html' });
engine.exportPdf(container, { title: '架构文档' });
await engine.exportImage(container, { title: '架构文档', filename: 'card.png', scale: 2 });
```

## 本地体验与服务器部署

### 本地预览

在项目根目录运行任意静态服务器即可预览 `demo/index.html`：

```bash
python -m http.server 4173
# 访问 http://localhost:4173/ （自动跳转至 /demo/）
```

### Podman / Docker 一键部署

仓库根目录已内置 [Dockerfile](./Dockerfile)（已使用完整镜像名 `docker.io/library/nginx:alpine`，兼容无 Root Podman）与 [nginx.conf](./nginx.conf)：

```bash
# Podman（推荐 rootless 映射非特权端口，例如 8080 -> 80）
podman build -t luminamd .
podman run -d --name luminamd -p 8080:80 --restart=always luminamd

# Docker
docker build -t luminamd .
docker run -d --name luminamd -p 8080:80 --restart always luminamd
```

### Nginx 静态部署

将仓库内容放到静态目录（如 `/var/www/luminamd`），参考根目录 `nginx.conf` 配置即可，访问 `/` 会自动跳转至 `/demo/`，单元测试页位于 `/tests/test.html`。

