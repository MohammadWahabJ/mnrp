import { ConvexError, v } from "convex/values";
import { generateText } from "ai";
import { action, mutation, query, internalAction, internalQuery } from "../_generated/server";
import { components, internal } from "../_generated/api";
import { paginationOptsValidator } from "convex/server";
import { saveMessage, listUIMessages, vStreamArgs, syncStreams, getFile } from "@convex-dev/agent";
import { openai } from "@ai-sdk/openai";
import { createDynamicAssistant } from "./dynamicAgent";
import { Id } from "../_generated/dataModel";
import { checkUserAuthenticated } from "../helper";

export const getAssistantChatByThreadId = internalQuery({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const assistantChat = await ctx.db
      .query("assistantChats")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();
    
    return assistantChat;
  },
});

export const listThreadMessages = query({
  args: {
    threadId: v.string(),
    paginationOpts: paginationOptsValidator,
    streamArgs: vStreamArgs,
  },
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);

    // Verify user has access to this thread
    const assistantChat = await ctx.db
      .query("assistantChats")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    // Fetch streaming deltas for real-time updates (needed even for empty results)
    const streams = await syncStreams(ctx, components.agent, args);

    // Return empty result if thread doesn't exist (instead of throwing)
    // This allows the UI to handle the redirect gracefully
    if (!assistantChat) {
      return {
        page: [],
        continueCursor: "",
        isDone: true,
        streams,
      };
    }

    // Fetch the regular non-streaming messages
    // Note: The agent component automatically includes file data in message.parts
    // so we don't need to enrich messages separately
    const paginated = await listUIMessages(ctx, components.agent, args);

    // Return both paginated messages and streams for the useUIMessages hook
    return { ...paginated, streams };
  },
});

export const sendMessage = action({
  args: {
    threadId: v.string(),
    prompt: v.string(),
    fileIds: v.optional(v.array(v.string())),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    // Get assistantChat to get assistantId
    const assistantChat = await ctx.runQuery(
      internal.portal.messages.getAssistantChatByThreadId,
      { threadId: args.threadId }
    );
    
    if (!assistantChat) {
      throw new Error("Thread not found");
    }
    
    // Create dynamic assistant
    const dynamicAssistant = await createDynamicAssistant(ctx, assistantChat.assistantId);
    
    // Build message content with files if provided
    let messageId: string;
    
    if (args.fileIds && args.fileIds.length > 0) {
      // Build content array with file parts
      const content: Array<any> = [];
      
      console.log(`Processing ${args.fileIds.length} file(s) for message`);
      
      for (const fileId of args.fileIds) {
        const { filePart, imagePart } = await getFile(
          ctx,
          components.agent,
          fileId,
        );
        // Prefer image part for images, otherwise use file part
        const part = imagePart ?? filePart;
        content.push(part);
        
        // Log file info for debugging
        console.log(`Added file to message: type=${part.type}, mimeType=${(part as any).mimeType || 'N/A'}`);
      }
      
      // Add text content
      content.push({ type: "text", text: args.prompt });
      
      console.log(`Message content built with ${content.length} parts (${args.fileIds.length} files + 1 text)`);
      
      // Save message with file content
      const result = await dynamicAssistant.saveMessage(ctx, {
        threadId: args.threadId,
        message: {
          role: "user",
          content,
        },
        skipEmbeddings: true,
        // Track file usage for cleanup
        metadata: { fileIds: args.fileIds },
      });
      messageId = result.messageId;
    } else {
      // Save text-only message
      const result = await dynamicAssistant.saveMessage(ctx, {
        threadId: args.threadId,
        prompt: args.prompt,
        skipEmbeddings: true,
      });
      messageId = result.messageId;
    }
    
    // Schedule streaming in background (no auth needed)
    await ctx.scheduler.runAfter(0, internal.portal.messages.streamMessageResponse, {
      threadId: args.threadId,
      assistantId: assistantChat.assistantId,
      promptMessageId: messageId,
    });
    
    return null;
  },
});

export const streamMessageResponse = internalAction({
  args: {
    threadId: v.string(),
    assistantId: v.id("assistants"),
    promptMessageId: v.string(), // Changed from prompt
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Create dynamic assistant
    const dynamicAssistant = await createDynamicAssistant(ctx, args.assistantId);
    
    // Continue thread
    const { thread } = await dynamicAssistant.continueThread(ctx, { 
      threadId: args.threadId 
    });
    
    // Stream the AI response with delta saving for real-time updates
    try {
      const result = await thread.streamText(
        { promptMessageId: args.promptMessageId }, // Use messageId instead of prompt
        { saveStreamDeltas: true }
      );
      
      // Wait for the stream to complete
      await result.usage;
    } catch (error) {
      console.error("Error in streamMessageResponse:", error);
      // Don't throw - this is a background job
    }
    
    return null;
  },
});
