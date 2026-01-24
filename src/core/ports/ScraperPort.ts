/**
 * ScraperPort.ts
 * 
 * 爬虫接口 - 定义网页抓取契约
 * 
 * 主要职责：
 * - 定义爬取操作的输入输出
 * - 标准化爬取结果的数据结构
 * - 支持多种爬虫实现（Crawlee、GitHub API 等）
 * 
 * 设计说明：
 * - 这是一个端口（Port），核心层通过此接口与爬虫交互
 * - 不同的爬虫实现（适配器）可以互换
 * - 返回的数据结构与具体爬虫技术无关
 */

/**
 * 爬虫接口
 */
export interface ScraperPort {
  /**
   * 爬取 GitHub 项目信息
   * 
   * @param githubUrl - GitHub 项目 URL
   * @returns 爬取的数据
   */
  scrape(githubUrl: string): Promise<ScrapedData>;
}

/**
 * 爬取数据结构
 * 
 * 标准化的爬取结果，与具体爬虫实现无关
 */
export interface ScrapedData {
  /** 项目标题 */
  title: string;
  
  /** 项目描述 */
  description: string;
  
  /** 项目摘要（可选） */
  summary?: string;
  
  /** 原始 HTML */
  rawHtml: string;
  
  /** 主要内容区域的 HTML（用于 Markdown 转换） */
  contentHtml?: string;
  
  /** 项目元数据 */
  metadata: {
    /** 星标数 */
    stars?: number;
    
    /** Fork 数 */
    forks?: number;
    
    /** 主要编程语言 */
    language?: string;
    
    /** 项目标签 */
    topics?: string[];
    
    /** 许可证类型 */
    license?: string;
  };
}
