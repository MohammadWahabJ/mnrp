import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const schema = defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    // role: v.string(),
  }),
  municipalities: defineTable({
    municipalityNumber: v.number(),
    municipalityName: v.string(),
    municipalityAddress: v.string(),
    municipalityCity: v.string(),
    municipalityZip: v.string(),
    municipalityEmail: v.string(),
    municipalityPhone: v.optional(v.string()),
  }).index("by_municipality_number", ["municipalityNumber"]),
  municipalityUsers: defineTable({
    externalUserId: v.string(), // user_id from JWT
    firstName: v.string(), // user_vorname
    lastName: v.string(), // user_nachname
    email: v.string(), // user_email
    role: v.string(), // gemeinde_role
    municipalityId: v.id("municipalities"),
  })
    .index("by_municipality_id", ["municipalityId"])
    .index("by_external_user_id_and_municipality", ["externalUserId", "municipalityId"]),
  assistants: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    baseSystemPrompt: v.string(),
    model: v.string(), // e.g., "gpt-4o", "gpt-4o-mini"
    maxSteps: v.optional(v.number()), // Maximum number of steps for the agent
  }),

  tools: defineTable({
    name: v.string(), // "qdrant_search"
    description: v.string(),
    type: v.string(), // "qdrant", "web", etc.
  })
    .index("by_name", ["name"])
    .index("by_type", ["type"]),

  assistantTools: defineTable({
    assistantId: v.id("assistants"),
    toolId: v.id("tools"),
    // Qdrant-specific configuration
    collectionName: v.string(), // "vienna", "salzburg", etc.
    // Optional runtime defaults
    defaultLimit: v.optional(v.number()),
    defaultFilter: v.optional(v.string()), // JSON string for complex filters
  })
    .index("by_assistant_id", ["assistantId"])
    .index("by_tool_id", ["toolId"])
    .index("by_assistant_and_tool", ["assistantId", "toolId"]),

  assistantChats: defineTable({
    threadId: v.string(),
    municipalityId: v.id("municipalities"),
    assistantId: v.id("assistants"),
    municipalityUserId: v.optional(v.id("municipalityUsers")), // Optional for migration
    userId: v.optional(v.string()), // Keep for backward compatibility during migration
    title: v.string(),
  })
    .index("by_municipality_id", ["municipalityId"])
    .index("by_assistant_id", ["assistantId"])
    .index("by_municipality_user_id", ["municipalityUserId"])
    .index("by_user_id", ["userId"]) // Keep for backward compatibility
    .index("by_thread_id", ["threadId"]),
  municipalityAssistants: defineTable({
    municipalityId: v.id("municipalities"),
    assistantId: v.id("assistants"),
  })
    .index("by_assistant_id", ["assistantId"])
    .index("by_municipality_id", ["municipalityId"]),
  conversations: defineTable({
    threadId: v.string(),
    municipalityId: v.id("municipalities"),
    contactSessionId: v.id("contactSessions"),
    status: v.union(
      v.literal("unresolved"),
      v.literal("escalated"),
      v.literal("resolved")
    ),
  })
    .index("by_municipality_id", ["municipalityId"])
    .index("by_contact_session_id", ["contactSessionId"])
    .index("by_thread_id", ["threadId"])
    .index("by_status_and_municipality_id", ["status", "municipalityId"]),
  contactSessions: defineTable({
    name: v.string(),
    email: v.string(),
    municipalityId: v.id("municipalities"),
    expiresAt: v.number(),
    metadata: v.optional(
      v.object({
        userAgent: v.optional(v.string()),
        language: v.optional(v.string()),
        languages: v.optional(v.string()),
        platform: v.optional(v.string()),
        vendor: v.optional(v.string()),
        screenResolution: v.optional(v.string()),
        viewportSize: v.optional(v.string()),
        timezone: v.optional(v.string()),
        timezoneOffset: v.optional(v.number()),
        cookieEnabled: v.optional(v.boolean()),
        referrer: v.optional(v.string()),
        currentUrl: v.optional(v.string()),
      })
    ),
  })
    .index("by_municipality_id", ["municipalityId"])
    .index("by_expires_at", ["expiresAt"]),
  messageFeedback: defineTable({
    messageId: v.string(), // UIMessage.id from agent component
    threadId: v.string(), // for cascade deletion
    municipalityUserId: v.id("municipalityUsers"),
    feedbackType: v.union(v.literal("positive"), v.literal("negative")),
    comment: v.optional(v.string()), // optional feedback details
    userPrompt: v.string(), // user's question for context
    assistantResponse: v.string(), // AI's response for context
  })
    .index("by_message_id", ["messageId"])
    .index("by_thread_id", ["threadId"])
    .index("by_municipality_user_id", ["municipalityUserId"])
    .index("by_message_and_user", ["messageId", "municipalityUserId"]),
});

export default schema;
