# Plan for 005-llm-interaction-cache

## Problem Statement
The Translation Studio application currently makes redundant API calls for LLM interactions, resulting in increased token usage and slower response times when users perform repeated translations or resume sessions. This is particularly problematic for long-form content translation where users may need to revisit chapters or make iterative improvements.

## Solution Approach (DHH-style Pragmatism)
The proposed solution focuses on delivering transparent, efficient caching using IndexedDB for persistent local storage, avoiding unnecessary complexity while providing significant performance improvements.

1. **IndexedDB Storage**: Utilize IndexedDB for client-side persistent storage that survives browser restarts and provides structured data storage capabilities.
2. **SHA-256 Cache Keys**: Generate collision-resistant cache keys based on source text, target language, and glossary state to ensure accurate cache matching.
3. **LRU Eviction Policy**: Implement automatic least-recently-used eviction to maintain storage limits without manual intervention.
4. **Seamless Integration**: Integrate caching transparently into the existing TranslationService without breaking changes to the API.
5. **Statistics Tracking**: Provide cache performance metrics to demonstrate value and help users understand savings.

## Technical Implementation Highlights
- A new `cacheService.ts` will provide IndexedDB wrapper functionality with methods for get, put, clear, and statistics.
- The `geminiService.ts` will be updated to check cache before making API calls and store results after successful calls.
- A new `useLLMCache.ts` React hook will provide cache operations for components.
- A new `CacheStats.tsx` component will display cache statistics in the dashboard.
- Cache invalidation will be triggered by glossary changes, API key changes, or manual clearing.

## Implementation Phases
1. **Foundation**: Create cacheService.ts with IndexedDB setup and basic CRUD operations.
2. **Integration**: Modify geminiService.ts to integrate caching logic for translateChapter, extractGlossary, and regenerateSelection.
3. **UI Components**: Create CacheStats component and integrate into dashboard.
4. **Hooks and Utilities**: Implement useLLMCache hook for reactive cache operations.
5. **Testing and Validation**: Ensure cache behavior works correctly across sessions and invalidation scenarios.

## File Structure
```
services/
├── cacheService.ts (new)
└── geminiService.ts (updated)

hooks/
└── useLLMCache.ts (new)

components/
└── CacheStats.tsx (new)
```

## Dependencies and Prerequisites
- Modern browser with IndexedDB support (fallback to memory cache for older browsers)
- Existing TranslationService and Gemini API integration
- React hooks for UI integration
- SHA-256 hashing for key generation