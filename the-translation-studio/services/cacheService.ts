// services/cacheService.ts
// LLM Interaction Caching Service using IndexedDB

interface CacheMetadata {
  operation: 'translateChapter' | 'extractGlossary' | 'regenerateSelection';
  sourceLength: number;
  targetLanguage: string;
  glossarySize: number;
  tokensUsed: number;
  timestamp: number;
  hitCount: number;
  sizeBytes: number; // Added for size tracking
}

interface CacheStatistics {
  totalEntries: number;
  totalSizeBytes: number;
  hitCount: number;
  missCount: number;
  hitRate: number;
  tokensSaved: number;
}

interface CacheEntry {
  key: string;
  data: any;
  metadata: CacheMetadata;
}

class CacheService {
  private db: IDBDatabase | null = null;
  private dbPromise: Promise<IDBDatabase>;
  private memoryCache: Map<string, CacheEntry> = new Map(); // Fallback
  private stats: CacheStatistics = {
    totalEntries: 0,
    totalSizeBytes: 0,
    hitCount: 0,
    missCount: 0,
    hitRate: 0,
    tokensSaved: 0,
  };
  private readonly maxSizeBytes = 100 * 1024 * 1024; // 100MB

  constructor() {
    this.dbPromise = this.initDB();
  }

  private async initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('TranslationStudioCache', 1);

