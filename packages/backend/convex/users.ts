import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Get many users
 * @returns Many users
 */
export const getMany = query({
    args: {},
    returns: v.array(v.object({
        _id: v.id("users"),
        _creationTime: v.number(),
        name: v.string(),
    })),
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (identity === null) {
        throw new Error("Not authenticated");
        }
        const users = await ctx.db.query("users").take(10);
        return users;
    },
});


export const create = mutation({
    args: {
        name: v.string(),
        email: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (identity === null) {
            throw new Error("Not authenticated");
        }
        const user = await ctx.db.insert("users", args);
        return user;
    },
});