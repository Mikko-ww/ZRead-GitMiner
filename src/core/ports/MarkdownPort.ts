export interface MarkdownPort {
  htmlToMarkdown(html: string): Promise<string>;
  standardize(markdown: string): Promise<string>;
}
