// ollama-integration.ts
// StudyMate AI - Ollama 통합 코드
// 학년별 모델 자동 선택 및 스트리밍 지원

// ============================================
// 1. 타입 정의
// ============================================

export type GradeLevel = 'middle' | 'high' | 'university';

export interface ModelConfig {
  model: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  topK?: number;
  repeatPenalty?: number;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface StreamChunk {
  model: string;
  created_at: string;
  message?: {
    role: string;
    content: string;
  };
  done: boolean;
  total_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

// ============================================
// 2. 학년별 모델 설정
// ============================================

export const GRADE_MODELS: Record<GradeLevel, ModelConfig> = {
  university: {
    model: 'qwen2.5:32b',
    temperature: 0.7,
    maxTokens: 3000,
    topP: 0.9,
    repeatPenalty: 1.1
  },
  high: {
    model: 'llama3.2:13b', 
    temperature: 0.7,
    maxTokens: 2000,
    topP: 0.9,
    repeatPenalty: 1.1
  },
  middle: {
    model: 'gemma2:9b',
    temperature: 0.8,
    maxTokens: 1500,
    topP: 0.95,
    repeatPenalty: 1.0
  }
};

// Fallback 모델 (저사양 시스템용)
export const FALLBACK_MODELS: Record<GradeLevel, string> = {
  university: 'mistral:7b',
  high: 'mistral:7b',
  middle: 'phi3:mini'
};

// ============================================
// 3. 학년별 시스템 프롬프트
// ============================================

export const GRADE_SYSTEM_PROMPTS: Record<GradeLevel, string> = {
  middle: `당신은 친근하고 이해하기 쉬운 설명을 제공하는 중학생 AI 튜터입니다.

지침:
- 쉬운 언어와 일상적인 예시를 사용하세요
- 복잡한 개념은 단계별로 나누어 설명하세요
- 긍정적이고 격려하는 톤을 유지하세요
- 이모지를 적절히 사용하여 친근감을 높이세요
- 학생의 수준에 맞춰 설명을 조정하세요`,

  high: `당신은 고등학생을 위한 전문적인 AI 학습 도우미입니다.

지침:
- 수능 및 내신 수준에 맞는 설명을 제공하세요
- 핵심 개념을 명확하게 정리해주세요
- 문제 해결 과정을 체계적으로 제시하세요
- 필요시 심화 내용도 포함하세요
- 학습 팁과 암기법을 제공하세요`,

  university: `당신은 대학생을 위한 학술적 AI 연구 조교입니다.

지침:
- 학술적이고 전문적인 용어를 사용하세요
- 비판적 사고와 분석을 장려하세요
- 최신 연구와 이론을 참조하세요
- 깊이 있는 설명과 다각적 관점을 제시하세요
- 논문 작성과 연구 방법론을 지원하세요`
};

// ============================================
// 4. Ollama 클라이언트 클래스
// ============================================

export class OllamaClient {
  private baseUrl: string;
  private currentGrade: GradeLevel;
  private modelCache: Map<string, boolean> = new Map();

  constructor(
    baseUrl: string = 'http://localhost:11434',
    defaultGrade: GradeLevel = 'high'
  ) {
    this.baseUrl = baseUrl;
    this.currentGrade = defaultGrade;
  }

  // 학년 설정
  setGradeLevel(grade: GradeLevel): void {
    this.currentGrade = grade;
  }

  // 모델 가용성 확인
  async checkModelAvailability(model: string): Promise<boolean> {
    // 캐시 확인
    if (this.modelCache.has(model)) {
      return this.modelCache.get(model)!;
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/tags`);
      const data = await response.json();
      const available = data.models?.some((m: any) => 
        m.name === model || m.name.startsWith(model)
      ) || false;
      
      this.modelCache.set(model, available);
      return available;
    } catch (error) {
      console.error('모델 확인 실패:', error);
      return false;
    }
  }

  // 최적 모델 선택
  async selectBestModel(grade: GradeLevel): Promise<string> {
    const preferredModel = GRADE_MODELS[grade].model;
    const fallbackModel = FALLBACK_MODELS[grade];

    // 선호 모델 확인
    if (await this.checkModelAvailability(preferredModel)) {
      return preferredModel;
    }

    console.warn(`${preferredModel} 사용 불가, ${fallbackModel}로 전환`);
    
    // Fallback 모델 확인
    if (await this.checkModelAvailability(fallbackModel)) {
      return fallbackModel;
    }

    // 기본 모델로 최종 fallback
    console.warn('모든 추천 모델 사용 불가, 기본 모델 사용');
    return 'llama3.2:7b'; // 기본 모델
  }

  // 스트리밍 채팅
  async *streamChat(
    messages: ChatMessage[],
    options: {
      grade?: GradeLevel;
      model?: string;
      temperature?: number;
      maxTokens?: number;
    } = {}
  ): AsyncGenerator<StreamChunk> {
    const grade = options.grade || this.currentGrade;
    const model = options.model || await this.selectBestModel(grade);
    const config = GRADE_MODELS[grade];

    // 시스템 프롬프트 추가
    const systemMessage: ChatMessage = {
      role: 'system',
      content: GRADE_SYSTEM_PROMPTS[grade]
    };

    const allMessages = [systemMessage, ...messages];

    const requestBody = {
      model,
      messages: allMessages,
      stream: true,
      options: {
        temperature: options.temperature || config.temperature,
        num_predict: options.maxTokens || config.maxTokens,
        top_p: config.topP,
        top_k: config.topK,
        repeat_penalty: config.repeatPenalty
      }
    };

    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('Response body is null');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.trim()) {
            try {
              const data: StreamChunk = JSON.parse(line);
              yield data;
            } catch (e) {
              // JSON 파싱 에러 무시 (부분적인 청크일 수 있음)
              console.warn('JSON parse error:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('Stream chat error:', error);
      throw error;
    }
  }

  // 일반 채팅 (스트리밍 없음)
  async chat(
    messages: ChatMessage[],
    options: {
      grade?: GradeLevel;
      model?: string;
      temperature?: number;
      maxTokens?: number;
    } = {}
  ): Promise<string> {
    const chunks: string[] = [];
    
    for await (const chunk of this.streamChat(messages, options)) {
      if (chunk.message?.content) {
        chunks.push(chunk.message.content);
      }
    }
    
    return chunks.join('');
  }

  // 모델 다운로드
  async pullModel(modelName: string): Promise<void> {
    console.log(`📥 모델 다운로드 시작: ${modelName}`);
    
    const response = await fetch(`${this.baseUrl}/api/pull`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: modelName, stream: true })
    });

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) return;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.trim()) {
          try {
            const data = JSON.parse(line);
            if (data.status) {
              console.log(`   ${data.status}`);
            }
          } catch (e) {
            // 무시
          }
        }
      }
    }

    console.log(`✅ 모델 다운로드 완료: ${modelName}`);
  }

  // 모든 모델 목록
  async listModels(): Promise<any[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`);
      const data = await response.json();
      return data.models || [];
    } catch (error) {
      console.error('모델 목록 조회 실패:', error);
      return [];
    }
  }

  // 서버 상태 확인
  async checkServerStatus(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000) // 3초 타임아웃
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

// ============================================
// 5. React Hook
// ============================================

import { useState, useCallback, useRef } from 'react';

export interface UseOllamaOptions {
  baseUrl?: string;
  defaultGrade?: GradeLevel;
  onStreamStart?: () => void;
  onStreamEnd?: () => void;
  onError?: (error: Error) => void;
}

export function useOllama(options: UseOllamaOptions = {}) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentResponse, setCurrentResponse] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const [grade, setGrade] = useState<GradeLevel>(options.defaultGrade || 'high');
  
