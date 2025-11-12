# Restructure Execution Checklist

Quick reference checklist for tracking restructure progress. Check off items as you complete them.

## Phase 0: Preparation ⏱️ 1 day

- [ ] Create feature branch: `feature/restructure-codebase`
- [ ] Create backup branch: `backup/pre-restructure-YYYYMMDD`
- [ ] Document current imports: Run `scripts/document-imports.sh`
- [ ] Run full build: `pnpm build`
- [ ] Run linting: `pnpm lint`
- [ ] Commit baseline state

## Phase 1: Backend (Convex) ⏱️ 2 days

### Setup
- [ ] Create `domains/` directory structure
- [ ] Create `lib/{ai,storage,auth,utils}` directories
- [ ] Create `models/` directory

### Migrations
- [ ] 1.2: Migrate `lib/` utilities
  - [ ] Move `lib/openai.ts` → `lib/ai/openai.ts`
  - [ ] Move `lib/qdrant.ts` → `lib/storage/qdrant.ts`
  - [ ] Update imports
  - [ ] Test: Convex dev runs without errors
  - [ ] Commit: "refactor(backend): migrate lib utilities"

- [ ] 1.3: Migrate Auth domain
  - [ ] Move `portal/auth.ts` → `domains/auth/portal.ts`
  - [ ] Create `domains/auth/helpers.ts`
  - [ ] Update all imports
  - [ ] Test: Portal JWT auth works
  - [ ] Commit: "refactor(backend): migrate auth domain"

- [ ] 1.4: Migrate Users domain
  - [ ] Create `domains/users/municipalityUsers.ts`
  - [ ] Create `domains/users/helpers.ts`
  - [ ] Update imports
  - [ ] Test: User operations work
  - [ ] Commit: "refactor(backend): migrate users domain"

- [ ] 1.5: Migrate Municipalities domain
  - [ ] Move `municipalities.ts` → `domains/municipalities/municipalities.ts`
  - [ ] Move `municipalityAssistants.ts` → `domains/municipalities/assignments.ts`
  - [ ] Update imports
  - [ ] Test: Municipality CRUD in Admin
  - [ ] Commit: "refactor(backend): migrate municipalities domain"

- [ ] 1.6: Migrate Assistants domain
  - [ ] Move `admin/assistant.ts` → `domains/assistants/assistants.ts`
  - [ ] Create `domains/assistants/helpers.ts`
  - [ ] Update imports
  - [ ] Test: Assistant CRUD in Admin & Portal
  - [ ] Commit: "refactor(backend): migrate assistants domain"

- [ ] 1.7: Migrate Tools domain
  - [ ] Move `admin/tools.ts` → `domains/tools/tools.ts`
  - [ ] Create `domains/tools/assignments.ts`
  - [ ] Update imports
  - [ ] Test: Tool management in Admin
  - [ ] Commit: "refactor(backend): migrate tools domain"

- [ ] 1.8: Migrate Conversations domain
  - [ ] Split `portal/conversations.ts` into:
    - [ ] `domains/conversations/threads.ts`
    - [ ] `domains/conversations/streaming.ts`
    - [ ] `domains/conversations/titles.ts`
  - [ ] Move `portal/messages.ts` → `domains/conversations/messages.ts`
  - [ ] Update imports
  - [ ] Test: Full conversation flow
  - [ ] Commit: "refactor(backend): migrate conversations domain"

- [ ] 1.9: Migrate Files domain
  - [ ] Move `portal/files.ts` → `domains/files/storage.ts`
  - [ ] Move `portal/transcription.ts` → `domains/files/transcription.ts`
  - [ ] Update imports
  - [ ] Test: File upload & transcription
  - [ ] Commit: "refactor(backend): migrate files domain"

- [ ] 1.10: Migrate Agents domain
  - [ ] Move `portal/dynamicAgent.ts` → `domains/agents/dynamicAgent.ts`
  - [ ] Update imports
  - [ ] Test: Agent creation and responses
  - [ ] Commit: "refactor(backend): migrate agents domain"

- [ ] 1.11: Clean up
  - [ ] Remove `convex/portal/` directory
  - [ ] Remove `convex/admin/` directory
  - [ ] Remove old `helper.ts`
  - [ ] Commit: "refactor(backend): remove old directories"

## Phase 2: Portal App ⏱️ 1 day

### Setup
- [ ] Create feature directories: `features/{auth,assistant,chat,conversations,uploads}`
- [ ] Create `shared/` directories
- [ ] Create `config/` directory

### Migrations
- [ ] 2.2: Migrate Auth feature
  - [ ] Move `modules/auth/ui/components/*` → `features/auth/components/`
  - [ ] Move `lib/auth/*` → `features/auth/lib/`
  - [ ] Update imports
  - [ ] Test: Auth flow
  - [ ] Commit: "refactor(portal): migrate auth feature"

