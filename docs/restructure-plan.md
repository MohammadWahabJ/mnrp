# KI Quadrat Monorepo Restructure Plan

**Version:** 1.0
**Date:** October 14, 2025
**Status:** Draft - Awaiting Approval

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Current State Analysis](#current-state-analysis)
3. [Convex Best Practices](#convex-best-practices)
4. [Proposed Structure](#proposed-structure)
5. [Naming Conventions](#naming-conventions)
6. [Step-by-Step Migration Process](#step-by-step-migration-process)
7. [Safety Measures & Testing Strategy](#safety-measures--testing-strategy)
8. [Rollback Plan](#rollback-plan)

---

## Executive Summary

This document outlines a comprehensive plan to reorganize the KI Quadrat monorepo into a scalable, maintainable structure following industry best practices and Convex-specific guidelines. The restructure will:

- **Feature-based organization** for better code colocation
- **Domain-driven backend structure** aligned with Convex best practices
- **Consistent patterns** across all applications
- **Zero-downtime migration** with comprehensive safety measures
- **Improved developer experience** with clear boundaries and conventions

**Key Metrics:**
- 3 Applications (Portal, Admin, Widget)
- ~5,334 lines of Convex backend code
- 5 shared packages
- Estimated migration time: 3-5 days (with testing)

---

## Current State Analysis

### Application Structure

```
apps/
├── portal/          # Municipality users (JWT auth)
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── i18n/
│   ├── lib/
│   ├── middleware.ts
│   └── modules/
│       ├── auth/
│       └── main/assistant/
├── admin/           # Admin users (Clerk auth)
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── i18n/
│   ├── lib/
│   ├── middleware.ts
│   └── modules/
│       ├── assistants/
│       ├── auth/
│       └── tools/
└── widget/          # Public chat widget
    ├── app/
    ├── components/
    ├── hooks/
    └── lib/
```

### Backend Structure (Convex)

```
packages/backend/convex/
├── _generated/
├── admin/
│   ├── assistant.ts      (204 lines)
│   └── tools.ts          (264 lines)
├── lib/
│   ├── openai.ts         (13 lines)
│   └── qdrant.ts         (60 lines)
├── portal/
│   ├── assistant.ts      (74 lines)
│   ├── auth.ts           (301 lines)
│   ├── conversations.ts  (546 lines)
│   ├── dynamicAgent.ts   (50 lines)
│   ├── files.ts          (98 lines)
│   ├── messages.ts       (174 lines)
│   ├── tools.ts          (4 lines)
│   ├── transcription.ts  (33 lines)
│   └── users.ts          (0 lines)
├── schema.ts
├── helper.ts
├── municipalities.ts
├── municipalityAssistants.ts
├── users.ts
└── crons.ts
```

### Current Issues

1. **Inconsistent module organization**: Admin uses `modules/` but Portal has incomplete structure
2. **Mixed concerns**: App-specific and shared components are not clearly separated
3. **Backend organization**: Mix of domain-based (`portal/`, `admin/`) and entity-based (root level files)
4. **No clear helper/model layer**: Business logic mixed with API definitions
5. **Empty files**: `portal/users.ts` and `portal/tools.ts` are placeholders

---

## Convex Best Practices

Based on [Convex documentation](https://docs.convex.dev/production/best-practices):

### 1. Function Organization

- **Keep wrappers thin**: Query, mutation, and action wrappers should be minimal
- **Use helper functions**: Create pure TypeScript functions in `convex/lib/` or `convex/models/`
- **Argument validation**: Always use validators for public functions
- **Access control**: Implement checks in public functions using `ctx.auth.getUserIdentity()`

### 2. Code Structure

```typescript
// ❌ BAD: Business logic in function wrapper
export const updateUser = mutation({
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.id);
    // ... 50 lines of business logic ...
  }
});

// ✅ GOOD: Thin wrapper, logic in helper
export const updateUser = mutation({
  handler: async (ctx, args) => {
    return await updateUserHelper(ctx, args);
  }
});
```

### 3. Database Querying

- **Avoid `.filter()`**: Use indexes instead
- **Use `.collect()` sparingly**: Only for small result sets
- **Leverage indexes**: Create indexes for all common query patterns

### 4. Function Types

| Type | Use Case | Database Access | External APIs | Cached |
|------|----------|----------------|---------------|---------|
| **Query** | Read data | ✅ | ❌ | ✅ |
| **Mutation** | Write data | ✅ | ❌ | ❌ |
| **Action** | External calls, AI | ❌ | ✅ | ❌ |
| **Internal** | Scheduled tasks, internal logic | Depends on type | Depends on type | ❌ |

### 5. File Organization

- Group by domain/feature, not by function type
- Use internal functions for server-side logic
- Create helper modules for shared logic

---

## Proposed Structure

### Root Structure

```
ki-quadrat-monorepo/
├── apps/                    # Application projects
├── packages/                # Shared packages
├── docs/                    # Documentation
│   ├── restructure-plan.md
│   └── ...
├── tooling/                 # Development tools (optional future)
├── turbo.json
├── package.json
└── pnpm-workspace.yaml
```

### Apps Structure

#### 1. Portal App (Municipality Users)

```
apps/portal/
├── app/
│   ├── [locale]/
│   │   ├── (main)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                    # Assistant selection
│   │   │   └── assistant/
│   │   │       └── [threadId]/
│   │   │           ├── layout.tsx
│   │   │           └── page.tsx
│   │   └── layout.tsx
│   ├── favicon.ico
│   ├── global-error.tsx
│   └── layout.tsx
│
├── features/                                 # Feature modules (NEW)
│   ├── auth/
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
│   ├── assistant/
│   │   ├── components/
│   │   │   ├── assistant-selector.tsx
│   │   │   └── assistant-card.tsx
│   │   ├── hooks/
│   │   │   └── use-assistants.ts
│   │   ├── lib/
│   │   └── types/
│   │
│   ├── chat/
│   │   ├── components/
│   │   │   ├── conversation.tsx
│   │   │   ├── message-list.tsx
│   │   │   └── chat-input.tsx
│   │   ├── hooks/
│   │   │   ├── use-chat.ts
│   │   │   └── use-stream.ts
│   │   └── types/
│   │
│   ├── conversations/
│   │   ├── components/
│   │   │   ├── conversations-sidebar.tsx
│   │   │   ├── conversation-item.tsx
│   │   │   ├── edit-title-dialog.tsx
│   │   │   └── delete-conversation-dialog.tsx
│   │   ├── hooks/
│   │   │   └── use-conversations.ts
│   │   └── types/
│   │
│   └── uploads/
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
├── shared/                                   # App-specific shared code
│   ├── components/
│   │   ├── layouts/
│   │   │   └── main-layout.tsx
│   │   └── providers.tsx
│   ├── hooks/
│   │   └── use-mobile.ts
│   ├── lib/
│   │   └── country-utils.ts
│   └── types/
│       └── common.types.ts
│
├── config/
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

#### 2. Admin App (Clerk-authenticated)

```
apps/admin/
├── app/
│   ├── [locale]/
│   │   ├── (auth)/
│   │   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   │   └── sign-up/[[...sign-up]]/page.tsx
│   │   ├── (main)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                    # Dashboard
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
├── features/                                 # Feature modules (NEW)
│   ├── auth/
│   │   ├── components/
│   │   │   └── auth-guard.tsx
│   │   └── lib/
│   │
│   ├── users/
│   │   ├── components/
│   │   │   ├── user-table.tsx
│   │   │   ├── user-form.tsx
│   │   │   └── user-actions.tsx
│   │   ├── hooks/
│   │   │   └── use-users.ts
│   │   └── types/
│   │       └── user.types.ts
│   │
│   ├── municipalities/
│   │   ├── components/
│   │   │   ├── municipality-table.tsx
│   │   │   ├── municipality-form.tsx
│   │   │   └── municipality-actions.tsx
│   │   ├── hooks/
│   │   │   └── use-municipalities.ts
│   │   └── types/
│   │
│   ├── assistants/
│   │   ├── components/
│   │   │   ├── assistant-table.tsx
│   │   │   ├── assistant-form.tsx
│   │   │   ├── assign-assistant-dialog.tsx
│   │   │   └── assistant-actions.tsx
│   │   ├── hooks/
│   │   │   └── use-assistants.ts
│   │   └── types/
│   │
│   └── tools/
│       ├── components/
│       │   ├── tool-table.tsx
│       │   ├── tool-form.tsx
│       │   ├── assign-tool-dialog.tsx
│       │   └── tool-actions.tsx
│       ├── hooks/
│       │   └── use-tools.ts
│       └── types/
│
├── shared/                                   # App-specific shared code
│   ├── components/
│   │   ├── admin-sidebar.tsx
│   │   ├── gray-logo.tsx
│   │   └── providers.tsx
│   ├── hooks/
│   ├── lib/
│   └── types/
│
├── config/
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

#### 3. Widget App (Public-facing)

```
apps/widget/
├── app/
│   ├── favicon.ico
│   ├── global-error.tsx
│   ├── layout.tsx
│   └── page.tsx
│
├── features/
│   ├── chat/
│   │   ├── components/
│   │   │   ├── widget-chat.tsx
│   │   │   └── chat-bubble.tsx
│   │   └── hooks/
│   │       └── use-widget-chat.ts
│   │
│   └── contact-session/
│       ├── components/
│       │   └── session-form.tsx
│       ├── hooks/
│       │   └── use-session.ts
│       └── lib/
│           └── session-utils.ts
│
├── shared/
│   ├── components/
│   └── lib/
│
├── components.json
├── next.config.mjs
├── package.json
└── tsconfig.json
```

### Backend Structure (Convex)

Following Convex best practices with domain-driven organization:

```
packages/backend/
├── convex/
│   ├── _generated/
│   │   ├── api.d.ts
│   │   ├── dataModel.d.ts
│   │   └── server.d.ts
│   │
│   ├── domains/                             # Domain-driven organization (NEW)
│   │   │
│   │   ├── auth/
│   │   │   ├── portal.ts                    # Portal JWT authentication
│   │   │   ├── admin.ts                     # Admin Clerk authentication
│   │   │   └── helpers.ts                   # Shared auth helpers
│   │   │
│   │   ├── users/
│   │   │   ├── municipalityUsers.ts         # Municipality user CRUD
│   │   │   ├── adminUsers.ts                # Admin user management
│   │   │   └── helpers.ts                   # User-related helpers
│   │   │
│   │   ├── municipalities/
│   │   │   ├── municipalities.ts            # Municipality CRUD
│   │   │   ├── assignments.ts               # Municipality-Assistant assignments
│   │   │   └── helpers.ts
│   │   │
│   │   ├── assistants/
│   │   │   ├── assistants.ts                # Assistant CRUD
│   │   │   ├── configurations.ts            # Assistant configs
│   │   │   └── helpers.ts
│   │   │
│   │   ├── tools/
│   │   │   ├── tools.ts                     # Tool CRUD
│   │   │   ├── assignments.ts               # Assistant-Tool assignments
│   │   │   └── helpers.ts
│   │   │
│   │   ├── conversations/
│   │   │   ├── threads.ts                   # Thread management
│   │   │   ├── messages.ts                  # Message handling
│   │   │   ├── streaming.ts                 # AI streaming responses
│   │   │   ├── titles.ts                    # Title generation
│   │   │   └── helpers.ts
│   │   │
│   │   ├── files/
│   │   │   ├── storage.ts                   # File upload/download
│   │   │   ├── transcription.ts             # Voice transcription
│   │   │   └── helpers.ts
│   │   │
│   │   ├── agents/
│   │   │   ├── dynamicAgent.ts              # Dynamic agent creation
│   │   │   └── helpers.ts
│   │   │
│   │   └── widget/
│   │       ├── sessions.ts                  # Contact sessions
│   │       ├── conversations.ts             # Widget conversations
│   │       └── helpers.ts
│   │
│   ├── lib/                                  # Shared libraries
│   │   ├── ai/
│   │   │   ├── openai.ts                    # OpenAI integration
│   │   │   └── providers.ts                 # AI provider configs
│   │   ├── storage/
│   │   │   └── qdrant.ts                    # Qdrant vector DB
│   │   ├── auth/
│   │   │   └── helpers.ts                   # Cross-domain auth utils
│   │   └── utils/
│   │       └── validation.ts                # Validation utilities
│   │
│   ├── models/                               # Data models & helpers (NEW)
│   │   ├── user.ts                          # User model helpers
│   │   ├── municipality.ts                  # Municipality helpers
│   │   ├── assistant.ts                     # Assistant helpers
│   │   ├── conversation.ts                  # Conversation helpers
│   │   └── tool.ts                          # Tool helpers
│   │
│   ├── schema.ts                             # Database schema
│   ├── crons.ts                              # Scheduled jobs
│   ├── auth.config.ts                        # Auth configuration
│   └── convex.config.ts                      # Convex configuration
│
└── package.json
```

### Packages Structure

#### UI Package

```
packages/ui/
├── src/
│   ├── components/
│   │   ├── ui/                              # Generic shadcn components
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── table.tsx
│   │   │   ├── sidebar.tsx
│   │   │   └── ...
│   │   │
│   │   ├── ai/                              # AI-specific reusable components
│   │   │   ├── message.tsx
│   │   │   ├── prompt-input.tsx
│   │   │   ├── code-block.tsx
│   │   │   ├── file-attachment.tsx
│   │   │   ├── loader.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/                          # Layout components
│   │   │   ├── auth-layout.tsx
│   │   │   ├── infinite-scroll-trigger.tsx
│   │   │   └── ...
│   │   │
│   │   └── common/                          # Common app-specific
│   │       ├── logo.tsx
│   │       ├── assistant-icon.tsx
│   │       ├── conversation-status-icon.tsx
│   │       ├── theme-switcher.tsx
│   │       ├── language-switcher.tsx
│   │       └── glowing-effect.tsx
│   │
│   ├── hooks/                               # Reusable hooks
│   │   ├── use-mobile.ts
│   │   ├── use-infinite-scroll.ts
│   │   ├── use-debounce.ts
│   │   └── ...
│   │
│   ├── lib/                                 # Utilities
│   │   └── utils.ts
│   │
│   └── styles/
│       └── globals.css
│
├── package.json
├── tsconfig.json
└── README.md
```

#### I18n Package

```
packages/i18n/
├── src/
│   ├── messages/
│   │   ├── de.json
│   │   ├── en.json
│   │   └── index.ts
│   ├── components/
│   │   └── ...
│   ├── lib/
│   │   ├── config.ts
│   │   └── utils.ts
│   ├── types/
│   │   └── i18n.types.ts
│   ├── index.ts
│   ├── middleware.ts
│   ├── navigation.ts
│   ├── plugin.ts
│   ├── routing.ts
│   └── server.ts
│
└── package.json
```

#### New Shared Packages (Optional - Future Enhancement)

```
packages/types/                              # Shared TypeScript types
├── src/
│   ├── api/                                 # API types
│   ├── entities/                            # Domain entities
│   └── common/                              # Common types
└── package.json

packages/utils/                              # Shared utilities
├── src/
│   ├── date/
│   ├── validation/
│   └── formatting/
└── package.json
```

---

## Naming Conventions

### General Principles

1. **Consistency**: Use the same naming pattern throughout the codebase
2. **Clarity**: Names should be self-documenting
3. **Brevity**: Short but descriptive names
4. **Convention**: Follow TypeScript/JavaScript community standards

### File Naming

| Type | Convention | Example |
|------|-----------|---------|
| **Components** | `kebab-case.tsx` | `assistant-form.tsx`, `user-table.tsx` |
| **Hooks** | `use-{feature}.ts` | `use-auth.ts`, `use-assistants.ts` |
| **Types** | `{domain}.types.ts` | `auth.types.ts`, `user.types.ts` |
| **Utilities** | `{purpose}-utils.ts` | `file-utils.ts`, `date-utils.ts` |
| **Contexts** | `{feature}-context.tsx` | `auth-context.tsx` |
| **Convex Functions** | `camelCase.ts` | `assistants.ts`, `conversations.ts` |
| **Helpers** | `helpers.ts` or `{domain}.helpers.ts` | `helpers.ts`, `auth.helpers.ts` |

### Folder Naming

| Type | Convention | Example |
|------|-----------|---------|
| **Features** | `kebab-case` (singular) | `auth/`, `assistant/`, `tool/` |
| **Domains** | `kebab-case` (plural) | `users/`, `municipalities/`, `assistants/` |
| **Shared** | `kebab-case` | `shared/`, `config/`, `lib/` |

### Function Naming (Convex)

#### Queries (Read Operations)

```typescript
// Pattern: get{Entity}[By{Field}]
export const getUserById = query({ ... });
export const getUserByEmail = query({ ... });
export const listUsers = query({ ... });
export const getAllAssistants = query({ ... });

// Internal queries
export const getUserByIdInternal = internalQuery({ ... });
```

#### Mutations (Write Operations)

```typescript
// Pattern: {action}{Entity}
export const createUser = mutation({ ... });
export const updateUser = mutation({ ... });
export const deleteUser = mutation({ ... });
export const assignAssistantToMunicipality = mutation({ ... });

// Internal mutations
export const ensureMunicipality = internalMutation({ ... });
export const updateAssistantChatTitle = internalMutation({ ... });
```

#### Actions (External Operations)

```typescript
// Pattern: {verb}{Purpose}
export const authenticateFromJWT = action({ ... });
export const createWithMessage = action({ ... });
export const generateAndUpdateTitle = action({ ... });

// Internal actions
export const streamInitialResponse = internalAction({ ... });
export const processFileUpload = internalAction({ ... });
```

### Component Naming

```typescript
// Functional components: PascalCase
export const AssistantForm = () => { ... };
export const UserTable = () => { ... };
export const ConversationsSidebar = () => { ... };

// Hooks: camelCase with 'use' prefix
export const useAuth = () => { ... };
export const useAssistants = () => { ... };

// Context: PascalCase with 'Context' suffix
export const AuthContext = createContext({ ... });
```

### Variable Naming

```typescript
// Constants: SCREAMING_SNAKE_CASE
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const DEFAULT_PAGE_SIZE = 20;

// Variables: camelCase
const userId = "user_123";
const assistantName = "Customer Support";

// Boolean: is/has/can prefix
const isAuthenticated = true;
const hasPermission = false;
const canDelete = true;

// Arrays: plural nouns
const users = [];
const assistants = [];

// Functions: camelCase, verb prefix
function createUser() { ... }
function validateInput() { ... }
```

### Type Naming

```typescript
// Interfaces: PascalCase with 'I' prefix (optional)
interface User { ... }
interface IUser { ... }  // Alternative

// Types: PascalCase
type AssistantConfig = { ... };
type MunicipalityUser = { ... };

// Enums: PascalCase
enum UserRole {
  Admin = "admin",
  User = "user",
}

// Generic types: Single uppercase letter
type Result<T> = { data: T; error?: string };
```

### Convex-Specific Conventions

```typescript
// Schema naming: camelCase (database tables)
const schema = defineSchema({
  users: defineTable({ ... }),
  municipalities: defineTable({ ... }),
  assistantChats: defineTable({ ... }),  // Compound names: camelCase
});

// Index naming: by_{field}[_and_{field}]
.index("by_municipality_id", ["municipalityId"])
.index("by_external_user_id_and_municipality", ["externalUserId", "municipalityId"])

// ID types: Id<"tableName">
const userId: Id<"users"> = "...";
const municipalityId: Id<"municipalities"> = "...";
```

---

## Step-by-Step Migration Process

### Phase 0: Preparation (Pre-Migration)

**Duration:** 1 day

#### Step 0.1: Create Feature Branch

```bash
git checkout -b feature/restructure-codebase
```

#### Step 0.2: Backup Current State

```bash
# Create backup branch
git checkout -b backup/pre-restructure-$(date +%Y%m%d)
git push origin backup/pre-restructure-$(date +%Y%m%d)

# Return to feature branch
git checkout feature/restructure-codebase
```

#### Step 0.3: Document Current Imports

Create a script to document all current imports for verification:

```bash
# Save in scripts/document-imports.sh
find apps packages -name "*.ts" -o -name "*.tsx" | \
  xargs grep -h "^import.*from" | \
  sort | uniq > docs/current-imports.txt
```

#### Step 0.4: Run Full Test Suite (if exists)

```bash
pnpm test        # If tests exist
pnpm build       # Ensure current code builds
pnpm lint        # Check for lint errors
```

**Checkpoint:** Commit baseline state
```bash
git add .
git commit -m "chore: document baseline before restructure"
```

---

### Phase 1: Backend Restructure (Convex)

**Duration:** 2 days

**Principle:** Move functions incrementally, test after each domain

#### Step 1.1: Create New Directory Structure

```bash
cd packages/backend/convex

# Create new directories
mkdir -p domains/{auth,users,municipalities,assistants,tools,conversations,files,agents,widget}
mkdir -p domains/{auth,users,municipalities,assistants,tools,conversations,files,agents}/helpers
mkdir -p models
mkdir -p lib/{ai,storage,auth,utils}
```

#### Step 1.2: Migrate `lib/` Directory (Low Risk)

**Files to move:**
- `lib/openai.ts` → `lib/ai/openai.ts`
- `lib/qdrant.ts` → `lib/storage/qdrant.ts`

```bash
# Move files
mv convex/lib/openai.ts convex/lib/ai/openai.ts
mv convex/lib/qdrant.ts convex/lib/storage/qdrant.ts
```

**Update imports in dependent files:**
```typescript
// OLD
import { createOpenAIClient } from "../lib/openai";

// NEW
import { createOpenAIClient } from "../lib/ai/openai";
```

**Test:**
```bash
pnpm --filter @workspace/backend dev  # Start Convex dev
# Verify no errors in console
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): migrate lib utilities to new structure"
```

#### Step 1.3: Migrate Authentication Domain

**Files to migrate:**
- `portal/auth.ts` → `domains/auth/portal.ts`
- `helper.ts` (auth parts) → `domains/auth/helpers.ts`

**Steps:**
1. Copy `portal/auth.ts` to `domains/auth/portal.ts`
2. Update internal imports in the new file
3. Create `domains/auth/helpers.ts` with `checkUserAuthenticated` function
4. Update `_generated/api.d.ts` references (auto-generated, just verify)

**Update all imports throughout codebase:**
```bash
# Find all files importing from portal/auth
grep -r "from.*portal\.auth" packages/backend/convex apps/

# Update each file
# OLD: internal.portal.auth.ensureMunicipality
# NEW: internal.domains.auth.portal.ensureMunicipality
```

**Test:**
```bash
# Test authentication flow in Portal app
pnpm --filter portal dev
# Verify JWT auth works
# Check Convex dashboard for function calls
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): migrate auth domain to new structure"
```

#### Step 1.4: Migrate Users Domain

**Files:**
- Create `domains/users/municipalityUsers.ts`
- Extract user functions from `portal/users.ts` (if any)
- Create `domains/users/helpers.ts` for user-related helpers

**Test:**
```bash
# Test user creation/retrieval in Portal
# Verify user queries work
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): migrate users domain"
```

#### Step 1.5: Migrate Municipalities Domain

**Files:**
- `municipalities.ts` → `domains/municipalities/municipalities.ts`
- `municipalityAssistants.ts` → `domains/municipalities/assignments.ts`

**Steps:**
1. Move files
2. Update imports
3. Create helpers if needed

**Test:**
```bash
# Test municipality operations in Admin app
pnpm --filter admin dev
# Verify CRUD operations
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): migrate municipalities domain"
```

#### Step 1.6: Migrate Assistants Domain

**Files:**
- `admin/assistant.ts` → `domains/assistants/assistants.ts`
- Create `domains/assistants/configurations.ts` for assistant configs
- Create `domains/assistants/helpers.ts`

**Key functions to migrate:**
- `createAssistant`
- `updateAssistant`
- `deleteAssistant`
- `getAllAssistants`
- `getAssistantById`
- `getAssistantWithTools`
- `assignAssistantToMunicipality`

**Test:**
```bash
# Test assistant CRUD in Admin
# Test assistant selection in Portal
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): migrate assistants domain"
```

#### Step 1.7: Migrate Tools Domain

**Files:**
- `admin/tools.ts` → `domains/tools/tools.ts`
- `portal/tools.ts` → Remove (empty file)
- Create `domains/tools/assignments.ts` for assistant-tool assignments

**Test:**
```bash
# Test tool management in Admin
# Test tool assignments
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): migrate tools domain"
```

#### Step 1.8: Migrate Conversations Domain

**Files:**
- `portal/conversations.ts` → Split into:
  - `domains/conversations/threads.ts` (thread management)
  - `domains/conversations/messages.ts` (from `portal/messages.ts`)
  - `domains/conversations/streaming.ts` (streaming responses)
  - `domains/conversations/titles.ts` (title generation)

**Key functions by file:**

**threads.ts:**
- `createConversation`
- `createWithMessage`
- `listUserThreads`
- `getByThreadId`
- `updateConversationTitle`
- `deleteConversation`
- `createAssistantChat` (internal)

**streaming.ts:**
- `streamInitialResponse` (internal action)

**titles.ts:**
- `generateAndUpdateTitle` (internal action)
- `updateAssistantChatTitle` (internal mutation)
- `updateThreadMetadataTitle` (internal action)

**messages.ts:**
- Move from `portal/messages.ts`

**Test:**
```bash
# Test full conversation flow:
# 1. Create conversation
# 2. Send message
# 3. Receive AI response
# 4. Edit title
# 5. Delete conversation
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): migrate conversations domain"
```

#### Step 1.9: Migrate Files Domain

**Files:**
- `portal/files.ts` → `domains/files/storage.ts`
- `portal/transcription.ts` → `domains/files/transcription.ts`

**Test:**
```bash
# Test file upload in Portal
# Test voice transcription
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): migrate files domain"
```

#### Step 1.10: Migrate Agents Domain

**Files:**
- `portal/dynamicAgent.ts` → `domains/agents/dynamicAgent.ts`

**Test:**
```bash
# Test agent creation and responses
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): migrate agents domain"
```

#### Step 1.11: Clean Up Old Files

After verifying all migrations work:

```bash
# Remove old directories
rm -rf convex/portal
rm -rf convex/admin

# Remove old helper.ts if fully migrated
rm convex/helper.ts
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(backend): remove old directory structure"
```

#### Step 1.12: Create Model Helpers (Optional Enhancement)

Create pure TypeScript helper functions in `models/`:

```typescript
// models/user.ts
export function getUserFullName(user: { firstName: string; lastName: string }) {
  return `${user.firstName} ${user.lastName}`;
}

export function validateUserEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Usage in Convex functions
import { getUserFullName, validateUserEmail } from "../models/user";
```

---

### Phase 2: Portal App Restructure

**Duration:** 1 day

#### Step 2.1: Create Feature Directories

```bash
cd apps/portal

mkdir -p features/{auth,assistant,chat,conversations,uploads}/{components,hooks,lib,types}
mkdir -p shared/{components,hooks,lib,types}
mkdir -p config
```

#### Step 2.2: Migrate Auth Feature

**Move files:**
```bash
# From modules/auth/ui/components/
mv modules/auth/ui/components/auth-guard.tsx features/auth/components/
mv modules/auth/ui/components/onboarding-guard.tsx features/auth/components/

# From lib/auth/
mv lib/auth/* features/auth/lib/
```

**Update imports:**
```typescript
// OLD
import { AuthGuard } from "@/modules/auth/ui/components/auth-guard";

// NEW
import { AuthGuard } from "@/features/auth/components/auth-guard";
```

**Files to update:**
- `app/[locale]/(main)/layout.tsx`
- Any other files importing auth components

**Test:**
```bash
pnpm --filter portal dev
# Verify authentication flow
# Check protected routes
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(portal): migrate auth feature"
```

#### Step 2.3: Migrate Conversations Feature

**Move files:**
```bash
mv modules/main/assistant/components/conversations-sidebar.tsx features/conversations/components/
mv modules/main/assistant/components/conversation-id-layout.tsx features/conversations/components/
```

**Create new components** (if edit/delete dialogs exist elsewhere):
- `features/conversations/components/edit-title-dialog.tsx`
- `features/conversations/components/delete-conversation-dialog.tsx`

**Update imports throughout app.**

**Test:**
```bash
# Test sidebar functionality
# Test conversation listing
# Test edit/delete
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(portal): migrate conversations feature"
```

#### Step 2.4: Migrate Chat Feature

**Move files:**
```bash
mv modules/main/assistant/components/conversation.tsx features/chat/components/
```

**Split if needed:**
- `features/chat/components/message-list.tsx`
- `features/chat/components/chat-input.tsx`

**Update imports.**

**Test:**
```bash
# Test chat functionality
# Test message sending/receiving
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(portal): migrate chat feature"
```

#### Step 2.5: Migrate Uploads Feature

**If upload components exist, move them to:**
- `features/uploads/components/file-upload.tsx`
- `features/uploads/components/voice-input.tsx`

**Test:**
```bash
# Test file uploads
# Test voice input
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(portal): migrate uploads feature"
```

#### Step 2.6: Migrate Shared Components

**Move:**
```bash
mv components/providers.tsx shared/components/
```

**Move hooks:**
```bash
mv hooks/use-mobile.ts shared/hooks/
```

**Update imports.**

**Checkpoint:**
```bash
git add .
git commit -m "refactor(portal): migrate shared components"
```

#### Step 2.7: Create Config Files

```typescript
// config/site.ts
export const siteConfig = {
  name: "KI Quadrat Portal",
  description: "Municipality AI Assistant Portal",
  url: process.env.NEXT_PUBLIC_SITE_URL,
};

// config/navigation.ts
export const navigationItems = [
  { href: "/", label: "Home" },
  // ...
];
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(portal): add config files"
```

#### Step 2.8: Clean Up Old Directories

```bash
rm -rf modules/
rm -rf components/ (if empty)
rm -rf hooks/ (if empty)
rm -rf lib/ (if empty, keep country-utils.ts in shared/)
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(portal): remove old directory structure"
```

---

### Phase 3: Admin App Restructure

**Duration:** 1 day

Follow similar pattern as Portal:

#### Step 3.1: Create Feature Directories

```bash
cd apps/admin

mkdir -p features/{auth,users,municipalities,assistants,tools}/{components,hooks,lib,types}
mkdir -p shared/{components,hooks,lib,types}
mkdir -p config
```

#### Step 3.2: Migrate Features One by One

**Auth:**
```bash
mv modules/auth/ui/components/auth-guard.tsx features/auth/components/
```

**Assistants:**
```bash
mv modules/assistants/components/assistant-form.tsx features/assistants/components/
```

**Tools:**
```bash
mv modules/tools/components/tool-form.tsx features/tools/components/
mv modules/tools/components/assign-tool-dialog.tsx features/tools/components/
```

**Update imports in:**
- Page files (`app/[locale]/(main)/**/page.tsx`)
- Layout files
- Other components

**Test each feature after migration.**

#### Step 3.3: Migrate Shared Components

```bash
mv components/admin-sidebar.tsx shared/components/
mv components/gray-logo.tsx shared/components/
mv components/assign-assistant-dialog.tsx features/assistants/components/
mv components/providers.tsx shared/components/
```

#### Step 3.4: Clean Up

```bash
rm -rf modules/
rm -rf components/ (if empty)
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(admin): complete app restructure"
```

---

### Phase 4: UI Package Reorganization

**Duration:** 0.5 days

#### Step 4.1: Create New Directory Structure

```bash
cd packages/ui/src/components

mkdir -p ui
mkdir -p ai
mkdir -p layout
mkdir -p common
```

#### Step 4.2: Categorize and Move Components

**Generic UI components → ui/:**
```bash
mv button.tsx ui/
mv dialog.tsx ui/
mv card.tsx ui/
mv input.tsx ui/
mv select.tsx ui/
mv table.tsx ui/
mv sidebar.tsx ui/
# ... all shadcn components
```

**AI components → ai/:**
```bash
mv ai-elements/message.tsx ai/
mv ai-elements/prompt-input.tsx ai/
mv ai-elements/code-block.tsx ai/
mv ai-elements/file-attachment.tsx ai/
# ... move all from ai-elements/
rmdir ai-elements/
```

**Layout components → layout/:**
```bash
mv auth-layout.tsx layout/
mv infinite-scroll-trigger.tsx layout/
```

**Common app components → common/:**
```bash
mv logo.tsx common/
mv assistant-icon.tsx common/
mv conversation-status-icon.tsx common/
mv theme-switcher.tsx common/
mv language-switcher.tsx common/
mv glowing-effect.tsx common/
```

#### Step 4.3: Update Package Exports

```typescript
// packages/ui/src/components/index.ts

// UI Components
export * from "./ui/button";
export * from "./ui/dialog";
export * from "./ui/card";
// ...

// AI Components
export * from "./ai/message";
export * from "./ai/prompt-input";
// ...

// Layout Components
export * from "./layout/auth-layout";
// ...

// Common Components
export * from "./common/logo";
export * from "./common/assistant-icon";
// ...
```

#### Step 4.4: Update Imports Across All Apps

This is the most tedious part. Use find/replace:

```bash
# Find all imports from @workspace/ui
grep -r "from '@workspace/ui" apps/

# Update each file
# OLD: import { Button } from "@workspace/ui/components/button"
# NEW: import { Button } from "@workspace/ui/components/ui/button"
```

**Or**, update barrel exports to maintain compatibility:
```typescript
// packages/ui/src/components/button.tsx
export { Button } from "./ui/button";
```

**Test:**
```bash
pnpm build  # Build all packages
pnpm --filter portal dev
pnpm --filter admin dev
pnpm --filter widget dev
```

**Checkpoint:**
```bash
git add .
git commit -m "refactor(ui): reorganize component library structure"
```

---

### Phase 5: Final Integration & Testing

**Duration:** 1 day

#### Step 5.1: Full Build Test

```bash
# Clean all builds
pnpm clean  # if script exists, or manually:
rm -rf apps/*/. next
rm -rf packages/*/.turbo
rm -rf packages/*/dist

# Full rebuild
turbo build

# Check for any errors
```

#### Step 5.2: Run All Apps Simultaneously

```bash
# Start all apps
turbo dev

# Verify:
# - Portal: http://localhost:3002
# - Admin: http://localhost:3000
# - Widget: http://localhost:3001
# - Convex: Check dashboard
```

#### Step 5.3: Full User Flow Testing

**Portal (Municipality Users):**
1. ✅ Arrive with JWT token
2. ✅ Verify JWT authentication
3. ✅ Register/update user and municipality
4. ✅ Select assistant from list
5. ✅ Create new conversation
6. ✅ Send message
7. ✅ Receive AI response
8. ✅ Upload file
9. ✅ Use voice input
10. ✅ Edit conversation title
11. ✅ Delete conversation
12. ✅ View conversation history

**Admin (Clerk Users):**
1. ✅ Sign in with Clerk
2. ✅ View dashboard
3. ✅ Manage users
4. ✅ Manage municipalities
5. ✅ Create assistant
6. ✅ Update assistant
7. ✅ Delete assistant (with checks)
8. ✅ Assign assistant to municipality
9. ✅ Create tool
10. ✅ Assign tool to assistant
11. ✅ Delete tool

**Widget (Public):**
1. ✅ Create contact session
2. ✅ Send message
3. ✅ Receive response

#### Step 5.4: Check for Regressions

```bash
# Run linting
turbo lint

# Run type checking
turbo typecheck  # if script exists

# Run tests (if any)
turbo test
```

#### Step 5.5: Performance Check

- Check Convex dashboard for function execution times
- Monitor for any slow queries
- Check browser console for errors
- Test on different browsers (Chrome, Firefox, Safari)

#### Step 5.6: Update Documentation

- Update README files in each app
- Document new structure in main README
- Update developer setup guide
- Create architecture diagram

**Checkpoint:**
```bash
git add .
git commit -m "docs: update documentation for new structure"
```

---

### Phase 6: Cleanup & Optimization

**Duration:** 0.5 days

#### Step 6.1: Remove Unused Imports

```bash
# Use a tool like depcheck or manually review
pnpm add -D depcheck
pnpm depcheck

# Remove unused dependencies
```

#### Step 6.2: Optimize Convex Indexes

Review all database queries and ensure proper indexes exist:

```typescript
// Check schema.ts for index coverage
// Add missing indexes for common queries
```

#### Step 6.3: Code Quality

```bash
# Format all code
turbo format  # or
pnpm format

# Final lint check
turbo lint --fix
```

#### Step 6.4: Create Migration Notes

Document:
- What changed
- Why it changed
- How to navigate new structure
- Breaking changes (if any)

**Checkpoint:**
```bash
git add .
git commit -m "chore: final cleanup and optimization"
```

---

### Phase 7: Deployment

#### Step 7.1: Merge to Main

```bash
# Push feature branch
git push origin feature/restructure-codebase

# Create pull request
# Review with team
# Merge to main
```

#### Step 7.2: Deploy Backend (Convex)

```bash
cd packages/backend
pnpm convex deploy --prod

# Monitor deployment
# Check Convex dashboard for errors
```

#### Step 7.3: Deploy Apps

```bash
# Deploy Portal
cd apps/portal
pnpm build
# Deploy to your hosting (Vercel, etc.)

# Deploy Admin
cd apps/admin
pnpm build
# Deploy to your hosting

# Deploy Widget
cd apps/widget
pnpm build
# Deploy to your hosting
```

#### Step 7.4: Smoke Test Production

- Test all critical user flows in production
- Monitor error logs
- Check performance metrics

---

## Safety Measures & Testing Strategy

### Pre-Migration Safety Checklist

- [ ] Create backup branch
- [ ] Document all current imports
- [ ] Run full build successfully
- [ ] All tests passing (if any)
- [ ] Convex dev environment running
- [ ] Team notified of migration

### During Migration Safety Measures

#### 1. Incremental Commits

- Commit after each domain/feature migration
- Use descriptive commit messages
- Don't combine multiple migrations in one commit

#### 2. Continuous Testing

After each phase:
```bash
# Build check
turbo build

# Dev check
turbo dev

# Lint check
turbo lint
```

#### 3. Convex Function Verification

After each Convex migration:
- Check Convex dashboard for errors
- Verify function deployments
- Test functions via dashboard
- Monitor logs

#### 4. Import Verification Script

Create a script to verify all imports are resolvable:

```javascript
// scripts/verify-imports.js
const { execSync } = require('child_process');

try {
  // Type check all packages
  execSync('pnpm -r exec tsc --noEmit', { stdio: 'inherit' });
  console.log('✅ All imports verified');
} catch (error) {
  console.error('❌ Import errors found');
  process.exit(1);
}
```

Run after each migration:
```bash
node scripts/verify-imports.js
```

### Testing Checklist

#### Backend (Convex)

- [ ] All queries return expected data
- [ ] All mutations persist data correctly
- [ ] All actions execute successfully
- [ ] Authentication works (JWT & Clerk)
- [ ] File uploads work
- [ ] AI responses stream correctly
- [ ] Scheduled jobs run
- [ ] Indexes are used (check Convex dashboard)

#### Frontend (Apps)

**Portal:**
- [ ] JWT authentication flow
- [ ] User registration/update
- [ ] Assistant selection
- [ ] Conversation creation
- [ ] Message sending/receiving
- [ ] File uploads
- [ ] Voice input
- [ ] Conversation editing
- [ ] Conversation deletion
- [ ] Sidebar navigation
- [ ] Internationalization (i18n)
- [ ] Theme switching

**Admin:**
- [ ] Clerk authentication
- [ ] User management CRUD
- [ ] Municipality management CRUD
- [ ] Assistant management CRUD
- [ ] Tool management CRUD
- [ ] Assistant assignment
- [ ] Tool assignment
- [ ] Delete checks (assistant in use)
- [ ] Sidebar navigation

**Widget:**
- [ ] Contact session creation
- [ ] Message sending
- [ ] AI response receiving

### Error Monitoring

Set up monitoring for:
- Convex function errors
- Frontend console errors
- Build errors
- Type errors
- Lint warnings

### Performance Monitoring

Monitor:
- Convex function execution times
- Page load times
- Bundle sizes (before/after)
- API response times

---

## Rollback Plan

### Immediate Rollback (During Migration)

If critical issues are found during migration:

```bash
# Abandon current work
git reset --hard HEAD

# Or, if you want to save work
git stash

# Return to main branch
git checkout main
```

### Post-Merge Rollback (After Deployment)

If issues are found in production after merge:

#### Option 1: Revert Commit

```bash
# Find the merge commit
git log --oneline

# Revert the merge
git revert -m 1 <merge-commit-hash>

# Push revert
git push origin main
```

#### Option 2: Deploy from Backup Branch

```bash
# Checkout backup branch
git checkout backup/pre-restructure-$(date +%Y%m%d)

# Deploy from backup branch
cd packages/backend
pnpm convex deploy --prod

cd apps/portal
pnpm build
# Deploy

cd apps/admin
pnpm build
# Deploy
```

### Convex Rollback

If Convex backend has issues:

1. **Via Dashboard:**
   - Go to Convex Dashboard
   - Navigate to "Deployments"
   - Rollback to previous deployment

2. **Via CLI:**
   ```bash
   cd packages/backend
   # Deploy previous version
   git checkout <previous-commit>
   pnpm convex deploy --prod
   ```

### Recovery Checklist

If rollback is needed:

- [ ] Notify team immediately
- [ ] Document the issue
- [ ] Rollback backend (Convex)
- [ ] Rollback frontends
- [ ] Verify production is working
- [ ] Investigate root cause
- [ ] Fix issues
- [ ] Re-test thoroughly
- [ ] Re-deploy

---

## Migration Script (Optional)

For automated file moving:

```bash
#!/bin/bash
# scripts/migrate-backend.sh

set -e  # Exit on error

echo "🚀 Starting Backend Migration..."

# Backup
echo "📦 Creating backup..."
git checkout -b backup/pre-backend-migration-$(date +%Y%m%d)
git push origin backup/pre-backend-migration-$(date +%Y%m%d)

# Create feature branch
git checkout -b feature/backend-restructure

# Create directories
echo "📁 Creating new directory structure..."
cd packages/backend/convex
mkdir -p domains/{auth,users,municipalities,assistants,tools,conversations,files,agents,widget}
mkdir -p lib/{ai,storage,auth,utils}
mkdir -p models

# Move lib files
echo "📦 Moving lib files..."
mv lib/openai.ts lib/ai/openai.ts
mv lib/qdrant.ts lib/storage/qdrant.ts

# Commit
git add .
git commit -m "refactor(backend): create new directory structure"

echo "✅ Phase 1 complete. Continue with manual migration of domain files."
```

---

## Success Criteria

The migration is considered successful when:

1. ✅ All apps build without errors
2. ✅ All apps run in dev mode without errors
3. ✅ All user flows work end-to-end
4. ✅ No TypeScript errors
5. ✅ No lint errors
6. ✅ Convex functions deploy successfully
7. ✅ All imports resolve correctly
8. ✅ Performance is equal or better than before
9. ✅ No console errors in production
10. ✅ Documentation is updated

---

## Post-Migration Tasks

### Immediate (Within 1 week)

- [ ] Monitor production for errors
- [ ] Gather team feedback
- [ ] Update onboarding documentation
- [ ] Create architecture diagrams
- [ ] Document migration lessons learned

### Short-term (Within 1 month)

- [ ] Add tests for critical flows
- [ ] Optimize bundle sizes
- [ ] Review and optimize Convex indexes
- [ ] Create developer guidelines document
- [ ] Set up automated testing

### Long-term (3+ months)

- [ ] Consider adding `packages/types` for shared types
- [ ] Consider adding `packages/utils` for shared utilities
- [ ] Evaluate component library organization
- [ ] Assess if further domain splitting is needed
- [ ] Review and refactor based on usage patterns

---

## Resources & References

### Convex Documentation
- [Best Practices](https://docs.convex.dev/production/best-practices)
- [Functions](https://docs.convex.dev/functions)
- [File Storage](https://docs.convex.dev/file-storage)
- [Schemas](https://docs.convex.dev/database/schemas)

### Community Resources
- [Next.js Documentation](https://nextjs.org/docs)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [Feature-Sliced Design](https://feature-sliced.design/)

---

## Appendix A: Import Path Mapping

### TypeScript Path Aliases

Ensure `tsconfig.json` in each app has correct path aliases:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"],
      "@/features/*": ["./features/*"],
      "@/shared/*": ["./shared/*"],
      "@/config/*": ["./config/*"]
    }
  }
}
```

### Convex Import Paths

```typescript
// Internal API imports
import { internal } from "../_generated/api";

// Usage
internal.domains.auth.portal.ensureMunicipality
internal.domains.conversations.threads.createAssistantChat
internal.domains.files.storage.uploadFile
```

---

## Appendix B: File Move Reference Table

### Backend (Convex)

| Old Path | New Path | Status |
|----------|----------|--------|
| `lib/openai.ts` | `lib/ai/openai.ts` | ✓ |
| `lib/qdrant.ts` | `lib/storage/qdrant.ts` | ✓ |
| `portal/auth.ts` | `domains/auth/portal.ts` | ✓ |
| `admin/assistant.ts` | `domains/assistants/assistants.ts` | ✓ |
| `admin/tools.ts` | `domains/tools/tools.ts` | ✓ |
| `portal/conversations.ts` | `domains/conversations/threads.ts` | ✓ |
| `portal/messages.ts` | `domains/conversations/messages.ts` | ✓ |
| `portal/files.ts` | `domains/files/storage.ts` | ✓ |
| `portal/transcription.ts` | `domains/files/transcription.ts` | ✓ |
| `portal/dynamicAgent.ts` | `domains/agents/dynamicAgent.ts` | ✓ |
| `municipalities.ts` | `domains/municipalities/municipalities.ts` | ✓ |
| `municipalityAssistants.ts` | `domains/municipalities/assignments.ts` | ✓ |
| `helper.ts` | `domains/auth/helpers.ts` + others | ✓ |

### Portal App

| Old Path | New Path | Status |
|----------|----------|--------|
| `modules/auth/ui/components/auth-guard.tsx` | `features/auth/components/auth-guard.tsx` | ✓ |
| `lib/auth/*` | `features/auth/lib/*` | ✓ |
| `modules/main/assistant/components/conversations-sidebar.tsx` | `features/conversations/components/conversations-sidebar.tsx` | ✓ |
| `modules/main/assistant/components/conversation.tsx` | `features/chat/components/conversation.tsx` | ✓ |
| `components/providers.tsx` | `shared/components/providers.tsx` | ✓ |
| `hooks/use-mobile.ts` | `shared/hooks/use-mobile.ts` | ✓ |

### Admin App

| Old Path | New Path | Status |
|----------|----------|--------|
| `modules/auth/ui/components/auth-guard.tsx` | `features/auth/components/auth-guard.tsx` | ✓ |
| `modules/assistants/components/assistant-form.tsx` | `features/assistants/components/assistant-form.tsx` | ✓ |
| `modules/tools/components/tool-form.tsx` | `features/tools/components/tool-form.tsx` | ✓ |
| `components/admin-sidebar.tsx` | `shared/components/admin-sidebar.tsx` | ✓ |
| `components/assign-assistant-dialog.tsx` | `features/assistants/components/assign-assistant-dialog.tsx` | ✓ |

### UI Package

| Old Path | New Path | Status |
|----------|----------|--------|
| `components/button.tsx` | `components/ui/button.tsx` | ✓ |
| `components/ai-elements/message.tsx` | `components/ai/message.tsx` | ✓ |
| `components/auth-layout.tsx` | `components/layout/auth-layout.tsx` | ✓ |
| `components/logo.tsx` | `components/common/logo.tsx` | ✓ |

---

## Appendix C: Testing Scenarios

### Backend Testing Scenarios

```typescript
// Test: Authentication Flow (Portal)
1. Call: authenticateFromJWT with valid JWT
2. Verify: Municipality created/updated
3. Verify: User created/updated
4. Assert: Returns municipalityId and municipalityUserId

// Test: Create Conversation with Message
1. Call: createWithMessage
2. Verify: Thread created
3. Verify: AssistantChat record created
4. Verify: User message saved
5. Verify: AI response generated
6. Verify: Title generated

// Test: Assistant CRUD (Admin)
1. Call: createAssistant
2. Verify: Assistant created
3. Call: updateAssistant
4. Verify: Assistant updated
5. Call: deleteAssistant with active conversations
6. Verify: Error thrown
7. Call: deleteAssistant without conversations
8. Verify: Assistant deleted
```

### Frontend Testing Scenarios

```typescript
// Portal: Full User Journey
1. Navigate with JWT token
2. Verify redirect to auth
3. Verify token validation
4. Verify user registration
5. View assistant list
6. Select assistant
7. Create conversation
8. Send message
9. Receive response
10. Upload file
11. Edit conversation title
12. Delete conversation

// Admin: Assistant Management
1. Sign in with Clerk
2. Navigate to Assistants
3. Click "Create Assistant"
4. Fill form and submit
5. Verify assistant in list
6. Click "Edit"
7. Update details
8. Verify updates
9. Click "Assign to Municipality"
10. Select municipality
11. Verify assignment
12. Try to delete (should warn if in use)
```

---

## Appendix D: Common Migration Issues & Solutions

### Issue 1: Import Path Not Found

**Error:**
```
Cannot find module '@/modules/auth/ui/components/auth-guard'
```

**Solution:**
```typescript
// Update import path
import { AuthGuard } from "@/features/auth/components/auth-guard";
```

### Issue 2: Convex Function Not Found

**Error:**
```
Function "portal.auth.ensureMunicipality" not found
```

**Solution:**
```typescript
// Update API path
internal.domains.auth.portal.ensureMunicipality
```

### Issue 3: Circular Dependency

**Error:**
```
Circular dependency detected
```

**Solution:**
- Extract shared types to separate file
- Use lazy imports
- Restructure dependencies

### Issue 4: Build Error After Move

**Error:**
```
Module not found: Can't resolve '../lib/utils'
```

**Solution:**
```bash
# Clear build cache
rm -rf .next .turbo dist node_modules/.cache

# Reinstall
pnpm install

# Rebuild
pnpm build
```

---

## Sign-off

This restructure plan has been reviewed and is ready for execution.

**Prepared by:** [Your Name]
**Date:** October 14, 2025
**Approved by:** [Team Lead]
**Execution Date:** [TBD]

---

**End of Document**
