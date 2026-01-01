# Technical Specification: Pillar 2 - Cognitive Synthesis (RAG)

## 1. Executive Summary
Cognitive Synthesis is the advanced retrieval-augmented generation (RAG) engine for Cerebro. It extends the Omni-Drive (Pillar 1) capabilities by introducing binary document parsing (PDF/EPUB), local semantic embeddings, and a vector search substrate to provide the AI with deep, context-aware reasoning over the user's local knowledge base.

## 2. Architecture Overview
The system follows a local-first, browser-based RAG architecture.

### 2.1 Component Diagram
```mermaid
graph TD
    OD[Omni-Drive Service] -->|Raw Files| AP[Advanced Parsers]
    AP -->|Text Chunks| ES[Embedding Service]
    ES -->|Vectors| VS[Vector Substrate - Voy]
    VS -->|Semantic Match| RI[Retrieval Interface]
    RI -->|Context| CI[Chat Interface]
    CI -->|Augmented Prompt| LLM[LLM Service]
```

### 2.2 Integration with Existing Systems
- **Omni-Drive**: Serves as the file discovery and persistence layer. Pillar 2 hooks into the `scanSubstrate` flow.
- **Chat Interface**: The `ChatInterface` component queries the `Vector Substrate` before dispatching messages to the `LLM Service`.

## 3. Data Flow
1. **Ingestion**:
   - `OmniDriveService` identifies new/modified files.
   - `AdvancedParsers` extract text from `.pdf`, `.epub`, `.md`, and `.txt`.
   - Content is chunked using a recursive character splitter (e.g., 500-1000 tokens with 10% overlap).
2. **Embedding**:
   - `EmbeddingService` uses `transformers.js` (running in a Web Worker) to generate vectors (e.g., `all-MiniLM-L6-v2`, 384 dimensions).
3. **Storage**:
   - Vectors and chunk metadata are stored in `Voy` (WASM vector search engine) and indexed by `Dexie.js`.
4. **Retrieval**:
   - User query is embedded using the same `EmbeddingService`.
   - `Voy` performs a similarity search (cosine similarity).
   - Top-K relevant chunks are retrieved.
5. **Synthesis**:
   - Relevant chunks are injected into the LLM system prompt: "Use the following context to answer: [Chunks]".

## 4. Proposed Technology Stack
- **Parsing**: `pdfjs-dist` (PDF), `epubjs` (EPUB).
- **Embeddings**: `@xenova/transformers` (Local browser execution).
- **Vector Search**: `voy-search` (WebAssembly-powered local vector search).
- **Orchestration**: Custom `ragService.ts` to coordinate parsing, embedding, and retrieval.

## 5. Implementation Roadmap
### Phase 1: Advanced Binary Parsing
- Implement PDF text extraction using `pdfjs-dist`.
- Implement EPUB text extraction using `epubjs`.
- Update `OmniDriveService` to handle binary blobs.

### Phase 2: Local Embedding Pipeline
- Integrate `transformers.js` with a Web Worker implementation.
- Implement text chunking strategy.
- Add "Embedding" status to `TelemetryBar`.

### Phase 3: Semantic Search (Vector Substrate)
- Integrate `Voy` for local vector indexing.
- Implement similarity search API.
- Create diagnostic view for "Vector Constellation".

### Phase 4: Cognitive Context Loop
- Update `llmService` to support context augmentation.
- Integrate RAG query into `ChatInterface` submission flow.
- Add source attribution (showing which files were used).