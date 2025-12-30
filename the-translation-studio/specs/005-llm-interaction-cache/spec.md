# Feature Specification: LLM Interaction Caching

**Feature Branch**: `005-llm-interaction-cache`
**Created**: December 23, 2025
**Status**: Draft
**Input**: User description: "Cache LLM interactions locally to minimize token usage and enable seamless session resumption"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Seamless Session Resumption (Priority: P1)

When a user translates a chapter, closes the app, and reopens it, they should get instant results from cache instead of making new API calls.

**Why this priority**: This is fundamental to the user experience, enabling them to continue their work seamlessly without waiting for expensive API calls.

**Independent Test**: Can be tested by translating a chapter, closing and reopening the app, then verifying that the translation loads instantly from cache.

**Acceptance Scenarios**:

1. **Given** user has translated a chapter and closed the app, **When** user reopens the app and navigates to the same chapter, **Then** translation results appear instantly from cache
2. **Given** user has translated a chapter, **When** user closes and reopens the app, **Then** no API calls are made for that chapter's translation
3. **Given** user has translated a chapter, **When** user refreshes the page, **Then** translation results are retrieved from cache immediately

---

### User Story 2 - Consistent Translation Results (Priority: P1)

When a user re-translates a chapter with the same glossary, they should get cached results instead of making duplicate API calls.

**Why this priority**: This reduces redundant API usage and provides faster response times when users need to regenerate translations with identical parameters.

**Independent Test**: Can be tested by translating a chapter twice with the same glossary and verifying that the second translation is instant and uses cached data.

**Acceptance Scenarios**:

1. **Given** user has translated a chapter with a specific glossary, **When** user translates the same chapter with the same glossary, **Then** results are returned from cache without API calls
2. **Given** user has translated a chapter with a specific glossary, **When** user makes minor adjustments to the glossary and re-translates, **Then** cache is invalidated and fresh API calls are made
3. **Given** user has translated a chapter with a specific glossary, **When** user translates the same chapter with a different glossary, **Then** cache is invalidated and new API calls are made

---

### User Story 3 - Cache Statistics Monitoring (Priority: P2)

Users should be able to view cache statistics including tokens saved, cache size, and cache hit rate to understand the benefit of caching.

**Why this priority**: Providing transparency about caching performance helps users understand the value and optimize their usage.

**Independent Test**: Can be tested by enabling caching, performing translation operations, and verifying that statistics are displayed accurately.

**Acceptance Scenarios**:

1. **Given** user has performed translation operations, **When** user accesses cache statistics, **Then** they see tokens saved, cache size, and hit rate metrics
2. **Given** user has performed multiple translation operations, **When** user checks cache statistics, **Then** hit rate reflects the proportion of cached vs. uncached operations
3. **Given** user has cleared cache, **When** user checks statistics, **Then** metrics reset appropriately

---

### User Story 4 - Manual Cache Clearing (Priority: P2)

When users change their glossary, they should be able to manually clear the cache to ensure fresh results.

**Why this priority**: Users need control over when to invalidate cache to ensure translation consistency when context changes.

**Independent Test**: Can be tested by changing a glossary, clearing the cache, and verifying that new API calls are made.

**Acceptance Scenarios**:

1. **Given** user has cached translations with a specific glossary, **When** user updates the glossary and clears cache, **Then** new API calls are made for subsequent translations
2. **Given** user has cached translations, **When** user manually clears cache, **Then** all cached entries are removed
3. **Given** user has cached translations, **When** user clears cache, **Then** cache statistics are reset

---

## Edge Cases