- [ ] 2.3: Migrate Conversations feature
  - [ ] Move `modules/main/assistant/components/conversations-sidebar.tsx`
  - [ ] Create edit/delete dialogs
  - [ ] Update imports
  - [ ] Test: Sidebar and conversation management
  - [ ] Commit: "refactor(portal): migrate conversations feature"

- [ ] 2.4: Migrate Chat feature
  - [ ] Move `modules/main/assistant/components/conversation.tsx`
  - [ ] Split into smaller components if needed
  - [ ] Update imports
  - [ ] Test: Chat functionality
  - [ ] Commit: "refactor(portal): migrate chat feature"

- [ ] 2.5: Migrate Uploads feature
  - [ ] Move upload components
  - [ ] Move voice input components
  - [ ] Update imports
  - [ ] Test: File upload & voice
  - [ ] Commit: "refactor(portal): migrate uploads feature"

- [ ] 2.6: Migrate Shared
  - [ ] Move `components/providers.tsx` → `shared/components/`
  - [ ] Move `hooks/use-mobile.ts` → `shared/hooks/`
  - [ ] Move `lib/country-utils.ts` → `shared/lib/`
  - [ ] Update imports
  - [ ] Commit: "refactor(portal): migrate shared"

- [ ] 2.7: Create Config
  - [ ] Create `config/site.ts`
  - [ ] Create `config/navigation.ts`
  - [ ] Commit: "refactor(portal): add config files"

- [ ] 2.8: Clean up
  - [ ] Remove `modules/` directory
  - [ ] Remove old empty directories
  - [ ] Commit: "refactor(portal): remove old directories"

## Phase 3: Admin App ⏱️ 1 day

### Setup
- [ ] Create feature directories: `features/{auth,users,municipalities,assistants,tools}`
- [ ] Create `shared/` directories
- [ ] Create `config/` directory

### Migrations
- [ ] 3.2: Migrate Auth feature
  - [ ] Move auth components
  - [ ] Update imports
  - [ ] Test: Clerk auth
  - [ ] Commit: "refactor(admin): migrate auth feature"

- [ ] 3.2: Migrate Users feature
  - [ ] Create user management components
  - [ ] Update imports
  - [ ] Test: User CRUD
  - [ ] Commit: "refactor(admin): migrate users feature"

- [ ] 3.2: Migrate Municipalities feature
  - [ ] Create municipality components
  - [ ] Update imports
  - [ ] Test: Municipality CRUD
  - [ ] Commit: "refactor(admin): migrate municipalities feature"

- [ ] 3.2: Migrate Assistants feature
  - [ ] Move `modules/assistants/components/assistant-form.tsx`
  - [ ] Move `components/assign-assistant-dialog.tsx`
  - [ ] Update imports
  - [ ] Test: Assistant management
  - [ ] Commit: "refactor(admin): migrate assistants feature"

- [ ] 3.2: Migrate Tools feature
  - [ ] Move `modules/tools/components/*`
  - [ ] Update imports
  - [ ] Test: Tool management
  - [ ] Commit: "refactor(admin): migrate tools feature"

- [ ] 3.3: Migrate Shared
  - [ ] Move `components/admin-sidebar.tsx` → `shared/components/`
  - [ ] Move `components/gray-logo.tsx` → `shared/components/`
  - [ ] Move `components/providers.tsx` → `shared/components/`
  - [ ] Update imports
  - [ ] Commit: "refactor(admin): migrate shared"

- [ ] 3.4: Clean up
  - [ ] Remove `modules/` directory
  - [ ] Remove old `components/` directory
  - [ ] Commit: "refactor(admin): complete restructure"

## Phase 4: UI Package ⏱️ 0.5 days

### Setup
- [ ] Create `components/{ui,ai,layout,common}` directories

### Migrations
- [ ] 4.2: Move Generic UI components
  - [ ] Move shadcn components → `ui/`
  - [ ] Update imports
  - [ ] Test: Components render

- [ ] 4.2: Move AI components
  - [ ] Move `ai-elements/*` → `ai/`
  - [ ] Remove `ai-elements/` directory
  - [ ] Update imports
  - [ ] Test: AI components work

- [ ] 4.2: Move Layout components
  - [ ] Move layout components → `layout/`
  - [ ] Update imports
  - [ ] Test: Layouts work

- [ ] 4.2: Move Common components
  - [ ] Move app-specific shared components → `common/`
  - [ ] Update imports
  - [ ] Test: Common components work

- [ ] 4.3: Update package exports
  - [ ] Update `components/index.ts`
  - [ ] Or maintain backward compatibility

- [ ] 4.4: Update imports across apps
  - [ ] Update Portal imports
  - [ ] Update Admin imports
  - [ ] Update Widget imports
  - [ ] Test all apps

