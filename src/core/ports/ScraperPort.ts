export interface ScraperPort {
  scrape(githubUrl: string): Promise<ScrapedData>;
}

export interface ScrapedData {
  title: string;
  description: string;
  rawHtml: string;
  metadata: {
    stars?: number;
    forks?: number;
    language?: string;
    topics?: string[];
    license?: string;
  };
}
