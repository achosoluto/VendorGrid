# Agentic Book Translation Workflow: "The Pragmatic Translator"

## Goal
To create a robust, high-quality workflow for translating entire books using LLMs. The system will prioritize correctly preserving the author's voice, maintaining context across large texts, and delivering a readable, "native-feeling" result.

> [!NOTE]
> We adhere to the **Pragmatic Architect (DHH)** persona. We value outcomes over complex graphs. A linear pipeline of highly competent agents is often superior to a complex web of strictly directed nodes.

## User Review Required
- [x] **Target Language**: English -> Multiple languages (Korean, Spanish, Japanese, German, French, Portuguese).
- [x] **Source Material**: Plain text files (TXT, MD).
- [x] **Output**: Raw translated text with interactive editing.

## Architecture Shift
Originally planned as a Python CLI, now implemented as a React web application for interactive supervision. This allows real-time glossary editing and paragraph-by-paragraph review.

## Philosophy: "Omaskase Translation"
We don't want to micro-manage every prompt. We want a system that "just works."
1.  **Context is King**: We do not translate sentence-by-sentence. We translate chapter-by-chapter (or large chunks) to preserve flow.
2.  **Two-Pass Architecture**: A "Drafting" pass for accuracy, and a "Polishing" pass for prose.
3.  **Structure Preservation**: Since we are working with XHTML, we treat the document as code-mixed-with-prose. The agents must respect the tags.

## Proposed Architecture

### 1. The Agents (Personas)

#### `The Librarian` (Orchestrator)
- **Role**: Logistics & parsing.
- **Tools**: File I/O, OPF parsing (to determine chapter order).
- **Responsibility**: 
    - Reads the `content.opf` to understand the book's structure.
    - Feeds XHTML files one by one to the pipeline.
    - Saves translated files to the output folder.

#### `The Terminologist` (Glossary Builder)
- **Role**: Domain Expert.
- **Responsibility**: Scans the source text *before* translation starts to identify key medical/technical terms and generate a consistent Korean translation glossary.
- **Output**: `glossary.json` (to be used by Polyglot).

#### `The Polyglot` (Translator)
- **Role**: Heavy lifting.
- **Responsibility**: Translates the text content *inside* the XHTML tags.
- **Key Directive**: "Translate the English text to Korean. Use the provided Glossary for medical terms. Do NOT touch the HTML tags."

#### `The Editor` (Refiner)
- **Role**: Quality Assurance & Polishing.
- **Responsibility**: Review the Korean text for flow and tone.
- **Constraint**: Must also strictly preserve XHTML structure.

### 2. The Workflow (The Pipeline)

**Impact of XHTML**: This actually simplifies the "Chunking" step because EPUBs are already split into chapters (usually individual `.xhtml` or `.html` files). We can process them file-by-file.

0.  **Glossary Generation** (`Terminologist`)
    - **Action**: Scan the book (or sample chapters) for frequent technical terms.
    - **Interactive Step**: Present the list to the User (or auto-generate definitions) to create `glossary.md`.
    - *Value*: Ensures "Myocardial Infarction" is always translated to the same Korean term.

1.  **Ingestion** (`Librarian`)
    - Input: Folder of extracted EPUB files.
    - Action: Parse `content.opf` to get the reading order (spine).
    - Output: An ordered list of files to process.

2.  **Drafting Phase** (`Polyglot`)
    - Input: Raw `chapter.xhtml` + `glossary.md`.
    - Context: Previous chapter summary + Author Profile.
    - Prompt: "You are translating a technical document. ... Use these terms: {glossary}..."
    - Output: `chapter_draft.xhtml`

3.  **Polishing Phase** (`Editor`)
    - Input: `chapter_draft.xhtml`
    - Action: Smooth out awkward phrasing. Ensure HTML validity isn't broken.
    - Output: `chapter_polished.xhtml`

4.  **Output** (`Librarian`)
    - Action: Save `*_polished.xhtml` files to a `translated/` directory.
    - *Constraint*: Do not overwrite originals. Do not zip.

## Implementation Plan

### Phase 1: The React App
- Built with Vite + React 19 + TypeScript.
- State management via React useState/useReducer.
- Styling with Tailwind CSS.
- AI integration via Google GenAI SDK.

### Phase 2: The Service Layer
- `geminiService.ts` handles all API calls.
- Glossary extraction, chapter translation, and regeneration.
- Parallel batch processing for speed.

### Phase 3: The UI Components
- **Landing**: Drag-and-drop file upload.
- **Workbench**: Glossary review and approval.
- **Dashboard**: Real-time progress tracking.
- **Editor**: Split-screen review and regeneration.

## Verification Plan
### Automated Tests
- **HTML Validity Check**: Before accepting a translation, run a quick regex or XML parser check to ensure tags are balanced and structure matches the source.
