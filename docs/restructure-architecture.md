# Architecture Overview - Post Restructure

Visual reference for the new folder structure and architecture.

---

## Monorepo Structure

```
ki-quadrat-monorepo/
│
├── apps/                           # Applications
│   ├── portal/                     # Municipality users (JWT)
│   ├── admin/                      # Admin dashboard (Clerk)
│   └── widget/                     # Public chat widget
│
├── packages/                       # Shared packages
│   ├── backend/                    # Convex backend
│   ├── ui/                         # Component library
│   ├── i18n/                       # Internationalization
│   ├── eslint-config/             # Linting config
│   └── typescript-config/          # TypeScript config
│
├── docs/                           # Documentation
│   ├── restructure-plan.md
│   ├── restructure-checklist.md
│   └── restructure-architecture.md (this file)
│
├── turbo.json                      # Turborepo config
├── package.json                    # Root package.json
├── pnpm-workspace.yaml             # PNPM workspace config
└── README.md
```

---

## Portal App Structure

```
apps/portal/
│
├── app/                            # Next.js 15 App Router
│   ├── [locale]/
│   │   ├── (main)/                 # Main app group
│   │   │   ├── layout.tsx          # With sidebar
│   │   │   ├── page.tsx            # Assistant selection
│   │   │   └── assistant/
│   │   │       └── [threadId]/
│   │   │           ├── layout.tsx
│   │   │           └── page.tsx    # Chat interface
│   │   └── layout.tsx              # Locale wrapper
│   ├── favicon.ico
│   ├── global-error.tsx
│   └── layout.tsx                  # Root layout
│
├── features/                       # ⭐ Feature modules
│   │
│   ├── auth/                       # Authentication
│   │   ├── components/
│   │   │   ├── auth-guard.tsx
│   │   │   └── onboarding-guard.tsx
│   │   ├── hooks/
│   │   │   ├── use-auth.ts
│   │   │   └── use-custom-auth.ts
│   │   ├── lib/
│   │   │   ├── auth-context.tsx
│   │   │   ├── convex-auth-wrapper.tsx
│   │   │   ├── cookie-utils.ts
│   │   │   └── jwt-utils.ts
│   │   └── types/
│   │       └── auth.types.ts
│   │
│   ├── assistant/                  # Assistant selection
│   │   ├── components/
│   │   │   ├── assistant-selector.tsx
│   │   │   └── assistant-card.tsx
│   │   ├── hooks/
│   │   │   └── use-assistants.ts
│   │   └── types/
│   │
│   ├── chat/                       # Chat interface
│   │   ├── components/
│   │   │   ├── conversation.tsx
│   │   │   ├── message-list.tsx
│   │   │   └── chat-input.tsx
│   │   ├── hooks/
│   │   │   ├── use-chat.ts
│   │   │   └── use-stream.ts
│   │   └── types/
│   │
│   ├── conversations/              # Conversation management
│   │   ├── components/
│   │   │   ├── conversations-sidebar.tsx
│   │   │   ├── conversation-item.tsx
│   │   │   ├── edit-title-dialog.tsx
│   │   │   └── delete-conversation-dialog.tsx
│   │   ├── hooks/
│   │   │   └── use-conversations.ts
│   │   └── types/
│   │
│   └── uploads/                    # File & voice uploads
│       ├── components/
│       │   ├── file-upload.tsx
│       │   ├── voice-input.tsx
│       │   └── attachment-list.tsx
│       ├── hooks/
│       │   ├── use-file-upload.ts
│       │   └── use-voice-input.ts
│       └── lib/
│           └── file-utils.ts
│
├── shared/                         # Shared within Portal
│   ├── components/
│   │   ├── layouts/
│   │   └── providers.tsx
│   ├── hooks/
│   │   └── use-mobile.ts
│   ├── lib/
│   │   └── country-utils.ts
│   └── types/
│       └── common.types.ts
│
├── config/                         # Configuration
│   ├── site.ts
│   └── navigation.ts
│
├── i18n/                           # i18n config
│   └── request.ts
│
├── middleware.ts                   # Next.js middleware
├── components.json                 # shadcn config
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Admin App Structure

```
apps/admin/
│
├── app/                            # Next.js 15 App Router
│   ├── [locale]/
│   │   ├── (auth)/                 # Auth routes
│   │   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   │   └── sign-up/[[...sign-up]]/page.tsx
│   │   ├── (main)/                 # Admin routes
│   │   │   ├── layout.tsx          # With sidebar
│   │   │   ├── page.tsx            # Dashboard
│   │   │   ├── users/page.tsx
│   │   │   ├── municipalities/page.tsx
│   │   │   ├── assistants/page.tsx
│   │   │   ├── tools/page.tsx
│   │   │   └── assistant-tools/page.tsx
│   │   └── layout.tsx
│   ├── api/
│   │   └── sentry-example-api/route.ts
│   ├── favicon.ico
│   ├── global-error.tsx
│   └── layout.tsx
│
├── features/                       # ⭐ Feature modules
│   │
│   ├── auth/                       # Clerk authentication
│   │   ├── components/
│   │   │   └── auth-guard.tsx
│   │   └── lib/
│   │
│   ├── users/                      # User management
│   │   ├── components/
│   │   │   ├── user-table.tsx
│   │   │   ├── user-form.tsx
│   │   │   └── user-actions.tsx
│   │   ├── hooks/
│   │   │   └── use-users.ts
│   │   └── types/
│   │       └── user.types.ts
│   │
│   ├── municipalities/             # Municipality management
│   │   ├── components/
│   │   │   ├── municipality-table.tsx
│   │   │   ├── municipality-form.tsx
│   │   │   └── municipality-actions.tsx
│   │   ├── hooks/
│   │   │   └── use-municipalities.ts
│   │   └── types/
│   │
│   ├── assistants/                 # Assistant management
│   │   ├── components/
│   │   │   ├── assistant-table.tsx
│   │   │   ├── assistant-form.tsx
│   │   │   ├── assign-assistant-dialog.tsx
│   │   │   └── assistant-actions.tsx
│   │   ├── hooks/
│   │   │   └── use-assistants.ts
│   │   └── types/
│   │
│   └── tools/                      # Tool management
│       ├── components/
│       │   ├── tool-table.tsx
│       │   ├── tool-form.tsx
│       │   ├── assign-tool-dialog.tsx
│       │   └── tool-actions.tsx
│       ├── hooks/
│       │   └── use-tools.ts
│       └── types/
│
├── shared/                         # Shared within Admin
│   ├── components/
│   │   ├── admin-sidebar.tsx
│   │   ├── gray-logo.tsx
│   │   └── providers.tsx
│   ├── hooks/
│   ├── lib/
│   └── types/
│
├── config/                         # Configuration
│   ├── site.ts
│   └── navigation.ts
│
├── i18n/
│   └── request.ts
│
├── middleware.ts
├── components.json
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Backend (Convex) Structure

