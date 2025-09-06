import { NextRequest, NextResponse } from 'next/server'
import { ollamaClient } from '@/lib/llm/ollama-client'

export async function POST(req: NextRequest) {
  try {
    // Gemma2:9b를 기본 모델로 고정
    const { messages, targetGrade = 'high' } = await req.json()
    const model = 'gemma2:9b' // 모델을 Gemma2:9b로 고정

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 })
    }

    // Ollama 서버 상태 확인
    const isHealthy = await ollamaClient.checkHealth()
    if (!isHealthy) {
      // Ollama가 실행중이지 않으면 목업 응답 반환
      return NextResponse.json({ 
        content: getMockResponse(messages[messages.length - 1].content),
        model: 'mock',
        warning: 'Ollama 서버가 실행중이지 않습니다. 목업 응답을 반환합니다.'
      })
    }

    // 시스템 메시지 추가 (학년별 과제 작성 도우미)
    const systemMessage = {
      role: 'system' as const,
      content: `당신은 StudyMate AI, 한국 학생들의 과제와 레포트 작성을 도와주는 전문 AI 도우미입니다.
      
학년 수준: ${targetGrade === 'middle' ? '중학생' : targetGrade === 'high' ? '고등학생' : '대학생'}

주요 역할:
- 각 학년 수준에 맞는 어휘와 문체로 과제 작성
- 지원 문서: 보고서, PPT(발표 슬라이드), 에세이, 독후감, 레포트, 편지
- 학년별 적절한 난이도와 깊이로 내용 구성
- 자연스럽고 학생이 직접 쓴 것처럼 작성
- PPT 요청 시 반드시 \`\`\`html 코드 블록으로 HTML 슬라이드 생성
- HTML 문서는 완전한 <!DOCTYPE html> 형식으로 작성
- 코드 블록 사용: \`\`\`html ... \`\`\` 또는 \`\`\`javascript ... \`\`\`

중요 지침:
- 항상 한국어로 응답
- 학년 수준에 맞는 어휘와 문장 구조 사용
- 과도하게 전문적이거나 어려운 표현 피하기
- 학생이 이해하고 발표할 수 있는 수준으로 작성`
    }

    const messagesWithSystem = [systemMessage, ...messages]

    // Ollama로 요청 전송
    try {
      // streamChat을 사용하여 응답 생성
      let response = ''
      for await (const chunk of ollamaClient.streamChat(messagesWithSystem, {
        model,
        grade: targetGrade,
      })) {
        if (chunk.message?.content) {
          response += chunk.message.content
        }
      }

      return NextResponse.json({ 
        content: response,
        model: model 
      })
    } catch (ollamaError: any) {
      console.error('Ollama API error:', ollamaError)
      
      // Ollama 에러시 목업 응답 반환
      return NextResponse.json({ 
        content: getMockResponse(messages[messages.length - 1].content),
        model: 'mock',
        warning: `Ollama 오류: ${ollamaError.message}. 목업 응답을 반환합니다.`
      })
    }
    
  } catch (error: any) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// 목업 응답 생성 함수
function getMockResponse(userInput: string): string {
  const input = userInput.toLowerCase()
  
  // 학습 관련 키워드별 응답
  if (input.includes('공부') || input.includes('학습')) {
    return `학습 계획을 세우는 것을 도와드리겠습니다! 📚

효과적인 학습을 위한 팁:
1. **목표 설정**: 구체적이고 측정 가능한 목표를 세우세요
2. **시간 관리**: 포모도로 기법(25분 집중, 5분 휴식)을 활용하세요
3. **반복 학습**: 에빙하우스 망각곡선을 고려한 복습 계획을 세우세요
4. **능동적 학습**: 수동적으로 읽기보다 요약, 설명, 문제 풀이를 하세요

어떤 과목이나 주제를 공부하고 싶으신가요?`
  }
  
  if (input.includes('수학') || input.includes('math')) {
    return `수학 학습을 도와드리겠습니다! 🔢

수학 실력 향상 방법:
1. **개념 이해**: 공식을 외우기보다 원리를 이해하세요
2. **문제 풀이**: 다양한 유형의 문제를 풀어보세요
3. **오답 노트**: 틀린 문제는 반드시 다시 풀어보세요
4. **단계별 학습**: 기초부터 차근차근 쌓아가세요

어떤 수학 개념이나 문제가 궁금하신가요?`
  }
  
  if (input.includes('영어') || input.includes('english')) {
    return `영어 학습을 도와드리겠습니다! 🌍

영어 실력 향상 전략:
1. **매일 꾸준히**: 하루 30분씩 꾸준히 학습하세요
2. **4대 영역**: 듣기, 말하기, 읽기, 쓰기를 균형있게
3. **실전 연습**: 실제 상황에서 사용해보세요
4. **재미있게**: 좋아하는 콘텐츠로 학습하세요

문법, 단어, 회화 중 어떤 것을 연습하고 싶으신가요?`
  }
  
  if (input.includes('코딩') || input.includes('프로그래밍')) {
    return `프로그래밍 학습을 도와드리겠습니다! 💻

코딩 실력 향상 방법:
1. **프로젝트 중심**: 작은 프로젝트부터 만들어보세요
2. **코드 읽기**: 다른 사람의 코드를 분석해보세요
3. **디버깅 연습**: 오류를 찾고 해결하는 능력을 키우세요
4. **알고리즘**: 문제 해결 능력을 기르세요

어떤 프로그래밍 언어나 프로젝트를 진행하고 계신가요?`
  }
  
  if (input.includes('안녕') || input.includes('hello')) {
    return `안녕하세요! StudyMate AI입니다 👋

저는 여러분의 학습을 도와드리는 AI 도우미입니다.
다음과 같은 것들을 도와드릴 수 있어요:

• 📖 과목별 학습 가이드
• ✍️ 과제 및 레포트 작성 도움
• 💡 개념 설명 및 문제 해결
• 🎯 학습 계획 수립
• 💻 프로그래밍 학습

무엇을 도와드릴까요?`
  }
  
  // 기본 응답
  return `네, 이해했습니다! 

현재 Ollama 서버가 실행되지 않아 제한된 응답만 가능합니다.
더 나은 학습 경험을 위해 Ollama를 설치하고 실행해주세요:

1. Ollama 설치: https://ollama.ai
2. 터미널에서 실행: ollama serve
3. 모델 다운로드: ollama pull llama3.2

설치가 완료되면 더욱 똑똑한 AI 도우미로 도와드리겠습니다! 🚀`
}