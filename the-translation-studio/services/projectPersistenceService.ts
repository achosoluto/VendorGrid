// services/projectPersistenceService.ts
// Project State Persistence Service using IndexedDB
// Refactored to save entire project state as a single record

import type { Project } from '../types';

class ProjectPersistenceService {
  private db: IDBDatabase | null = null;
  private dbPromise: Promise<IDBDatabase>;

  private readonly DB_NAME = 'TranslationStudioProjects';
  private readonly DB_VERSION = 2; // Incremented for schema change

  constructor() {
    this.dbPromise = this.initDB();
  }

  private async initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onerror = () => {
        console.error('[ProjectPersistence] IndexedDB error:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('[ProjectPersistence] IndexedDB initialized');
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create projects store with id as key
        if (!db.objectStoreNames.contains('projects')) {
          const projectsStore = db.createObjectStore('projects', { keyPath: 'id' });
          projectsStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // Clean up old stores if they exist
        const oldStores = ['chapters', 'glossary', 'metadata'];
        oldStores.forEach(storeName => {
          if (db.objectStoreNames.contains(storeName)) {
            db.deleteObjectStore(storeName);
          }
        });
      };
    });
  }

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    try {
      this.db = await this.dbPromise;
      return this.db;
    } catch (error) {
      console.warn('[ProjectPersistence] IndexedDB unavailable:', error);
      return null as any;
    }
  }

  // ==================== Project CRUD Operations ====================

  async saveProject(project: Project): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) return;

      const transaction = db.transaction(['projects'], 'readwrite');
      const store = transaction.objectStore('projects');
      
      project.updatedAt = Date.now();
      const request = store.put(project);
      
      return new Promise((resolve, reject) => {
        request.onsuccess = () => {
          console.log('[ProjectPersistence] Project saved:', project.id);
          resolve();
        };
        request.onerror = () => {
          console.error('[ProjectPersistence] Error saving project:', request.error);
          reject(request.error);
        };
      });
    } catch (error) {
      console.error('[ProjectPersistence] saveProject error:', error);
    }
  }

  async getProject(projectId: string): Promise<Project | null> {
    try {
      const db = await this.getDB();
      if (!db) return null;

      const transaction = db.transaction(['projects'], 'readonly');
      const store = transaction.objectStore('projects');
      const request = store.get(projectId);

      return new Promise((resolve) => {
        request.onsuccess = () => {
          resolve(request.result || null);
        };
        request.onerror = () => {
          console.error('[ProjectPersistence] Error getting project:', request.error);
          resolve(null);
        };
      });
    } catch (error) {
      console.error('[ProjectPersistence] getProject error:', error);
      return null;
    }
  }

  async deleteProject(projectId: string): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) return;

      const transaction = db.transaction(['projects'], 'readwrite');
      const store = transaction.objectStore('projects');
      const request = store.delete(projectId);

      return new Promise((resolve, reject) => {
        request.onsuccess = () => {
          console.log('[ProjectPersistence] Project deleted:', projectId);
          resolve();
        };
        request.onerror = () => {
          console.error('[ProjectPersistence] Error deleting project:', request.error);
          reject(request.error);
        };
      });
    } catch (error) {
      console.error('[ProjectPersistence] deleteProject error:', error);
    }
  }

  async listProjects(): Promise<Project[]> {
    try {
      const db = await this.getDB();
      if (!db) return [];

      const transaction = db.transaction(['projects'], 'readonly');
      const store = transaction.objectStore('projects');
      const request = store.getAll();

      return new Promise((resolve) => {
        request.onsuccess = () => {
          const projects = request.result || [];
          projects.sort((a: Project, b: Project) => b.updatedAt - a.updatedAt);
          resolve(projects);
        };
        request.onerror = () => {
          console.error('[ProjectPersistence] Error listing projects:', request.error);
          resolve([]);
        };
      });
    } catch (error) {
      console.error('[ProjectPersistence] listProjects error:', error);
      return [];
    }
  }

  // ==================== Utility Methods ====================

  async createProject(fileName: string, targetLanguage: string, chapters: Project['chapters']): Promise<Project> {
    const projectId = await this.generateProjectId(fileName);
    
    const project: Project = {
      id: projectId,
      fileName,
      targetLanguage,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'active',
      currentStep: 'upload',
      chapters,
      glossary: [],
      metadata: {
        lastOpenedAt: Date.now(),
        totalTokensUsed: 0,
        totalApiCalls: 0,
      },
    };

    await this.saveProject(project);
    return project;
  }

  private async generateProjectId(fileName: string): Promise<string> {
    const timestamp = Date.now();
    const input = `${fileName}:${timestamp}`;
    const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async clearAllProjects(): Promise<void> {
    try {
      const db = await this.getDB();
      if (!db) return;

      const transaction = db.transaction(['projects'], 'readwrite');
      const store = transaction.objectStore('projects');
      store.clear();

      console.log('[ProjectPersistence] All projects cleared');
    } catch (error) {
      console.error('[ProjectPersistence] clearAllProjects error:', error);
    }
  }

  async hasSavedProjects(): Promise<boolean> {
    const projects = await this.listProjects();
    return projects.length > 0;
  }

  async getMostRecentProject(): Promise<Project | null> {
    const projects = await this.listProjects();
    return projects.length > 0 ? projects[0] : null;
  }
}

export const projectPersistenceService = new ProjectPersistenceService();
