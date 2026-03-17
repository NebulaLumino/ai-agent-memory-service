import express from 'express';
import cors from 'cors';
import { MemoryService } from './services/memory.js';
import { SessionService } from './services/session.js';
import { ContextService } from './services/context.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize services
const memoryService = new MemoryService();
const sessionService = new SessionService();
const contextService = new ContextService();

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Memory endpoints
app.post('/memory', async (req, res) => {
  try {
    const { content, type = 'episodic', metadata = {} } = req.body;
    const memory = await memoryService.remember(content, type, metadata);
    res.json(memory);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.get('/memory/:id', async (req, res) => {
  try {
    const memory = await memoryService.getMemory(req.params.id);
    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }
    res.json(memory);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.get('/memory/search', async (req, res) => {
  try {
    const { q, limit = 10, type } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Query required' });
    }
    const results = await memoryService.recall(
      String(q), 
      Number(limit), 
      type as string | undefined
    );
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.delete('/memory/:id', async (req, res) => {
  try {
    const deleted = await memoryService.forget(req.params.id);
    res.json({ success: deleted });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.get('/memory', async (req, res) => {
  try {
    const { type, limit = 50 } = req.query;
    const memories = await memoryService.listMemories(
      type as string | undefined,
      Number(limit)
    );
    res.json(memories);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.post('/memory/consolidate', async (req, res) => {
  try {
    const { sessionId, maxItems = 10 } = req.body;
    const summary = await memoryService.consolidate(sessionId, maxItems);
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

// Context endpoints
app.get('/context', async (req, res) => {
  try {
    const { sessionId } = req.query;
    const context = await contextService.getContext(sessionId as string);
    res.json({ context });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.post('/context', async (req, res) => {
  try {
    const { sessionId, context } = req.body;
    await contextService.setContext(sessionId, context);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.post('/context/add', async (req, res) => {
  try {
    const { sessionId, text } = req.body;
    await contextService.addToContext(sessionId, text);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

// Session endpoints
app.post('/session', async (req, res) => {
  try {
    const { agentId } = req.body;
    const session = await sessionService.create(agentId);
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.get('/session/:id', async (req, res) => {
  try {
    const session = await sessionService.get(req.params.id);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.delete('/session/:id', async (req, res) => {
  try {
    await sessionService.end(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.listen(PORT, () => {
  console.log(`🧠 AI Agent Memory Service running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   API Docs: http://localhost:${PORT}/api`);
});

export default app;
