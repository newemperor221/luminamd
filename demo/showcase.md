# LuminaMD 现代科技文档渲染引擎 ::badge[v1.0 Stable]{type=accent} ::badge[Zero-Flicker]{type=success}

**LuminaMD** 是一款面向现代 Web 应用、技术文档站与 AI 对话场景打造的轻量级 Markdown 渲染引擎[^architecture]。在排版哲学上融合了 *Stripe Docs*、*Linear* 与 *Craft* 的视觉语言——强调==呼吸感、清晰的视觉层级与细腻的微交互==，同时内置++中英文混排光学间距++优化，确保每一行文字都拥有印刷级的阅读体验[^cjk]。

按 [[⌘]] + [[K]] 或点击右上角工具栏，即可随时切换 **沉浸阅读**、**分栏实时编辑** 与 **AI 流式输出仿真** 模式，并一键导出为独立 HTML、打印级 PDF 或 2x Retina 高清长图。

> [!TIP] 极速上手提示
> 悬停或点击文中的脚注角标（例如上方的 `[1]`、`[2]`）可呼出毛玻璃悬浮预览卡片；点击任意图片或 Mermaid 图表右上角的放大按钮，即可进入全屏灯箱检视细节。

---

## 快速集成与同步选项卡

下面两个选项卡共享 `group="install"` 同步键：切换任意一个面板的包管理器，页面中同组选项卡会自动联动切换。

::::tabs{group="install"}
@tab pnpm
```bash title="terminal"
pnpm add luminamd
```
@tab npm
```bash title="terminal"
npm install luminamd
```
@tab Browser ESM
```html title="index.html"
<link rel="stylesheet" href="./src/styles/lumina-md.css" />
<script type="module">
  import LuminaMD from './src/index.js';
  const engine = new LuminaMD({ theme: 'light' });
  await engine.mount(document.querySelector('#doc'), '# Hello LuminaMD');
</script>
```
::::

::::tabs{group="install"}
@tab pnpm
```ts title="app.ts" {3,6-8}
import LuminaMD from 'luminamd';
import 'luminamd/styles';

const md = new LuminaMD({
  theme: 'dark', // [!code ++]
  cjkSpacing: true,
  taskProgress: true,
  autoCollapseLines: 22,
});

await md.mount(document.getElementById('preview')!, markdownSource);
```
@tab npm
```ts title="app.ts" {4,7}
import LuminaMD from 'luminamd';
import 'luminamd/styles';

const md = new LuminaMD({ theme: 'light', cjkSpacing: true });
const { html, headings } = md.render(markdownSource);
// 同步渲染天然支持 SSR 与静态站点生成
document.getElementById('preview')!.innerHTML = html;
```
@tab Browser ESM
```js title="main.js"
import LuminaMD from './src/index.js';

const engine = new LuminaMD({ theme: 'light' });
const stream = engine.createStream(document.querySelector('#ai-reply'), {
  showCaret: true,
  autoScroll: true,
});

for await (const chunk of llmResponseStream) {
  stream.append(chunk);
}
await stream.finish();
```
::::

---

## 极致代码块与 Diff 对比

代码块原生支持 **语言识别指示点、文件名徽章、行号、指定行高亮、Diff 增删标记、自动换行切换、一键复制与超长代码自动折叠**。

```ts title="src/core/reconciler.ts" {4,9-11}
export interface StreamPatchResult {
  reusedBlocks: number;
  updatedBlocks: number;
}

export function reconcileStreamBlocks(prevHashes: string[], nextBlocks: string[]): StreamPatchResult {
  let reused = 0;
  let updated = 0;

  // 旧方案：每次 token 到来都全量重绘 innerHTML // [!code --]
  // 新方案：仅对尾部活跃块执行增量 Patch，已完成块 100% DOM 零重建 // [!code ++]
  for (let i = 0; i < nextBlocks.length; i++) {
    const isTail = i === nextBlocks.length - 1;
    const hash = fastHash(`${i}:${nextBlocks[i]}`);
    if (!isTail && prevHashes[i] === hash) {
      reused += 1;
      continue;
    }
    updated += 1;
  }

  return { reusedBlocks: reused, updatedBlocks: updated };
}
```

:::details 点击展开超过 22 行的长代码自动折叠演示
```python title="pipeline/metrics_evaluator.py"
from dataclasses import dataclass
from typing import Iterable, List
import math

@dataclass
class RenderSample:
    block_count: int
    parse_ms: float
    dom_mutations: int

class PerformanceBenchmark:
    """衡量流式 Markdown 引擎在高频 Token 推送下的稳定性与帧率。"""

    def __init__(self, target_fps: int = 60) -> None:
        self.frame_budget_ms = 1000.0 / target_fps
        self.samples: List[RenderSample] = []

    def record(self, sample: RenderSample) -> None:
        self.samples.append(sample)

    def p95_latency(self) -> float:
        if not self.samples:
            return 0.0
        ordered = sorted(s.parse_ms for s in self.samples)
        idx = min(len(ordered) - 1, math.ceil(len(ordered) * 0.95) - 1)
        return round(ordered[idx], 3)

    def report(self) -> dict:
        total = len(self.samples)
        jank_frames = sum(1 for s in self.samples if s.parse_ms > self.frame_budget_ms)
        return {
            "frames": total,
            "p95_ms": self.p95_latency(),
            "smooth_ratio": f"{(1 - jank_frames / max(total, 1)) * 100:.2f}%",
        }
```
:::

