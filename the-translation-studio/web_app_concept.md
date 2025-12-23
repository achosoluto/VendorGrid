# Concept: "The Translation Studio" (Web App)

> **Philosophy**: A dashboard for your AI agents. It's not just a form; it's a workspace where you supervise the translation process.
> **Stack**: Flask + HTML/Tailwind + HTMX. No complex build pipelines.

## Why a Web App?
While the CLI is great for automation, a Web App unlocks **Interactive Supervision**:
1.  **Glossary Review**: Editing a JSON/Markdown glossary in a text editor is tedious. A Data Grid UI is superior.
2.  **Visual Diff**: Comparing English input vs. Korean output side-by-side is much easier in a browser.
3.  **Progress Tracking**: Seeing real-time progress bars for "Chapter 3: Polishing" is satisfying and informative.

## The Visual Flow

### 1. The Landing (Upload)
- **Visual**: Minimalist, clean typography.
- **Action**: A large, dashed drop-zone. "Drag your EPUB file here. The app automatically extracts the content."
- **Config**: Simple toggles (Target Language, Model).

### 2. The Terminologist's Workbench (Glossary Step)
This is the "Killer Feature" of the UI.
- **State**: After upload, the `Terminologist` agent scans the text.
- **UI**: A two-column table appears.
    -   **Column A (English)**: "Myocardial Infarction" (Detected Frequency: 45)
    -   **Column B (Korean)**: "심근경색" (Editable Input)
    -   **Context**: Hovering over a term shows a snippet of where it appears in the text.
- **Action**: User reviews, edits, locks approved terms, and clicks "Approve Glossary".

### 3. The Translation Dashboard (Progress)
- **Visual**: A card for each chapter.
- **Status Indicators**:
    -   `Chapter 1`: ✅ Complete
    -   `Chapter 2`: 🔄 Drafting (The Polyglot is thinking...)
    -   `Chapter 3`: ⏳ Queued
- **Live Updates**: The UI updates without refreshing (using HTMX/SSE).

### 4. The Editor's Desk (Review)
- **Action**: Click on a completed chapter.
- **UI**: Split-screen view.
    -   **Left**: Original English XHTML.
    -   **Right**: Translated Korean XHTML.
- **Tools**: A "Regenerate Selection" button to ask the agent to try a paragraph again.

## Tech Stack (The "Pragmatic" Choice)
We stick to Python to keep the backend and agents in the same language.

-   **Backend**: `Flask` (Simple, robust).
-   **Frontend**: `Jinja2` Templates + `TailwindCSS` (Utility classes) + `HTMX` (For AJAX/Progress without writing JavaScript).
-   **Database**: `SQLite` (Built into Python, perfect for single-user apps).
-   **AI**: `Google Gemini API` (via `google-generativeai` SDK).

## Next Steps
To build this, we would:
1.  Initialize a simple `app.py`.
2.  Create the `templates/` folder.
3.  Move our agent logic into a `services/` module that the Flask app can call.
