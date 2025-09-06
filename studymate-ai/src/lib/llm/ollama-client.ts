/**
 * Ollama Client for StudyMate AI
 * Handles local LLM integration with grade-based model selection
 */

export type GradeLevel = 'middle' | 'high' | 'university';

export interface OllamaConfig {
  baseUrl?: string;
  timeout?: number;
  maxRetries?: number;
}

export interface ModelConfig {
  name: string;
  contextSize?: number;
  temperature?: number;
  topP?: number;
  topK?: number;
  repeatPenalty?: number;
  seed?: number;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  images?: string[]; // Base64 encoded images for multimodal models
}

export interface StreamResponse {
  model: string;
  created_at: string;
  message?: {
    role: string;
    content: string;
  };
  done: boolean;
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

export interface GenerateResponse {
  model: string;
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

// 학년별 모델 매핑 (시스템 사양에 따라 자동 선택)
export const GRADE_MODELS: Record<GradeLevel, ModelConfig[]> = {
  university: [
    { 
      name: 'qwen2.5:32b',
      temperature: 0.7,
      topP: 0.9,
      repeatPenalty: 1.1,
      contextSize: 32768
    },
    { 
      name: 'llama3.2:13b',
      temperature: 0.7,
      topP: 0.9,
      repeatPenalty: 1.1,
      contextSize: 8192
    },
    { 
      name: 'mistral:7b',
      temperature: 0.7,
      topP: 0.9,
      repeatPenalty: 1.1,
      contextSize: 8192
    }
  ],
  high: [
    { 
      name: 'llama3.2:13b',
      temperature: 0.7,
      topP: 0.9,
      repeatPenalty: 1.05,
      contextSize: 8192
    },
    { 
      name: 'mistral:7b',
      temperature: 0.7,
      topP: 0.9,
      repeatPenalty: 1.05,
      contextSize: 8192
    },
    { 
      name: 'gemma2:9b',
      temperature: 0.75,
      topP: 0.9,
      repeatPenalty: 1.05,
      contextSize: 8192
    }
  ],
  middle: [
    { 
      name: 'gemma2:9b',
      temperature: 0.8,
      topP: 0.95,
      repeatPenalty: 1.0,
      contextSize: 8192
    },
    { 
      name: 'phi3:mini',
      temperature: 0.8,
      topP: 0.95,
      repeatPenalty: 1.0,
      contextSize: 4096
    },
    { 
      name: 'tinyllama',
      temperature: 0.8,
      topP: 0.95,
      repeatPenalty: 1.0,
      contextSize: 2048
    }
  ]
};

export class OllamaClient {
  private baseUrl: string;
  private timeout: number;
  private maxRetries: number;
  private availableModels: Set<string> = new Set();
  private modelCheckPromise: Promise<void> | null = null;

  constructor(config: OllamaConfig = {}) {
    this.baseUrl = config.baseUrl || 'http://localhost:11434';
    this.timeout = config.timeout || 120000; // 2분 타임아웃
    this.maxRetries = config.maxRetries || 3;
  }

  /**
   * 서버 상태 확인
   */
  async checkHealth(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${this.baseUrl}/api/tags`, {
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      console.error('Ollama server health check failed:', error);
      return false;
    }
  }

  /**
   * 사용 가능한 모델 목록 확인
   */
  async listModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`);
      
      if (!response.ok) {
        throw new Error(`Failed to list models: ${response.statusText}`);
      }

      const data = await response.json();
      const models = data.models?.map((m: any) => m.name) || [];
      
      // 캐시 업데이트
      this.availableModels.clear();
      models.forEach((model: string) => this.availableModels.add(model));
      
      return models;
    } catch (error) {
      console.error('Failed to list models:', error);
      return [];
    }
  }

  /**
   * 모델 사용 가능 여부 확인
   */
  async isModelAvailable(modelName: string): Promise<boolean> {
    // 캐시된 모델 목록이 없으면 새로 로드
    if (this.availableModels.size === 0) {
      if (!this.modelCheckPromise) {
        this.modelCheckPromise = this.listModels().then(() => {
          this.modelCheckPromise = null;
        });
      }
      await this.modelCheckPromise;
    }

    return this.availableModels.has(modelName);
  }

  /**
   * 학년에 맞는 최적 모델 선택
   */
  async selectModelForGrade(grade: GradeLevel): Promise<ModelConfig | null> {
    const candidateModels = GRADE_MODELS[grade];

    for (const model of candidateModels) {
      if (await this.isModelAvailable(model.name)) {
        console.log(`Selected model for ${grade}: ${model.name}`);
        return model;
      }
    }

    // Fallback: 사용 가능한 아무 모델이나 선택
    const availableModels = await this.listModels();
    if (availableModels.length > 0) {
      console.warn(`No preferred model for ${grade}, using fallback: ${availableModels[0]}`);
      return {
        name: availableModels[0],
        temperature: 0.7,
        topP: 0.9,
        repeatPenalty: 1.05
      };
    }

    return null;
  }

