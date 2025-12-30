import { SystemStats } from "../../types";

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface LLMService {
  streamResponse(
    messages: Message[], 
    onChunk: (text: string) => void,
    systemStats: SystemStats
  ): Promise<void>;
}
