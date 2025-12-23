# Refactoring Suggestions (from Component Review)

## Dashboard.tsx

- [x] **Guard against divide-by-zero**: Add guard for `progressPercent` calculation when `chapters.length === 0`
- [ ] **Use CSS class for width**: Replace inline `style={{ width: ... }}` with Tailwind class pattern

## Editor.tsx

- [ ] **Consider debouncing**: Direct `onChange` mutation may need debouncing for large texts
- [ ] **URL-based navigation**: Consider URL params for `activeChapterIndex` at scale

## Landing.tsx

- [x] **Extract useFileReader hook** - DONE
- [x] **Remove static timing string**: Removed "10-15 seconds" text

## Workbench.tsx

- [x] **Constrain input width**: Added `max-w-md` to target term input
- [x] **Add bulk actions**: Implemented "Approve All" button

## Architecture

- [x] **Extract ProgressBar**: Created reusable `ProgressBar` component

---

**Priority**: High (Dashboard divide-by-zero) - ✅ DONE
**Priority**: Medium (Landing static text, Workbench bulk actions) - ✅ DONE
**Priority**: Low (Architecture refactors for scale) - ✅ Extract ProgressBar DONE
