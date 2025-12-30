# Design Spec: Consolidated Project Persistence Layer

## 1. Overview
Refactor the project persistence layer to store the entire project state as a single record in IndexedDB. This simplifies the data model, reduces the complexity of the persistence service, and makes state management more predictable.

## 2. Data Model Changes

### 2.1 Consolidated `Project` Interface
We will merge `TranslationProject`, `Project`, `ChapterTranslation`, and `GlossaryState` into a single `Project` interface in [`types.ts`](types.ts).

```typescript
export interface Project {
  id: string; // Unique identifier (SHA-256 hash)
  fileName: string;
  targetLanguage: string;
  createdAt: number;
  updatedAt: number;
  status: 'active' | 'archived' | 'completed';
  currentStep: AppStep;
  chapters: Chapter[];
  glossary: GlossaryItem[];
  metadata: {
    lastOpenedAt: number;
    totalTokensUsed: number;
    totalApiCalls: number;
  };
}

export interface Chapter {
  id: string;
  title: string;
  sourceText: string;
  translatedText: string;
  notes: string;
  status: 'queued' | 'drafting' | 'complete' | 'error';
  progress: number;
  lastModified: number; // Added for better tracking
}
```

### 2.2 Deprecated Types
The following types will be removed or integrated:
- `TranslationProject` (Replaced by `Project`)
- `ChapterTranslation` (Merged into `Chapter`)
- `GlossaryState` (Merged into `Project`)
- `ProjectMetadata` (Merged into `Project.metadata`)

## 3. Service API: `projectPersistenceService.ts`

The service will be simplified to handle only `Project` objects. The IndexedDB will now only require a single object store: `projects`.

### 3.1 Simplified Methods
- `saveProject(project: Project): Promise<void>`: Saves or updates the entire project record.
- `getProject(id: string): Promise<Project | null>`: Retrieves a project by ID.
- `deleteProject(id: string): Promise<void>`: Deletes a project record.
- `listProjects(): Promise<Project[]>`: Returns all saved projects (sorted by `updatedAt`).
- `getMostRecentProject(): Promise<Project | null>`: Returns the project with the latest `updatedAt`.

## 4. Hook API: `useProjectState.ts`

The hook will manage the `currentProject` state and provide simplified actions.

### 4.1 State
- `currentProject: Project | null`
- `isLoading: boolean`
- `isSaving: boolean`
- `error: string | null`

### 4.2 Actions
- `createProject(fileName: string, targetLanguage: string, chapters: Chapter[]): Promise<Project>`
- `loadProject(id: string): Promise<void>`
- `updateProject(updates: Partial<Project>): void`: Updates the local state.
- `saveProject(): Promise<void>`: Persists the current state to IndexedDB.
- `deleteProject(id: string): Promise<void>`
- `listProjects(): Promise<Project[]>`

## 5. Migration Strategy
Since this is a breaking change to the database schema:
1.  **Version Bump**: Increment `DB_VERSION` in `projectPersistenceService.ts`.
2.  **Schema Update**: In `onupgradeneeded`, create the new `projects` store and optionally migrate old data if necessary (though for this refactor, a fresh start might be acceptable if communicated).

## 6. Workflow Diagram

```mermaid
graph TD
    A[User Uploads File] --> B[useProjectState: createProject]
    B --> C[projectPersistenceService: saveProject]
    C --> D[IndexedDB: Store Single Record]
    D --> E[User Edits Glossary/Chapters]
    E --> F[useProjectState: updateProject]
    F --> G[Auto-save Trigger / Manual Save]
    G --> H[projectPersistenceService: saveProject]
    H --> D
```
