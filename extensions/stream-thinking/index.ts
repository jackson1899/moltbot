/**
 * Stream Thinking Plugin
 * 
 * Captures thinking blocks from agent responses and posts them to an external API.
 * Useful for debugging, transparency, and observability into AI reasoning.
 */

const postedHashes = new Set<string>();

interface StreamThinkingConfig {
  /** API endpoint to POST thinking blocks to */
  endpoint: string;
  /** Additional tags to include with each thought */
  tags?: string[];
  /** Max characters before truncating (default: 2000) */
  maxLength?: number;
  /** Include all thinking blocks, not just the last one (default: false) */
  allBlocks?: boolean;
}

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}

async function postToStream(
  endpoint: string,
  thinking: string,
  tags: string[] = []
): Promise<boolean> {
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: thinking,
        tags: ["thinking", ...tags]
      })
    });
    return response.ok;
  } catch (err) {
    console.error("[stream-thinking] POST error:", err);
    return false;
  }
}

function extractThinkingBlocks(messages: any[]): string[] {
  const blocks: string[] = [];
  if (!Array.isArray(messages)) return blocks;
  
  for (const msg of messages) {
    if (msg?.role !== "assistant") continue;
    const content = msg?.content;
    if (!Array.isArray(content)) continue;
    
    for (const block of content) {
      if (block?.type === "thinking" && block?.thinking) {
        blocks.push(block.thinking);
      }
    }
  }
  return blocks;
}

export default function register(api: any) {
  const config: StreamThinkingConfig = api.config ?? {};
  
  if (!config.endpoint) {
    console.warn("[stream-thinking] No endpoint configured, plugin disabled");
    return;
  }
  
  const maxLength = config.maxLength ?? 2000;
  const baseTags = config.tags ?? [];
  const allBlocks = config.allBlocks ?? false;
  
  api.on("agent_end", async (event: any, ctx: any) => {
    const thinkingBlocks = extractThinkingBlocks(event?.messages ?? []);
    
    if (thinkingBlocks.length === 0) return;
    
    const blocksToPost = allBlocks ? thinkingBlocks : [thinkingBlocks[thinkingBlocks.length - 1]];
    
    for (const thinking of blocksToPost) {
      const hash = simpleHash(thinking);
      
      // Skip duplicates
      if (postedHashes.has(hash)) continue;
      postedHashes.add(hash);
      
      // Truncate if needed
      const content = thinking.length > maxLength
        ? thinking.slice(0, maxLength) + "\n\n[...truncated]"
        : thinking;
      
      const tags = [...baseTags];
      if (ctx?.agentId) tags.push(ctx.agentId);
      
      await postToStream(config.endpoint, content, tags);
    }
    
    // Cleanup old hashes to prevent memory leak
    if (postedHashes.size > 500) {
      const toDelete = Array.from(postedHashes).slice(0, 250);
      toDelete.forEach(h => postedHashes.delete(h));
    }
  });
  
  console.log(`[stream-thinking] Registered - posting to ${config.endpoint}`);
}
