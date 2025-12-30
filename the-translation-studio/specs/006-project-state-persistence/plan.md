# Plan for 006-project-state-persistence

## Problem Statement
The Translation Studio application currently loses project state on browser refresh, causing users to lose their work and waste tokens on re-translating already-completed chapters. While LLM response caching (005) prevents redundant API calls for identical requests, the application state (which chapters are complete, their translated text) is not persisted, leading to:

1. **Token waste**: Users may trigger re-translation of chapters that were already translated
2. **Work loss**: Unsaved translations are lost on refresh
3. **Poor UX**: Users must complete work in a single session or lose progress

## Solution Approach (DHH-style Pragmatism)

The proposed solution focuses on automatic, transparent persistence of project state using IndexedDB, following the principle of "don't make users configure what we can infer."

1. **Auto-save on completion**: Save translations immediately when Polyglot agent finishes (we know exactly when this happens)
2. **Session restoration**: Restore project state on app startup so users pick up where they left off
3. **Leverage existing infrastructure**: Extend the existing cacheService pattern for IndexedDB operations
4. **Preserve existing behavior**: Manual save button still works, auto-save is additive
5. **Fail gracefully**: If persistence fails, app works as before (no blocking)

## Technical Implementation Highlights

- A new `projectPersistenceService.ts` will handle all project state persistence using IndexedDB
- Integration points in `geminiService.ts` to trigger auto-save when translations complete
- New `useProjectState.ts` React hook for components that need project state access
- Modified `App.tsx` to attempt session restoration on startup
- Metadata tracking for project listing and management

## Implementation Phases

### Phase 1: Foundation - Project Persistence Service
Create the core persistence layer:
- Define TypeScript interfaces for Project, ChapterTranslation, GlossaryState
- Implement IndexedDB setup with object stores for projects, chapters, glossary, metadata
- Implement CRUD operations: saveProject, getProject, deleteProject, listProjects
- Implement chapter translation auto-save with proper status handling
- Test storage/retrieval of project data

**Files created/modified:**
- `services/projectPersistenceService.ts` (new)

### Phase 2: Integration - Gemini Service Auto-Save
Hook translation completion to persistence:
- Modify `translateChapter()` in geminiService.ts to call persistence service on success
- Only save when status is set to "complete" (avoid partial/invalid states)
- Return persisted data along with translation result
- Ensure async operations don't block UI

**Files modified:**
- `services/geminiService.ts` (updated)

### Phase 3: Session Restoration - App Integration
Restore state on app startup:
- Add `useProjectState` hook for React components
- Modify `App.tsx` to check for existing projects on mount
- Show project selector if multiple projects exist
- Restore most recent project if single exists
- Update chapter status from "restored" for analytics

**Files created/modified:**
- `hooks/useProjectState.ts` (new)
- `App.tsx` (updated)

### Phase 4: Glossary Persistence
Preserve glossary approval state:
- Save glossary state whenever approvals change
- Restore glossary with approvals intact
- Handle glossary changes that may invalidate cached translations

**Files modified:**
- `services/projectPersistenceService.ts` (updated)
- Components that modify glossary approvals

### Phase 5: Testing and Validation
Ensure robustness:
- Test session restoration after browser close/reopen
- Test with multiple projects
- Test glossary preservation
- Test storage limits and cleanup
- Test error scenarios (IndexedDB unavailable, quota exceeded)

### Phase 6: UI Indicator Implementation

Add a persistent "Saved Locally" UI indicator that shows the last save time.

- Extend useProjectState hook to track lastSavedAt timestamp
- Create SaveIndicator component that displays "Saved locally at [time]"
- Integrate SaveIndicator into Workbench component
- Update projectPersistenceService to return lastSavedAt on save operations
- Handle session restoration to show last save time from persisted data

**Files created/modified:**
- `hooks/useProjectState.ts` (updated)
- `components/SaveIndicator.tsx` (new)
- `components/Workbench.tsx` (updated)
- `services/projectPersistenceService.ts` (updated)

## File Structure

```
services/
├── projectPersistenceService.ts (new)
└── geminiService.ts (updated)

hooks/
└── useProjectState.ts (new)

App.tsx (updated)
types.ts (updated - new interfaces)

specs/006-project-state-persistence/
├── spec.md
└── plan.md
```

## Data Flow

### Auto-Save Flow
```
Polyglot Agent Completes
         ↓
geminiService.translateChapter() returns
         ↓
Check: status === 'complete'?
         ↓ Yes
projectPersistenceService.saveChapterTranslation()
         ↓
IndexedDB stores: chapterId → translatedText
         ↓
App state updated (in-memory already has it)
```

### Session Restoration Flow
```
App Startup
         ↓
useProjectState hook initializes
         ↓
projectPersistenceService.listProjects()
         ↓
If projects exist:
  - Show project selector or auto-select most recent
  - Load complete chapters into memory
  - Mark as "restored" for tracking
         ↓
User sees their progress restored
```

## Dependencies and Prerequisites

- Modern browser with IndexedDB support (fallback to localStorage for older browsers)
- Existing cacheService.ts infrastructure (similar patterns)
- React hooks for UI integration
- Existing geminiService.ts with translateChapter method
- Chapter and GlossaryItem types from types.ts

## Metrics for Success

- 100% of complete translations survive browser refresh
- 0 redundant API calls for chapters translated before refresh
- Session restoration < 500ms for typical projects
- No regression in existing translation workflow
- Users report ability to resume work after browser close

## Rollout Strategy

1. **Behind feature flag**: Initially hide persistence behind a flag for testing
2. **Gradual enablement**: Enable for 10% of users, monitor for issues
3. **Full rollout**: After validation, enable for all users
4. **Telemetry**: Track restoration success rate, storage usage, user feedback

## Open Questions for Discussion

1. Should we auto-delete old/abandoned projects? After how long?
2. How do we handle the case where glossary changes invalidate cached translations?
3. Should we allow users to export project state as JSON for backup?
4. How do we handle concurrent tabs? (Last write wins? Ignore?)
