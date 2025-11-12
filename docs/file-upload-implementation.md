# File Upload Implementation Guide

## Overview

This document explains how file uploads work with the Convex AI Agent component and how files are displayed in the chat UI.

## Architecture

### 1. File Upload Flow

```
User selects file → Frontend uploads to Convex → File stored with agent component → FileId returned → FileId included in message → File displayed in chat
```

### 2. Key Components

#### Backend (Convex)

**`packages/backend/convex/portal/files.ts`**
- `uploadFile`: Action that uploads files to Convex storage using the agent's `storeFile` function
- `getFileUrls`: Query that retrieves file information (URL, filename, mimeType) for display
- `deleteUnusedFiles`: Cron job that cleans up unreferenced files

**`packages/backend/convex/portal/messages.ts`**
- `sendMessage`: Action that saves user messages with file references in metadata
- `listThreadMessages`: Query that retrieves messages and enriches them with file information
- `streamMessageResponse`: Internal action that generates AI responses

#### Frontend (Next.js)

**`apps/portal/app/[locale]/(main)/assistant/[threadId]/page.tsx`**
- Handles file selection and upload
- Displays messages with file attachments
- Manages conversation UI

**`packages/ui/src/components/ai-elements/file-attachment.tsx`**
- `FileAttachment`: Component for displaying individual files (images, PDFs, generic files)
- `FileAttachments`: Component for displaying multiple file attachments

## How It Works

### Step 1: File Upload

When a user attaches files to a message:

```typescript
// Frontend converts File to ArrayBuffer
const arrayBuffer = await file.arrayBuffer();

// Upload to Convex
const result = await uploadFile({
  filename: file.name,
  mimeType: file.type,
  bytes: arrayBuffer,
});

// Returns: { fileId, url, storageId }
```

The `uploadFile` action uses the agent's `storeFile` function which:
- Automatically deduplicates files by hash
- Tracks file references for cleanup
- Stores files in Convex storage

### Step 2: Save Message with File References

When sending a message with files:

```typescript
// Build message content with file parts
const content: Array<any> = [];

for (const fileId of fileIds) {
  const { filePart, imagePart } = await getFile(ctx, components.agent, fileId);
  content.push(imagePart ?? filePart); // Prefer imagePart for images
}

content.push({ type: "text", text: prompt });

// Save message with metadata tracking fileIds
await agent.saveMessage(ctx, {
  threadId,
  message: {
    role: "user",
    content,
  },
  metadata: { fileIds }, // IMPORTANT: Track file usage
});
```

**Key Points:**
- Files are included as `filePart` or `imagePart` in message content
- The `metadata.fileIds` array tracks which files are associated with the message
- This metadata is used for both display and cleanup

### Step 3: Retrieve Messages with File Information

When loading messages:

```typescript
// Get messages from agent component
const paginated = await listUIMessages(ctx, components.agent, args);

// Enrich each message with file information
const enrichedMessages = await Promise.all(
  paginated.page.map(async (message) => {
    const fileIds = message.metadata?.fileIds;
    
    if (fileIds && fileIds.length > 0) {
      // Get file info for each fileId
      const files = await Promise.all(
        fileIds.map(async (fileId) => {
          const file = await ctx.runQuery(components.agent.files.get, { fileId });
          const url = await ctx.storage.getUrl(file.storageId);
          
          return {
            fileId: file._id,
            url,
            filename: file.filename,
            mimeType: file.mimeType,
          };
        })
      );
      
      return { ...message, files };
    }
    
    return message;
  })
);
```

**Key Points:**
- Message metadata contains `fileIds` array
- For each fileId, we fetch file metadata from agent component
- We get the URL using `ctx.storage.getUrl(storageId)`
- Files array is attached to the message for frontend display

### Step 4: Display Files in UI

The frontend displays files based on their MIME type:

```typescript
// Extract files from message
const messageFiles = (message as any).files as FileAttachmentInfo[] | undefined;

// Display in message content
<MessageContent>
  {/* Display file attachments first */}
  {messageFiles && messageFiles.length > 0 && (
    <FileAttachments files={messageFiles} className="mb-3" />
  )}
  {/* Display message text */}
  <Response>{message.text}</Response>
</MessageContent>
```

The `FileAttachment` component handles different file types:

1. **Images** (`image/*`):
   - Displayed inline with `<img>` tag
   - Max height of 300px
   - Download button on hover

2. **PDFs** (`application/pdf`):
   - File info card with View button
   - Embedded PDF viewer using `<embed>` tag
   - 400px height

3. **Other files**:
   - File info card showing filename and MIME type
   - Download button

## File Cleanup

The system includes automatic cleanup of unused files:

```typescript
// Cron job runs daily (configured in convex/crons.ts)
export const deleteUnusedFiles = internalMutation({
  handler: async (ctx, args) => {
    // Get files marked for deletion
    const files = await ctx.runQuery(
      components.agent.files.getFilesToDelete,
      { paginationOpts }
    );
    
    // Only delete files not touched in 24 hours
    const toDelete = files.page.filter(
      (f) => f.lastTouchedAt < Date.now() - 24 * 60 * 60 * 1000
    );
    
    // Delete from storage
    await Promise.all(
      toDelete.map((f) => ctx.storage.delete(f.storageId))
    );
    
    // Mark as deleted in component
    await ctx.runMutation(components.agent.files.deleteFiles, {
      fileIds: toDelete.map((f) => f._id),
    });
  },
});
```

## Previous Issues and Solutions

### Issue 1: Files Not Displayed in UI

**Problem:**
- Files were being uploaded successfully
- Messages were being saved with fileIds
- But files weren't showing in the chat UI

**Cause:**
The frontend was only displaying `message.text` without checking for attached files.

**Solution:**
1. Modified `listThreadMessages` query to enrich messages with file information
2. Created `FileAttachment` and `FileAttachments` components
3. Updated the message display to show files before text content

### Issue 2: Missing URL Property

**Problem:**
TypeScript error: `Property 'url' does not exist on type...`

**Cause:**
The file object from `components.agent.files.get` doesn't include a `url` property. It only has `storageId`.

**Solution:**
Use `ctx.storage.getUrl(storageId)` to generate the URL for each file:

```typescript
const file = await ctx.runQuery(components.agent.files.get, { fileId });
const url = await ctx.storage.getUrl(file.storageId as Id<"_storage">);
```

## Best Practices

1. **Always include fileIds in metadata** when saving messages with files:
   ```typescript
   metadata: { fileIds: [fileId1, fileId2] }
   ```

2. **Use imagePart for images** to ensure proper handling by the AI:
   ```typescript
   const { filePart, imagePart } = await getFile(ctx, components.agent, fileId);
   content.push(imagePart ?? filePart);
   ```

3. **Check authentication** before allowing file uploads and retrieval:
   ```typescript
   await checkUserAuthenticated(ctx);
   ```

4. **Handle file errors gracefully**:
   ```typescript
   try {
     const file = await uploadFile({ ... });
   } catch (error) {
     console.error("Upload error:", error);
     // Show user-friendly error message
   }
   ```

5. **Validate file types and sizes** on the frontend:
   ```typescript
   <PromptInput
     accept="image/*,.pdf,application/pdf"
     maxFileSize={10 * 1024 * 1024}  // 10MB
     maxFiles={5}
   />
   ```

## Testing

To test file uploads:

1. **Upload an image**:
   - Select a PNG/JPG file
   - Send message
   - Verify image displays inline

2. **Upload a PDF**:
   - Select a PDF file
   - Send message
   - Verify PDF viewer appears

3. **Upload multiple files**:
   - Select multiple files
   - Send message
   - Verify all files display

4. **Check AI can see files**:
   - Upload image
   - Ask "What's in this image?"
   - Verify AI responds with image description

## Troubleshooting

### Files not uploading

1. Check file size limits
2. Verify authentication is working
3. Check browser console for errors
4. Verify Convex deployment is running

### Files not displaying

1. Check message has `files` property
2. Verify `listThreadMessages` is enriching messages
3. Check `ctx.storage.getUrl()` returns valid URL
4. Verify file MIME types are correct

### AI not seeing files

1. Verify files are included in message content (not just metadata)
2. Check file parts are using `imagePart` for images
3. Verify file URLs are accessible
4. Check AI model supports images (e.g., GPT-4o)

## References

- [Convex Agent Files Documentation](https://docs.convex.dev/agents/files)
- [Convex File Storage](https://docs.convex.dev/file-storage)
- [AI SDK Documentation](https://sdk.vercel.ai/docs)