- What happens when IndexedDB storage reaches capacity limits?
- How does the system handle cache corruption or data inconsistency?
- What happens when browser storage is cleared by the user?
- How does the system handle concurrent cache access from multiple tabs?
- What happens when API keys change or become invalid?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST cache translation requests using IndexedDB for persistent local storage
- **FR-002**: System MUST generate cache keys based on source text, target language, and glossary state
- **FR-003**: System MUST cache the following operations: translateChapter, extractGlossary, regenerateSelection
- **FR-004**: System MUST invalidate cache entries when glossary changes, API key changes, or manual clear occurs
- **FR-005**: System MUST enforce a default storage limit of 100MB with LRU eviction policy
- **FR-006**: System MUST provide cache statistics including tokens saved, cache size, and hit rate
- **FR-007**: System MUST allow users to manually clear the cache
- **FR-008**: System MUST persist cache across browser sessions
- **FR-009**: System MUST handle IndexedDB storage limits gracefully
- **FR-010**: System MUST provide transparent caching behavior with minimal user intervention

### Technical Specifications

#### Cache Storage Mechanism
- **Storage Engine**: IndexedDB for persistent client-side storage
- **Storage Limits**: Default 100MB with automatic LRU (Least Recently Used) eviction
- **Persistence**: Survives browser restarts and page refreshes
- **Concurrency**: Thread-safe access with proper locking mechanisms

#### Cache Key Generation
- **Key Format**: SHA-256 hash of concatenation of: source text + target language + glossary state
- **Key Components**: 
  - Source text (full chapter text or section text)
  - Target language (ISO code)
  - Glossary items (approved terms with their targets)
  - API key (to prevent cross-user sharing)
- **Hash Algorithm**: SHA-256 for consistent, collision-resistant keys

#### Cacheable Operations
- **translateChapter**: Full chapter translation with glossary
- **extractGlossary**: Glossary extraction from text
- **regenerateSelection**: Regeneration with feedback

#### Cache Invalidation Rules
- **Glossary Change**: Invalidate all entries with that glossary
- **API Key Change**: Invalidate all entries with old key
- **Manual Clear**: Clear entire cache
- **Expiration**: Entries expire after 30 days of inactivity

#### Data Structure for Cached Entries
```typescript
interface CachedEntry {
  key: string; // SHA-256 hash of cache key components
  response: any; // Raw API response data
  timestamp: number; // Unix timestamp of when cached
  metadata: {
    operation: 'translateChapter' | 'extractGlossary' | 'regenerateSelection';
    sourceLength: number;
    targetLanguage: string;
    glossarySize: number;
    tokensUsed: number;
    hitCount: number;
  };
}
```

### Key Entities

- **CacheManager**: Manages all caching operations and lifecycle
- **CachedEntry**: Represents a single cached LLM interaction
- **CacheStatistics**: Aggregated metrics about cache performance
- **CacheKeyGenerator**: Generates unique identifiers for cache entries

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 80% reduction in API calls for repeated translation operations
- **SC-002**: Average translation load time reduced by 75% when cache hits occur
- **SC-003**: Cache hit rate exceeds 60% for typical translation workflows
- **SC-004**: Total tokens saved per user session increases by 50% compared to non-cached version
- **SC-005**: 95% of users report improved application responsiveness due to caching
- **SC-006**: Cache size remains within 100MB limit with automatic LRU eviction
- **SC-007**: Cache statistics are displayed accurately and updated in real-time

## A/B Testing Plan

### Purpose
The A/B testing plan aims to validate key assumptions about the LLM Interaction Caching feature's effectiveness in real-world usage. Specifically, we need to measure actual token savings against predicted values, confirm cache hit rates, and assess user experience improvements to ensure the feature delivers on its promises without introducing unintended side effects.

### Test Design
- **Control Group**: Users without caching enabled (standard API calls for all translation operations)
- **Treatment Group**: Users with caching enabled (cache checks before API calls)
- **Random Assignment**: Users will be randomly assigned to control or treatment groups at app initialization, with a 50/50 split
- **Sample Size**: Minimum 100 users per group to achieve statistical significance
- **Test Duration**: Minimum 2 weeks to capture varied usage patterns and ensure sufficient data collection

