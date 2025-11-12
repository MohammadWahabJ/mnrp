import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { checkUserAuthenticated } from "./helper";

export const getMany = query({
  args: {},
  returns: v.array(v.object({
    _id: v.id("municipalities"),
    _creationTime: v.number(),
    municipalityNumber: v.number(),
    municipalityName: v.string(),
    municipalityAddress: v.string(),
    municipalityCity: v.string(),
    municipalityZip: v.string(),
    municipalityEmail: v.string(),
    municipalityPhone: v.optional(v.string()),
  })),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    const municipalities = await ctx.db.query("municipalities")
      .collect();
    return municipalities;
  },
});

export const getById = query({
  args: {
    id: v.id("municipalities"),
  },
  returns: v.union(
    v.object({
      _id: v.id("municipalities"),
      _creationTime: v.number(),
      municipalityNumber: v.number(),
      municipalityName: v.string(),
      municipalityAddress: v.string(),
      municipalityCity: v.string(),
      municipalityZip: v.string(),
      municipalityEmail: v.string(),
      municipalityPhone: v.optional(v.string()),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    const municipality = await ctx.db.get(args.id);
    return municipality;
  },
});

export const create = mutation({
  args: {
    municipalityNumber: v.number(),
    municipalityName: v.string(),
    municipalityAddress: v.string(),
    municipalityCity: v.string(),
    municipalityZip: v.string(),
    municipalityEmail: v.string(),
    municipalityPhone: v.optional(v.string()),
  },
  returns: v.id("municipalities"),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    // Check if municipality with this number already exists
    const existing = await ctx.db
      .query("municipalities")
      .withIndex("by_municipality_number", (q) => q.eq("municipalityNumber", args.municipalityNumber))
      .unique();
    
    if (existing) {
      throw new Error("Municipality with this number already exists");
    }
    
    const municipalityId = await ctx.db.insert("municipalities", {
      municipalityNumber: args.municipalityNumber,
      municipalityName: args.municipalityName,
      municipalityAddress: args.municipalityAddress,
      municipalityCity: args.municipalityCity,
      municipalityZip: args.municipalityZip,
      municipalityEmail: args.municipalityEmail,
      municipalityPhone: args.municipalityPhone,
    });
    
    return municipalityId;
  },
});

export const update = mutation({
  args: {
    id: v.id("municipalities"),
    municipalityNumber: v.optional(v.number()),
    municipalityName: v.optional(v.string()),
    municipalityAddress: v.optional(v.string()),
    municipalityCity: v.optional(v.string()),
    municipalityZip: v.optional(v.string()),
    municipalityEmail: v.optional(v.string()),
    municipalityPhone: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    const { id, ...updateData } = args;
    
    // Remove undefined values
    const cleanUpdateData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== undefined)
    );
    
    if (Object.keys(cleanUpdateData).length === 0) {
      return null;
    }
    
    await ctx.db.patch(id, cleanUpdateData);
    return null;
  },
});

export const remove = mutation({
  args: {
    id: v.id("municipalities"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    await ctx.db.delete(args.id);
    return null;
  },
});
