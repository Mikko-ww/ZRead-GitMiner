/**
 * turndown-plugin-gfm.d.ts
 * 
 * Turndown GFM 插件类型定义
 * 
 * 为 @joplin/turndown-plugin-gfm 提供 TypeScript 类型支持
 */

declare module '@joplin/turndown-plugin-gfm' {
  import TurndownService from 'turndown';
  
  /** GFM 完整插件（包含表格、删除线等） */
  export const gfm: TurndownService.Plugin;
  
  /** 表格插件 */
  export const tables: TurndownService.Plugin;
  
  /** 删除线插件 */
  export const strikethrough: TurndownService.Plugin;
}
