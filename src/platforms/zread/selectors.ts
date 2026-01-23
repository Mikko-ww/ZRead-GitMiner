/**
 * selectors.ts
 * 
 * zread.ai 页面选择器定义
 * 
 * 主要职责：
 * - 定义 CSS 选择器用于提取页面内容
 * - 提供多个备选选择器以应对页面结构变化
 * - 构建 zread.ai URL
 * 
 * 设计说明：
 * - 选择器按优先级排列（从最具体到最通用）
 * - 支持 meta 标签作为备选数据源
 * - 选择器数组提供容错能力
 */

/**
 * zread.ai 页面选择器配置
 */
export const ZREAD_SELECTORS = {
  title: [
    'h1',
    'h1.project-title',
    'h1[class*="title"]',
    'h1[class*="name"]',
    'h1[class*="repo"]',
    '[class*="project-title"]',
    '[class*="repo-title"]',
    '[class*="repository-name"]',
    'meta[property="og:title"]',
    'title',
  ],
  description: [
    '.project-description',
    '[class*="description"]',
    'meta[property="og:description"]',
    'meta[name="description"]',
    'p[class*="description"]',
  ],
  content: 'main, article, .content, [role="main"]',
  metadata: {
    stars: '[class*="star"], [aria-label*="star"]',
    forks: '[class*="fork"], [aria-label*="fork"]',
    language: '[class*="language"]',
    topics: '[class*="topic"], [class*="tag"]',
    license: '[class*="license"]',
  },
} as const;

/**
 * 构建 zread.ai URL
 * 
 * 从 GitHub URL 提取 owner 和 repo，构建对应的 zread.ai URL
 * 
 * @param githubUrl - GitHub 项目 URL
 * @returns zread.ai URL
 * @throws {Error} 当 GitHub URL 格式无效时
 * 
 * @example
 * buildZreadUrl('https://github.com/facebook/react')
 * // 返回: 'https://zread.ai/facebook/react'
 */
export function buildZreadUrl(githubUrl: string): string {
  const match = githubUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
  if (!match) {
    throw new Error(`Invalid GitHub URL: ${githubUrl}`);
  }
  const [, owner, repo] = match;
  return `https://zread.ai/${owner}/${repo}`;
}
