/**
 * RAG Verification Script
 * 
 * This script tests the vector service functionality in the browser environment
 * to verify that the fixes for model loading and vector search are working correctly.
 */

import { vectorService } from './services/vectorService';

interface VerificationResult {
  success: boolean;
  message: string;
  details: any;
}

class RAGVerifier {
  private results: VerificationResult[] = [];

  async runFullVerification(): Promise<VerificationResult[]> {
    console.log('🧪 Starting RAG Verification Test Suite...');
    
    try {
      // Test 1: Initialize Vector Service
      await this.testInitialization();
      
      // Test 2: Generate Embedding
      await this.testEmbeddingGeneration();
      
      // Test 3: Index Sample Document
      await this.testDocumentIndexing();
      
      // Test 4: Perform Semantic Search
      await this.testSemanticSearch();
      
      // Test 5: Get Statistics
      await this.testStatistics();
      
      console.log('✅ All verification tests completed');
      return this.results;
      
    } catch (error) {
      console.error('❌ Verification suite failed:', error);
      this.addResult(false, 'Verification suite failed', { error: error instanceof Error ? error.message : error });
      return this.results;
    }
  }

  private addResult(success: boolean, message: string, details: any = {}) {
    const result: VerificationResult = { success, message, details };
    this.results.push(result);
    
    if (success) {
      console.log(`✅ ${message}`);
    } else {
      console.error(`❌ ${message}`);
    }
    
    console.log('Details:', details);
    return result;
  }

  private async testInitialization(): Promise<void> {
    try {
      await vectorService.initialize();
      
      const stats = vectorService.getStats();
      
      if (stats.isInitialized) {
        this.addResult(
          true, 
          'Vector Service Initialization', 
          {
            isInitialized: stats.isInitialized,
            modelName: stats.modelName,
            usingFallback: stats.usingFallback,
            chunkCount: stats.chunkCount
          }
        );
      } else {
        this.addResult(
          false, 
          'Vector Service Initialization Failed', 
          { stats }
        );
      }
    } catch (error) {
      this.addResult(
        false, 
        'Vector Service Initialization Error', 
        { error: error instanceof Error ? error.message : error }
      );
    }
  }

  private async testEmbeddingGeneration(): Promise<void> {
    try {
      const testText = "The quick brown fox jumps over the lazy dog";
      const embedding = await vectorService.generateEmbedding(testText);
      
      if (Array.isArray(embedding) && embedding.length > 0) {
        this.addResult(
          true, 
          'Embedding Generation', 
          {
            text: testText,
            embeddingLength: embedding.length,
            firstFewValues: embedding.slice(0, 5),
            lastFewValues: embedding.slice(-5)
          }
        );
      } else {
        this.addResult(
          false, 
          'Embedding Generation Failed', 
          { embedding, type: typeof embedding }
        );
      }
    } catch (error) {
      this.addResult(
        false, 
        'Embedding Generation Error', 
        { error: error instanceof Error ? error.message : error }
      );
    }
  }

  private async testDocumentIndexing(): Promise<void> {
    try {
      const testFileId = 1;
      const testContent = "The quick brown fox jumps over the lazy dog. This is a test document for RAG verification. Semantic search should find relevant matches based on meaning rather than exact keywords.";
      const testPath = "/test/sample-document.txt";
      const testSubstrateId = 1;

      await vectorService.indexDocument(testFileId, testContent, testPath, testSubstrateId);
      
      const stats = vectorService.getStats();
      
      if (stats.chunkCount > 0) {
        this.addResult(
          true, 
          'Document Indexing', 
          {
            fileId: testFileId,
            path: testPath,
            chunkCount: stats.chunkCount,
            contentLength: testContent.length
          }
        );
      } else {
        this.addResult(
          false, 
          'Document Indexing Failed', 
          { stats, contentLength: testContent.length }
        );
      }
    } catch (error) {
      this.addResult(
        false, 
        'Document Indexing Error', 
        { error: error instanceof Error ? error.message : error }
      );
    }
  }

  private async testSemanticSearch(): Promise<void> {
    try {
      const query = "fast predator jumps";
      const results = await vectorService.search(query, 3);
      
      if (Array.isArray(results)) {
        this.addResult(
          true, 
          'Semantic Search', 
          {
            query,
            resultCount: results.length,
            results: results.map(r => ({
              id: r.id,
              score: r.score,
              text: r.text?.substring(0, 100) + '...'
            }))
          }
        );
      } else {
        this.addResult(
          false, 
          'Semantic Search Failed', 
          { results, type: typeof results }
        );
      }
    } catch (error) {
      this.addResult(
        false, 
        'Semantic Search Error', 
        { error: error instanceof Error ? error.message : error }
      );
    }
  }

  private async testStatistics(): Promise<void> {
    try {
      const stats = vectorService.getStats();
      
      this.addResult(
        true, 
        'Statistics Retrieval', 
        {
          chunkCount: stats.chunkCount,
          isInitialized: stats.isInitialized,
          modelName: stats.modelName,
          usingFallback: stats.usingFallback
        }
      );
    } catch (error) {
      this.addResult(
        false, 
        'Statistics Retrieval Error', 
        { error: error instanceof Error ? error.message : error }
      );
    }
  }
}

// Export for use in browser console
(window as any).RAGVerifier = RAGVerifier;

// Auto-run verification if this script is loaded directly
if (typeof window !== 'undefined') {
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runVerification);
  } else {
    runVerification();
  }
}

async function runVerification() {
  console.log('🚀 Starting RAG Verification in Browser Environment...');
  
  const verifier = new RAGVerifier();
  const results = await verifier.runFullVerification();
  
  // Display summary
  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  
  console.log(`\n📊 Verification Summary: ${successCount}/${totalCount} tests passed`);
  
  if (successCount === totalCount) {
    console.log('🎉 All tests passed! RAG functionality is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the details above.');
  }
  
  // Make results available globally
  (window as any).RAGVerificationResults = results;
}

// Export for module usage
export { RAGVerifier, runVerification };