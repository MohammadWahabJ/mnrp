import { action, internalAction, internalMutation, internalQuery, mutation, query } from "../_generated/server";
import { ConvexError, v } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import { Doc, Id } from "../_generated/dataModel";
import { checkUserAuthenticated } from "../helper";
import { createDynamicAssistant } from "./dynamicAgent";
import { internal, components } from "../_generated/api";
import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";

export const createWithMessage = action({
  args: {
    assistantId: v.id("assistants"),
    prompt: v.string(),
  },
  returns: v.string(), // returns threadId
  handler: async (ctx, args) => {
    // 1. Authenticate and get user identity
    const identity = await checkUserAuthenticated(ctx);
    const externalUserId = identity["data.user_id"] as string;
    const municipalityNumber = identity["data.gemeinde_kundennummer"] as number;
    
    // 2. Get municipality by municipality number
    const municipality = await ctx.runQuery(internal.portal.auth.getMunicipalityByNumber, {
      municipalityNumber,
    });
    
    if (!municipality) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Municipality not found",
      });
    }
    
    // 3. Get municipality user
    const municipalityUser = await ctx.runQuery(internal.portal.auth.getMunicipalityUserByExternalId, {
      externalUserId,
      municipalityId: municipality._id,
    });
    
    if (!municipalityUser) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }
    
    // 4. Create dynamic assistant
    const dynamicAssistant = await createDynamicAssistant(ctx, args.assistantId);
    
    // 5. Create thread with initial title (first 50 chars of prompt)
    const title = args.prompt.slice(0, 50) + (args.prompt.length > 50 ? "..." : "");
    const { threadId, thread } = await dynamicAssistant.createThread(ctx, {
      userId: externalUserId,
      title,
    });
    
    // 6. Save assistantChat to database
    await ctx.runMutation(internal.portal.conversations.createAssistantChat, {
      threadId,
      municipalityId: municipality._id,
      assistantId: args.assistantId,
      userId: externalUserId, // Keep for backward compatibility
      municipalityUserId: municipalityUser._id,
      title,
    });
    
    // 7. Save the user's prompt message first (with auth context)
    const { messageId } = await dynamicAssistant.saveMessage(ctx, {
      threadId,
      prompt: args.prompt,
      skipEmbeddings: true, // Generate embeddings lazily during streaming
    });
    
    // 8. Schedule AI response generation in background (no auth needed)
    await ctx.scheduler.runAfter(0, internal.portal.conversations.streamInitialResponse, {
      threadId,
      assistantId: args.assistantId,
      promptMessageId: messageId,
    });
    
    // 9. Schedule title generation based on first message
    await ctx.scheduler.runAfter(0, internal.portal.conversations.generateAndUpdateTitle, {
      threadId,
      assistantId: args.assistantId,
      firstMessage: args.prompt,
    });
    
    return threadId;
  },
});

export const createConversation = action({
  args: {
    assistantId: v.id("assistants"),
    title: v.string(),
  },
  returns: v.string(), // returns threadId
  handler: async (ctx, args) => {
    // 1. Authenticate and get user identity
    const identity = await checkUserAuthenticated(ctx);
    const externalUserId = identity["data.user_id"] as string;
    const municipalityNumber = identity["data.gemeinde_kundennummer"] as number;
    
    // 2. Get municipality by municipality number
    const municipality = await ctx.runQuery(internal.portal.auth.getMunicipalityByNumber, {
      municipalityNumber,
    });
    
    if (!municipality) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Municipality not found",
      });
    }
    
    // 3. Get municipality user
    const municipalityUser = await ctx.runQuery(internal.portal.auth.getMunicipalityUserByExternalId, {
      externalUserId,
      municipalityId: municipality._id,
    });
    
    if (!municipalityUser) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }
    
    // 4. Create dynamic assistant
    const dynamicAssistant = await createDynamicAssistant(ctx, args.assistantId);
    
    // 5. Create thread with provided title
    const { threadId, thread } = await dynamicAssistant.createThread(ctx, {
      userId: externalUserId,
      title: args.title,
    });
    
    // 6. Save assistantChat to database
    await ctx.runMutation(internal.portal.conversations.createAssistantChat, {
      threadId,
      municipalityId: municipality._id,
      assistantId: args.assistantId,
      userId: externalUserId, // Keep for backward compatibility
      municipalityUserId: municipalityUser._id,
      title: args.title,
    });
    
    return threadId;
  },
});

