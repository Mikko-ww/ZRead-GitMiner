export interface ScraperPort {
  scrape(githubUrl: string): Promise<ScrapedData>;
}

export interface ScrapedData {
  title: string;
  description: string;
  summary?: string;
  rawHtml: string;
  contentHtml?: string; // Main content area HTML (for Markdown conversion)
  metadata: {
    stars?: number;
    forks?: number;
    language?: string;
    topics?: string[];
    license?: string;
  };
}
