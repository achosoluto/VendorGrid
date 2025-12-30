# Feature Specification: Allow Users to Provide Their Own API Key for Gemini

**Feature Branch**: `002-gemini-api-key`
**Created**: December 22, 2025
**Status**: Draft
**Input**: User description: "Allow users to provide their own API key for Gemini"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Provide Custom API Key (Priority: P1)

When a user wants to use their own Gemini API key instead of a default one, they should be able to enter their API key in the application and have it used for all Gemini API calls.

**Why this priority**: This is the core functionality that enables users to use their own billing and API quota, which is essential for the application to be usable by others who don't have access to a shared API key.

**Independent Test**: Can be fully tested by entering a custom API key, then performing a translation task, and verifying that the API calls use the provided key. This delivers immediate value by enabling personal API usage.

**Acceptance Scenarios**:

1. **Given** user has not provided an API key, **When** user navigates to the settings/api key section, **Then** user sees an input field to enter their Gemini API key
2. **Given** user enters a valid API key, **When** user saves the API key, **Then** the application uses this key for all subsequent Gemini API calls
3. **Given** user has saved an API key, **When** user performs a translation task, **Then** the translation succeeds using the user-provided API key

---

### User Story 2 - Secure API Key Storage (Priority: P1)

The user's API key must be stored securely and not exposed inappropriately to maintain security.

**Why this priority**: API keys are sensitive credentials that should be protected from unauthorized access or exposure.

**Independent Test**: Can be tested by verifying that the API key is stored using secure methods and is not logged or exposed inappropriately. This delivers security value by protecting user credentials.

**Acceptance Scenarios**:

1. **Given** user enters an API key, **When** key is saved, **Then** key is stored in localStorage
2. **Given** API key is stored, **When** application logs information or sends data to external services, **Then** API key is not inadvertently exposed
3. **Given** user enters API key, **When** user inspects browser storage, **Then** key is not visible in plain text in obvious locations

---

### User Story 3 - API Key Validation (Priority: P2)

When a user provides an API key, the system should validate that it's functional before saving it.

**Why this priority**: This prevents users from saving invalid API keys and encountering errors later in their workflow.

**Independent Test**: Can be tested by entering a valid API key and verifying it works, and entering an invalid key and receiving appropriate feedback. This delivers value by providing immediate feedback on API key validity.

**Acceptance Scenarios**:

1. **Given** user enters a valid API key, **When** user attempts to save it, **Then** system validates the key and confirms it works before saving
2. **Given** user enters an invalid API key, **When** user attempts to save it, **Then** system provides clear error feedback
3. **Given** user has a saved API key, **When** API key becomes invalid (e.g., revoked), **Then** system provides appropriate error messaging to user

---

### User Story 4 - API Key Management (Priority: P3)

Users should be able to view, edit, or remove their API key as needed.

**Why this priority**: Provides users with control over their API key configuration and allows for updates when needed.

**Independent Test**: Can be tested by adding, updating, and removing an API key to verify these operations work. This delivers value by giving users control over their API key.

**Acceptance Scenarios**:

1. **Given** user has saved an API key, **When** user views settings, **Then** user can see that an API key is configured (without seeing the full key)
2. **Given** user wants to update their API key, **When** user modifies the key and saves, **Then** new key is used for subsequent API calls
3. **Given** user has an API key configured, **When** user removes the key, **Then** application uses local LLM fallback (LMstudio)

---

### Edge Cases

- What happens when the user's API key quota is exceeded?
- How does the system handle expired or revoked API keys?
- What if the API key format is invalid (e.g., wrong length, wrong character set)?
- How does the system handle connection errors when validating the API key?
- What happens in environments where local storage is disabled?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a UI interface for users to enter their Gemini API key
- **FR-002**: System MUST store the user's API key in browser's localStorage
- **FR-003**: System MUST use the user-provided API key for all Gemini API calls when available
- **FR-004**: System MUST validate the API key format before attempting to use it
- **FR-005**: System MUST provide feedback to the user when API key validation fails
- **FR-006**: System MUST NOT log or expose the API key in console or network requests
- **FR-007**: System MUST allow users to clear/remove their stored API key
- **FR-008**: System MUST revert to local LLM fallback (LMstudio on local network) when no API key is provided or stored API key is invalid

### Key Entities

- **UserApiKey**: Represents the API key provided by the user
  - value: The actual API key string (stored in localStorage)
  - isValidated: Boolean indicating if the key has been validated successfully

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of users with valid API keys can successfully complete a translation task
- **SC-002**: API key validation provides immediate feedback within 3 seconds of entry
- **SC-003**: User API key is never logged to console or exposed in network requests
- **SC-004**: User satisfaction with the API key setup process scores 4.0 or higher on a 5-point scale
