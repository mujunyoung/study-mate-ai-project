/**
 * React Hook for Ollama Integration
 * Provides easy-to-use interface for chat components
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { GradeLevel, ChatMessage } from '@/lib/llm/ollama-client';
import { DocumentType } from '@/lib/llm/prompts';

export interface UseOllamaOptions {
  defaultGrade?: GradeLevel;
  onStreamStart?: () => void;
  onStreamEnd?: () => void;
  onError?: (error: Error) => void;
  userId?: string;
  conversationId?: string;
}

export interface OllamaMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  grade?: GradeLevel;
  documentType?: DocumentType;
}

export interface GenerateOptions {
  documentType?: DocumentType;
  subject?: string;
  topic?: string;
  requirements?: string;
  length?: 'short' | 'medium' | 'long';
  tone?: 'formal' | 'casual' | 'academic';
  temperature?: number;
  maxTokens?: number;
}

export function useOllama(options: UseOllamaOptions = {}) {
  const [messages, setMessages] = useState<OllamaMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentResponse, setCurrentResponse] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const [grade, setGrade] = useState<GradeLevel>(options.defaultGrade || 'high');
  const [isServerReady, setIsServerReady] = useState<boolean | null>(null);
  const [availableModels, setAvailableModels] = useState<Record<string, string[]>>({});
  
  const abortControllerRef = useRef<AbortController>();
  const eventSourceRef = useRef<EventSource>();

  // Check Ollama server status on mount
  useEffect(() => {
    checkServerStatus();
    loadAvailableModels();
  }, []);

  /**
   * Check if Ollama server is running
   */
  const checkServerStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/generate?action=health');
      const data = await response.json();
      setIsServerReady(data.success);
      
      if (!data.success) {
        setError(new Error('Ollama server is not running. Please start Ollama first.'));
      }
      
      return data.success;
    } catch (err) {
      setIsServerReady(false);
      setError(new Error('Cannot connect to Ollama server'));
      return false;
    }
  }, []);

  /**
   * Load available models
   */
  const loadAvailableModels = useCallback(async () => {
    try {
      const response = await fetch('/api/generate?action=models');
      const data = await response.json();
      
      if (data.success) {
        setAvailableModels(data.models);
      }
    } catch (err) {
      console.error('Failed to load models:', err);
    }
  }, []);

  /**
   * Send a message and get streaming response
   */
  const sendMessage = useCallback(async (
    content: string,
    generateOptions?: GenerateOptions
  ) => {
    // Check server status first
    if (!isServerReady) {
      const ready = await checkServerStatus();
      if (!ready) {
        return;
      }
    }

    // Cancel any ongoing stream
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();
    
    // Add user message
    const userMessage: OllamaMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
      grade,
      documentType: generateOptions?.documentType
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsStreaming(true);
    setCurrentResponse('');
    setError(null);
    options.onStreamStart?.();

    try {
      const requestBody = {
        prompt: content,
        grade,
        ...generateOptions,
        stream: true,
        userId: options.userId,
        conversationId: options.conversationId
      };

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = '';

      if (!reader) {
        throw new Error('Response body is null');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6);
            if (jsonStr.trim()) {
              try {
                const data = JSON.parse(jsonStr);
                
                if (data.type === 'content') {
                  assistantMessage += data.content;
                  setCurrentResponse(assistantMessage);
                } else if (data.type === 'done') {
                  // Add complete assistant message
                  const finalMessage: OllamaMessage = {
                    id: `msg-${Date.now()}-assistant`,
                    role: 'assistant',
                    content: data.content || assistantMessage,
                    timestamp: new Date(),
                    grade,
                    documentType: generateOptions?.documentType
                  };
                  
                  setMessages(prev => [...prev, finalMessage]);
                  setCurrentResponse('');
                } else if (data.type === 'error') {
                  throw new Error(data.error);
                }
              } catch (e) {
                console.warn('Failed to parse SSE data:', e);
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Request aborted');
      } else {
        const error = err as Error;
        setError(error);
        options.onError?.(error);
      }
    } finally {
      setIsStreaming(false);
      setCurrentResponse('');
      options.onStreamEnd?.();
    }
  }, [grade, isServerReady, options, checkServerStatus]);

  /**
   * Send a chat message (with conversation history)
   */
  const chat = useCallback(async (
    content: string,
    generateOptions?: GenerateOptions
  ) => {
    // Build chat messages from history
    const chatMessages: ChatMessage[] = messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
    
    // Add new user message
    chatMessages.push({
      role: 'user',
      content
    });

    // Check server
    if (!isServerReady) {
      const ready = await checkServerStatus();
      if (!ready) return;
    }

    // Cancel any ongoing stream
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    
    // Add user message to UI
    const userMessage: OllamaMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
      grade,
      documentType: generateOptions?.documentType
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsStreaming(true);
    setCurrentResponse('');
    setError(null);
    options.onStreamStart?.();

    try {
      const requestBody = {
        messages: chatMessages,
        grade,
        ...generateOptions,
        stream: true,
        userId: options.userId,
        conversationId: options.conversationId
      };

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      // Process streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = '';

      if (!reader) {
        throw new Error('Response body is null');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6);
            if (jsonStr.trim()) {
              try {
                const data = JSON.parse(jsonStr);
                
                if (data.type === 'content') {
                  assistantMessage += data.content;
                  setCurrentResponse(assistantMessage);
                } else if (data.type === 'done') {
                  const finalMessage: OllamaMessage = {
                    id: `msg-${Date.now()}-assistant`,
                    role: 'assistant',
                    content: data.content || assistantMessage,
                    timestamp: new Date(),
                    grade,
                    documentType: generateOptions?.documentType
                  };
                  
                  setMessages(prev => [...prev, finalMessage]);
                  setCurrentResponse('');
                }
              } catch (e) {
                console.warn('Parse error:', e);
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        const error = err as Error;
        setError(error);
        options.onError?.(error);
      }
    } finally {
      setIsStreaming(false);
      setCurrentResponse('');
      options.onStreamEnd?.();
    }
  }, [messages, grade, isServerReady, options, checkServerStatus]);

  /**
   * Generate a document
   */
  const generateDocument = useCallback(async (
    documentType: DocumentType,
    topic: string,
    options?: Omit<GenerateOptions, 'documentType'>
  ) => {
    const prompt = `${topic}에 대한 ${documentType}를 작성해주세요.`;
    
    return sendMessage(prompt, {
      ...options,
      documentType
    });
  }, [sendMessage]);

  /**
   * Cancel current streaming
   */
  const cancelStream = useCallback(() => {
    abortControllerRef.current?.abort();
    eventSourceRef.current?.close();
    setIsStreaming(false);
    setCurrentResponse('');
  }, []);

  /**
   * Clear conversation
   */
  const clearMessages = useCallback(() => {
    setMessages([]);
    setCurrentResponse('');
    setError(null);
  }, []);

  /**
   * Change grade level
   */
  const changeGrade = useCallback((newGrade: GradeLevel) => {
    setGrade(newGrade);
    // Optionally clear messages when grade changes
    // clearMessages();
  }, []);

  /**
   * Retry last message
   */
  const retry = useCallback(() => {
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMessage) {
      // Remove last assistant message if it exists
      const lastAssistantIndex = messages.findLastIndex(m => m.role === 'assistant');
      if (lastAssistantIndex > -1) {
        setMessages(prev => prev.slice(0, lastAssistantIndex));
      }
      
      // Resend the message
      chat(lastUserMessage.content);
    }
  }, [messages, chat]);

  return {
    // State
    messages,
    isStreaming,
    currentResponse,
    error,
    grade,
    isServerReady,
    availableModels,
    
    // Actions
    sendMessage,
    chat,
    generateDocument,
    cancelStream,
    clearMessages,
    changeGrade,
    retry,
    checkServerStatus,
    loadAvailableModels
  };
}

// Export types
export type { OllamaMessage, GenerateOptions };