import MiniSearch from 'minisearch';
import Dexie, { Table } from 'dexie';

export interface LibraryFragment {
  id: string;
  bookTitle: string;
  author: string;
  content: string;
  pageNumber?: number;
  chapter?: string;
}

class LibraryDatabase extends Dexie {
  fragments!: Table<LibraryFragment>;

  constructor() {
    super('LibraryDatabase');
    this.version(1).stores({
      fragments: 'id, bookTitle, author'
    });
  }
}

const db = new LibraryDatabase();

export class LibraryService {
  private miniSearch: MiniSearch<LibraryFragment>;
  private isInitialized = false;

  constructor() {
    this.miniSearch = new MiniSearch({
      fields: ['bookTitle', 'author', 'content'], // fields to index for full-text search
      storeFields: ['bookTitle', 'author', 'content', 'id', 'pageNumber', 'chapter'], // fields to return with search results
      searchOptions: {
        boost: { bookTitle: 2, author: 1 },
        fuzzy: 0.2,
        prefix: true
      }
    });
  }

  async initialize() {
    if (this.isInitialized) return;
    await this.loadFromStorage();
    this.isInitialized = true;
  }

  async indexLibrary(fragments: LibraryFragment[]) {
    await db.fragments.clear();
    await db.fragments.bulkPut(fragments);
    this.miniSearch.removeAll();
    this.miniSearch.addAll(fragments);
    this.isInitialized = true;
  }

  async loadFromStorage() {
    const fragments = await db.fragments.toArray();
    this.miniSearch.removeAll();
    if (fragments.length > 0) {
      this.miniSearch.addAll(fragments);
    }
  }

  async search(query: string, limit = 5) {
    if (!this.isInitialized) {
      await this.initialize();
    }
    
    // Simple keyword extraction for search if it's a long sentence
    const searchResults = this.miniSearch.search(query, { limit });
    return searchResults;
  }

  /**
   * Helper to format search results for LLM context
   */
  formatContext(results: any[]): string {
    if (results.length === 0) return '';
    
    return results.map((res, index) => {
      return `[Citation ${index + 1}]
Source: ${res.bookTitle} by ${res.author}
${res.chapter ? `Chapter: ${res.chapter}` : ''}
Content: ${res.content}
---`;
    }).join('\n\n');
  }
}

export const libraryService = new LibraryService();
