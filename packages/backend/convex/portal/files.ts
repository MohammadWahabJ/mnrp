import { v } from "convex/values";
import { action, internalMutation } from "../_generated/server";
import { components, internal } from "../_generated/api";
import { storeFile } from "@convex-dev/agent";
import { checkUserAuthenticated } from "../helper";
import { Id } from "../_generated/dataModel";

/**
 * Upload a file to Convex storage and register it with the agent component.
 * Files are automatically deduplicated by hash and tracked for cleanup.
 */
export const uploadFile = action({
  args: {
    filename: v.string(),
    mimeType: v.string(),
    bytes: v.bytes(),
    sha256: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ fileId: string; url: string; storageId: string }> => {
    // Check authentication
    await checkUserAuthenticated(ctx);
    
    // Store file using agent's storeFile which handles deduplication
    // and reference tracking
    const {
      file: { fileId, url, storageId },
    } = await storeFile(
      ctx,
      components.agent,
      new Blob([args.bytes], { type: args.mimeType }),
      {
        filename: args.filename,
        sha256: args.sha256,
      },
    );
    
    return { fileId, url, storageId };
  },
});

const THRESHOLD_MS = 1000 * 60 * 60 * 24; // 24 hours

/**
 * Cron job to delete files that are no longer referenced by any messages.
 * This is registered in convex/crons.ts to run daily.
 */
export const deleteUnusedFiles = internalMutation({
  args: { cursor: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, args) => {
    const files = await ctx.runQuery(components.agent.files.getFilesToDelete, {
      paginationOpts: {
        cursor: args.cursor ?? null,
        numItems: 100,
      },
    });
    
    // Only delete files that haven't been touched in the last 24 hours
    const toDelete = files.page.filter(
      (f) => f.lastTouchedAt < Date.now() - THRESHOLD_MS,
    );
    
    if (toDelete.length > 0) {
      console.debug(`Deleting ${toDelete.length} unused files...`);
    }
    
    // Delete from storage
    await Promise.all(
      toDelete.map((f) => ctx.storage.delete(f.storageId as Id<"_storage">)),
    );
    
    // Mark as deleted in the component (in same transaction)
    await ctx.runMutation(components.agent.files.deleteFiles, {
      fileIds: toDelete.map((f) => f._id),
    });
    
    if (!files.isDone) {
      console.debug(
        `Deleted ${toDelete.length} files but not done yet, continuing...`,
      );
      await ctx.scheduler.runAfter(0, internal.portal.files.deleteUnusedFiles, {
        cursor: files.continueCursor,
      });
    }
    
    return null;
  },
});

