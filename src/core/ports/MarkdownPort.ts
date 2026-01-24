/**
 * MarkdownPort.ts
 * 
 * Markdown 处理接口 - 定义 HTML 到 Markdown 转换契约
 * 
 * 主要职责：
 * - 定义 HTML 到 Markdown 的转换操作
 * - 支持 Markdown 标准化处理
 * 
 * 设计说明：
 * - 这是一个端口（Port），核心层通过此接口处理 Markdown
 * - 支持不同的 Markdown 处理器（Turndown、Remark 等）
 * - 标准化确保输出格式一致性
 */

/**
 * Markdown 处理接口
 */
export interface MarkdownPort {
  /**
   * 将 HTML 转换为 Markdown
   * 
   * @param html - HTML 字符串
   * @returns Markdown 字符串
   */
  htmlToMarkdown(html: string): Promise<string>;
  
  /**
   * 标准化 Markdown 格式
   * 
   * @param markdown - 原始 Markdown
   * @returns 标准化后的 Markdown
   */
  standardize(markdown: string): Promise<string>;
}
