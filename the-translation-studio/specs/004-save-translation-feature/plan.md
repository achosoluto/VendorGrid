# Plan for 004-save-translation-feature

## Problem Statement
The Translation Studio application currently lacks a mechanism for users to persist the translated text generated within the "Editor's Desk" component. While translations are displayed, there is no direct way for users to save this output to a local file, hindering the utility of the application as a complete workflow tool.

## Solution Approach (DHH-style Pragmatism)
The proposed solution focuses on delivering a direct and robust way for users to save their translated content, avoiding unnecessary complexity.

1.  **Direct User Control**: Provide a clear "Save Translation" button within the `Editor.tsx` component, directly accessible where the translated text is reviewed and edited.
2.  **Modern Browser APIs**: Utilize the `window.showSaveFilePicker()` API for modern browsers, offering a native and user-friendly file saving experience. This aligns with the principle of using "sharp knives" – powerful, direct tools provided by the platform.
3.  **Robust Fallback**: Implement a fallback mechanism using `URL.createObjectURL` and a programmatic `<a>` tag download for browsers that do not yet support `showSaveFilePicker`. This ensures broad compatibility without compromising the primary, modern approach.
4.  **Sensible Defaults**: Automatically suggest a filename based on the chapter title (e.g., `[chapter_title]_translated.md`), but allow the user full control to modify it via the browser's save dialog.
5.  **Plain Text Output**: As per the project's non-goals, the output will be raw translated text, primarily in Markdown (`.md`) or plain text (`.txt`) format. This avoids the complexity of re-packaging into original formats like EPUB.

## Technical Implementation Highlights
-   A new `handleSaveTranslation` asynchronous function will be added to `Editor.tsx`.
-   This function will extract `activeChapter.translatedText`.
-   It will create a `Blob` object from the text content.
-   It will attempt to use `window.showSaveFilePicker` with `suggestedName` and `types` options.
-   A fallback will programmatically create a temporary `<a>` element to trigger a download for older browsers.
-   Basic error logging and user alerts will be included to manage potential save failures.
