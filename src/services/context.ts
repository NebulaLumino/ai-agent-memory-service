// Working context for current session
const contexts: Map<string, string> = new Map();

const MAX_CONTEXT_SIZE = 4000; // ~4KB

export class ContextService {
  
  async setContext(sessionId: string, context: string): Promise<void> {
    // Truncate if too long
    const truncated = context.length > MAX_CONTEXT_SIZE 
      ? context.substring(0, MAX_CONTEXT_SIZE) + '...[truncated]'
      : context;
    
    contexts.set(sessionId, truncated);
    console.log(`📝 Updated context for session ${sessionId}`);
  }
  
  async getContext(sessionId: string): Promise<string> {
    return contexts.get(sessionId) ?? '';
  }
  
  async addToContext(sessionId: string, text: string): Promise<void> {
    const current = contexts.get(sessionId) ?? '';
    const separator = current ? '\n\n' : '';
    const newContext = current + separator + text;
    
    await this.setContext(sessionId, newContext);
  }
  
  async clearContext(sessionId: string): Promise<void> {
    contexts.delete(sessionId);
    console.log(`🗑️ Cleared context for session ${sessionId}`);
  }
  
  async getContextSize(sessionId: string): Promise<number> {
    return (contexts.get(sessionId) ?? '').length;
  }
}
