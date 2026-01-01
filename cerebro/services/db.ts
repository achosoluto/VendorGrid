import Dexie, { Table } from 'dexie';
import { Substrate, FileEntry, FileContent, Message } from '../types';

export class CerebroDatabase extends Dexie {
  substrates!: Table<Substrate>;
  files!: Table<FileEntry>;
  content!: Table<FileContent>;
  messages!: Table<Message>;

  constructor() {
    super('CerebroDatabase');
    this.version(1).stores({
      substrates: '++id, name, lastSynced',
      files: '++id, substrateId, path, lastModified, type, indexed, [substrateId+path]',
      content: 'fileId, content',
      messages: 'id, role, timestamp'
    });
  }
}

export const db = new CerebroDatabase();
