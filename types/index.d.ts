export type LuminaTheme = 'light' | 'dark';

export interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

export interface HeadingTreeNode extends HeadingItem {
  children: HeadingTreeNode[];
}

export interface FootnoteItem {
  id: string;
  index: number;
  raw: string;
}

export interface ParseResult {
  html: string;
  headings: HeadingItem[];
  footnotes: FootnoteItem[];
}

export interface MountResult extends ParseResult {
  destroy: () => void;
}

export interface PluginLoaderOptions {
  autoLoad?: boolean;
  jsUrl?: string;
  cssUrl?: string;
}

export interface LuminaMDOptions {
  theme?: LuminaTheme;
  cjkSpacing?: boolean;
  taskProgress?: boolean;
  headingAnchors?: boolean;
  autoCollapseLines?: number;
  allowSafeHtml?: boolean;
  externalLinkTarget?: string;
  interactiveCheckboxes?: boolean;
  highlight?: ((code: string, lang: string) => string) | null;
  katex?: PluginLoaderOptions;
  mermaid?: PluginLoaderOptions;
  katexInstance?: unknown;
  mermaidInstance?: unknown;
}

export interface StreamUpdateInfo {
  headings: HeadingItem[];
  blockCount: number;
  isStreaming: boolean;
}

export interface StreamOptions {
  showCaret?: boolean;
  autoScroll?: boolean;
  scrollContainer?: HTMLElement | null;
  onUpdate?: (info: StreamUpdateInfo) => void;
  onFinish?: (fullMarkdown: string) => void;
}

export interface TocMountOptions {
  scrollContainer?: HTMLElement | Window;
  minDepth?: number;
  maxDepth?: number;
  title?: string;
}

export interface TocController {
  update: (headings: HeadingItem[]) => void;
  refresh: () => void;
  destroy: () => void;
}

export interface HtmlExportOptions {
  title?: string;
  theme?: LuminaTheme;
  filename?: string;
  download?: boolean;
  maxWidth?: number;
  stripControls?: boolean;
  expandAll?: boolean;
}

export interface PdfExportOptions {
  title?: string;
}

export interface ImageExportOptions {
  title?: string;
  theme?: LuminaTheme;
  filename?: string;
  download?: boolean;
  width?: number;
  padding?: number;
  framed?: boolean;
  scale?: number;
  watermark?: string;
}

export interface ImageExportResult {
  blob: Blob;
  width: number;
  height: number;
  scale: number;
}

export declare class StreamRenderer {
  constructor(engine: LuminaMD, container: HTMLElement, options?: StreamOptions);
  reset(): void;
  append(chunk: string): void;
  setText(fullText: string, streaming?: boolean): void;
  finish(): Promise<void>;
}

export declare class LuminaMD {
  options: Required<LuminaMDOptions>;
  constructor(options?: LuminaMDOptions);
  useKaTeX(katex: unknown): this;
  useMermaid(mermaid: unknown): this;
  getTheme(): LuminaTheme;
  setTheme(theme: LuminaTheme, container?: HTMLElement | null): Promise<LuminaTheme>;
  render(markdown: string): ParseResult;
  mount(container: HTMLElement, markdown: string): Promise<MountResult>;
  createStream(container: HTMLElement, options?: StreamOptions): StreamRenderer;
  extractToc(markdown: string): { flat: HeadingItem[]; tree: HeadingTreeNode[] };
  mountToc(tocContainer: HTMLElement, contentContainer: HTMLElement, options?: TocMountOptions): TocController;
  exportHtml(container: HTMLElement, options?: HtmlExportOptions): string;
  exportPdf(container: HTMLElement, options?: PdfExportOptions): void;
  exportImage(container: HTMLElement, options?: ImageExportOptions): Promise<ImageExportResult>;
}

export declare function parseMarkdown(markdown?: string, options?: LuminaMDOptions): ParseResult;
export declare function healIncompleteMarkdown(raw?: string): string;
export declare function splitTopLevelBlocks(source?: string): string[];
export declare function extractHeadings(markdown?: string): HeadingItem[];
export declare function buildTocTree(headings?: HeadingItem[]): HeadingTreeNode[];
export declare function mountToc(
  tocContainer: HTMLElement,
  contentContainer: HTMLElement,
  options?: TocMountOptions
): TocController;
export declare function exportToHtml(container: HTMLElement, options?: HtmlExportOptions): string;
export declare function exportToPdf(container: HTMLElement, options?: PdfExportOptions): void;
export declare function exportToImage(container: HTMLElement, options?: ImageExportOptions): Promise<ImageExportResult>;

export default LuminaMD;
