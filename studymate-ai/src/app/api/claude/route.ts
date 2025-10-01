import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { getGradePrompt } from '@/lib/prompts/grade-prompts'
import { getCachedOrFresh, saveToCaches, incrementCacheStats } from '@/lib/cache/redis-cache'
import { budgetManager } from '@/lib/budget/budget-tracker'

const apiKey = process.env.ANTHROPIC_API_KEY

if (!apiKey) {
  console.warn('ANTHROPIC_API_KEY is not configured')
}

const anthropic = apiKey ? new Anthropic({ apiKey }) : null

export async function POST(request: NextRequest) {
  // API 키 확인
  if (!anthropic) {
    return NextResponse.json(
      { error: 'Claude API가 설정되지 않았습니다. .env.local 파일에 ANTHROPIC_API_KEY를 추가하세요.' },
      { status: 503 }
    )
  }

  try {
    const { messages, gradeLevel, stream = true, userId = 'anonymous' } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      )
    }

    // 마지막 메시지 (사용자 질문)
    const lastMessage = messages[messages.length - 1]?.content || ''
    
    // 1. 예산 체크
    const budgetCheck = await budgetManager.checkBudget(lastMessage)
    if (!budgetCheck.allowed) {
      console.log('❌ Budget exceeded!')
      return NextResponse.json({
        error: '일일 API 사용 한도를 초과했습니다.',
        resetIn: budgetCheck.resetIn,
        remaining: budgetCheck.remaining
      }, { status: 429 })
    }
    
    // 2. 캐시 확인
    const cacheResult = await getCachedOrFresh(lastMessage, userId)
    
    if (cacheResult.type !== 'fresh' && cacheResult.data) {
      // 캐시 히트!
      await incrementCacheStats(true)
      console.log('✅ Using cached response')
      
      if (stream) {
        const encoder = new TextEncoder()
        const readable = new ReadableStream({
          start(controller) {
            // 캐시된 응답을 스트리밍처럼 보내기
            const chunks = cacheResult.data!.match(/.{1,50}/g) || []
            chunks.forEach(chunk => {
              const data = JSON.stringify({ chunk, done: false })
              controller.enqueue(encoder.encode(`data: ${data}\n\n`))
            })
            const doneData = JSON.stringify({ done: true })
            controller.enqueue(encoder.encode(`data: ${doneData}\n\n`))
            controller.close()
          }
        })
        
        return new Response(readable, {
          headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'X-Cache-Hit': 'true'
          }
        })
      } else {
        return NextResponse.json({ 
          content: cacheResult.data,
          cached: true 
        })
      }
    }
    
    // 3. 캐시 미스 - API 호출
    await incrementCacheStats(false)

    const systemPrompt = getGradePrompt(gradeLevel, 'claude')
    
    // 긴급 모드시 토큰 제한
    const maxTokens = budgetManager.isEmergencyMode() ? 500 : 2000

    if (stream) {
      const encoder = new TextEncoder()
      let fullResponse = '' // 응답 저장용
      
      const readable = new ReadableStream({
        async start(controller) {
          try {
            const stream = await anthropic.messages.create({
              model: 'claude-3-haiku-20240307',
              max_tokens: maxTokens,
              temperature: 0.3, // 낮춰서 일관성 향상
              system: systemPrompt + '\n\n답변은 간결하고 핵심적으로 작성하세요.',
              messages: messages.map(msg => ({
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: msg.content
              })),
              stream: true,
            })

            for await (const chunk of stream) {
              if (chunk.type === 'content_block_delta') {
                const deltaContent = (chunk.delta as any).text || ''
                fullResponse += deltaContent
                const data = JSON.stringify({ 
                  chunk: deltaContent,
                  done: false 
                })
                controller.enqueue(encoder.encode(`data: ${data}\n\n`))
              }
            }

            // 응답 완료 - 캐시 저장
            if (cacheResult.cacheKey && fullResponse) {
              await saveToCaches(cacheResult.cacheKey, fullResponse)
            }
            
            // 실제 비용 기록
            const outputTokens = budgetManager.countTokens(fullResponse)
            const inputTokens = budgetManager.countTokens(lastMessage)
            const actualCost = budgetManager.calculateCost(inputTokens, outputTokens, 'claude-3-haiku')
            budgetManager.recordSpend(actualCost)

            const doneData = JSON.stringify({ done: true })
            controller.enqueue(encoder.encode(`data: ${doneData}\n\n`))
            controller.close()
          } catch (error) {
            console.error('Streaming error:', error)
            const errorData = JSON.stringify({ 
              error: 'Stream processing failed',
              done: true 
            })
            controller.enqueue(encoder.encode(`data: ${errorData}\n\n`))
            controller.close()
          }
        },
      })

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      })
    } else {
      const response = await anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: maxTokens,
        temperature: 0.3,
        system: systemPrompt,
        messages: messages.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content
        })),
      })

      return NextResponse.json({
        content: (response.content[0] as any).text || '',
        usage: response.usage,
      })
    }
  } catch (error: any) {
    console.error('Claude API error:', error)
    
    if (error.status === 429) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }
    
    if (error.status === 401) {
      return NextResponse.json(
        { error: 'Invalid API key' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}