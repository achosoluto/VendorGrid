
export interface SystemStats {
  vramUsed: number | 'N/A'; // in GB
  vramTotal: number | 'N/A'; // in GB
  gpuPower: number | 'N/A'; // in Watts
  gpuTemp: number; // in Celsius
  activeModel: string | null;
  timestamp: number;
  isSimulated?: boolean;
  driveStatus?: 'Mounted' | 'Unmounted' | 'Scanning';
  fileCount?: number;
}

export interface OllamaModel {
  id: string;
  name: string;
  size: string; // e.g., "4.1GB"
  quantization: string; // e.g., "Q4_0"
  modified: string;
  vramFootprintEstimate: number; // in GB
  status: 'running' | 'idle' | 'stopped';
  isSimulated?: boolean;
}

export type EventSource = 'Web' | 'Local' | 'Drive' | 'System';

export interface LearningEvent {
  id: string;
  timestamp: Date;
  source: EventSource;
  title: string;
  summary: string;
  memoryWeight: number; // 0.0 to 1.0
  tags: string[];
  isSimulated?: boolean;
}

export interface KnowledgeNode {
  id: string;
  label: string;
  type: 'concept' | 'data' | 'agent';
  x: number;
  y: number;
  connections: string[];
  weight: number;
  isSimulated?: boolean;
}

export interface DriveConfig {
  isConnected: boolean;
  lastSync: Date | null;
  syncInterval: number; // minutes
  mappedFolders: {
    cloudPath: string;
    localPath: string;
    status: 'synced' | 'pending' | 'error';
  }[];
  isSimulated?: boolean;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  MODELS = 'MODELS',
  DRIVE = 'DRIVE',
  KNOWLEDGE = 'KNOWLEDGE',
  DIAGNOSTICS = 'DIAGNOSTICS'
}

// --- Omni-Drive Types ---

export interface Substrate {
  id?: number;
  name: string;
  handle: FileSystemDirectoryHandle;
  lastSynced: number;
}

export interface FileEntry {
  id?: number;
  substrateId: number;
  name: string;
  path: string;
  lastModified: number;
  size: number;
  type: string; // mime type or extension
  indexed: boolean;
}

export interface FileContent {
  fileId: number;
  content: string;
}

export interface RAGSource {
  title: string;
  text: string;
  score?: number;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isStreaming?: boolean;
  sources?: RAGSource[];
  feedback?: 'up' | 'down';
  type?: 'standard' | 'research';
  isResearching?: boolean;
}
