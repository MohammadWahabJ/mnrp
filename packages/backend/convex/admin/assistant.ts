import { v, ConvexError } from "convex/values";
import { mutation, query, internalQuery } from "../_generated/server";
import { checkUserAuthenticated } from "../helper";

// Create an assistant
export const createAssistant = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    baseSystemPrompt: v.string(),
    model: v.string(),
    maxSteps: v.optional(v.number()),
  },
  returns: v.id("assistants"),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    // TODO: Verify user has permission to create assistant for this municipality
    const assistantId = await ctx.db.insert("assistants", {
      name: args.name,
      description: args.description,
      baseSystemPrompt: args.baseSystemPrompt,
      model: args.model,
      maxSteps: args.maxSteps,
    });
    return assistantId;
  },
});

// Get all assistants of a municipality (max 20)
export const getAllAssistants = query({
  args: {
  },
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    // TODO: Filter by user's municipality(s)
    const assistants = await ctx.db.query("assistants").take(20);
    return assistants;
  },
});

// Get an assistant by id
export const getAssistantById = query({
  args: {
    id: v.id("assistants"),
  },
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    const assistant = await ctx.db.get(args.id);
    return assistant;
  },
});

// Internal query to get assistant by id (no auth required, for server-side use)
export const getAssistantByIdInternal = internalQuery({
  args: {
    id: v.id("assistants"),
  },
  handler: async (ctx, args) => {
    const assistant = await ctx.db.get(args.id);
    return assistant;
  },
});


// Assign an assistant to a municipality
export const assignAssistantToMunicipality = mutation({
  args: {
    assistantId: v.id("assistants"),
    municipalityId: v.id("municipalities"),
  },
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    await ctx.db.insert("municipalityAssistants", {
      assistantId: args.assistantId,
      municipalityId: args.municipalityId,
    });
  },
});

// Get an assistant by Municipality
export const getAssistantByOrganization = query({
  args: {
    municipalityId: v.id("municipalities"),
  },
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    const assistants = await ctx.db.query("assistants").take(20);
    return assistants;
  },
});

// Update an assistant
export const updateAssistant = mutation({
  args: {
    id: v.id("assistants"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    baseSystemPrompt: v.optional(v.string()),
    model: v.optional(v.string()),
    maxSteps: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.auth.getUserIdentity();
    if (!user) {
      throw new Error("User not authenticated");
    }
    
    const assistant = await ctx.db.get(args.id);
    if (!assistant) {
      throw new Error("Assistant not found");
    }
    
    // TODO: Verify user has permission to update this assistant

    const updates: Record<string, string | number | undefined> = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.description !== undefined) updates.description = args.description;
    if (args.baseSystemPrompt !== undefined) updates.baseSystemPrompt = args.baseSystemPrompt;
    if (args.model !== undefined) updates.model = args.model;
    if (args.maxSteps !== undefined) updates.maxSteps = args.maxSteps;

    await ctx.db.patch(args.id, updates);
    return null;
  },
});

