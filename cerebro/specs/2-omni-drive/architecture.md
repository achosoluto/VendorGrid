# Omni-Drive Technical Specification (Pillar 1)

## 1. Executive Summary
Omni-Drive is the local-first storage and retrieval engine for Cerebro. It enables users to mount local directories (referred to as **Substrates**) into the web application using the **File System Access API**. Mounted content is indexed locally using **MiniSearch** and persistent metadata is managed via **Dexie.js** (IndexedDB).

## 2. System Architecture

### 2.1 Component Overview
```mermaid
graph TD
    User([User]) -->|Mount Directory| FSService[OmniDrive Service]
    FSService -->|Request Handle| FSA[File System Access API]
    FSA -->|DirectoryHandle| FSService
    FSService -->|Store Handle| Dexie[(Dexie.js / IndexedDB)]
    FSService -->|Scan Files| Indexer[MiniSearch Indexer]
    Indexer -->|Store Index| MiniSearch[(MiniSearch Instance)]
    
    UI[KnowledgeBase Component] -->|Query| MiniSearch
    UI -->|Metadata| Dexie
```

### 2.2 File System Service (`services/omniDriveService.ts`)
This service will be the primary interface for all file system operations.
- **Permissions**: Directory handles are stored in IndexedDB. Since permissions are lost on page reload, the service must implement a re-authorization flow.
- **Scanning**: Recursive traversal of the `FileSystemDirectoryHandle`.
- **Supported Types**: `.md`, `.txt`, `.pdf`, `.epub`. (Note: PDF/EPUB will require specific parsers).

### 2.3 Database Schema (Dexie.js)
We will extend or create a new database for Omni-Drive.

```typescript
// Proposed Schema
{
  substrates: 'id, name, lastSynced',
  files: 'id, substrateId, path, lastModified, type, indexed',
  content: 'fileId, content' // Storing extracted text for search and LLM context
}
```

### 2.4 Indexing Strategy
- **Initial Sync**: Deep scan of the substrate on first mount.
- **Incremental Sync**: Compare `lastModified` timestamps during subsequent scans.
- **Search Integration**: MiniSearch will index the `content` table.
- **Worker Thread**: Long-running indexing tasks should ideally run in a Web Worker to keep the UI responsive.

## 3. Integration Points

### 3.1 Knowledge Base Integration
The `KnowledgeBase.tsx` component will be updated to:
1.  **Visualize Files**: Each file or directory becomes a node in the constellation.
2.  **Semantic Clustering**: (Future) Use vector embeddings or basic tag-based clustering to position nodes.
3.  **Search**: Use the Omni-Drive MiniSearch index for the search bar.

### 3.2 Telemetry Integration
`TelemetryBar.tsx` will display:
- **Sync Status**: Progress bar during active indexing.
- **Storage Metrics**: Total size of the local index and number of tracked files.

## 4. Implementation Roadmap

### Phase 1: Foundation
- Implement `OmniDriveService` with basic mounting and permission handling.
- Set up Dexie.js schema for `substrates` and `files`.
- Create `DriveSettings.tsx` to manage mounts.

### Phase 2: Indexing & Search
- Implement recursive directory scanning.
- Integrate MiniSearch for full-text search of mounted files.
- Add basic text extraction for `.md` and `.txt`.

### Phase 3: UI Integration
- Connect `KnowledgeBase.tsx` to the dynamic file list.
- Update `TelemetryBar.tsx` with live sync status.
- Implement "Open in Folder" and "Reveal in Constellation" actions.

### Phase 4: Advanced Parsing
- Integrate PDF and EPUB parsers into the indexing pipeline.
- Implement background re-indexing for modified files.