export const createAssistantChat = internalMutation({
  args: {
    threadId: v.string(),
    municipalityId: v.id("municipalities"),
    assistantId: v.id("assistants"),
    municipalityUserId: v.optional(v.id("municipalityUsers")),
    userId: v.optional(v.string()), // Keep for backward compatibility
    title: v.string(),
  },
  returns: v.id("assistantChats"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("assistantChats", args);
  },
});

export const streamInitialResponse = internalAction({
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
      console.error("Error in streamInitialResponse:", error);
      // Don't throw - this is a background job
    }
    
    return null;
  },
});

export const updateAssistantChatTitle = internalMutation({
  args: {
    threadId: v.string(),
    title: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const assistantChat = await ctx.db
      .query("assistantChats")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();
    
    if (!assistantChat) {
      throw new Error("Assistant chat not found");
    }
    
    await ctx.db.patch(assistantChat._id, {
      title: args.title,
    });
    
    return null;
  },
});

export const generateAndUpdateTitle = internalAction({
  args: {
    threadId: v.string(),
    assistantId: v.id("assistants"),
    firstMessage: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    try {
      // Create dynamic assistant to access thread
      const dynamicAssistant = await createDynamicAssistant(ctx, args.assistantId);
      const { thread } = await dynamicAssistant.continueThread(ctx, { 
        threadId: args.threadId 
      });
      
      // Use AI to generate a concise title based on the message intent
      const result = await streamText({
        model: openai.chat("gpt-4o-mini"), // Use faster model for title generation
        prompt: `Based on this user message, generate a short, concise title (max 6 words) that captures the intent or topic. Only respond with the title, nothing else.

User message: "${args.firstMessage}"`,
      });
      
      // Stream the title and collect it
      let generatedTitle = "";
      for await (const delta of result.textStream) {
        generatedTitle += delta;
        // Update the title incrementally for streaming effect
        await ctx.runMutation(internal.portal.conversations.updateAssistantChatTitle, {
          threadId: args.threadId,
          title: generatedTitle,
        });
      }
      
      // Clean up the title (remove quotes if present, trim)
      const cleanTitle = generatedTitle.replace(/^["']|["']$/g, "").trim();
      
      // Final update with cleaned title
      await ctx.runMutation(internal.portal.conversations.updateAssistantChatTitle, {
        threadId: args.threadId,
        title: cleanTitle,
      });
      
      // Update thread metadata in the agent component
      await thread.updateMetadata({ 
        title: cleanTitle 
      });
      
    } catch (error) {
      console.error("Error generating title:", error);
      // Don't throw - this is a background job
      // The initial title (first 50 chars) will remain if this fails
    }
    
    return null;
  },
});

export const listUserThreads = query({
  args: {
    paginationOpts: paginationOptsValidator 
  },
  handler: async (ctx, args) => {
    const identity = await checkUserAuthenticated(ctx);
    const externalUserId = identity["data.user_id"] as string;
    const municipalityNumber = identity["data.gemeinde_kundennummer"] as number;
    
    // Get municipality by municipality number
    const municipality = await ctx.db
      .query("municipalities")
      .withIndex("by_municipality_number", (q) => q.eq("municipalityNumber", municipalityNumber))
      .unique();
    
    if (!municipality) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Municipality not found",
      });
    }
    
    // Get municipality user by external user ID and municipality ID
    const municipalityUser = await ctx.db
      .query("municipalityUsers")
      .withIndex("by_external_user_id_and_municipality", (q) =>
        q.eq("externalUserId", externalUserId).eq("municipalityId", municipality._id)
      )
      .unique();
    
    if (!municipalityUser) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }
    
    // Get assistantChats for user
    const assistantChatsQuery = ctx.db
      .query("assistantChats")
      .withIndex("by_municipality_user_id", (q) => q.eq("municipalityUserId", municipalityUser._id))
      .order("desc");
    
    const paginated = await assistantChatsQuery.paginate(args.paginationOpts);
    
    // Enrich with assistant info
    const enriched = await Promise.all(
      paginated.page.map(async (chat) => {
        const assistant = await ctx.db.get(chat.assistantId);
        
        return {
          ...chat,
          assistant,
        };
      })
    );
    
    return {
      ...paginated,
      page: enriched,
    };
  },
});