```
packages/backend/convex/
│
├── _generated/                     # Auto-generated by Convex
│   ├── api.d.ts
│   ├── dataModel.d.ts
│   └── server.d.ts
│
├── domains/                        # ⭐ Domain-driven organization
│   │
│   ├── auth/                       # Authentication
│   │   ├── portal.ts               # JWT auth (Portal)
│   │   ├── admin.ts                # Clerk auth (Admin) [future]
│   │   └── helpers.ts              # Shared auth helpers
│   │
│   ├── users/                      # User management
│   │   ├── municipalityUsers.ts    # Municipality user CRUD
│   │   ├── adminUsers.ts           # Admin user management [future]
│   │   └── helpers.ts
│   │
│   ├── municipalities/             # Municipality management
│   │   ├── municipalities.ts       # CRUD operations
│   │   ├── assignments.ts          # Municipality-Assistant assignments
│   │   └── helpers.ts
│   │
│   ├── assistants/                 # Assistant management
│   │   ├── assistants.ts           # CRUD operations
│   │   ├── configurations.ts       # Configs & settings
│   │   └── helpers.ts
│   │
│   ├── tools/                      # Tool management
│   │   ├── tools.ts                # CRUD operations
│   │   ├── assignments.ts          # Assistant-Tool assignments
│   │   └── helpers.ts
│   │
│   ├── conversations/              # Conversation handling
│   │   ├── threads.ts              # Thread management
│   │   ├── messages.ts             # Message handling
│   │   ├── streaming.ts            # AI streaming
│   │   ├── titles.ts               # Title generation
│   │   └── helpers.ts
│   │
│   ├── files/                      # File handling
│   │   ├── storage.ts              # Upload/download
│   │   ├── transcription.ts        # Voice transcription
│   │   └── helpers.ts
│   │
│   ├── agents/                     # AI Agents
│   │   ├── dynamicAgent.ts         # Dynamic agent creation
│   │   └── helpers.ts
│   │
│   └── widget/                     # Widget-specific [future]
│       ├── sessions.ts             # Contact sessions
│       ├── conversations.ts        # Widget conversations
│       └── helpers.ts
│
├── lib/                            # ⭐ Shared libraries
│   ├── ai/
│   │   ├── openai.ts               # OpenAI client
│   │   └── providers.ts            # AI provider configs
│   ├── storage/
│   │   └── qdrant.ts               # Qdrant vector DB
│   ├── auth/
│   │   └── helpers.ts              # Cross-domain auth utils
│   └── utils/
│       └── validation.ts           # Validation utilities
│
├── models/                         # ⭐ Data models & helpers
│   ├── user.ts                     # User helpers
│   ├── municipality.ts             # Municipality helpers
│   ├── assistant.ts                # Assistant helpers
│   ├── conversation.ts             # Conversation helpers
│   └── tool.ts                     # Tool helpers
│
├── schema.ts                       # Database schema
├── crons.ts                        # Scheduled jobs
├── auth.config.ts                  # Auth configuration
└── convex.config.ts                # Convex configuration
```

