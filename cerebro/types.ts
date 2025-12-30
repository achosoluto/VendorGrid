
export interface SystemStats {
  vramUsed: number; // in GB
  vramTotal: number; // in GB
  gpuPower: number; // in Watts
  gpuTemp: number; // in Celsius
  activeModel: string | null;
  timestamp: number;
  isSimulated?: boolean;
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

export type EventSource = 'Web' | 'Local' | 'Drive';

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
  KNOWLEDGE = 'KNOWLEDGE'
}
