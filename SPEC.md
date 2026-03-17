# AI Agent Memory Service - Specification

## Version 1.0.0

## Overview

A long-term memory service for AI agents that persists context across sessions, supports semantic search, and provides intelligent memory retrieval. Inspired by MemGPT's two-tier architecture.

## Architecture

### Memory Types

1. **Working Memory** (`context`)
   - Current session context
   - Always loaded in LLM context
   - Limited size (~4KB)
   - Auto-cleared on session end

2. **Core Memory** (`core`)
   - Essential facts and preferences
   - Always accessible
   - Compressed representation
   - Max 50 items

3. **Episodic Memory** (`episodic`)
   - Past conversations/interactions
   - Indexed for semantic search
   - Retrieved based on relevance

4. **Semantic Memory** (`semantic`)
   - Learned facts and knowledge
   - Structured data
   - Long-term storage

5. **Archival Memory** (`archive`)
   - Everything else
   - Vector indexed
   - Retrieved on query match

## API Endpoints

### Memory Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /memory | Store a memory |
| GET | /memory/:id | Get a specific memory |
| GET | /memory/search | Semantic search |
| DELETE | /memory/:id | Delete a memory |
| POST | /memory/consolidate | Summarize old memories |

### Context Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /context | Get current context |
| POST | /context | Update context |
| DELETE | /context | Clear context |

### Session Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /session | Create session |
| GET | /session/:id | Get session |
| DELETE | /session/:id | End session |

## Data Schema

```typescript
interface Memory {
  id: string;
  type: 'core' | 'episodic' | 'semantic' | 'archive';
  content: string;
  embedding?: number[];
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    importance: number; // 0-1
    accessCount: number;
    tags: string[];
  };
  sessionId: string;
}

interface Session {
  id: string;
  agentId: string;
  createdAt: Date;
  lastActive: Date;
  context: string;
  summary?: string;
}
```

## Core Functions

### Memory Management

```typescript
// Store a new memory
async function remember(
  content: string, 
  type: MemoryType = 'episodic',
  metadata?: MemoryMetadata
): Promise<Memory>

// Retrieve memories by semantic search
async function recall(
  query: string,
  limit: number = 10,
  type?: MemoryType
): Promise<Memory[]>

// Get memory by ID
async function getMemory(id: string): Promise<Memory | null>

// Delete memory
async function forget(id: string): Promise<boolean>

// List memories
async function listMemories(
  type?: MemoryType,
  limit: number = 50
): Promise<Memory[]>
```

### Context Management

```typescript
// Update working context
async function setContext(context: string): Promise<void>

// Get context for LLM
async function getContext(): Promise<string>

// Add to context
async function addToContext(text: string): Promise<void>
```

### Consolidation

```typescript
// Summarize old memories into core
async function consolidate(
  sessionId: string,
  maxItems: number = 10
): Promise<string>

// Get session summary
async function getSummary(sessionId: string): Promise<string>
```

## Vector Search

Using sentence-transformers for embeddings:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer('all-MiniLM-L6-v2')

def get_embedding(text: str) -> list[float]:
    return model.encode(text).tolist()

def cosine_similarity(a: list, b: list) -> float:
    # ...
```

## Storage

- **SQLite**: Metadata, sessions, core memory
- **File**: Embeddings cache
- **In-memory**: Working context

## Client Libraries

### Python

```python
from memory_service import MemoryClient

client = MemoryClient("http://localhost:3000")

# Store memory
memory = await client.remember(
    "User prefers morning meetings",
    type="core"
)

# Search
results = await client.recall("meeting preferences")
```

### JavaScript

```typescript
import { MemoryClient } from 'ai-agent-memory';

const client = new MemoryClient({ baseUrl: 'http://localhost:3000' });

// Store memory
const memory = await client.remember({
  content: "User prefers morning meetings",
  type: "core"
});

// Search
const results = await client.recall("meeting preferences");
```

## CLI Commands

```bash
# Store a memory
memory remember "Important fact" --type core

# Search
memory recall "query"

# List memories
memory list --type episodic

# Get context
memory context

# Consolidate
memory consolidate --session abc123
```

## Implementation Stack

- **Backend**: FastAPI (Python) or Express (TypeScript)
- **Database**: SQLite
- **Embeddings**: sentence-transformers
- **CLI**: Click (Python) or Commander (JS)

## Deployment

- Docker container
- Environment variables for config
- Health check endpoint
- OpenAPI documentation
