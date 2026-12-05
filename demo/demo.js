/**
 * LuminaMD Interactive Demo Workbench Script
 */

import LuminaMD from '../src/index.js';

const htmlRoot = document.documentElement;
const body = document.body;
const editorEl = document.getElementById('mdEditor');
const editorMetaEl = document.getElementById('editorMeta');
const previewEl = document.getElementById('mdPreview');
const previewScrollEl = document.getElementById('previewScroll');
const tocEl = document.getElementById('tocContainer');
const themeToggleBtn = document.getElementById('themeToggle');
const themeIconSun = document.getElementById('themeIconSun');
const themeIconMoon = document.getElementById('themeIconMoon');
const exportDropdown = document.getElementById('exportDropdown');
const exportMenuBtn = document.getElementById('exportMenuBtn');
const toastEl = document.getElementById('wbToast');

// Stream controls
const streamStartBtn = document.getElementById('streamStartBtn');
const streamPauseBtn = document.getElementById('streamPauseBtn');
const streamSpeedEl = document.getElementById('streamSpeed');
const statStatusEl = document.getElementById('statStatus');
const statBlocksEl = document.getElementById('statBlocks');
const statCharsEl = document.getElementById('statChars');

let currentSource = '';
let currentMode = 'reader';
let streamTimer = 0;
let streamPaused = false;
let streamCursor = 0;
let streamInstance = null;
let renderDebounce = 0;

const engine = new LuminaMD({
  theme: 'light',
  cjkSpacing: true,
  taskProgress: true,
  headingAnchors: true,
  autoCollapseLines: 22,
});

const tocController = engine.mountToc(tocEl, previewEl, {
  scrollContainer: previewScrollEl,
  maxDepth: 3,
  title: '本页目录',
});

let toastTimer = 0;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
}

async function renderFull(markdown) {
  currentSource = markdown;
  editorMetaEl.textContent = `${markdown.length.toLocaleString()} 字符 · ${markdown.split('\n').length} 行`;
  const result = await engine.mount(previewEl, markdown);
  tocController.update(result.headings);
}

// ==================== Mode Switching ====================

function stopStreamSimulation() {
  if (streamTimer) {
    clearInterval(streamTimer);
    streamTimer = 0;
  }
  streamPaused = false;
  streamPauseBtn.disabled = true;
  streamPauseBtn.textContent = '暂停';
}

