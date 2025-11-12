import { v } from "convex/values";
import { query } from "../_generated/server";
import { checkUserAuthenticated } from "../helper";


export const getAllAssistants = query({
    args: {},
    returns: v.array(v.object({
        _id: v.id("assistants"),
        _creationTime: v.number(),
        name: v.string(),
        description: v.optional(v.string()),
        baseSystemPrompt: v.string(),
        model: v.string(),
        maxSteps: v.optional(v.number()),
    })),
    handler: async (ctx, args) => {
        const identity = await checkUserAuthenticated(ctx);
        
        // Extract municipality number from JWT claims
        const municipalityNumber = identity["data.gemeinde_kundennummer"] as number;
        
        // Get municipality by municipality number
        const municipality = await ctx.db
            .query("municipalities")
            .withIndex("by_municipality_number", (q) => q.eq("municipalityNumber", municipalityNumber))
            .unique();
            
        if (!municipality) {
            throw new Error("Municipality not found");
        }
        
        // Get municipality assistants assignments
        const municipalityAssistants = await ctx.db
            .query("municipalityAssistants")
            .withIndex("by_municipality_id", (q) => q.eq("municipalityId", municipality._id))
            .collect();
        
        // Fetch each assigned assistant
        const assistants = [];
        for (const assignment of municipalityAssistants) {
            const assistant = await ctx.db.get(assignment.assistantId);
            if (assistant) {
                assistants.push(assistant);
            }
        }
        
        return assistants;
    },
});

export const getAssistantById = query({
    args: {
        id: v.id("assistants"),
    },
    returns: v.object({
        _id: v.id("assistants"),
        _creationTime: v.number(),
        name: v.string(),
        description: v.optional(v.string()),
        baseSystemPrompt: v.string(),
        model: v.string(),
        maxSteps: v.optional(v.number()),
    }),
    handler: async (ctx, args) => {
        // TODO: Check if the id is valid and user is authenticated
        const assistant = await ctx.db.get(args.id);
        if (!assistant) {
            throw new Error("Assistant not found");
        }
        return assistant;
    },
});

