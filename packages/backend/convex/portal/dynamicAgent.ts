import { Agent } from "@convex-dev/agent";
import { openai } from "@ai-sdk/openai";
import { components, internal } from "../_generated/api";
import type {
  ActionCtx,
  MutationCtx,
  QueryCtx,
} from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { createQdrantSearchTool } from "../lib/qdrant";

export async function createDynamicAssistant(
  ctx: QueryCtx | MutationCtx | ActionCtx,
  assistantId: Id<"assistants">
): Promise<Agent> {
  // Fetch assistant with tool configurations
  const assistantWithTools = await ctx.runQuery(
    internal.admin.assistant.getAssistantWithTools,
    { assistantId }
  );

  if (!assistantWithTools) {
    throw new Error(`Assistant not found: ${assistantId}`);
  }

  // Create tool instances dynamically
  const tools: Record<string, any> = {};

  for (const toolConfig of assistantWithTools.tools) {
    if (toolConfig.toolType === "qdrant") {
      // Create unique tool key: toolName_collectionName
      const toolKey = `${toolConfig.toolName}_${toolConfig.collectionName}`;
      tools[toolKey] = createQdrantSearchTool(
        toolConfig.collectionName,
        toolConfig.defaultLimit,
        toolConfig.defaultFilter
      );
    }
    // Future: Add more tool types (web_search, database_query, etc.)
  }

  // Create agent with dynamic tools
  return new Agent(components.agent, {
    name: assistantWithTools.name,
    languageModel: openai.chat(assistantWithTools.model),
    instructions: assistantWithTools.baseSystemPrompt,
    maxSteps: assistantWithTools.maxSteps || 10,
    tools,
  });
}
