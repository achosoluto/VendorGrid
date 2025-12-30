# Specification for 004-save-translation-feature: Save Translated Text

## 1. Introduction
This specification details the implementation of a feature allowing users to save the translated text from the "Editor's Desk" directly to a local file. This addresses a critical gap in the application's workflow, enabling users to export their work.

## 2. Requirements
-   **REQ-004-001**: The system SHALL provide a "Save Translation" button in the `Editor.tsx` component.
-   **REQ-004-002**: Upon clicking the "Save Translation" button, the application SHALL initiate a process to save the currently active chapter's `translatedText` to a local file.
-   **REQ-004-003**: The saving mechanism SHALL prioritize the use of the `window.showSaveFilePicker()` API for modern browsers.
-   **REQ-004-004**: The system SHALL provide a fallback download mechanism for browsers that do not support `window.showSaveFilePicker()`.
-   **REQ-004-005**: The default suggested filename SHALL be derived from the chapter title, formatted as `[chapter_title]_translated.md`.
-   **REQ-004-006**: The file type options presented to the user SHALL include Markdown (`.md`) and plain text (`.txt`).
-   **REQ-004-007**: The saved file content SHALL be the raw translated text of the active chapter.
-   **REQ-004-008**: The system SHALL provide basic user feedback or error reporting in case of save operation failure.

## 3. Design

### 3.1. UI Placement
A new `<button>` element labeled "Save Translation" will be placed within the "Floating Polish Bar" section of `Editor.tsx`, adjacent to the "Polish Selection" button. This placement ensures its visibility and logical grouping with other actions related to the translated content.

### 3.2. `handleSaveTranslation` Function
An asynchronous function, `handleSaveTranslation`, will be added to the `Editor` functional component.

#### 3.2.1. Logic Flow
1.  **Check for content**: Verify that `activeChapter` and `activeChapter.translatedText` exist. If not, log a warning and exit.
2.  **Generate filename**: Construct a `fileName` string using `activeChapter.title` (e.g., `chapter.title.replace(/\s+/g, '_') + '_translated.md'`).
3.  **Create Blob**: Create a `Blob` object from `activeChapter.translatedText` with `type: 'text/markdown;charset=utf-8'`.
4.  **Feature Detection**:
    *   **If `window.showSaveFilePicker` is available**:
        *   Call `await window.showSaveFilePicker()` with `suggestedName: fileName` and `types` array specifying Markdown and plain text.
        *   Obtain a `FileSystemFileHandle`.
        *   Create a writable stream: `await fileHandle.createWritable()`.
        *   Write the `Blob` to the stream: `await writableStream.write(blob)`.
        *   Close the stream: `await writableStream.close()`.
        *   Log success.
    *   **Else (Fallback)**:
        *   Create an object URL for the Blob: `URL.createObjectURL(blob)`.
        *   Dynamically create an `<a>` element.
        *   Set `a.href` to the object URL and `a.download` to `fileName`.
        *   Append the `<a>` element to `document.body`.
        *   Programmatically click the `<a>` element (`a.click()`) to trigger the download.
        *   Remove the `<a>` element from `document.body`.
        *   Revoke the object URL: `URL.revokeObjectURL(url)`.
        *   Log fallback success.
5.  **Error Handling**: Wrap the saving logic in a `try...catch` block. Log any errors to the console and display a generic alert to the user.

### 3.3. Dependencies
-   `Blob` API
-   `window.showSaveFilePicker` (or fallback mechanisms)

## 4. Test Cases (Manual)
-   Verify that the "Save Translation" button appears in `Editor.tsx`.
-   Verify that clicking the button prompts a save dialog (if `showSaveFilePicker` is supported).
-   Verify that the suggested filename is `[chapter_title]_translated.md`.
-   Verify that saving the file results in a `.md` or `.txt` file containing the exact `translatedText`.
-   Verify the fallback mechanism works by disabling `showSaveFilePicker` in browser developer tools (or using an unsupported browser) and checking if a download is initiated.
-   Verify error handling by attempting to save when no chapter is active or under simulated failure conditions.
