# Feature Specification: Project State Persistence

**Feature Branch**: `006-project-state-persistence`
**Created**: December 23, 2025
**Status**: Draft
**Input**: User description: "Save project state (chapters, translations, glossary) to prevent token waste when refreshing browser"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Session Resumption Without Token Waste (Priority: P1)

When a user translates several chapters, closes the browser, and reopens the app, they should see their progress restored and NOT be charged for re-translating already-completed chapters.

**Why this priority**: This is fundamental to preventing token waste. Users should never pay twice for the same work.

**Independent Test**: Can be tested by translating 3 chapters, closing the tab, reopening, and verifying that:
1. All 3 chapters show status "complete" with their translatedText
2. Translating a new chapter uses the existing translations (no re-translation)
3. No API calls are made for already-complete chapters

**Acceptance Scenarios**:

1. **Given** user has translated 3 chapters, **When** user closes and reopens the app, **Then** all 3 chapters show status "complete" with their translated text intact
2. **Given** user has translated chapters A, B, C, **When** user refreshes the page, **Then** chapters A, B, C remain "complete" and no API calls are made for them
3. **Given** user has completed translation workflow, **When** user starts a new project, **Then** previous project state does not interfere

---

### User Story 2 - Auto-Save on Translation Completion (Priority: P1)

When the Polyglot agent completes translating a chapter, the translation should be automatically persisted to IndexedDB before showing the result to the user.

**Why this priority**: We know exactly when translation completes (deterministic event), so we should save immediately rather than relying on manual saves or browser persistence.

**Independent Test**: Can be tested by:
1. Translating a chapter
2. Watching IndexedDB for new entries
3. Confirming the translatedText is persisted

**Acceptance Scenarios**:

1. **Given** Polyglot agent completes translation, **When** translation is returned, **Then** translatedText is saved to IndexedDB with chapter ID
2. **Given** translation is saved to IndexedDB, **When** user refreshes, **Then** translatedText is restored from IndexedDB
3. **Given** translation is in progress, **When** user cancels, **Then** partial results may be saved but chapter remains "drafting"

---

### User Story 3 - Glossary State Preservation (Priority: P1)

When a user approves glossary terms, the glossary state should persist across sessions.

**Why this priority**: Glossary approval is tedious work. Users shouldn't have to re-approve terms after a refresh.

**Independent Test**: Can be tested by approving glossary terms, refreshing, and verifying approvals persist.

**Acceptance Scenarios**:

1. **Given** user has approved 10 glossary terms, **When** user refreshes the page, **Then** all 10 terms remain approved
2. **Given** user has approved glossary, **When** user starts new project, **Then** previous glossary does not carry over

---

### User Story 4 - Project Metadata Tracking (Priority: P2)

Each persisted project should include metadata for management: last modified timestamp, file name, target language, and chapter count.

**Why this priority**: Users need to understand what projects exist and their status.

**Independent Test**: Can be tested by creating projects and viewing metadata.

**Acceptance Scenarios**:

1. **Given** user has created a project, **When** listing projects, **Then** metadata shows file name, target language, chapter count, and last modified
2. **Given** user has multiple projects, **When** selecting a project, **Then** correct project state is restored

### User Story 5 - Persistent "Saved Locally" UI Indicator (Priority: P2)

When a translation is auto-saved or manually saved, the user should see a persistent visual indicator showing the last save time to confirm their work is safely stored.

**Why this priority**: Provides immediate feedback and reassurance that work is being preserved, improving user confidence and reducing anxiety about potential data loss.

**Independent Test**: Can be tested by:
1. Translating a chapter and observing the save indicator update
2. Manually saving and confirming the indicator reflects the save time
3. Refreshing the page and verifying the indicator shows the last save time

**Acceptance Scenarios**:

1. **Given** a chapter translation completes successfully, **When** the translation is auto-saved, **Then** a "Saved locally" indicator appears with the current timestamp
2. **Given** user manually saves the project, **When** save completes, **Then** the indicator updates to show the new save timestamp
3. **Given** a project has been saved, **When** user refreshes the page, **Then** the indicator shows the last save time from the restored session

---

## Edge Cases