async function setMode(mode) {
  if (mode === currentMode) return;
  stopStreamSimulation();
  currentMode = mode;
  body.setAttribute('data-mode', mode);

  document.querySelectorAll('[data-set-mode]').forEach((btn) => {
    const active = btn.getAttribute('data-set-mode') === mode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if (mode === 'stream') {
    startStreamSimulation();
  } else {
    await renderFull(editorEl.value || currentSource);
  }
}

document.querySelectorAll('[data-set-mode]').forEach((btn) => {
  btn.addEventListener('click', () => setMode(btn.getAttribute('data-set-mode')));
});

// ==================== AI Streaming Simulation ====================

function getStreamParams() {
  const speed = streamSpeedEl.value;
  if (speed === 'fast') return { chunkSize: 18, intervalMs: 18 };
  if (speed === 'slow') return { chunkSize: 3, intervalMs: 36 };
  return { chunkSize: 9, intervalMs: 24 };
}

function startStreamSimulation() {
  stopStreamSimulation();
  const fullText = editorEl.value || currentSource;
  streamCursor = 0;
  streamPaused = false;

  streamInstance = engine.createStream(previewEl, {
    showCaret: true,
    autoScroll: true,
    scrollContainer: previewScrollEl,
    onUpdate({ headings, blockCount }) {
      statBlocksEl.textContent = String(blockCount);
      tocController.update(headings);
    },
    onFinish() {
      statStatusEl.textContent = '流式输出完成 ✓';
      streamPauseBtn.disabled = true;
      streamStartBtn.textContent = '重新演示流式';
    },
  });

  streamInstance.reset();
  previewScrollEl.scrollTop = 0;
  statStatusEl.textContent = '正在流式推送…';
  statCharsEl.textContent = '0';
  statBlocksEl.textContent = '0';
  streamStartBtn.textContent = '重新开始';
  streamPauseBtn.disabled = false;

  const step = () => {
    if (streamPaused) return;
    const { chunkSize } = getStreamParams();
    const nextChunk = fullText.slice(streamCursor, streamCursor + chunkSize);
    if (!nextChunk) {
      clearInterval(streamTimer);
      streamTimer = 0;
      streamInstance.finish();
      return;
    }
    streamCursor += nextChunk.length;
    statCharsEl.textContent = streamCursor.toLocaleString();
    streamInstance.append(nextChunk);
  };

  const { intervalMs } = getStreamParams();
  streamTimer = setInterval(step, intervalMs);
}

streamStartBtn.addEventListener('click', startStreamSimulation);

streamPauseBtn.addEventListener('click', () => {
  if (!streamTimer) return;
  streamPaused = !streamPaused;
  streamPauseBtn.textContent = streamPaused ? '继续' : '暂停';
  statStatusEl.textContent = streamPaused ? '已暂停' : '正在流式推送…';
});

streamSpeedEl.addEventListener('change', () => {
  if (streamTimer && !streamPaused) {
    // Re-bind interval with new speed seamlessly
    clearInterval(streamTimer);
    const fullText = editorEl.value || currentSource;
    const { intervalMs } = getStreamParams();
    streamTimer = setInterval(() => {
      if (streamPaused) return;
      const { chunkSize } = getStreamParams();
      const nextChunk = fullText.slice(streamCursor, streamCursor + chunkSize);
      if (!nextChunk) {
        clearInterval(streamTimer);
        streamTimer = 0;
        streamInstance.finish();
        return;
      }
      streamCursor += nextChunk.length;
      statCharsEl.textContent = streamCursor.toLocaleString();
      streamInstance.append(nextChunk);
    }, intervalMs);
  }
});

// ==================== Live Split Editor ====================

editorEl.addEventListener('input', () => {
  clearTimeout(renderDebounce);
  const val = editorEl.value;
  editorMetaEl.textContent = `${val.length.toLocaleString()} 字符 · ${val.split('\n').length} 行`;
  renderDebounce = setTimeout(() => {
    if (currentMode !== 'stream') {
      renderFull(val);
    }
  }, 120);
});

// ==================== Theme Toggle ====================

async function toggleTheme() {
  const next = engine.getTheme() === 'dark' ? 'light' : 'dark';
  htmlRoot.setAttribute('data-lmd-theme', next);
  themeIconSun.style.display = next === 'light' ? '' : 'none';
  themeIconMoon.style.display = next === 'dark' ? '' : 'none';
  await engine.setTheme(next, previewEl);
  showToast(next === 'dark' ? '已切换至 Linear 暗黑主题' : '已切换至 Craft 极简白主题');
}

themeToggleBtn.addEventListener('click', toggleTheme);

// ==================== Export Controls ====================

exportMenuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const open = exportDropdown.classList.toggle('is-open');
  exportMenuBtn.setAttribute('aria-expanded', String(open));
});

document.addEventListener('click', (e) => {
  if (!exportDropdown.contains(e.target)) {
    exportDropdown.classList.remove('is-open');
    exportMenuBtn.setAttribute('aria-expanded', 'false');
  }
});

document.querySelectorAll('[data-export]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const kind = btn.getAttribute('data-export');
    exportDropdown.classList.remove('is-open');
    exportMenuBtn.setAttribute('aria-expanded', 'false');

    const docTitle = previewEl.querySelector('h1')?.textContent?.trim() || 'LuminaMD Document';

    try {
      if (kind === 'html') {
        engine.exportHtml(previewEl, { title: docTitle, filename: 'luminamd-export.html' });
        showToast('已导出独立排版 HTML 文件');
      } else if (kind === 'pdf') {
        showToast('正在准备打印级 A4 PDF…');
        engine.exportPdf(previewEl, { title: docTitle });
      } else if (kind === 'image') {
        showToast('正在渲染 2x Retina 高清长图…');
        const res = await engine.exportImage(previewEl, {
          title: docTitle,
          filename: 'luminamd-card.png',
          framed: true,
          scale: 2,
        });
        showToast(`高清长图已导出 (${res.width}×${res.height}px)`);
      }
    } catch (err) {
      console.error(err);
      showToast('导出失败，请查看控制台日志');
    }
  });
});

// Keyboard shortcut Cmd/Ctrl + K cycles mode quickly
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const order = ['reader', 'split', 'stream'];
    const next = order[(order.indexOf(currentMode) + 1) % order.length];
    setMode(next);
  }
});

// ==================== Bootstrap Showcase ====================

async function init() {
  try {
    const res = await fetch('./showcase.md');
    const md = await res.text();
    editorEl.value = md;
    await renderFull(md);
  } catch (err) {
    const fallback = '# LuminaMD\n\n未能加载 `showcase.md`，请通过本地 HTTP 服务打开 `demo/index.html`。';
    editorEl.value = fallback;
    await renderFull(fallback);
    console.error(err);
  }
}

init();
