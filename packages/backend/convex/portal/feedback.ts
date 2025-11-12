import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { checkUserAuthenticated } from "../helper";

export const submitFeedback = mutation({
  args: {
    messageId: v.string(),
    threadId: v.string(),
    feedbackType: v.union(v.literal("positive"), v.literal("negative")),
    userPrompt: v.string(),
    assistantResponse: v.string(),
    comment: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Authenticate and get user identity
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

    // Get municipality user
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

    // Check if user already has feedback for this message
    const existingFeedback = await ctx.db
      .query("messageFeedback")
      .withIndex("by_message_and_user", (q) =>
        q.eq("messageId", args.messageId).eq("municipalityUserId", municipalityUser._id)
      )
      .unique();

    // If feedback exists
    if (existingFeedback) {
      // If same type, toggle off (delete)
      if (existingFeedback.feedbackType === args.feedbackType) {
        await ctx.db.delete(existingFeedback._id);
        return null;
      }

      // If different type, delete old and create new (switch)
      await ctx.db.delete(existingFeedback._id);
    }

    // Create new feedback
    await ctx.db.insert("messageFeedback", {
      messageId: args.messageId,
      threadId: args.threadId,
      municipalityUserId: municipalityUser._id,
      feedbackType: args.feedbackType,
      userPrompt: args.userPrompt,
      assistantResponse: args.assistantResponse,
      comment: args.comment,
    });

    return null;
  },
});

export const getFeedbackForThread = query({
  args: {
    threadId: v.string(),
  },
  returns: v.array(
    v.object({
      messageId: v.string(),
      feedbackType: v.union(v.literal("positive"), v.literal("negative")),
    })
  ),
  handler: async (ctx, args) => {
    // Authenticate and get user identity
    const identity = await checkUserAuthenticated(ctx);
    const externalUserId = identity["data.user_id"] as string;
    const municipalityNumber = identity["data.gemeinde_kundennummer"] as number;

    // Get municipality by municipality number
    const municipality = await ctx.db
      .query("municipalities")
      .withIndex("by_municipality_number", (q) => q.eq("municipalityNumber", municipalityNumber))
      .unique();

    if (!municipality) {
      return [];
    }

    // Get municipality user
    const municipalityUser = await ctx.db
      .query("municipalityUsers")
      .withIndex("by_external_user_id_and_municipality", (q) =>
        q.eq("externalUserId", externalUserId).eq("municipalityId", municipality._id)
      )
      .unique();

    if (!municipalityUser) {
      return [];
    }

    // Get all feedback for this thread by this user
    const feedbackList = await ctx.db
      .query("messageFeedback")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .filter((q) => q.eq(q.field("municipalityUserId"), municipalityUser._id))
      .collect();

    return feedbackList.map((feedback) => ({
      messageId: feedback.messageId,
      feedbackType: feedback.feedbackType,
    }));
  },
});
