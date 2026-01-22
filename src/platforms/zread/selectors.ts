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

export function buildZreadUrl(githubUrl: string): string {
  const match = githubUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
  if (!match) {
    throw new Error(`Invalid GitHub URL: ${githubUrl}`);
  }
  const [, owner, repo] = match;
  return `https://zread.ai/${owner}/${repo}`;
}
