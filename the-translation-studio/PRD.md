# Product Requirement Document (PRD): The Translation Studio

> **One-Liner**: A professional AI-powered translation workspace where you supervise the translation process from terminology extraction to final polishing.

## 1. The Problem
Translating technical books using standard tools often results in:
- **Loss of Context**: Nuance is lost between chapters.
- **Inconsistent Terminology**: "Myocardial Infarction" becomes "Heart Attack" on page 1 and "Cardiac Arrest" on page 50.
- **Broken Formatting**: Code blocks and complex HTML structures get mangled.

## 2. The Solution
A web-based agentic workflow powered by large-context LLMs (`gemini-2.5-pro`) that mimics a human translation team with interactive supervision.

### Philosophy
- **Convention over Configuration**: Sensible defaults. Upload a file and go.
- **Omakase**: The agents do the heavy lifting. You review and refine.

## 3. Key Capabilities

### A. Structure Preservation
- **Input**: Text files (TXT, MD) uploaded via drag-and-drop.
- **Requirement**: Translation preserves document structure.

### B. Specialized Agents
1.  **The Terminologist**: Scans the source text to build a glossary of key terms.
2.  **The Polyglot**: Translates text using the approved glossary.
3.  **The Editor**: Polishes the translation with user feedback.

### C. Interactive Supervision
- **Glossary Review**: Edit and approve terminology before translation starts.
- **Progress Dashboard**: Real-time progress across document chunks.
- **Editor Desk**: Review and regenerate translations paragraph by paragraph.

## 4. Workflows

### Primary Flow: Upload & Translate
1.  **Upload**: Drag and drop a text file.
2.  **Terminology**: Review and approve suggested glossary terms.
3.  **Translate**: Batch processing with parallel chapter translation.
4.  **Review**: Edit individual translations in the Editor desk.

## 5. Non-Goals (Scope exclusions)
- **EPUB/XHTML Parsing**: Currently supports plain text (TXT, MD) only.
- **EPUB Re-zipping**: Output is raw translated text.
- **Offline Mode**: Requires Gemini API connectivity.

## 6. Success Metrics
- **Consistency**: Key terms defined in the Glossary appear consistently.
- **Speed**: Parallel translation processes multiple chapters simultaneously.
- **UX**: Users can review and regenerate translations interactively.
