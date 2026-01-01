# 2025-12-30: RAG Integration Attempt - Transformers.js vs Reality

## Context
Attempted to make Cerebro's RAG (Neural Link) functionality independent of LM Studio by using browser-based embeddings via `@xenova/transformers`. The integration failed due to ONNX runtime issues, but valuable lessons were learned about incremental development and graceful degradation.

---

## What I Learned

### 1. **Incremental Changes Over Big Refactors**
I made a critical mistake by changing too many things at once:
- Rewrote `vectorService.ts` entirely
- Modified Vite config (optimizeDeps, worker format)
- Added COEP/COOP headers
- Introduced a new dependency (@xenova/transformers)

When the app broke, I couldn't quickly isolate the problem. **Next time**: Make one change, verify it works, commit, then move to the next.

### 2. **Research First, Code Second**
I jumped into `@xenova/transformers` integration without understanding:
- ONNX Runtime's WASM loading requirements
- How Vite handles WASM assets in dev vs production
- The cross-origin isolation requirements for SharedArrayBuffer

**What I should have done**: Spend 15 minutes reading the Transformers.js docs and searching for "transformers.js + vite" issues on GitHub first.

### 3. **COEP Headers Are a Last Resort**
Adding `Cross-Origin-Embedder-Policy: require-corp` seemed like the right move for SharedArrayBuffer support, but it:
- Blocked Tailwind CSS from the CDN
- Would have blocked any external resource without proper CORS headers
- Created a cascading failure that broke the entire app

**Lesson**: Browser security features like COEP are powerful but have wide-reaching consequences. Don't add them "just in case."

### 4. **Graceful Degradation Actually Works**
The **successful** parts of this session were the resilience improvements:
- LLM service errors now show clear messages instead of cryptic network failures
- GPU power metrics fall back to simulated data when the API is down
- The app never crashes, just shows degraded functionality

This confirms that **designing for failure modes upfront** is valuable, even if it feels like extra work.

### 5. **Know When to Cut Losses**
I spent ~90 minutes trying to make Transformers.js work (ONNX errors, COEP conflicts, etc.) when the root issue was architectural: **Vite's dev server doesn't properly serve WASM binaries for this library**.

The moment I saw `TypeError: Cannot read properties of undefined (reading 'registerBackend')`, I should have:
1. Googled "onnxruntime-web vite"
2. Found that it's a known issue
3. Created the stub implementation immediately

**Lesson**: Recognize when you're fighting the framework, not solving the problem.

### 6. **Stub Implementations Save Time**
Creating a minimal `vectorService` stub that does nothing but return empty results:
- Unblocked the app immediately
- Preserved the interface for future implementation
- Let me verify all other systems worked correctly

This is a DHH-style pragmatic move: **ship the 80% that works, stub the 20% that doesn't**.

### 7. **Browser-Based ML Is Still Hard**
Despite all the hype around running AI models in the browser, the reality is:
- WASM tooling is immature
- Build tools don't handle it well
- Security policies (COEP/COOP/CORP) create gotchas
- Model files are large (100-500MB downloads)

**For production**: I'd recommend using a server-side embedding service (LM Studio, Ollama, or a cloud API) rather than fighting browser limitations.

---

## What I'd Do Differently

1. **Start with a proof-of-concept**: Create a separate minimal HTML file that loads `@xenova/transformers` without Vite/React, verify it works, then integrate
2. **Check for "vite + transformers" issues first**: The ONNX error is likely documented somewhere
3. **Use feature flags**: Keep the old LM Studio implementation and add a toggle to switch between local/remote embeddings
4. **Test in production build**: Vite dev server behaves differently than production builds for WASM assets

---

## Successful Outcomes

Despite RAG not working, I **did** accomplish:

1. **Resilience Improvements**:
   - [services/llm/openai.ts](../services/llm/openai.ts): Better error messages for LM Studio failures
   - [services/systemService.ts](../services/systemService.ts): Graceful GPU power telemetry fallback
   - [services/db.ts](../services/db.ts): Database indexing optimization

2. **Maintained System Stability**:
   - Created minimal `vectorService.ts` stub
   - App loads and functions correctly
   - No cascading failures from missing RAG

3. **Documentation**:
   - Created comprehensive walkthrough
   - Updated task.md with blockers
   - This learning note for future reference

---

## Technical Details

### Error Encountered
```
TypeError: Cannot read properties of undefined (reading 'registerBackend')
  at onnxruntime-web
```

### Root Cause
- `@xenova/transformers` requires ONNX Runtime WASM binaries
- Vite dev server doesn't properly serve these assets
- Adding COEP headers broke CDN resource loading

### Workaround Attempted
```typescript
// vite.config.ts
optimizeDeps: {
  exclude: ['voy-search', '@xenova/transformers']
},
worker: {
  format: 'es'
}
```
**Result**: Still failed due to ONNX Runtime initialization

### Final Solution
Removed `@xenova/transformers` integration entirely, created stub implementation.

---

## Actionable Takeaways

1. ✅ Always make incremental changes with verification steps
2. ✅ Research library compatibility before integration
3. ✅ Design for graceful degradation from day one
4. ✅ Use stubs to maintain system stability
5. ✅ Know when to abandon an approach and pivot
6. ⚠️ Browser-based ML needs more maturity before production use
7. ⚠️ COEP/COOP headers have far-reaching consequences

---

**Bottom line**: This felt like a failure because RAG still doesn't work, but I actually **succeeded** at making the app more resilient to LM Studio being down. The Transformers.js integration was ambitious but premature—it needs more research and a different approach.
