export interface ProjectOverview {
  id: string; // nanoid
  githubUrl: string; // Original GitHub URL
  zreadUrl: string; // zread.ai URL
  title: string;
  description: string;
  summary?: string;
  rawHtml: string; // Original scraped HTML
  markdown: string; // Standardized markdown
  contentChecksum: string; // SHA-256 of rawHtml
  metadata: ProjectMetadata;
  scrapedAt: Date;
  updatedAt: Date;
}

export interface ProjectMetadata {
  stars?: number;
  forks?: number;
  language?: string;
  topics?: string[];
  license?: string;
  lastCommit?: string;
}