### Metrics to Track
- **Actual vs. Predicted Token Savings (SC-004)**: Compare total tokens used per session between groups
- **Cache Hit Rate vs. Predicted 60% (SC-003)**: Measure percentage of operations served from cache
- **API Call Reduction vs. Predicted 80% (SC-001)**: Track reduction in API requests for repeated operations
- **Translation Load Time Improvement vs. Predicted 75% (SC-002)**: Measure response time differences
- **User-Reported Responsiveness vs. Predicted 95% Satisfaction (SC-005)**: Collect user feedback via in-app surveys

### Data Collection
- **Token Usage Tracking**: Extract token counts from API response metadata and log them per user session
- **Cache Hits/Misses**: Log cache lookup results for each translation operation
- **Response Time Measurement**: Record time from request initiation to result display
- **User Feedback**: Implement optional post-translation surveys asking about perceived responsiveness

### Analysis Methodology
- **Statistical Significance**: Use t-tests to compare means between groups with p < 0.05 threshold
- **Confidence Intervals**: Calculate 95% confidence intervals for all key metrics
- **Segmented Analysis**: Break down results by user type (new vs. returning), translation length, and glossary complexity
- **Power Analysis**: Ensure 80% statistical power to detect meaningful differences

### Success Criteria for A/B Test
- Achieve at least 80% statistical power for detecting 50% token savings improvement
- Maintain 95% confidence level for all primary metrics
- Run test for minimum 2 weeks with consistent user engagement
- Collect data from minimum 100 users per group
- Demonstrate statistically significant improvements in at least 3 of 5 primary metrics

## API Changes

### TranslationService Modifications

The TranslationService will be modified to check cache before making API calls:

1. **New Methods Added**:
   - `cacheGet(key: string): Promise<CachedEntry | null>`
   - `cachePut(entry: CachedEntry): Promise<void>`
   - `cacheClear(): Promise<void>`
   - `getCacheStats(): Promise<CacheStatistics>`
   - `invalidateCache(glossaryId?: string, apiKey?: string): Promise<void>`

2. **Modified Methods**:
   - `translateChapter()`: Check cache first before calling API
   - `extractGlossary()`: Check cache first before calling API  
   - `regenerateSelection()`: Check cache first before calling API

3. **New Caching Logic Flow**:
   - Generate cache key from inputs
   - Attempt to retrieve from cache
   - If found and valid, return cached data
   - If not found, make API call and store result
   - Update cache statistics

### Integration Points

- Cache manager will be initialized on app startup
- Cache statistics will be exposed through dashboard UI
- Cache invalidation will be triggered by glossary changes
- Cache clearing will be available through settings UI

## Non-Goals

- Caching one-off interactions or ad-hoc queries
- Implementation of external cache servers or distributed caching
- Caching for non-LLM operations (file I/O, local processing)
- Support for offline mode beyond caching (app requires internet for API calls)
- Cross-device synchronization of cache data
- Caching for anonymous or unauthenticated users (requires user context)
- Caching of non-translation related operations (settings, preferences, etc.)

## Implementation Considerations

### Performance Optimization

- Cache key generation should be lightweight to avoid overhead
- Cache retrieval should be fast with indexed access
- LRU eviction should happen asynchronously to avoid blocking UI
- Cache statistics should be computed incrementally rather than recalculated

### Security Considerations

- Cache should not store sensitive information beyond what's already in the API responses
- Cache keys should be properly salted to prevent predictable patterns
- API key changes should invalidate all cached entries to prevent cross-user contamination

### Compatibility

- Should work with all modern browsers that support IndexedDB
- Graceful degradation for older browsers (fallback to memory cache)
- Backward compatibility with existing translation workflows
- No breaking changes to public APIs or interfaces

## Future Enhancements

- Cache synchronization between browser tabs
- Advanced cache filtering and search capabilities
- Cache compression to maximize storage efficiency
- Remote cache synchronization for multi-device workflows
- Machine learning-based cache prediction algorithms
- Cache prefetching based on user behavior patterns