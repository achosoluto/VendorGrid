/**
 * Browser Console RAG Verification Script
 * 
 * This script can be copied and pasted into the browser console to test RAG functionality
 * when the application is running at http://localhost:3000/
 */

// Test script for browser console
const browserRAGTest = async () => {
  console.log('🧪 Starting Browser RAG Verification...');
  
  try {
    // Wait for the app to be ready
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Check if vectorService is available
    if (!window.vectorService) {
      console.error('❌ vectorService not found in global scope');
      return;
    }
    
    const vectorService = window.vectorService;
    
    console.log('✅ vectorService found, starting tests...');
    
    // Test 1: Initialize
    console.log('1. Initializing vector service...');
    await vectorService.initialize();
    const stats1 = vectorService.getStats();
    console.log('✅ Initialization complete:', stats1);
    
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
};

// Make it available globally
window.browserRAGTest = browserRAGTest;

console.log('📋 Browser RAG Test script loaded!');
console.log('💡 To run the test, execute: browserRAGTest()');
console.log('📍 Make sure the app is running at http://localhost:3000/ first');