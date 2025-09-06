import { NextRequest, NextResponse } from 'next/server'

const OPENAI_API_KEY = process.env.OPENAI_API_KEY
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY

export async function POST(req: NextRequest) {
  try {
    const { messages, model = 'gpt-3.5-turbo' } = await req.json()

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 })
    }

    // 시스템 메시지 추가 (한국어 응답 유도)
    const systemMessage = {
      role: 'system',
      content: '당신은 StudyMate AI, 친절하고 도움이 되는 한국어 학습 도우미입니다. 항상 한국어로 답변하고, 학생들이 이해하기 쉽도록 설명해주세요. 코드나 문서를 생성할 때는 자세하고 실용적인 예제를 제공하세요.'
    }

    const messagesWithSystem = [systemMessage, ...messages]

    // OpenAI API 사용
    if (model.startsWith('gpt')) {
      if (!OPENAI_API_KEY) {
        console.error('OpenAI API key is not configured')
        return NextResponse.json({ error: 'OpenAI API key is not configured' }, { status: 500 })
      }

      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: model,
            messages: messagesWithSystem,
            temperature: 0.7,
            max_tokens: 2000,
            stream: false,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => null)
          console.error('OpenAI API error:', response.status, errorData)
          
          if (response.status === 401) {
            return NextResponse.json({ 
              error: 'Invalid API key. Please check your OpenAI API key in .env.local file.' 
            }, { status: 401 })
          }
          
          if (response.status === 429) {
            return NextResponse.json({ 
              error: 'Rate limit exceeded. Please try again later.' 
            }, { status: 429 })
          }
          
          if (response.status === 400 && errorData?.error?.code === 'model_not_found') {
            // GPT-4 액세스가 없는 경우 GPT-3.5로 폴백
            console.log('GPT-4 not available, falling back to GPT-3.5-turbo')
            const fallbackResponse = await fetch('https://api.openai.com/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`,
              },
              body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: messagesWithSystem,
                temperature: 0.7,
                max_tokens: 2000,
              }),
            })
            
            if (fallbackResponse.ok) {
              const fallbackData = await fallbackResponse.json()
              return NextResponse.json({ 
                content: fallbackData.choices[0].message.content,
                model: 'gpt-3.5-turbo' 
              })
            }
          }
          
          return NextResponse.json({ 
            error: `OpenAI API error: ${errorData?.error?.message || 'Unknown error'}` 
          }, { status: 500 })
        }

        const data = await response.json()
        return NextResponse.json({ 
          content: data.choices[0].message.content,
          model: model 
        })
      } catch (error) {
        console.error('OpenAI API request failed:', error)
        return NextResponse.json({ 
          error: 'Failed to connect to OpenAI API. Please check your internet connection.' 
        }, { status: 500 })
      }
    }
    
    // Claude API 사용
    else if (model.startsWith('claude')) {
      if (!ANTHROPIC_API_KEY) {
        console.error('Anthropic API key is not configured')
        return NextResponse.json({ error: 'Anthropic API key is not configured' }, { status: 500 })
      }

      try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: model,
            messages: messagesWithSystem.filter(m => m.role !== 'system').map((msg: any) => ({
              role: msg.role === 'system' ? 'user' : msg.role,
              content: msg.content
            })),
            system: systemMessage.content,
            max_tokens: 2000,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => null)
          console.error('Anthropic API error:', response.status, errorData)
          
          if (response.status === 401) {
            return NextResponse.json({ 
              error: 'Invalid API key. Please check your Anthropic API key in .env.local file.' 
            }, { status: 401 })
          }
          
          return NextResponse.json({ 
            error: `Anthropic API error: ${errorData?.error?.message || 'Unknown error'}` 
          }, { status: 500 })
        }

        const data = await response.json()
        return NextResponse.json({ 
          content: data.content[0].text,
          model: model 
        })
      } catch (error) {
        console.error('Anthropic API request failed:', error)
        return NextResponse.json({ 
          error: 'Failed to connect to Anthropic API. Please check your internet connection.' 
        }, { status: 500 })
      }
    }

    return NextResponse.json({ error: 'Invalid model specified' }, { status: 400 })
    
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}