import { v4 as uuid } from 'uuid';

export interface Session {
  id: string;
  agentId: string;
  createdAt: Date;
  lastActive: Date;
  summary?: string;
}

const sessions: Map<string, Session> = new Map();

export class SessionService {
  
  async create(agentId: string): Promise<Session> {
    const session: Session = {
      id: uuid(),
      agentId,
      createdAt: new Date(),
      lastActive: new Date()
    };
    
    sessions.set(session.id, session);
    console.log(`📄 Created session ${session.id} for agent ${agentId}`);
    
    return session;
  }
  
  async get(id: string): Promise<Session | null> {
    const session = sessions.get(id);
    if (session) {
      session.lastActive = new Date();
    }
    return session ?? null;
  }
  
  async end(id: string): Promise<void> {
    const session = sessions.get(id);
    if (session) {
      console.log(`👋 Ended session ${id}`);
      sessions.delete(id);
    }
  }
  
  async updateSummary(id: string, summary: string): Promise<void> {
    const session = sessions.get(id);
    if (session) {
      session.summary = summary;
      console.log(`📝 Updated summary for session ${id}`);
    }
  }
  
  async list(agentId?: string, limit: number = 10): Promise<Session[]> {
    let results = Array.from(sessions.values());
    
    if (agentId) {
      results = results.filter(s => s.agentId === agentId);
    }
    
    return results
      .sort((a, b) => 
        new Date(b.lastActive).getTime() - 
        new Date(a.lastActive).getTime()
      )
      .slice(0, limit);
  }
}