      request.onerror = () => {
        console.error('IndexedDB error:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('IndexedDB initialized');
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('llmInteractions')) {
          const store = db.createObjectStore('llmInteractions', { keyPath: 'key' });
          store.createIndex('key', 'key', { unique: true });
          store.createIndex('timestamp', 'metadata.timestamp', { unique: false });
        }
      };
    });
  }

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    try {
      this.db = await this.dbPromise;
      return this.db;
    } catch (error) {
      console.warn('IndexedDB unavailable, using memory cache:', error);
      return null as any; // Fallback to memory
    }
  }

  async get(key: string): Promise<any | null> {
    try {
      const db = await this.getDB();
      if (!db) {
        const entry = this.memoryCache.get(key);
        if (entry) {
          entry.metadata.hitCount++;
          entry.metadata.timestamp = Date.now();
          this.stats.hitCount++;
          this.updateHitRate();
          return entry.data;
        }
        this.stats.missCount++;
        this.updateHitRate();
        return null;
      }

      const transaction = db.transaction(['llmInteractions'], 'readonly');
      const store = transaction.objectStore('llmInteractions');
      const request = store.get(key);

      return new Promise((resolve) => {
        request.onsuccess = () => {
          const entry: CacheEntry = request.result;
          if (entry) {
            entry.metadata.hitCount++;
            entry.metadata.timestamp = Date.now();
            this.put(key, entry.data, entry.metadata); // Update timestamp
            this.stats.hitCount++;
            this.updateHitRate();
            resolve(entry.data);
          } else {
            this.stats.missCount++;
            this.updateHitRate();
            resolve(null);
          }
        };
        request.onerror = () => {
          console.error('Cache get error:', request.error);
          resolve(null);
        };
      });
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async put(key: string, data: any, metadata: CacheMetadata): Promise<void> {
    try {
      const sizeBytes = this.calculateSize(data) + this.calculateSize(metadata);
      metadata.sizeBytes = sizeBytes;
      metadata.timestamp = Date.now();

      const entry: CacheEntry = { key, data, metadata };

      const db = await this.getDB();
      if (!db) {
        this.memoryCache.set(key, entry);
        this.updateStats(entry, true);
        return;
      }

      const transaction = db.transaction(['llmInteractions'], 'readwrite');
      const store = transaction.objectStore('llmInteractions');
      const request = store.put(entry);

      request.onsuccess = () => {
        this.updateStats(entry, true);
        this.checkEviction();
      };
      request.onerror = () => {
        console.error('Cache put error:', request.error);
        if (request.error?.name === 'QuotaExceededError') {
          console.warn('Quota exceeded, evicting...');
          this.evictLRU();
        }
      };
    } catch (error) {
      console.error('Cache put error:', error);
    }
  }

  async delete(key: string): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) {
        const entry = this.memoryCache.get(key);
        if (entry) {
          this.memoryCache.delete(key);
          this.updateStats(entry, false);
        }
        return;
      }

      const transaction = db.transaction(['llmInteractions'], 'readwrite');
      const store = transaction.objectStore('llmInteractions');
      const request = store.delete(key);

      request.onsuccess = () => {
        // Need to get entry to update stats
        this.getEntryForStats(key).then(entry => {
          if (entry) this.updateStats(entry, false);
        });
      };
      request.onerror = () => {
        console.error('Cache delete error:', request.error);
      };
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }

  async clear(): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) {
        this.memoryCache.clear();
        this.resetStats();
        return;
      }

      const transaction = db.transaction(['llmInteractions'], 'readwrite');
      const store = transaction.objectStore('llmInteractions');
      const request = store.clear();

      request.onsuccess = () => {
        this.resetStats();
      };
      request.onerror = () => {
        console.error('Cache clear error:', request.error);
      };
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  async clearByPattern(pattern: RegExp): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) {
        for (const [key, entry] of this.memoryCache) {
          if (pattern.test(key)) {
            this.memoryCache.delete(key);
            this.updateStats(entry, false);
          }
        }
        return;
      }

      const transaction = db.transaction(['llmInteractions'], 'readwrite');
      const store = transaction.objectStore('llmInteractions');
      const index = store.index('key');
      const request = index.openCursor();

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          if (pattern.test(cursor.value.key)) {
            cursor.delete();
            this.updateStats(cursor.value, false);
          }
          cursor.continue();
        }
      };
      request.onerror = () => {
        console.error('Cache clearByPattern error:', request.error);
      };
    } catch (error) {
      console.error('Cache clearByPattern error:', error);
    }
  }

  async generateKey(sourceText: string, targetLanguage: string, glossaryState: any[], operation: string): Promise<string> {
    const input = `${operation}:${sourceText}:${targetLanguage}:${JSON.stringify(glossaryState)}`;
    const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  getStatistics(): CacheStatistics {
    return { ...this.stats };
  }

  private calculateSize(obj: any): number {
    return new Blob([JSON.stringify(obj)]).size;
  }

  private updateStats(entry: CacheEntry, isAdd: boolean): void {
    if (isAdd) {
      this.stats.totalEntries++;
      this.stats.totalSizeBytes += entry.metadata.sizeBytes;
      this.stats.tokensSaved += entry.metadata.tokensUsed;
    } else {
      this.stats.totalEntries--;
      this.stats.totalSizeBytes -= entry.metadata.sizeBytes;
      this.stats.tokensSaved -= entry.metadata.tokensUsed;
    }
  }

  private resetStats(): void {
    this.stats = {
      totalEntries: 0,
      totalSizeBytes: 0,
      hitCount: 0,
      missCount: 0,
      hitRate: 0,
      tokensSaved: 0,
    };
  }

  private updateHitRate(): void {
    const total = this.stats.hitCount + this.stats.missCount;
    this.stats.hitRate = total > 0 ? (this.stats.hitCount / total) * 100 : 0;
  }

  private async checkEviction(): Promise<void> {
    if (this.stats.totalSizeBytes > this.maxSizeBytes) {
      await this.evictLRU();
    }
  }

  private async evictLRU(): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) {
        // For memory cache, remove oldest
        let oldestKey: string | null = null;
        let oldestTime = Infinity;
        for (const [key, entry] of this.memoryCache) {
          if (entry.metadata.timestamp < oldestTime) {
            oldestTime = entry.metadata.timestamp;
            oldestKey = key;
          }
        }
        if (oldestKey) {
          this.memoryCache.delete(oldestKey);
          this.updateStats(this.memoryCache.get(oldestKey)!, false);
        }
        return;
      }

      const transaction = db.transaction(['llmInteractions'], 'readwrite');
      const store = transaction.objectStore('llmInteractions');
      const index = store.index('timestamp');
      const request = index.openCursor(null, 'next'); // Ascending, oldest first

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor && this.stats.totalSizeBytes > this.maxSizeBytes) {
          cursor.delete();
          this.updateStats(cursor.value, false);
          cursor.continue();
        }
      };
      request.onerror = () => {
        console.error('Eviction error:', request.error);
      };
    } catch (error) {
      console.error('Eviction error:', error);
    }
  }

  private async getEntryForStats(key: string): Promise<CacheEntry | null> {
    const db = await this.getDB();
    if (!db) return this.memoryCache.get(key) || null;

    const transaction = db.transaction(['llmInteractions'], 'readonly');
    const store = transaction.objectStore('llmInteractions');
    const request = store.get(key);

    return new Promise((resolve) => {
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }
}

export const cacheService = new CacheService();
export type { CacheMetadata, CacheStatistics };