---

## UI Package Structure

```
packages/ui/src/
│
├── components/                     # Component library
│   │
│   ├── ui/                         # ⭐ Generic shadcn components
│   │   ├── button.tsx
│   │   ├── dialog.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── table.tsx
│   │   ├── sidebar.tsx
│   │   ├── avatar.tsx
│   │   ├── badge.tsx
│   │   ├── checkbox.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── form.tsx
│   │   ├── label.tsx
│   │   ├── popover.tsx
│   │   ├── scroll-area.tsx
│   │   ├── separator.tsx
│   │   ├── sheet.tsx
│   │   ├── skeleton.tsx
│   │   ├── switch.tsx
│   │   ├── tabs.tsx
│   │   ├── toast.tsx
│   │   ├── tooltip.tsx
│   │   └── ...
│   │
│   ├── ai/                         # ⭐ AI-specific components
│   │   ├── message.tsx             # Chat message
│   │   ├── prompt-input.tsx        # AI input
│   │   ├── code-block.tsx          # Code rendering
│   │   ├── file-attachment.tsx     # File display
│   │   ├── loader.tsx              # AI loading
│   │   ├── reasoning.tsx           # AI reasoning display
│   │   ├── response.tsx            # AI response
│   │   ├── suggestion.tsx          # Suggestions
│   │   ├── tool.tsx                # Tool execution
│   │   └── ...
│   │
│   ├── layout/                     # ⭐ Layout components
│   │   ├── auth-layout.tsx         # Auth page layout
│   │   ├── infinite-scroll-trigger.tsx
│   │   └── ...
│   │
│   └── common/                     # ⭐ Common app-specific
│       ├── logo.tsx                # KI Quadrat logo
│       ├── assistant-icon.tsx      # Assistant icon
│       ├── conversation-status-icon.tsx
│       ├── theme-switcher.tsx      # Dark/light mode
│       ├── language-switcher.tsx   # de/en switcher
│       ├── glowing-effect.tsx      # Visual effects
│       └── ...
│
├── hooks/                          # Reusable hooks
│   ├── use-mobile.ts
│   ├── use-infinite-scroll.ts
│   ├── use-debounce.ts
│   ├── use-toast.ts
│   └── ...
│
├── lib/                            # Utilities
│   └── utils.ts                    # cn(), classNames, etc.
│
└── styles/                         # Global styles
    └── globals.css                 # Tailwind + custom styles
```