---

## 数学公式与 KaTeX 渲染

行内公式与正文自然融合：例如 Transformer 中的缩放点积注意力复杂度为 $O(n^2 \cdot d)$，欧拉恒等式 $e^{i\pi} + 1 = 0$，以及能量方程 $E = mc^2$（同时完整保留货币文本如 $19.99 与 $299，不会被误判为公式）。

块级公式居中优雅呈现，悬停右上角即可一键复制原始 LaTeX 源码：

$$
\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{Q K^{\top}}{\sqrt{d_k}}\right) V
$$

$$
\mathcal{L}(\theta) = -\frac{1}{N} \sum_{i=1}^{N} \log P_{\theta}\!\left(y_i \mid x_i, y_{<i}\right) + \lambda \|\theta\|_2^2
$$

---

## Mermaid 架构图与时序图

Mermaid 图表自动随 **亮色 / 暗色主题** 实时切换配色，并在 **AI 流式输出** 期间呈现平滑骨架屏，绝不出现半截语法报错闪烁。你可以点击卡片右上角切换「源码 / 图表」、全屏放大或直接下载矢量 SVG。

```mermaid title="LuminaMD 增量渲染管线"
flowchart LR
  A[Markdown / AI Token 流] --> B{流式容错修复器}
  B --> C[顶层逻辑块切片]
  C --> D{FNV-1a 块哈希比对}
  D -->|已完成块命中缓存| E[零 DOM 变更复用]
  D -->|活跃尾部块更新| F[语法解析 + 局部 Patch]
  F --> G[懒加载 KaTeX / Mermaid 增强]
  E --> H[60fps 丝滑视图]
  G --> H
```

```mermaid title="AI 流式会话交互时序"
sequenceDiagram
  participant User as 用户端
  participant Stream as StreamRenderer
  participant Cache as Block Hash Cache
  participant Visual as KaTeX / Mermaid

  User->>Stream: append(tokenChunk)
  Stream->>Stream: healIncompleteMarkdown()
  Stream->>Cache: diff(topLevelBlocks)
  Cache-->>Stream: 仅尾部活跃块需更新
  Stream->>Visual: 仅对新完成块执行增强渲染
  Visual-->>User: 零闪烁 60fps 视觉输出
```

---

## 提示块、对比表格与任务进度

> [!IMPORTANT] 零依赖内核设计
> 核心解析器、语法高亮、流式增量引擎、TOC 控制器与导出模块全部以原生 ESM 实现，零打包依赖即可直接运行于浏览器；重型渲染器（KaTeX、Mermaid）按需懒加载或支持手动依赖注入。

> [!WARNING] 流式场景注意事项
> 在接入大模型 SSE 输出时，建议开启 `StreamRenderer` 的 `showCaret: true` 选项，并在流结束时务必调用 `await stream.finish()` 以释放流式光标并完成最终图表渲染。

| 能力维度 | 传统 Markdown 渲染器 | LuminaMD 引擎 | 状态 |
| :--- | :---: | :---: | :---: |
| **中英文混排间距** | 需手动加空格 | 内置光学微间距自动处理 | ::badge[内置]{type=success} |
| **AI 流式输出体验** | 全量 `innerHTML` 易闪烁 | 块级哈希缓存 + 语法自动闭合 | ::badge[60fps]{type=accent} |
| **代码块交互体验** | 仅基础高亮 | 行号 / Diff / 高亮行 / 换行 / 折叠 / 复制 | ::badge[全功能]{type=info} |
| **扩展容器语法** | 需拼装 5+ 插件 | 原生 Tabs / Details / Callout / 进度条 | ::badge[开箱即用]{type=success} |
| **高品质导出** | 无内置支持 | 独立 HTML / 打印 PDF / 2x Retina 长图 | ::badge[零服务端]{type=accent} |

### 版本里程碑与可交互清单

点击下方任意复选框，顶部的 **任务完成进度条** 将实时联动更新：

- [x] 现代科技文档排版系统（Light / Dark 双主题 CSS 变量体系）
- [x] 完整 GFM 语法 + 扩展语法（Tabs、Details、Callout、脚注弹窗、荧光高亮）
- [x] 零闪烁 AI 流式增量渲染器与未闭合语法容错修复
- [x] KaTeX 数学公式与 Mermaid 图表主题自适应集成
- [x] 独立 HTML、打印级 PDF 与 2x Retina 长图导出能力
- [ ] 支持自定义插件生态市场与更多杂志风主题扩展

::progress[94%]{label="LuminaMD v1.0 核心引擎综合完成度" type="success"}

---

## 图文排布与灯箱预览

下方内嵌了一张矢量架构卡片图（点击即可呼出全屏毛玻璃灯箱，再次点击图片可 1.45× 缩放查看细节）：

![LuminaMD 分层架构总览 — 点击放大查看详情](./architecture.svg)

[^architecture]: LuminaMD 采用模块化 ES Module 架构，解析内核与样式系统完全解耦，可轻松集成到 React、Vue、Next.js、Astro 或原生 HTML 页面中。
[^cjk]: 中英文光学间距仅作用于纯文本节点，自动跳过行内代码、URL 链接与数学公式，避免破坏代码与符号完整性。