export const getByThreadId = query({
  args: { threadId: v.string() },
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    const assistantChat = await ctx.db
      .query("assistantChats")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();
    
    if (!assistantChat) {
      return null;
    }
    
    const assistant = await ctx.db.get(assistantChat.assistantId);
    
    return {
      ...assistantChat,
      assistant,
    };
  },
});

export const updateConversationTitle = mutation({
  args: {
    threadId: v.string(),
    title: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await checkUserAuthenticated(ctx);
    
    // Get assistantChat by threadId
    const assistantChat = await ctx.db
      .query("assistantChats")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();
    
    if (!assistantChat) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Conversation not found",
      });
    }
    
    // Verify user has access to this conversation
    const externalUserId = identity["data.user_id"] as string;
    const municipalityNumber = identity["data.gemeinde_kundennummer"] as number;
    
    const municipality = await ctx.db
      .query("municipalities")
      .withIndex("by_municipality_number", (q) => q.eq("municipalityNumber", municipalityNumber))
      .unique();
    
    if (!municipality || municipality._id !== assistantChat.municipalityId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "You don't have access to this conversation",
      });
    }
    
    // Update the title in database
    await ctx.db.patch(assistantChat._id, {
      title: args.title,
    });
    
    // Schedule action to update thread metadata
    await ctx.scheduler.runAfter(0, internal.portal.conversations.updateThreadMetadataTitle, {
      threadId: args.threadId,
      assistantId: assistantChat.assistantId,
      title: args.title,
    });
    
    return null;
  },
});

export const updateThreadMetadataTitle = internalAction({
  args: {
    threadId: v.string(),
    assistantId: v.id("assistants"),
    title: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    try {
      const dynamicAssistant = await createDynamicAssistant(ctx, args.assistantId);
      const { thread } = await dynamicAssistant.continueThread(ctx, { 
        threadId: args.threadId 
      });
      
      await thread.updateMetadata({ 
        title: args.title 
      });
    } catch (error) {
      console.error("Error updating thread metadata:", error);
    }
    
    return null;
  },
});

export const deleteConversation = action({
  args: {
    threadId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await checkUserAuthenticated(ctx);
    
    // Get assistantChat by threadId
    const assistantChat = await ctx.runQuery(
      internal.portal.conversations.getAssistantChatByThreadIdInternal,
      { threadId: args.threadId }
    );
    
    if (!assistantChat) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Conversation not found",
      });
    }
    
    // Verify user has access to this conversation
    const externalUserId = identity["data.user_id"] as string;
    const municipalityNumber = identity["data.gemeinde_kundennummer"] as number;
    
    const municipality = await ctx.runQuery(
      internal.portal.auth.getMunicipalityByNumber,
      { municipalityNumber }
    );
    
    if (!municipality || municipality._id !== assistantChat.municipalityId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "You don't have access to this conversation",
      });
    }
    
    // Create dynamic assistant to delete thread
    const dynamicAssistant = await createDynamicAssistant(ctx, assistantChat.assistantId);
    
    // Delete the thread from agent component
    await dynamicAssistant.deleteThreadAsync(ctx, { threadId: args.threadId });
    
    // Delete the assistantChat record from database
    await ctx.runMutation(
      internal.portal.conversations.deleteAssistantChatRecord,
      { threadId: args.threadId }
    );
    
    return null;
  },
});

export const getAssistantChatByThreadIdInternal = internalQuery({
  args: {
    threadId: v.string(),
  },
  returns: v.union(
    v.object({
      _id: v.id("assistantChats"),
      _creationTime: v.number(),
      threadId: v.string(),
      municipalityId: v.id("municipalities"),
      assistantId: v.id("assistants"),
      municipalityUserId: v.optional(v.id("municipalityUsers")),
      userId: v.optional(v.string()),
      title: v.string(),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const assistantChat = await ctx.db
      .query("assistantChats")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();
    
    return assistantChat;
  },
});

export const deleteAssistantChatRecord = internalMutation({
  args: {
    threadId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const assistantChat = await ctx.db
      .query("assistantChats")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    if (assistantChat) {
      // Delete all feedback for this thread (cascade deletion)
      const feedbackList = await ctx.db
        .query("messageFeedback")
        .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
        .collect();

      for (const feedback of feedbackList) {
        await ctx.db.delete(feedback._id);
      }

      // Delete the assistant chat record
      await ctx.db.delete(assistantChat._id);
    }

    return null;
  },
});