---

## Data Flow Architecture

### Portal User Flow

```
┌─────────────────────────────────────────────────────────────┐
│                       1. User Arrives                        │
│                  (from Komunalnet with JWT)                  │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              2. JWT Verification & Auth                      │
│         features/auth/lib/jwt-utils.ts (Portal)             │
│                          │                                   │
│                          ▼                                   │
│        domains/auth/portal.ts (Convex Backend)              │
│         - ensureMunicipality()                              │
│         - ensureMunicipalityUser()                          │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│           3. User Selects Assistant                          │
│         features/assistant/components/                       │
│                          │                                   │
│                          ▼                                   │
│       domains/municipalities/assignments.ts                  │
│         - Get assigned assistants                           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│        4. Create Conversation & Send Message                 │
│          features/chat/components/                           │
│                          │                                   │
│                          ▼                                   │
│         domains/conversations/threads.ts                     │
│         - createWithMessage()                               │
│                          │                                   │
│                          ▼                                   │
│         domains/agents/dynamicAgent.ts                       │
│         - Create agent with tools                           │
│                          │                                   │
│                          ▼                                   │
│       domains/conversations/streaming.ts                     │
│         - streamInitialResponse()                           │
│                          │                                   │
│                          ▼                                   │
│              lib/ai/openai.ts                               │
│         - Get AI response                                   │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              5. Display Conversation                         │
│      features/conversations/components/                      │
│      + features/chat/components/                            │
└─────────────────────────────────────────────────────────────┘
```

### Admin User Flow

```
┌─────────────────────────────────────────────────────────────┐
│                  1. Admin Signs In                           │
│                     (Clerk Auth)                             │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              2. View Dashboard                               │
│         app/[locale]/(main)/page.tsx                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│           3. Manage Resources                                │
│                                                              │
│   ┌─────────────┐  ┌──────────────┐  ┌──────────────┐     │
│   │   Users     │  │Municipality  │  │  Assistants  │     │
│   │             │  │              │  │              │     │
│   │  features/  │  │  features/   │  │  features/   │     │
│   │   users/    │  │municipality/ │  │ assistants/  │     │
│   │             │  │              │  │              │     │
│   │      ↓      │  │      ↓       │  │      ↓       │     │
│   │  domains/   │  │  domains/    │  │  domains/    │     │
│   │   users/    │  │municipality/ │  │ assistants/  │     │
│   └─────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│   ┌─────────────┐  ┌──────────────────────────────────┐   │
│   │   Tools     │  │    Assistant-Tool Assignment     │   │
│   │             │  │                                  │   │
│   │  features/  │  │      features/assistants/       │   │
│   │   tools/    │  │    + features/tools/            │   │
│   │             │  │                                  │   │
│   │      ↓      │  │             ↓                    │   │
│   │  domains/   │  │  domains/tools/assignments.ts   │   │
│   │   tools/    │  │                                  │   │
│   └─────────────┘  └──────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Import Patterns

### Frontend Imports

```typescript
// ✅ Feature imports (within same app)
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { useAuth } from "@/features/auth/hooks/use-auth";

// ✅ Shared imports (within same app)
import { useMobile } from "@/shared/hooks/use-mobile";

// ✅ Config imports
import { siteConfig } from "@/config/site";

// ✅ UI package imports
import { Button } from "@workspace/ui/components/ui/button";
import { Message } from "@workspace/ui/components/ai/message";
import { Logo } from "@workspace/ui/components/common/logo";

// ✅ i18n imports
import { useTranslations } from "@workspace/i18n";

// ✅ Backend imports
import { api } from "@workspace/backend/_generated/api";
import { Id } from "@workspace/backend/_generated/dataModel";
```

### Backend Imports (Convex)

```typescript
// ✅ Internal API imports
import { internal } from "../_generated/api";

// Usage:
await ctx.runMutation(internal.domains.auth.portal.ensureMunicipality, {...});
await ctx.runQuery(internal.domains.conversations.threads.getByThreadId, {...});

// ✅ Library imports
import { createOpenAIClient } from "../lib/ai/openai";
import { createQdrantClient } from "../lib/storage/qdrant";
import { checkUserAuthenticated } from "../lib/auth/helpers";

