# Requirements Checklist for 003-save-translation-feature

- [x] **REQ-004-001**: The system SHALL provide a "Save Translation" button in the `Editor.tsx` component.
- [x] **REQ-004-002**: Upon clicking the "Save Translation" button, the application SHALL initiate a process to save the currently active chapter's `translatedText` to a local file.
- [x] **REQ-004-003**: The saving mechanism SHALL prioritize the use of the `window.showSaveFilePicker()` API for modern browsers.
- [x] **REQ-004-004**: The system SHALL provide a fallback download mechanism for browsers that do not support `window.showSaveFilePicker()`.
- [x] **REQ-004-005**: The default suggested filename SHALL be derived from the chapter title, formatted as `[chapter_title]_translated.md`.
- [x] **REQ-004-006**: The file type options presented to the user SHALL include Markdown (`.md`) and plain text (`.txt`).
- [x] **REQ-004-007**: The saved file content SHALL be the raw translated text of the active chapter.
- [x] **REQ-004-008**: The system SHALL provide basic user feedback or error reporting in case of save operation failure.