  /**
   * 모델 다운로드 (설치되지 않은 경우)
   */
  async pullModel(modelName: string, onProgress?: (status: string) => void): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/pull`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: modelName, stream: true })
      });

      if (!response.ok) {
        throw new Error(`Failed to pull model: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('Response body is null');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.trim()) {
            try {
              const data = JSON.parse(line);
              if (data.status && onProgress) {
                onProgress(data.status);
              }
            } catch (e) {
              // JSON 파싱 오류 무시
            }
          }
        }
      }

      // 모델 캐시 업데이트
      this.availableModels.add(modelName);
    } catch (error) {
      console.error('Failed to pull model:', error);
      throw error;
    }
  }

  /**
   * 스트리밍 채팅 (주요 메서드)
   */
  async *streamChat(
    messages: ChatMessage[],
    options: {
      model?: string;
      grade?: GradeLevel;
      temperature?: number;
      maxTokens?: number;
      topP?: number;
      topK?: number;
      repeatPenalty?: number;
      seed?: number;
    } = {}
  ): AsyncGenerator<StreamResponse> {
    let modelConfig: ModelConfig | null = null;

    // 모델 선택
    if (options.model) {
      modelConfig = {
        name: options.model,
        temperature: options.temperature,
        topP: options.topP,
        topK: options.topK,
        repeatPenalty: options.repeatPenalty,
        seed: options.seed
      };
    } else if (options.grade) {
      modelConfig = await this.selectModelForGrade(options.grade);
    } else {
      modelConfig = await this.selectModelForGrade('high'); // 기본값
    }

    if (!modelConfig) {
      throw new Error('No available model found');
    }

    const requestBody = {
      model: modelConfig.name,
      messages,
      stream: true,
      options: {
        temperature: options.temperature ?? modelConfig.temperature ?? 0.7,
        num_predict: options.maxTokens ?? 2048,
        top_p: options.topP ?? modelConfig.topP ?? 0.9,
        top_k: options.topK ?? modelConfig.topK ?? 40,
        repeat_penalty: options.repeatPenalty ?? modelConfig.repeatPenalty ?? 1.05,
        seed: options.seed ?? modelConfig.seed
      }
    };

    let retries = 0;
    while (retries < this.maxRetries) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        const response = await fetch(`${this.baseUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          throw new Error('Response body is null');
        }

        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          
          // 마지막 라인이 불완전할 수 있으므로 보관
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.trim()) {
              try {
                const data: StreamResponse = JSON.parse(line);
                yield data;
              } catch (e) {
                console.warn('Failed to parse JSON:', e);
              }
            }
          }
        }

        // 버퍼에 남은 데이터 처리
        if (buffer.trim()) {
          try {
            const data: StreamResponse = JSON.parse(buffer);
            yield data;
          } catch (e) {
            console.warn('Failed to parse remaining buffer:', e);
          }
        }

        break; // 성공하면 루프 탈출
      } catch (error: any) {
        retries++;
        console.error(`Attempt ${retries} failed:`, error.message);
        
        if (retries >= this.maxRetries) {
          throw new Error(`Failed after ${this.maxRetries} retries: ${error.message}`);
        }
        
        // 재시도 전 대기
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, retries) * 1000));
      }
    }
  }

  /**
   * 일반 생성 (프롬프트 기반, 레거시 지원)
   */
  async generate(
    prompt: string,
    options: {
      model?: string;
      grade?: GradeLevel;
      temperature?: number;
      maxTokens?: number;
      images?: string[];
    } = {}
  ): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'user',
        content: prompt,
        images: options.images
      }
    ];

    let response = '';
    for await (const chunk of this.streamChat(messages, options)) {
      if (chunk.message?.content) {
        response += chunk.message.content;
      }
    }

    return response;
  }

  /**
   * 임베딩 생성
   */
  async createEmbedding(
    text: string,
    model: string = 'nomic-embed-text'
  ): Promise<number[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          prompt: text
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to create embedding: ${response.statusText}`);
      }

      const data = await response.json();
      return data.embedding;
    } catch (error) {
      console.error('Failed to create embedding:', error);
      throw error;
    }
  }
}

// 싱글톤 인스턴스 export
export const ollamaClient = new OllamaClient();

// React Hook용 export
export default OllamaClient;