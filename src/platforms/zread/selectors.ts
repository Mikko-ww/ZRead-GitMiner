export const ZREAD_SELECTORS = {
  title: 'h1.project-title, h1[class*="title"]',
  description: '.project-description, [class*="description"]',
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
