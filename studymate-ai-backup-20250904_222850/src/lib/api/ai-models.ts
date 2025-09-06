import { ModelType, GradeLevel, Message } from '@/types'

interface AIModelConfig {
  name: string
  endpoint: string
  maxTokens: number
  temperature: number
  model: string
}

const modelConfigs: Record<ModelType, AIModelConfig> = {
  claude: {
    name: 'Claude 3 Haiku', // 초경량 모델로 변경
    endpoint: '/api/claude',
    maxTokens: 4096,
    temperature: 0.7,
    model: 'claude-3-haiku-20240307'
  },
  gpt: {
    name: 'GPT-4 Turbo',
    endpoint: '/api/gpt',
    maxTokens: 4096,
    temperature: 0.7,
    model: 'gpt-4-turbo-preview'
  }
}

export class AIModelManager {
  private currentModel: ModelType
  private gradeLevel: GradeLevel
  private retryAttempts: number = 3
  private retryDelay: number = 1000

  constructor(model: ModelType = 'claude', gradeLevel: GradeLevel = 'high') {
    this.currentModel = model
    this.gradeLevel = gradeLevel
  }

  setModel(model: ModelType) {
    this.currentModel = model
  }

  setGradeLevel(gradeLevel: GradeLevel) {
    this.gradeLevel = gradeLevel
  }

  getModelConfig(): AIModelConfig {
    return modelConfigs[this.currentModel]
  }

  async sendMessage(
    messages: Message[],
    options: {
      stream?: boolean
      onChunk?: (chunk: string) => void
      onError?: (error: Error) => void
      onComplete?: () => void
      userId?: string
    } = {}
  ): Promise<string | undefined> {
    const { stream = true, onChunk, onError, onComplete, userId = 'anonymous' } = options
    const config = this.getModelConfig()
    
    let lastError: Error | null = null
    
    for (let attempt = 0; attempt < this.retryAttempts; attempt++) {
      try {
        const response = await fetch(config.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages,
            gradeLevel: this.gradeLevel,
            stream,
            userId,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
        }

        if (stream && response.body) {
          return await this.handleStreamResponse(response.body, { onChunk, onComplete })
        } else {
          const data = await response.json()
          onComplete?.()
          return data.content
        }
      } catch (error) {
        lastError = error as Error
        console.error(`Attempt ${attempt + 1} failed:`, error)
        
        if (attempt < this.retryAttempts - 1) {
          await this.delay(this.retryDelay * Math.pow(2, attempt))
        }
      }
    }

    if (lastError) {
      onError?.(lastError)
      throw lastError
    }
  }

  private async handleStreamResponse(
    body: ReadableStream<Uint8Array>,
    options: {
      onChunk?: (chunk: string) => void
      onComplete?: () => void
    }
  ): Promise<string> {
    const reader = body.getReader()
    const decoder = new TextDecoder()
    let fullContent = ''
    let buffer = ''

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmedLine = line.trim()
          if (trimmedLine === '') continue
          
          if (trimmedLine.startsWith('data: ')) {
            const data = trimmedLine.slice(6)
            
            if (data === '[DONE]') {
              options.onComplete?.()
              break
            }
            
            try {
              const parsed = JSON.parse(data)
              
              if (parsed.error) {
                console.error('Stream error:', parsed.error)
                throw new Error(parsed.error)
              }
              
              if (parsed.chunk) {
                fullContent += parsed.chunk
                options.onChunk?.(parsed.chunk)
              }
              
              if (parsed.done) {
                options.onComplete?.()
              }
            } catch (e) {
              // Skip invalid JSON lines
              console.warn('Skipping invalid SSE line:', data)
            }
          }
        }
      }
    } finally {
      reader.releaseLock()
    }

    return fullContent
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  async validateAPIKeys(): Promise<{
    claude: boolean
    gpt: boolean
  }> {
    const results = {
      claude: false,
      gpt: false
    }

    try {
      const claudeResponse = await fetch('/api/claude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: 'test' }],
          gradeLevel: 'high',
          stream: false
        })
      })
      results.claude = claudeResponse.status !== 401
    } catch {
      results.claude = false
    }

    try {
      const gptResponse = await fetch('/api/gpt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: 'test' }],
          gradeLevel: 'high',
          stream: false
        })
      })
      results.gpt = gptResponse.status !== 401
    } catch {
      results.gpt = false
    }

    return results
  }

  getTokenEstimate(text: string): number {
    return Math.ceil(text.length / 4)
  }

  isWithinTokenLimit(text: string): boolean {
    const config = this.getModelConfig()
    return this.getTokenEstimate(text) <= config.maxTokens
  }

  truncateToTokenLimit(text: string): string {
    const config = this.getModelConfig()
    const maxChars = config.maxTokens * 4
    
    if (text.length <= maxChars) {
      return text
    }
    
    return text.slice(0, maxChars - 100) + '...[내용이 잘렸습니다]'
  }
}

export const aiModelManager = new AIModelManager()