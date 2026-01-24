/**
 * VectorChunk.ts
 * 
 * 向量块实体 - RAG 系统的基本单元
 * 
 * 主要职责：
 * - 表示文本分块后的片段
 * - 存储向量嵌入用于语义搜索
 * - 维护块的元数据和上下文
 * - 支持按位置排序
 * 
 * 设计说明：
 * - 每个块包含原始文本和对应的向量嵌入
 * - metadata 保存上下文信息（标题层级、代码标记等）
 * - position 字段确保块的顺序可恢复
 */

/**
 * 向量块实体
 */
export interface VectorChunk {
  /** 块唯一标识符 */
  id: string;
  
  /** 所属项目 ID（外键） */
  projectId: string;
  
  /** 文本内容 */
  content: string;
  
  /** 向量嵌入（384 维，使用 all-MiniLM-L6-v2 模型） */
  embedding?: Float32Array | undefined;
  
  /** 块元数据 */
  metadata: ChunkMetadata;
  
  /** 块在文档中的位置（用于排序） */
  position: number;
}

/**
 * 块元数据
 * 
 * 包含块的上下文信息，用于提升检索质量
 */
export interface ChunkMetadata {
  /** Token 数量 */
  tokenCount: number;
  
  /** 层级标题（用于保持上下文） */
  headings: string[];
  
  /** 是否包含代码 */
  hasCode: boolean;
  
  /** 编程语言（如果包含代码） */
  language?: string;
}