// ✅ Model imports
import { getUserFullName } from "../models/user";
import { validateAssistantConfig } from "../models/assistant";

// ✅ Type imports
import { Id, Doc } from "../_generated/dataModel";
import { mutation, query, action, internalMutation } from "../_generated/server";
import { v } from "convex/values";
```

---

## Database Schema Organization

```typescript
// schema.ts
defineSchema({
  // === Auth & Users ===
  users: defineTable({ ... }),
  municipalityUsers: defineTable({ ... })
    .index("by_municipality_id", [...])
    .index("by_external_user_id_and_municipality", [...]),

  // === Organizations ===
  municipalities: defineTable({ ... })
    .index("by_municipality_number", [...]),

  // === AI Configuration ===
  assistants: defineTable({ ... }),
  tools: defineTable({ ... })
    .index("by_name", [...])
    .index("by_type", [...]),

  // === Relationships ===
  municipalityAssistants: defineTable({ ... })
    .index("by_municipality_id", [...])
    .index("by_assistant_id", [...]),
  assistantTools: defineTable({ ... })
    .index("by_assistant_id", [...])
    .index("by_tool_id", [...])
    .index("by_assistant_and_tool", [...]),

  // === Conversations ===
  assistantChats: defineTable({ ... })
    .index("by_municipality_id", [...])
    .index("by_assistant_id", [...])
    .index("by_municipality_user_id", [...])
    .index("by_thread_id", [...]),

  // === Widget ===
  conversations: defineTable({ ... })
    .index("by_municipality_id", [...])
    .index("by_contact_session_id", [...])
    .index("by_thread_id", [...])
    .index("by_status_and_municipality_id", [...]),
  contactSessions: defineTable({ ... })
    .index("by_municipality_id", [...])
    .index("by_expires_at", [...]),
});
```

---

## Technology Stack

### Frontend
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Library:** shadcn/ui
- **State Management:** Convex (real-time)
- **Forms:** React Hook Form + Zod
- **i18n:** next-intl

### Backend
- **Database:** Convex
- **Authentication:**
  - Portal: JWT (from Komunalnet)
  - Admin: Clerk
- **AI:** OpenAI (GPT-4, GPT-4-mini)
- **Vector DB:** Qdrant
- **Agent Framework:** @convex-dev/agent

### Monorepo
- **Package Manager:** pnpm
- **Build System:** Turborepo
- **Workspace:** PNPM Workspaces

---

## Key Principles

### 1. Feature-Based Organization
Each feature is self-contained with its own:
- Components
- Hooks
- Types
- Business logic

### 2. Domain-Driven Backend
Backend is organized by business domain:
- Auth, Users, Municipalities
- Assistants, Tools
- Conversations, Files, Agents

### 3. Clear Separation of Concerns
- **Features:** Feature-specific code
- **Shared:** Reusable across features within app
- **Packages:** Reusable across apps

### 4. Consistent Patterns
All apps follow the same structure for:
- Easy navigation
- Predictable file locations
- Simplified onboarding

### 5. Scalability
- Easy to add new features
- Easy to add new domains
- Easy to split into microservices if needed

---

## Navigation Guide

### "Where do I find...?"

| What | Where |
|------|-------|
| JWT authentication logic | `apps/portal/features/auth/lib/` |
| Conversation sidebar | `apps/portal/features/conversations/components/` |
| Chat interface | `apps/portal/features/chat/components/` |
| Admin sidebar | `apps/admin/shared/components/` |
| Assistant management UI | `apps/admin/features/assistants/` |
| User CRUD operations | `packages/backend/convex/domains/users/` |
| Auth backend logic | `packages/backend/convex/domains/auth/` |
| Conversation backend | `packages/backend/convex/domains/conversations/` |
| AI integration | `packages/backend/convex/lib/ai/` |
| Shadcn components | `packages/ui/src/components/ui/` |
| AI chat components | `packages/ui/src/components/ai/` |
| Translations | `packages/i18n/src/messages/` |
| Database schema | `packages/backend/convex/schema.ts` |

---

**End of Architecture Overview**
