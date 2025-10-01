import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { getGradePrompt } from '@/lib/prompts/grade-prompts'

const apiKey = process.env.OPENAI_API_KEY

if (!apiKey) {
  console.warn('OPENAI_API_KEY is not configured')
}

const openai = apiKey ? new OpenAI({ apiKey }) : null

export async function POST(request: NextRequest) {
  // API 키 확인
  if (!openai) {
    return NextResponse.json(
      { error: 'OpenAI API가 설정되지 않았습니다. .env.local 파일에 OPENAI_API_KEY를 추가하세요.' },
      { status: 503 }
    )
  }

  try {
    const { messages, gradeLevel, stream = true } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      )
    }

    const systemPrompt = getGradePrompt(gradeLevel, 'gpt')
    
    const formattedMessages = [
      { role: 'system' as const, content: systemPrompt },
      ...messages.map((msg: any) => ({
        role: msg.role as 'user' | 'assistant' | 'system',
        content: msg.content
      }))
    ]

    if (stream) {
      const encoder = new TextEncoder()
      const readable = new ReadableStream({
        async start(controller) {
          try {
            const stream = await openai.chat.completions.create({
              model: 'gpt-4-turbo-preview',
              messages: formattedMessages,
              temperature: 0.7,
              max_tokens: 4096,
              stream: true,
            })

            for await (const chunk of stream) {
              const content = chunk.choices[0]?.delta?.content
              if (content) {
                const data = JSON.stringify({ 
                  chunk: content,
                  done: false 
                })
                controller.enqueue(encoder.encode(`data: ${data}\n\n`))
              }
            }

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
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: formattedMessages,
        temperature: 0.7,
        max_tokens: 4096,
      })

      return NextResponse.json({
        content: completion.choices[0].message.content,
        usage: completion.usage,
      })
    }
  } catch (error: any) {
    console.error('OpenAI API error:', error)
    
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