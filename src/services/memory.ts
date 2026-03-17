import { v4 as uuid } from 'uuid';

export type MemoryType = 'core' | 'episodic' | 'semantic' | 'archive';

export interface MemoryMetadata {
  importance?: number;
  tags?: string[];
  sessionId?: string;
}

export interface Memory {
  id: string;
  type: MemoryType;
  content: string;
  embedding?: number[];
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    importance: number;
    accessCount: number;
    tags: string[];
    sessionId?: string;
  };
}

// In-memory storage (replace with SQLite in production)
const memories: Map<string, Memory> = new Map();

export class MemoryService {
  
  async remember(
    content: string,
    type: MemoryType = 'episodic',
    metadata: MemoryMetadata = {}
  ): Promise<Memory> {
    const memory: Memory = {
      id: uuid(),
      type,
      content,
      metadata: {
        createdAt: new Date(),
        updatedAt: new Date(),
        importance: metadata.importance ?? 0.5,
        accessCount: 0,
        tags: metadata.tags ?? [],
        sessionId: metadata.sessionId
      }
    };
    
    memories.set(memory.id, memory);
    console.log(`📝 Stored memory [${type}]: ${content.substring(0, 50)}...`);
    
    return memory;
  }
  
  async getMemory(id: string): Promise<Memory | null> {
    const memory = memories.get(id);
    if (memory) {
      memory.metadata.accessCount++;
      memory.metadata.updatedAt = new Date();
    }
    return memory ?? null;
  }
  
  async recall(query: string, limit: number = 10, type?: string): Promise<Memory[]> {
    // Simple text search (replace with vector similarity in production)
    let results = Array.from(memories.values());
    
    if (type) {
      results = results.filter(m => m.type === type);
    }
    
    // Score by relevance (simple keyword matching)
    const queryLower = query.toLowerCase();
    results = results
      .map(m => ({
        memory: m,
        score: this.calculateRelevance(m.content, queryLower)
      }))
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(r => {
        r.memory.metadata.accessCount++;
        return r.memory;
      });
    
    console.log(`🔍 Searched "${query}" - found ${results.length} results`);
    return results;
  }
  
  private calculateRelevance(content: string, query: string): number {
    const contentLower = content.toLowerCase();
    const queryWords = query.split(/\s+/);
    let score = 0;
    
    for (const word of queryWords) {
      if (contentLower.includes(word)) {
        score += 1;
      }
    }
    
    return score / queryWords.length;
  }
  
  async forget(id: string): Promise<boolean> {
    const deleted = memories.delete(id);
    if (deleted) {
      console.log(`🗑️ Deleted memory: ${id}`);
    }
    return deleted;
  }
  
  async listMemories(type?: string, limit: number = 50): Promise<Memory[]> {
    let results = Array.from(memories.values());
    
    if (type) {
      results = results.filter(m => m.type === type);
    }
    
    return results
      .sort((a, b) => 
        new Date(b.metadata.createdAt).getTime() - 
        new Date(a.metadata.createdAt).getTime()
      )
      .slice(0, limit);
  }
  
  async consolidate(sessionId?: string, maxItems: number = 10): Promise<string> {
    // Get recent episodic memories
    let recent = Array.from(memories.values())
      .filter(m => m.type === 'episodic')
      .sort((a, b) => 
        new Date(b.metadata.createdAt).getTime() - 
        new Date(a.metadata.createdAt).getTime()
      )
      .slice(0, maxItems);
    
    if (sessionId) {
      recent = recent.filter(m => m.metadata.sessionId === sessionId);
    }
    
    // Create summary
    const summary = `Consolidated ${recent.length} memories from session ${sessionId ?? 'all'}`;
    console.log(`📋 Consolidated: ${summary}`);
    
    return summary;
  }
}
