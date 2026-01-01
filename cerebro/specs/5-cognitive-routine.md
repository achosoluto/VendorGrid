# Technical Specification: Cognitive Routine

## 1. Overview
The **Cognitive Routine** is an autonomous research loop designed to deepen Cerebro's knowledge base. It allows the system to transition from reactive chat to proactive investigation, gathering external data from documentation, code repositories, and the web, then synthesizing it into structured insights stored in the user's local substrate.

## 2. Trigger Mechanisms
The routine can be activated through two primary channels:

### 2.1 Manual Trigger
- **Command:** `/research <topic>`
- **Behavior:** Explicitly starts a research session for the provided topic.

### 2.2 Automated Trigger (Pattern Matching)
- **Mechanism:** Deterministic regex matching on user input.
- **Keywords:** `research`, `investigate`, `learn about`, `deep dive into`.
- **Regex Example:** `/\b(research|investigate|learn about|deep dive into)\s+(.+)/i`
- **Pragmatic Choice:** V1 uses deterministic regex over LLM classification to ensure predictable behavior and lower latency.

## 3. Research Engine (`RoutineService`)
A new monolithic service, `RoutineService`, will coordinate the research pipeline.

### 3.1 Pipeline Architecture
```mermaid
graph TD
    Trigger[User Input / Trigger] --> Detect[Pattern Matcher / Command Parser]
    Detect --> Routine[RoutineService]
    
    subgraph Research Phase
        Routine --> ToolS[ToolService - MCP Abstraction]
        ToolS --> C7[context7 - Docs/Code]
        ToolS --> PW[playwright - Web Scraping]
    end
    
    subgraph Synthesis Phase
        C7 --> LLM[LLM Synthesis]
        PW --> LLM
        LLM --> Meta[Findings, Insights, Sources]
    end
    
    subgraph Storage Phase
        Meta --> Write[File System API]
        Write --> Substrate[Omni-Drive Folder]
        Substrate --> Index[omniDriveService.scanSubstrate]
    end
```

### 3.2 Tool Integration
- **`ToolService`**: A standard service abstraction to handle MCP tool calls.
- **`context7`**: Primary source for technical documentation and code examples.
- **`playwright`**: Used for general web search and scraping when `context7` lacks specific info.

### 3.3 Synthesis Strategy
The LLM processes the raw data into a structured Markdown document using the following schema:
- **Findings**: Factual data points and raw information.
- **Insights**: Cerebro's analysis of how this information impacts the system or the user's goals.
- **Sources**: Citations and links to the original data.

## 4. Knowledge Persistence
To maintain the "local-first" philosophy and avoid complex background workers:

1.  **File Naming:** `Research_Topic_YYYYMMDD.md` (e.g., `Research_Quantum_Computing_20260101.md`).
2.  **Storage Location:** The currently mounted Omni-Drive substrate folder.
3.  **Persistence Mechanism:** Uses the browser's File System Access API (via `FileSystemDirectoryHandle` already stored in `omniDriveService`).
4.  **Automatic Indexing:** After writing the file, the routine triggers `omniDriveService.scanSubstrate()` to ensure the new knowledge is immediately available for RAG.

## 5. UI/UX Implementation

### 5.1 Real-time Feedback
The `ChatInterface` will display transient status messages during the routine:
- `[RESEARCH] Initializing Routine...`
- `[RESEARCH] Querying context7 for documentation...`
- `[RESEARCH] Scraping web resources via Playwright...`
- `[RESEARCH] Synthesizing findings...`
- `[RESEARCH] Updating Substrate...`

### 5.2 Result Display
Research results will be presented as a "Cognitive Artifact" card in the chat, distinct from standard LLM responses, featuring:
- A clear "Research Complete" header.
- A summary of findings.
- A link/reference to the newly created Markdown file in the Knowledge Base.

## 6. Technical Requirements
- **`routineService.ts`**: New service extending `ragService` capabilities or as a standalone singleton.
- **`toolService.ts`**: Abstraction layer for MCP tool execution.
- **`omniDriveService.ts` Enhancement**: Add `writeFile(substrateId, filename, content)` method to handle persistence.

## 7. Pragmatic Constraints (DHH Style)
- **No Background Queues:** The routine runs in-process. UI feedback keeps the user informed.
- **Convention over Configuration:** Default to the first mounted substrate for storage if multiple exist.
- **Direct Integration:** Extend existing monolithic services rather than creating a micro-service architecture.
