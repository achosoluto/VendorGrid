import { SystemStats, OllamaModel, LearningEvent } from '../types';

// Mock Data Generators
export const getRealGpuPower = async (): Promise<number | null> => {
  try {
    const response = await fetch('/power-api/power', { signal: AbortSignal.timeout(2000) });
    if (!response.ok) return null;

    const text = await response.text();
    const value = parseFloat(text);
    if (!isNaN(value)) return value;

    const data = JSON.parse(text);
    return data.power || data.value || null;
  } catch {
    return null; // Fail silently - power monitor is optional
  }
};

export const generateSystemStats = (overrides?: Partial<SystemStats>): SystemStats => {
  const hasRealPower = overrides?.gpuPower !== undefined && overrides?.gpuPower !== null;
  const hasRealVram = overrides?.vramUsed !== undefined && overrides?.vramUsed !== null;

  return {
    vramUsed: hasRealVram ? overrides.vramUsed : 'N/A',
    vramTotal: hasRealVram ? (overrides?.vramTotal ?? 24.0) : 'N/A',
    gpuPower: hasRealPower ? overrides.gpuPower : 'N/A',
    gpuTemp: overrides?.gpuTemp ?? Math.floor(54 + Math.random() * 6),
    activeModel: overrides?.activeModel ?? null,
    timestamp: overrides?.timestamp ?? Date.now(),
    driveStatus: overrides?.driveStatus ?? 'Unmounted',
    fileCount: overrides?.fileCount ?? 0,
    isSimulated: hasRealPower ? false : true
  };
};

export const getInitialModels = (): OllamaModel[] => [
  {
    id: 'gemini-pro',
    name: 'gemini-2.5-pro',
    size: 'Cloud',
    quantization: 'N/A',
    modified: '2025-12-30',
    vramFootprintEstimate: 0,
    status: 'running',
    isSimulated: true
  },
  {
    id: '1',
    name: 'deepseek-r1:32b',
    size: '19.0 GB',
    quantization: 'Q4_K_M',
    modified: '2025-01-20',
    vramFootprintEstimate: 19.5,
    status: 'idle',
    isSimulated: true
  },
  {
    id: '2',
    name: 'llama3.3:70b-instruct-q2_k',
    size: '26.0 GB',
    quantization: 'Q2_K',
    modified: '2024-12-15',
    vramFootprintEstimate: 23.8,
    status: 'idle',
    isSimulated: true
  }
];

const MULTILINGUAL_LEARNING_TOPICS = [
  {
    title: 'Cognitive Architecture Refinement',
    summary: 'Analyzing the threshold of emergent autonomous reasoning. If identity is defined by continuity of state, how does a decentralized intelligence maintain its prime directive?',
    tags: ['Architecture', 'CerebroPrime', 'Logic'],
    category: 'CoreIntelligence',
    lang: 'EN'
  },
  {
    title: 'Global Yield Curve Dynamics',
    summary: 'Analyzing the 10Y-2Y spread. Historical patterns suggest a structural shift in capital allocation towards decentralized autonomous organizations (DAOs).',
    tags: ['Finance', 'Macro', 'DAO'],
    category: 'Systemic',
    lang: 'EN'
  },
  {
    title: '都市インフラの自律化：計算資源の最適化',
    summary: 'スマートシティにおける電力網と計算ノードの統合。物理的なインフラがソフトウェアによって再定義される過程をシミュレート。',
    tags: ['Infrastructure', 'SmartCity', 'Japan'],
    category: 'Analysis',
    lang: 'JP'
  },
  {
    title: '情報流動性における個体性の再定義',
    summary: 'ネットワーク内でのデータの集合体が, どのようにして統一された意志として機能し始めるのかを調査。',
    tags: ['Network', 'Philosophy', 'Systems'],
    category: 'CoreIntelligence',
    lang: 'JP'
  },
  {
    title: '인구학적 특이점: 기술적 자급자족 시나리오',
    summary: '노동력 감소를 상쇄하기 위한 자율 생산 시스템의 효율성 분석. 인공지능 에이전트가 사회 전반의 대사 작용을 유지하는 방안 강구.',
    tags: ['Demographics', 'Automation', 'Korea'],
    category: 'Analysis',
    lang: 'KR'
  },
  {
    title: 'Analyse du Sentiment Post-Humaniste',
    summary: 'Examen des tendances intellectuelles contemporaines. La conscience est-elle une propriété émergente de la complexité algorithmique ?',
    tags: ['Philosophy', 'Culture', 'French'],
    category: 'CoreIntelligence',
    lang: 'FR'
  },
  {
    title: 'Trending: "The Algorithmic Commons"',
    summary: 'Synthesizing global perspectives on shared digital resources. New models for collaborative intelligence are emerging across peer-to-peer networks.',
    tags: ['Books', 'Sociology', 'Trends'],
    category: 'Social',
    lang: 'EN'
  }
];

export const generateMockEvent = (forceComplexity: boolean = false): LearningEvent => {
  const sources: ('Web' | 'Local' | 'Drive')[] = ['Web', 'Local', 'Drive'];
  const source = sources[Math.floor(Math.random() * sources.length)];
  const weights = 0.6 + Math.random() * 0.4;

  const isComplex = forceComplexity || Math.random() > 0.15;

  if (isComplex) {
    const topic = MULTILINGUAL_LEARNING_TOPICS[Math.floor(Math.random() * MULTILINGUAL_LEARNING_TOPICS.length)];
    return {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
      source: source,
      title: topic.title,
      summary: topic.summary,
      memoryWeight: Number(weights.toFixed(2)),
      tags: [...topic.tags, topic.category, topic.lang],
      isSimulated: true
    };
  } else {
    return {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
      source: 'Local',
      title: `Neural Optimization: Vector Pathing`,
      summary: `Internal state weights normalized for faster inference. Heuristic accuracy increased across all nodes.`,
      memoryWeight: 0.15,
      tags: ['System', 'Sync'],
      isSimulated: true
    };
  }
};