- [ ] Commit: "refactor(ui): reorganize component library"

## Phase 5: Integration & Testing ⏱️ 1 day

### Build & Run
- [ ] 5.1: Clean all builds
  - [ ] Remove `.next` directories
  - [ ] Remove `.turbo` directories
  - [ ] Remove `dist` directories

- [ ] 5.1: Full rebuild
  - [ ] Run `turbo build`
  - [ ] Verify no errors

- [ ] 5.2: Start all apps
  - [ ] Run `turbo dev`
  - [ ] Verify Portal: http://localhost:3002
  - [ ] Verify Admin: http://localhost:3000
  - [ ] Verify Widget: http://localhost:3001
  - [ ] Check Convex dashboard

### User Flow Testing

#### Portal
- [ ] JWT authentication
- [ ] User/municipality registration
- [ ] Assistant selection
- [ ] Create conversation
- [ ] Send message
- [ ] Receive AI response
- [ ] Upload file
- [ ] Use voice input
- [ ] Edit conversation title
- [ ] Delete conversation
- [ ] View conversation history
- [ ] Sidebar navigation
- [ ] Theme switching
- [ ] Language switching

#### Admin
- [ ] Clerk sign in
- [ ] View dashboard
- [ ] User management (CRUD)
- [ ] Municipality management (CRUD)
- [ ] Assistant management (CRUD)
- [ ] Assistant assignment
- [ ] Tool management (CRUD)
- [ ] Tool assignment
- [ ] Delete validation (assistant in use)
- [ ] Sidebar navigation

#### Widget
- [ ] Create contact session
- [ ] Send message
- [ ] Receive response

### Quality Checks
- [ ] 5.4: Run linting: `turbo lint`
- [ ] 5.4: Run type checking: `turbo typecheck`
- [ ] 5.4: Check Convex dashboard for errors
- [ ] 5.5: Test on Chrome
- [ ] 5.5: Test on Firefox
- [ ] 5.5: Test on Safari

- [ ] 5.6: Update documentation
  - [ ] Update README files
  - [ ] Create architecture diagram
  - [ ] Update setup guide
  - [ ] Commit: "docs: update for new structure"

## Phase 6: Cleanup ⏱️ 0.5 days

- [ ] 6.1: Remove unused dependencies
  - [ ] Run `pnpm depcheck`
  - [ ] Remove unused packages

- [ ] 6.2: Optimize Convex indexes
  - [ ] Review all queries
  - [ ] Add missing indexes
  - [ ] Remove redundant indexes

- [ ] 6.3: Code quality
  - [ ] Run `turbo format`
  - [ ] Run `turbo lint --fix`

- [ ] 6.4: Create migration notes
  - [ ] Document changes
  - [ ] Document breaking changes

- [ ] Commit: "chore: final cleanup"

## Phase 7: Deployment

### Pre-Deployment
- [ ] 7.1: Create pull request
- [ ] 7.1: Team review
- [ ] 7.1: Merge to main

### Deployment
- [ ] 7.2: Deploy Convex backend
  - [ ] Run `pnpm convex deploy --prod`
  - [ ] Monitor dashboard

- [ ] 7.3: Deploy Portal app
  - [ ] Build: `pnpm build`
  - [ ] Deploy to hosting
  - [ ] Smoke test

- [ ] 7.3: Deploy Admin app
  - [ ] Build: `pnpm build`
  - [ ] Deploy to hosting
  - [ ] Smoke test

- [ ] 7.3: Deploy Widget app
  - [ ] Build: `pnpm build`
  - [ ] Deploy to hosting
  - [ ] Smoke test

### Post-Deployment
- [ ] 7.4: Test all critical flows in production
- [ ] 7.4: Monitor error logs (24 hours)
- [ ] 7.4: Check performance metrics

## Success Criteria

All must be ✅ before considering migration complete:

- [ ] All apps build without errors
- [ ] All apps run in dev mode without errors
- [ ] All user flows work end-to-end
- [ ] No TypeScript errors
- [ ] No lint errors
- [ ] Convex functions deploy successfully
- [ ] All imports resolve correctly
- [ ] Performance is equal or better
- [ ] No console errors in production
- [ ] Documentation is updated

## Rollback Plan (If Needed)

- [ ] If issues found, follow Rollback Plan in main document
- [ ] Revert merge commit OR deploy from backup branch
- [ ] Notify team
- [ ] Document issues
- [ ] Fix and re-test

## Post-Migration (Within 1 week)

- [ ] Monitor production for errors
- [ ] Gather team feedback
- [ ] Update onboarding docs
- [ ] Create architecture diagrams
- [ ] Document lessons learned

---

**Note:** Check off items as you complete them. Commit frequently. Test thoroughly after each phase.

**See full details in:** `docs/restructure-plan.md`
