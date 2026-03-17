# AI Agent Memory Service

Long-term memory service for AI agents with semantic search and intelligent retrieval. Inspired by MemGPT's two-tier architecture.

## Features

- 🧠 **Multi-type Memory**: Core, Episodic, Semantic, and Archive memory
- 🔍 **Semantic Search**: Find relevant memories using keyword matching
- 📝 **Context Management**: Working context for current session
- 🔄 **Memory Consolidation**: Summarize old memories into core
- 📄 **Session Management**: Track agent sessions

## Quick Start

### Install

```bash
npm install
```

### Run Server

```bash
npm run dev
```

Server runs on `http://localhost:3000`

### Use as CLI

```bash
npm run cli -- remember "User prefers dark mode" --type core
npm run cli -- recall "preferences"
npm run cli -- context
```

## API Endpoints

### Memory

```bash
# Store memory
curl -X POST http://localhost:3000/memory \
  -H "Content-Type: application/json" \
  -d '{"content": "Important fact", "type": "core"}'

# Search memories
curl "http://localhost:3000/memory/search?q=preferences&limit=5"

# List memories
curl "http://localhost:3000/memory?type=episodic&limit=10"

# Delete memory
curl -X DELETE http://localhost:3000/memory/{id}

# Consolidate
curl -X POST http://localhost:3000/memory/consolidate \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "abc123", "maxItems": 10}'
```

### Context

```bash
# Get context
curl "http://localhost:3000/context?sessionId=abc123"

# Set context
curl -X POST http://localhost:3000/context \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "abc123", "context": "Working on project X"}'

# Add to context
curl -X POST http://localhost:3000/context/add \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "abc123", "text": "New information"}'
```

### Sessions

```bash
# Create session
curl -X POST http://localhost:3000/session \
  -H "Content-Type: application/json" \
  -d '{"agentId": "my-agent"}'

# Get session
curl http://localhost:3000/session/{id}

# End session
curl -X DELETE http://localhost:3000/session/{id}
```

## Architecture

### Memory Types

1. **Core Memory**: Essential facts, always accessible
2. **Episodic Memory**: Past conversations
3. **Semantic Memory**: Learned knowledge
4. **Archive Memory**: Long-term storage

### Data Flow

```
User Query → Context Check → Memory Recall → LLM Context → Response
                    ↓
            Store in Memory
```

## Project Structure

```
src/
├── index.ts         # Express server
├── services/
│   ├── memory.ts   # Memory operations
│   ├── session.ts  # Session management
│   └── context.ts  # Working context
└── cli.ts          # CLI tool
```

## Production Notes

- Replace in-memory storage with SQLite/PostgreSQL
- Add vector embeddings for semantic search
- Add authentication
- Add rate limiting
- Deploy with Docker

## License

MIT
