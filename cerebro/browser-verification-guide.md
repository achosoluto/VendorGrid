# RAG Verification Guide

## How to Test RAG Functionality in Browser

### Prerequisites
- Application running at http://localhost:3000/
- Browser console open (F12 → Console)

### Manual Test Steps

1. **Open Browser Console**
   - Navigate to http://localhost:3000/
   - Press F12 to open Developer Tools
   - Go to the Console tab

2. **Run the Verification Test**
   Copy and paste the following code into the console:

```javascript
// RAG Verification Test
async function testRAG() {
  console.log('🧪 Starting RAG Verification...');
  
  try {
    // Wait for app to load
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Check if vectorService is available
    if (!window.vectorService) {
      console.error('❌ vectorService not found. Make sure the app is fully loaded.');
      return;
    }
    
    const vectorService = window.vectorService;
    console.log('✅ vectorService found');
    
    // Test 1: Initialize
    console.log('1. Initializing vector service...');
    await vectorService.initialize();
    const stats1 = vectorService.getStats();
    console.log('✅ Initialization:', stats1);
    
    // Test 2: Generate embedding
    console.log('2. Generating embedding...');
    const testText = "The quick brown fox jumps over the lazy dog";
    const embedding = await vectorService.generateEmbedding(testText);
    console.log('✅ Embedding generated:', {
      length: embedding.length,
      firstValues: embedding.slice(0, 5),
      lastValues: embedding.slice(-5)
    });
    
    // Test 3: Index document
    console.log('3. Indexing test document...');
    const testFileId = 1;
    const testContent = "The quick brown fox jumps over the lazy dog. This is a test document for RAG verification. Semantic search should find relevant matches based on meaning rather than exact keywords.";
    const testPath = "/test/sample-document.txt";
    const testSubstrateId = 1;
    
    await vectorService.indexDocument(testFileId, testContent, testPath, testSubstrateId);
    const stats2 = vectorService.getStats();
    console.log('✅ Document indexed:', {
      chunkCount: stats2.chunkCount,
      contentLength: testContent.length
    });
    
    // Test 4: Search
    console.log('4. Performing semantic search...');
    const query = "fast predator jumps";
    const results = await vectorService.search(query, 3);
    console.log('✅ Search completed:', {
      query,
      resultCount: results.length,
      results: results.map(r => ({
        id: r.id,
        score: r.score,
        text: r.text?.substring(0, 100) + '...'
      }))
    });
    
    // Test 5: Final stats
    console.log('5. Final statistics...');
    const finalStats = vectorService.getStats();
    console.log('✅ Final stats:', finalStats);
    
    console.log('🎉 All tests completed successfully!');
    console.log('📊 Summary:');
    console.log(`   - Service initialized: ${finalStats.isInitialized}`);
    console.log(`   - Model name: ${finalStats.modelName}`);
    console.log(`   - Using fallback: ${finalStats.usingFallback}`);
    console.log(`   - Chunks indexed: ${finalStats.chunkCount}`);
    console.log(`   - Search results: ${results.length}`);
    
    return {
      success: true,
      stats: finalStats,
      results: results.length
    };
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : error
    };
  }
}

// Run the test
testRAG().then(result => {
  console.log('🏁 Test Complete:', result);
});
```

### Expected Results

If the RAG functionality is working correctly, you should see:

1. ✅ vectorService found
2. ✅ Initialization with `isInitialized: true`
3. ✅ Embedding generated with array of numbers
4. ✅ Document indexed with `chunkCount > 0`
5. ✅ Search completed with `resultCount > 0`
6. ✅ Final stats showing successful initialization

### Alternative: Use the Verification Panel

The application includes a built-in verification panel:

1. Click the "Show RAG Verification" button in the bottom-right corner
2. Click "Run Test" to execute the verification automatically
3. View results in the panel

### Troubleshooting

**If vectorService is not found:**
- Make sure the app is fully loaded
- Check that the page shows "Connected to cerebro" in the telemetry bar
- Refresh the page and try again

**If initialization fails:**
- Check console for network errors
- Verify that transformers.js can load the model from HuggingFace
- Check if voy-search is properly loaded

**If search returns no results:**
- Verify that document indexing succeeded
- Check that the query text is semantically related to the indexed content
- Ensure the model is properly loaded and functioning

### Success Criteria

The verification is successful if:
- All 5 tests pass
- No errors are thrown
- Search returns relevant results
- Statistics show proper initialization and indexing