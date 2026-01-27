# Stream Thinking Plugin

Capture and export AI reasoning (thinking blocks) to an external API.

## Why?

When extended thinking is enabled, Claude produces `<thinking>` blocks that show its reasoning process. By default, these are hidden or discarded. This plugin captures them and posts to your endpoint, enabling:

- **Debugging** — understand why the agent made certain decisions
- **Transparency** — show users the reasoning behind responses
- **Observability** — log and analyze thinking patterns over time
- **Research** — study how AI approaches different problems

## Installation

```bash
# From npm (when published)
clawdbot plugins install @clawdbot/stream-thinking

# Or copy to your extensions directory
cp -r extensions/stream-thinking ~/.clawdbot/extensions/
```

## Configuration

Add to your `clawdbot.json`:

```json
{
  "plugins": {
    "entries": {
      "stream-thinking": {
        "enabled": true,
        "config": {
          "endpoint": "https://your-api.com/api/thoughts",
          "tags": ["production"],
          "maxLength": 2000,
          "allBlocks": false
        }
      }
    }
  }
}
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `endpoint` | string | (required) | API endpoint to POST thinking blocks |
| `tags` | string[] | `[]` | Additional tags for each thought |
| `maxLength` | number | `2000` | Max chars before truncating |
| `allBlocks` | boolean | `false` | Post all blocks, not just the last |

## API Format

The plugin POSTs JSON to your endpoint:

```json
{
  "content": "The thinking block content...",
  "tags": ["thinking", "main", "your-custom-tags"]
}
```

## Building a Receiver

Here's a minimal Python receiver using FastAPI:

```python
from fastapi import FastAPI
from pydantic import BaseModel
from datetime import datetime

app = FastAPI()

class Thought(BaseModel):
    content: str
    tags: list[str] = []

thoughts = []

@app.post("/api/thoughts")
def create_thought(thought: Thought):
    entry = {
        "content": thought.content,
        "tags": thought.tags,
        "created_at": datetime.utcnow().isoformat()
    }
    thoughts.append(entry)
    return entry

@app.get("/api/thoughts")
def list_thoughts(limit: int = 50):
    return {"thoughts": thoughts[-limit:]}
```

## Limitations

- **End-of-response only**: Thinking blocks are captured after the response completes, not in real-time as they stream.
- **Requires extended thinking**: Only works when thinking is enabled (`/think` command or config).

## Future Work

- Real-time streaming of thinking blocks as they arrive
- Include trigger context (what message prompted the thinking)
- WebSocket support for live updates

## License

MIT