// Delete an assistant
export const deleteAssistant = mutation({
  args: {
    id: v.id("assistants"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    const assistant = await ctx.db.get(args.id);
    if (!assistant) {
      throw new Error("Assistant not found");
    }
    
    // Check if assistant is assigned to any municipalities
    const municipalityAssignments = await ctx.db
      .query("municipalityAssistants")
      .withIndex("by_assistant_id", q => q.eq("assistantId", args.id))
      .collect();

    if (municipalityAssignments.length > 0) {
      const count = municipalityAssignments.length;
      throw new ConvexError({
        code: "ASSISTANT_HAS_DEPENDENCIES",
        message: `Cannot delete assistant: It is currently assigned to ${count} ${count === 1 ? 'municipality' : 'municipalities'}. Please unassign it first.`,
      });
    }

    // Check if assistant has any conversations
    const conversations = await ctx.db
      .query("assistantChats")
      .withIndex("by_assistant_id", q => q.eq("assistantId", args.id))
      .collect();

    if (conversations.length > 0) {
      const count = conversations.length;
      throw new ConvexError({
        code: "ASSISTANT_HAS_DEPENDENCIES",
        message: `Cannot delete assistant: It has ${count} existing ${count === 1 ? 'conversation' : 'conversations'}. Please archive or remove the conversations first.`,
      });
    }

    // Check if assistant has configured tools
    const assistantTools = await ctx.db
      .query("assistantTools")
      .withIndex("by_assistant_id", q => q.eq("assistantId", args.id))
      .collect();

    if (assistantTools.length > 0) {
      const count = assistantTools.length;
      throw new ConvexError({
        code: "ASSISTANT_HAS_DEPENDENCIES",
        message: `Cannot delete assistant: It has ${count} configured ${count === 1 ? 'tool' : 'tools'}. Please remove the tool configurations first.`,
      });
    }

    await ctx.db.delete(args.id);
    return null;
  },
});

// Force delete an assistant (removes all dependencies)
export const forceDeleteAssistant = mutation({
  args: {
    id: v.id("assistants"),
  },
  returns: v.object({
    deletedAssistant: v.boolean(),
    deletedMunicipalityAssignments: v.number(),
    deletedConversations: v.number(),
    deletedToolConfigurations: v.number(),
  }),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    const assistant = await ctx.db.get(args.id);
    if (!assistant) {
      throw new Error("Assistant not found");
    }
    
    let deletedMunicipalityAssignments = 0;
    let deletedConversations = 0;
    let deletedToolConfigurations = 0;
    
    // Remove municipality assignments
    const municipalityAssignments = await ctx.db
      .query("municipalityAssistants")
      .withIndex("by_assistant_id", q => q.eq("assistantId", args.id))
      .collect();
    
    for (const assignment of municipalityAssignments) {
      await ctx.db.delete(assignment._id);
      deletedMunicipalityAssignments++;
    }

    // Remove conversations
    const conversations = await ctx.db
      .query("assistantChats")
      .withIndex("by_assistant_id", q => q.eq("assistantId", args.id))
      .collect();
    
    for (const conversation of conversations) {
      await ctx.db.delete(conversation._id);
      deletedConversations++;
    }

    // Remove tool configurations
    const assistantTools = await ctx.db
      .query("assistantTools")
      .withIndex("by_assistant_id", q => q.eq("assistantId", args.id))
      .collect();
    
    for (const tool of assistantTools) {
      await ctx.db.delete(tool._id);
      deletedToolConfigurations++;
    }

    // Finally delete the assistant
    await ctx.db.delete(args.id);
    
    return {
      deletedAssistant: true,
      deletedMunicipalityAssignments,
      deletedConversations,
      deletedToolConfigurations,
    };
  },
});

// Internal query to get assistant with tool configurations
export const getAssistantWithTools = internalQuery({
  args: { assistantId: v.id("assistants") },
  returns: v.object({
    _id: v.id("assistants"),
    _creationTime: v.number(),
    name: v.string(),
    description: v.optional(v.string()),
    baseSystemPrompt: v.string(),
    model: v.string(),
    maxSteps: v.optional(v.number()),
    tools: v.array(v.object({
      toolId: v.id("tools"),
      toolName: v.string(),
      toolType: v.string(),
      toolDescription: v.string(),
      collectionName: v.string(),
      defaultLimit: v.optional(v.number()),
      defaultFilter: v.optional(v.string()),
    })),
  }),
  handler: async (ctx, args) => {
    const assistant = await ctx.db.get(args.assistantId);
    if (!assistant) {
      throw new Error("Assistant not found");
    }
    
    // Get all tool configurations for this assistant
    const assistantTools = await ctx.db
      .query("assistantTools")
      .withIndex("by_assistant_id", q => q.eq("assistantId", args.assistantId))
      .collect();
    
    // Fetch tool definitions
    const tools = await Promise.all(
      assistantTools.map(async (at) => {
        const tool = await ctx.db.get(at.toolId);
        if (!tool) return null;
        return {
          toolId: tool._id,
          toolName: tool.name,
          toolType: tool.type,
          toolDescription: tool.description,
          collectionName: at.collectionName,
          defaultLimit: at.defaultLimit,
          defaultFilter: at.defaultFilter,
        };
      })
    );
    
    return {
      ...assistant,
      tools: tools.filter(t => t !== null),
    };
  },
});