import { db } from './db';
import MiniSearch from 'minisearch';
import { Substrate, FileEntry, FileContent } from '../types';
import { parserService } from './parserService';
import { vectorService } from './vectorService';
import { eventBus } from './eventBus';

export class OmniDriveService {
  private miniSearch: MiniSearch<FileEntry & { content?: string }>;
  private isScanning: boolean = false;
  private substrates: Map<string, FileSystemDirectoryHandle> = new Map();

  constructor() {
    this.miniSearch = new MiniSearch({
      fields: ['name', 'path', 'content'],
      storeFields: ['id', 'name', 'path', 'substrateId', 'lastModified', 'type', 'indexed'],
      idField: 'id',
      searchOptions: {
        boost: { name: 3, path: 1, content: 2 },
        fuzzy: 0.2,
        prefix: true
      }
    });
  }

  /**
   * Initializes the service by loading existing substrates and files.
   */
  async initialize() {
    const files = await db.files.toArray();
    if (files.length > 0) {
      // For now, we just index the metadata. 
      // In a real app, we'd fetch content for search, but let's keep it lean.
      // We'll fetch content only when needed or during a full scan.
      this.miniSearch.addAll(files);
    }

    // Initialize vector service
    await vectorService.initialize();

    // Load substrates into memory
    const substrates = await db.substrates.toArray();
    for (const sub of substrates) {
      if (sub.id) {
        this.substrates.set(sub.id.toString(), sub.handle);
      }
    }
  }

  /**
   * Mounts a local directory using the File System Access API.
   * Stores the directory handle in IndexedDB (Dexie).
   */
  async mountSubstrate(): Promise<Substrate | null> {
    try {
      // @ts-ignore - showDirectoryPicker is experimental
      const handle = await window.showDirectoryPicker();

      const substrate: Substrate = {
        name: handle.name,
        handle: handle,
        lastSynced: Date.now()
      };

      const id = await db.substrates.add(substrate);
      const newSubstrate = { ...substrate, id };
      this.substrates.set(id.toString(), handle);

      // Start initial scan in the background
      this.scanSubstrate(newSubstrate).catch(err => {
        console.error('Initial scan failed:', err);
      });

      return newSubstrate;
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        console.log('User cancelled the directory picker');
      } else {
        console.error('Failed to mount substrate:', error);
      }
      return null;
    }
  }

  /**
   * Scans a mounted substrate recursively and updates the database.
   */
  async scanSubstrate(substrate: Substrate) {
    if (!substrate.id || this.isScanning) {
      return;
    }

    this.isScanning = true;
    console.log(`Scanning substrate: ${substrate.name}`);
    const files: (FileEntry & { content?: string })[] = [];

    try {
      // Verify permission
      // @ts-ignore
      const permission = await substrate.handle.queryPermission({ mode: 'readwrite' });
      if (permission !== 'granted') {
        // @ts-ignore
        const request = await substrate.handle.requestPermission({ mode: 'readwrite' });
        if (request !== 'granted') {
          console.warn(`Permission not granted for substrate: ${substrate.name}`);
          this.isScanning = false;
          return;
        }
      }

      await this.recursiveScan(substrate.handle, '', substrate.id, files);

      // Save to DB and Vector Store
      for (const fileData of files) {
        const { content, ...fileEntry } = fileData;
        const existingFile = await db.files.where({ substrateId: substrate.id, path: fileEntry.path }).first();

        let fileId: number;
        if (existingFile) {
          fileId = existingFile.id!;
          await db.files.update(fileId, { ...fileEntry, indexed: !!content });
        } else {
          fileId = await db.files.add({ ...fileEntry, indexed: !!content });
        }

        // IMPORTANT: Assign the ID back to the fileData object so MiniSearch can use it
        fileData.id = fileId;

        if (content) {
          await db.content.put({ fileId, content });

          // Index in Vector Store
          try {
            await vectorService.indexDocument(fileId, content, fileEntry.path, substrate.id);
          } catch (vErr) {
            console.error(`Failed to vector index file ${fileEntry.path}:`, vErr);
          }

          eventBus.publish({
            id: `scan-${fileId}-${Date.now()}`,
            source: 'Drive',
            title: 'Neural Ingestion',
            summary: `Absorbed artifact: ${fileEntry.name} (${(fileEntry.size / 1024).toFixed(1)} KB)`,
            tags: ['Drive', 'Ingestion'],
            timestamp: new Date(),
            memoryWeight: 0.5,
            isSimulated: false
          });
        }
      }

      // Update last synced timestamp
      await db.substrates.update(substrate.id, { lastSynced: Date.now() });

      // Update MiniSearch index
      this.miniSearch.removeAll();
      this.miniSearch.addAll(files);

      console.log(`Successfully scanned and indexed ${files.length} files in ${substrate.name}`);
    } catch (error) {
      console.error(`Error scanning substrate ${substrate.name}:`, error);
    } finally {
      this.isScanning = false;
    }
  }

  /**
   * Helper for recursive directory traversal.
   */
  private async recursiveScan(
    directoryHandle: FileSystemDirectoryHandle,
    currentPath: string,
    substrateId: number,
    files: (FileEntry & { content?: string })[]
  ) {
    // @ts-ignore
    for await (const entry of directoryHandle.values()) {
      const entryPath = currentPath ? `${currentPath}/${entry.name}` : entry.name;

      if (entry.kind === 'file') {
        const file = await entry.getFile();
        const content = await this.extractText(file);

        files.push({
          substrateId,
          name: entry.name,
          path: entryPath,
          lastModified: file.lastModified,
          size: file.size,
          type: file.type || entry.name.split('.').pop() || 'unknown',
          indexed: !!content,
          content: content
        });
      } else if (entry.kind === 'directory') {
        await this.recursiveScan(entry, entryPath, substrateId, files);
      }
    }
  }

  private async extractText(file: File): Promise<string> {
    return await parserService.parseFile(file);
  }

  /**
   * Retrieves all mounted substrates from the database.
   */
  async getSubstrates(): Promise<Substrate[]> {
    return await db.substrates.toArray();
  }

  /**
   * Searches through the indexed files.
   */
  async search(query: string) {
    if (!query.trim()) {
      return await db.files.toArray();
    }
    return this.miniSearch.search(query);
  }

  /**
   * Performs semantic search using the vector service.
   */
  async semanticSearch(query: string, limit: number = 5) {
    return await vectorService.search(query, limit);
  }

  async getFileCount(): Promise<number> {
    return await db.files.count();
  }

  async isDriveMounted(): Promise<boolean> {
    const substrates = await this.getSubstrates();
    return substrates.length > 0;
  }

  /**
   * Writes content to a file in the specified substrate.
   */
  async writeFile(substrateId: string, filename: string, content: string): Promise<void> {
    const handle = this.substrates.get(substrateId);
    if (!handle) {
      throw new Error(`Substrate with ID ${substrateId} not found or not mounted.`);
    }

    try {
      // @ts-ignore - getFileHandle is experimental
      const fileHandle = await handle.getFileHandle(filename, { create: true });
      // @ts-ignore - createWritable is experimental
      const writable = await fileHandle.createWritable();
      await writable.write(content);
      await writable.close();
    } catch (error) {
      console.error(`Failed to write file ${filename} to substrate ${substrateId}:`, error);
      throw error;
    }
  }
}

export const omniDriveService = new OmniDriveService();
