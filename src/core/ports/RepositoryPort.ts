import type { ProjectOverview } from '../entities/ProjectOverview.js';

export interface ProjectRepository {
  save(project: ProjectOverview): Promise<void>;
  findById(id: string): Promise<ProjectOverview | null>;
  findByGithubUrl(url: string): Promise<ProjectOverview | null>;
  findByChecksum(checksum: string): Promise<ProjectOverview | null>;
  list(options: ListOptions): Promise<ProjectOverview[]>;
  delete(id: string): Promise<void>;
}

export interface ListOptions {
  limit?: number;
  offset?: number;
  orderBy?: 'scrapedAt' | 'updatedAt';
  order?: 'asc' | 'desc';
}