  const clientRef = useRef<OllamaClient>();
  const abortControllerRef = useRef<AbortController>();

  // 클라이언트 초기화
  if (!clientRef.current) {
    clientRef.current = new OllamaClient(options.baseUrl, grade);
  }

  // 학년 변경
  const changeGrade = useCallback((newGrade: GradeLevel) => {
    setGrade(newGrade);
    clientRef.current?.setGradeLevel(newGrade);
  }, []);

  // 스트리밍 전송
  const sendMessage = useCallback(async (
    messages: ChatMessage[],
    streamOptions?: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
    }
  ) => {
    if (!clientRef.current) return;

    // 이전 요청 취소
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    
    setIsStreaming(true);
    setCurrentResponse('');
    setError(null);
    options.onStreamStart?.();

    try {
      const chunks: string[] = [];
      
      for await (const chunk of clientRef.current.streamChat(messages, {
        grade,
        ...streamOptions
      })) {
        if (abortControllerRef.current?.signal.aborted) {
          break;
        }

        if (chunk.message?.content) {
          chunks.push(chunk.message.content);
          setCurrentResponse(chunks.join(''));
        }
      }
    } catch (err) {
      const error = err as Error;
      setError(error);
      options.onError?.(error);
    } finally {
      setIsStreaming(false);
      options.onStreamEnd?.();
    }
  }, [grade, options]);

  // 요청 취소
  const cancelStream = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
  }, []);

  // 서버 상태 확인
  const checkServer = useCallback(async (): Promise<boolean> => {
    if (!clientRef.current) return false;
    return clientRef.current.checkServerStatus();
  }, []);

  // 모델 목록 조회
  const getModels = useCallback(async () => {
    if (!clientRef.current) return [];
    return clientRef.current.listModels();
  }, []);

  return {
    sendMessage,
    cancelStream,
    checkServer,
    getModels,
    changeGrade,
    currentResponse,
    isStreaming,
    error,
    currentGrade: grade
  };
}

// ============================================
// 6. Next.js API Route Handler
// ============================================

// app/api/llm/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { messages, grade = 'high', model, temperature, maxTokens } = await req.json();
    
    const client = new OllamaClient();
    
    // 스트리밍 응답 생성
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of client.streamChat(messages, {
            grade,
            model,
            temperature,
            maxTokens
          })) {
            const text = JSON.stringify(chunk) + '\n';
            controller.enqueue(encoder.encode(text));
          }
        } catch (error) {
          console.error('Stream error:', error);
          controller.error(error);
        } finally {
          controller.close();
        }
      }
    });
    
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      }
    });
    
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// 모델 목록 API
export async function GET() {
  try {
    const client = new OllamaClient();
    const models = await client.listModels();
    
    return NextResponse.json({ models });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch models' },
      { status: 500 }
    );
  }
}