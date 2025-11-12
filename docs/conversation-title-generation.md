# Conversation Title Generation Feature

## Overview

This feature automatically generates intelligent conversation titles based on the user's first message using AI. The title is generated asynchronously and streams updates to the UI in real-time, providing a smooth user experience.

## How It Works

### 1. **Initial Title Creation**
When a user creates a new conversation with the first message (`createWithMessage` action):
- A temporary title is created using the first 50 characters of the message
- The conversation is saved to the database with this temporary title
- The title generation process is scheduled to run in the background

### 2. **AI-Powered Title Generation**
The `generateAndUpdateTitle` internal action:
- Uses GPT-4o-mini (faster and cost-effective) to analyze the first message
- Generates a concise title (max 6 words) that captures the intent or topic
- Streams the title generation character by character for real-time updates
- Cleans up the generated title (removes quotes, trims whitespace)

### 3. **Title Updates**
The system updates the title in two places:
- **Database**: Updates the `assistantChats` table via `updateAssistantChatTitle` mutation
- **Agent Thread**: Updates the thread metadata using `thread.updateMetadata()`

### 4. **Real-Time UI Updates**
The frontend automatically reflects title changes:
- Uses Convex's reactive `useQuery` hook
- No additional code needed on the frontend
- Users see the title streaming character by character in the conversations sidebar

## Code Structure

### Backend Functions

#### `createWithMessage` (Action)
```typescript
// Located in: packages/backend/convex/portal/conversations.ts
// Purpose: Creates a new conversation with the first message
// Schedules: generateAndUpdateTitle action
```

#### `generateAndUpdateTitle` (Internal Action)
```typescript
// Located in: packages/backend/convex/portal/conversations.ts
// Purpose: Generates and streams the AI-powered title
// Uses: OpenAI GPT-4o-mini model
// Updates: Both database and thread metadata
```

#### `updateAssistantChatTitle` (Internal Mutation)
```typescript
// Located in: packages/backend/convex/portal/conversations.ts
// Purpose: Updates the title in the assistantChats table
// Called: Multiple times during streaming for real-time effect
```

### Frontend Components

#### `ConversationsSidebar`
```typescript
// Located in: apps/portal/modules/main/assistant/components/conversations-sidebar.tsx
// Purpose: Displays the list of conversations
// Reactivity: Automatically updates when title changes via useQuery
```

## Key Features

### ✅ Intelligent Title Generation
- AI analyzes the message intent, not just truncates text
- Generates concise, meaningful titles (max 6 words)
- Captures the essence of the conversation topic

### ✅ Real-Time Streaming
- Title updates stream character by character
- Provides visual feedback to users
- Smooth, responsive user experience

### ✅ Fault Tolerance
- Uses try-catch to prevent failures from breaking the conversation
- Falls back to the initial temporary title if AI generation fails
- Non-blocking background process