- What happens when IndexedDB storage reaches capacity limits?
- How does the system handle concurrent edits from multiple tabs?
- What happens when the same chapter is translated multiple times with different results?
- How do we handle glossary changes that invalidate cached translations?
- What happens when user clears browser data/cache?
- How do we handle very large projects (many chapters, long texts)?
- What happens during partial saves (translation interrupted)?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST persist project state to IndexedDB after each chapter translation completes
- **FR-002**: System MUST automatically restore project state on app startup if a saved session exists
- **FR-003**: System MUST generate unique project IDs based on source file hash + timestamp
- **FR-004**: System MUST track chapter status (queued, drafting, complete, error) and persist it
- **FR-005**: System MUST persist translatedText for each chapter with status "complete"
- **FR-006**: System MUST persist glossary items with their approval state
- **FR-007**: System MUST provide a way to list all saved projects with their metadata
- **FR-008**: System MUST allow users to delete saved projects
- **FR-009**: System MUST handle concurrent tab scenarios gracefully (last write wins or notify user)
- **FR-010**: System MUST not persist incomplete translations (status !== "complete") to avoid bad cache

### Technical Specifications

#### Storage Mechanism
- **Storage Engine**: IndexedDB for persistent client-side storage
- **Database Name**: `TranslationStudioProjects`
- **Object Stores**:
  - `projects`: Main project storage with composite key (projectId)
  - `chapters`: Chapter translations linked to projects
  - `glossary`: Glossary items linked to projects
  - `metadata`: Project metadata and statistics

#### Project Data Structure
```typescript
interface Project {
  id: string; // SHA-256 hash of filename + timestamp
  fileName: string;
  targetLanguage: string;
  createdAt: number;
  updatedAt: number;
  chapterCount: number;
  completedChapterCount: number;
  status: 'active' | 'archived' | 'completed';
}

interface ChapterTranslation {
  projectId: string;
  chapterId: string;
  title: string;
  sourceText: string;
  translatedText: string;
  notes: string;
  status: 'queued' | 'drafting' | 'complete' | 'error';
  translatedAt?: number; // Only set when status === 'complete'
}

interface GlossaryState {
  projectId: string;
  items: GlossaryItem[];
  approvedAt?: number;
}
```

#### Auto-Save Trigger Points
- After `translateChapter()` returns successfully (status set to "complete")
- After glossary approval changes
- On explicit user action (save button) - existing behavior preserved

#### Session Restoration Flow
1. On app startup, check IndexedDB for existing projects
2. If projects exist, show project selector or restore most recent
3. Load chapter data with status "complete" into memory
4. Mark chapters as "restored" for analytics

### Key Entities

- **ProjectStore**: Manages all project persistence operations
- **SessionManager**: Handles app startup/session restoration
- **ChapterPersistence**: Handles individual chapter translation storage
- **GlossaryPersistence**: Handles glossary state persistence

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of completed chapter translations survive browser refresh
- **SC-002**: Zero redundant API calls for chapters that completed before browser refresh
- **SC-003**: Session restoration happens in under 500ms for typical projects (10 chapters)
- **SC-004**: Users can resume work within 2 seconds of app startup (including restoration)
- **SC-005**: Storage usage remains under 200MB per user (multiple projects)

## Non-Goals

- Real-time sync between multiple devices
- Cloud backup or cross-browser synchronization
- Import/export of project files in proprietary format
- Conflict resolution for concurrent edits (single-tab assumed)
- Offline mode (app still requires internet for API calls)
- Partial translation persistence (only complete translations saved)

## Implementation Considerations

### Performance Optimization

- Async IndexedDB operations to avoid blocking UI
- Batch writes where possible
- Indexed queries for fast project lookups
- Lazy loading of chapter data (only load complete chapters)

### Security Considerations

- No sensitive data stored beyond what's already in translations
- API keys not stored in project state (use current session key)
- User data isolated per browser profile

### Compatibility

- Graceful degradation for browsers without IndexedDB (localStorage fallback)
- Fallback behavior documented for restricted environments
- No breaking changes to existing translation workflow

## Future Enhancements

- Project export/import as JSON for backup
- Multiple project storage with selection UI
- Project duplicate/clone functionality
- Storage usage visualization and management UI
- Automatic cleanup of old/abandoned projects
- Project sharing between users (export with redaction)
