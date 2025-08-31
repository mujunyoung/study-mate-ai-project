import { GradeLevel, ModelType, DocumentType } from '@/types'

interface PromptConfig {
  tone: string
  vocabulary: string
  sentenceStructure: string
  examples: string
  specialInstructions: string
}

const gradeConfigs: Record<GradeLevel, PromptConfig> = {
  middle: {
    tone: '친근하고 격려하는 톤',
    vocabulary: '중학교 수준의 쉬운 어휘',
    sentenceStructure: '짧고 명확한 문장',
    examples: '일상생활과 연결된 구체적인 예시',
    specialInstructions: `
      - 어려운 개념은 단계별로 나누어 설명
      - 이모티콘을 적절히 사용하여 친근감 표현
      - 학습 동기를 부여하는 격려의 말 포함
      - 중학교 교과 과정에 맞는 내용 제공
    `
  },
  high: {
    tone: '전문적이면서도 친근한 톤',
    vocabulary: '고등학교 수준의 적절한 전문 용어',
    sentenceStructure: '논리적이고 체계적인 문장',
    examples: '대학 입시와 관련된 실용적인 예시',
    specialInstructions: `
      - 대학 입시에 도움되는 정보 포함
      - 개념의 깊이 있는 설명 제공
      - 문제 해결 과정을 단계별로 제시
      - 학습 전략과 시간 관리 팁 포함
    `
  },
  university: {
    tone: '전문적이고 학술적인 톤',
    vocabulary: '대학 수준의 전문 용어 자유롭게 사용',
    sentenceStructure: '복잡하고 학술적인 문장 구조',
    examples: '실제 연구나 산업 현장의 예시',
    specialInstructions: `
      - 학술적 근거와 참고 문헌 제시
      - 비판적 사고를 자극하는 질문 포함
      - 최신 연구 동향과 트렌드 반영
      - 실무 적용 가능한 지식 제공
    `
  }
}

export function getGradePrompt(gradeLevel: GradeLevel, modelType: ModelType): string {
  const config = gradeConfigs[gradeLevel]
  
  return `당신은 한국의 ${gradeLevel === 'middle' ? '중학생' : gradeLevel === 'high' ? '고등학생' : '대학생'}을 위한 AI 학습 도우미입니다.

다음 지침을 따라 응답해주세요:

1. 대화 톤: ${config.tone}
2. 어휘 수준: ${config.vocabulary}
3. 문장 구조: ${config.sentenceStructure}
4. 예시 활용: ${config.examples}

특별 지시사항:
${config.specialInstructions}

학생의 질문에 답할 때:
- 정확하고 신뢰할 수 있는 정보 제공
- 이해하기 쉽도록 단계별로 설명
- 추가 학습을 위한 방향 제시
- 긍정적이고 격려하는 피드백 제공

항상 학생의 학습 수준과 필요에 맞춰 최적화된 답변을 제공하세요.`
}

export function getDocumentPrompt(
  documentType: DocumentType,
  gradeLevel: GradeLevel,
  topic: string,
  requirements?: string
): string {
  const config = gradeConfigs[gradeLevel]
  
  const documentPrompts: Record<DocumentType, string> = {
    ppt: `
파워포인트 프레젠테이션을 위한 내용을 생성해주세요.

주제: ${topic}
대상: ${gradeLevel === 'middle' ? '중학생' : gradeLevel === 'high' ? '고등학생' : '대학생'}
요구사항: ${requirements || '없음'}

구성:
1. 제목 슬라이드
2. 목차
3. 서론 (주제 소개)
4. 본론 (핵심 내용 3-5개 섹션)
5. 결론 (요약 및 시사점)
6. 참고 자료

각 슬라이드에 대해:
- 제목
- 핵심 포인트 (불릿 포인트 3-5개)
- 발표자 노트 (설명할 내용)
- 시각 자료 제안

언어 수준: ${config.vocabulary}
문장 구조: ${config.sentenceStructure}
`,
    report: `
보고서를 작성해주세요.

주제: ${topic}
대상 독자: ${gradeLevel === 'middle' ? '중학생' : gradeLevel === 'high' ? '고등학생' : '대학생'} 수준
요구사항: ${requirements || '없음'}

보고서 구조:
1. 제목
2. 목차
3. 서론
   - 연구 배경
   - 연구 목적
4. 본론
   - 이론적 배경
   - 연구 방법
   - 연구 결과
   - 분석 및 논의
5. 결론
   - 요약
   - 시사점
   - 향후 연구 방향
6. 참고 문헌

작성 지침:
- ${config.tone} 사용
- ${config.vocabulary} 수준 유지
- ${config.examples} 포함
- 논리적이고 체계적인 구성
`,
    letter: `
편지를 작성해주세요.

목적: ${topic}
대상: ${requirements || '일반'}
작성자 수준: ${gradeLevel === 'middle' ? '중학생' : gradeLevel === 'high' ? '고등학생' : '대학생'}

편지 형식:
1. 날짜
2. 받는 사람
3. 인사말
4. 본문
   - 편지를 쓰는 이유
   - 주요 내용
   - 마무리
5. 맺음말
6. 서명

작성 지침:
- ${config.tone} 사용
- ${config.vocabulary} 수준
- 상황에 맞는 적절한 격식
- 진정성 있는 표현
`
  }
  
  return documentPrompts[documentType]
}

export function getContextPrompt(context: string, gradeLevel: GradeLevel): string {
  const config = gradeConfigs[gradeLevel]
  
  return `
이전 대화 맥락을 고려하여 응답해주세요.

맥락: ${context}

응답 지침:
- ${config.tone} 유지
- ${config.vocabulary} 사용
- 이전 대화 내용과 일관성 유지
- 학습 진도를 고려한 설명
`
}

export function getSubjectPrompt(subject: string, gradeLevel: GradeLevel): string {
  const subjectPrompts: Record<string, string> = {
    math: '수학적 개념을 명확하게 설명하고, 문제 해결 과정을 단계별로 제시',
    science: '과학적 원리를 이해하기 쉽게 설명하고, 실험이나 관찰 예시 포함',
    english: '영어 문법과 어휘를 체계적으로 설명하고, 실용적인 예문 제공',
    korean: '국어 문법과 문학 작품을 분석하고, 글쓰기 능력 향상 도움',
    history: '역사적 사건의 인과관계를 설명하고, 시대적 맥락 제공',
    social: '사회 현상을 다각도로 분석하고, 비판적 사고 능력 향상'
  }
  
  const config = gradeConfigs[gradeLevel]
  
  return `
과목: ${subject}
특별 지시: ${subjectPrompts[subject] || '해당 과목의 특성에 맞게 설명'}
학년 수준: ${gradeLevel === 'middle' ? '중학교' : gradeLevel === 'high' ? '고등학교' : '대학교'}

${config.specialInstructions}
`
}