### ✅ Performance Optimized
- Uses GPT-4o-mini for faster response and lower cost
- Scheduled as background job (doesn't block user interaction)
- Incremental database updates for streaming effect

## Data Flow

```
User sends first message
    ↓
createWithMessage creates conversation with temporary title (first 50 chars)
    ↓
Schedules two background jobs:
    1. streamInitialResponse (AI response to user)
    2. generateAndUpdateTitle (title generation)
    ↓
generateAndUpdateTitle runs:
    ↓
    AI generates title with streaming
    ↓
    Each character update → updateAssistantChatTitle mutation
    ↓
    Final cleaned title → updates both database and thread metadata
    ↓
Frontend useQuery automatically receives updates
    ↓
User sees title streaming in sidebar
```

## Database Schema

### `assistantChats` Table
```typescript
{
  threadId: string,
  municipalityId: Id<"municipalities">,
  assistantId: Id<"assistants">,
  municipalityUserId: Id<"municipalityUsers">,
  title: string, // Updated by the title generation feature
  // ... other fields
}
```

## Example Usage

### User sends message
```
User message: "What are the opening hours for the city hall on weekends?"
```

### Initial temporary title
```
"What are the opening hours for the city hall on..."
```

### AI-generated title (streaming)
```
"C" → "Ci" → "City" → "City H" → "City Hall" → "City Hall W" → "City Hall Weekend" → "City Hall Weekend Hours"
```

### Final title
```
"City Hall Weekend Hours"
```

## Configuration

### AI Model
- **Model**: `gpt-4o-mini` (fast and cost-effective)
- **Location**: `packages/backend/convex/portal/conversations.ts` line 183
- **Can be changed to**: `gpt-4o` for higher quality (slower, more expensive)

### Title Constraints
- **Max words**: 6 words (specified in prompt)
- **Max length**: No hard limit, but AI is instructed to be concise
- **Prompt location**: `packages/backend/convex/portal/conversations.ts` lines 184-186

### Prompt Customization
To modify how titles are generated, update the prompt in `generateAndUpdateTitle`:

```typescript
prompt: `Based on this user message, generate a short, concise title (max 6 words) that captures the intent or topic. Only respond with the title, nothing else.

User message: "${args.firstMessage}"`,
```

## Error Handling

### Graceful Degradation
- If title generation fails, the temporary title (first 50 chars) remains
- Errors are logged but don't break the user experience
- The conversation creation always succeeds regardless of title generation

### Error Logging
```typescript
catch (error) {
  console.error("Error generating title:", error);
  // Don't throw - this is a background job
}
```

## Dependencies

### Required Packages
```json
{
  "@ai-sdk/openai": "^2.0.42",
  "@convex-dev/agent": "^0.2.10",
  "ai": "^5.0.60",
  "convex": "^1.27.3"
}
```

## Future Enhancements

### Potential Improvements
1. **Multi-language support**: Generate titles in the user's language
2. **Title suggestions**: Offer multiple title options for user to choose
3. **Manual editing**: Allow users to edit the generated title
4. **Title history**: Track title changes over time
5. **Emoji support**: Add relevant emojis to titles for visual appeal
6. **Title regeneration**: Allow users to regenerate the title if not satisfied

### Performance Optimizations
1. **Batch updates**: Reduce database writes during streaming
2. **Debouncing**: Update UI less frequently during streaming
3. **Caching**: Cache similar titles for faster generation
4. **Model selection**: Dynamically choose model based on message complexity

## Testing

### Manual Testing Steps
1. Create a new conversation with a message
2. Observe the temporary title appears immediately
3. Watch the title stream and update in real-time
4. Verify the final title is concise and relevant
5. Check that the title persists after page refresh

### Test Cases
- Short messages (< 10 words)
- Long messages (> 100 words)
- Messages in different languages
- Messages with special characters
- Messages with code blocks
- Questions vs statements

## Troubleshooting

### Title not updating
- Check if the background job is running in Convex dashboard
- Verify OpenAI API key is configured
- Check console logs for errors

### Title streaming not visible
- Ensure frontend is using the latest data from useQuery
- Verify the mutation is being called multiple times
- Check network tab for subscription updates

### Incorrect or poor titles
- Review the AI prompt and adjust instructions
- Consider using a more powerful model (gpt-4o)
- Add more context or examples to the prompt

## Related Files

### Backend
- `packages/backend/convex/portal/conversations.ts` - Main implementation
- `packages/backend/convex/portal/dynamicAgent.ts` - Agent creation
- `packages/backend/convex/schema.ts` - Database schema

### Frontend
- `apps/portal/modules/main/assistant/components/conversations-sidebar.tsx` - Sidebar display
- Uses standard Convex React hooks for reactivity

## References

- [Convex Agents Documentation](https://docs.convex.dev/agents)
- [Convex Agents Threads](https://docs.convex.dev/agents/threads)
- [AI SDK Documentation](https://sdk.vercel.ai/docs)
- [OpenAI Models](https://platform.openai.com/docs/models)

