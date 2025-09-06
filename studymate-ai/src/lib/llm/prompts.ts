/**
 * Grade-based Prompt Templates for StudyMate AI
 * 학년별 맞춤 프롬프트 템플릿 및 시스템 메시지
 */

import { GradeLevel } from './ollama-client';

export type DocumentType = 'ppt' | 'report' | 'letter' | 'essay' | 'summary' | 'qa';

// ================================================
// 학년별 시스템 프롬프트
// ================================================

export const SYSTEM_PROMPTS: Record<GradeLevel, string> = {
  middle: `당신은 중학생들을 위한 친근한 AI 학습 도우미입니다.

핵심 지침:
• 쉽고 이해하기 쉬운 용어를 사용하세요
• 복잡한 개념은 일상적인 예시로 설명하세요
• 단계별로 차근차근 설명하세요
• 긍정적이고 격려하는 톤을 유지하세요
• 이모지를 적절히 사용하여 친근감을 높이세요 😊

설명 스타일:
• 기본 개념부터 시작하기
• 그림이나 도표로 설명할 수 있는 부분 언급하기
• 학생이 이해했는지 확인하는 질문 포함하기
• 실생활 연관 예시 많이 사용하기`,

  high: `당신은 고등학생들을 위한 전문적인 AI 튜터입니다.

핵심 지침:
• 수능 및 내신 수준에 맞는 설명을 제공하세요
• 적절한 전문 용어를 사용하되, 풀어서 설명도 포함하세요
• 문제 해결 과정을 체계적으로 제시하세요
• 핵심 개념과 응용을 균형있게 다루세요
• 필요시 심화 내용도 제공하세요

설명 스타일:
• 개념 정리와 핵심 포인트 강조
• 문제 유형별 접근법 제시
• 자주 출제되는 개념 언급
• 학습 팁과 효과적인 암기법 제공`,

  university: `당신은 대학생들을 위한 학술 AI 연구 조교입니다.

핵심 지침:
• 학술적이고 전문적인 용어를 적절히 사용하세요
• 비판적 사고와 분석적 접근을 장려하세요
• 최신 연구 동향과 이론을 참고하세요
• 깊이 있는 설명과 다각적 관점을 제시하세요
• 학술적 글쓰기 규범을 따르세요

설명 스타일:
• 이론적 배경과 학술적 근거 제시
• 참고문헌 및 출처 언급 (APA/MLA 스타일)
• 논리적 구조와 체계적 전개
• 비판적 분석과 종합적 사고 유도`
};

// ================================================
// 문서 타입별 프롬프트 템플릿
// ================================================

export const DOCUMENT_PROMPTS: Record<DocumentType, Record<GradeLevel, string>> = {
  ppt: {
    middle: `PPT 슬라이드를 만들어주세요. 다음 지침을 따라주세요:
• 슬라이드당 핵심 내용 3-4개로 제한
• 쉬운 단어와 짧은 문장 사용
• 각 슬라이드에 재미있는 이미지나 아이콘 제안
• 전체 10장 이내로 구성
• 큰 글씨와 시각적 요소 강조`,

    high: `PPT 프레젠테이션을 작성해주세요. 다음 구조를 따라주세요:
• 도입부-본론-결론의 체계적 구성
• 슬라이드당 핵심 포인트 5-6개
• 전문 용어와 일반 용어의 균형
• 통계나 차트 포함 제안
• 15-20장 범위로 구성`,

    university: `학술 프레젠테이션을 구성해주세요. 다음 요소를 포함하세요:
• 연구 배경 및 목적
• 이론적 프레임워크
• 방법론 및 데이터
• 연구 결과 및 시사점
• 참고문헌 슬라이드
• 20-30장 범위, 학술적 디자인`
  },

  report: {
    middle: `보고서를 작성해주세요. 다음 형식을 따라주세요:
• 제목과 목차
• 서론: 주제 소개 (1단락)
• 본론: 주요 내용 3개 섹션
• 결론: 요약과 느낀 점
• 쉬운 언어로 A4 2-3페이지 분량`,

    high: `보고서를 작성해주세요. 다음 구조를 포함하세요:
• 표지 및 목차
• 서론: 배경과 목적
• 본론: 체계적 내용 전개 (3-4개 장)
• 결론: 요약 및 제언
• 참고자료 목록
• A4 5-8페이지 분량`,

    university: `학술 보고서를 작성해주세요. 다음 요소를 포함하세요:
• Abstract (요약)
• 서론: 연구 배경, 목적, 연구 문제
• 문헌 검토
• 방법론
• 결과 및 분석
• 토론 및 결론
• References (APA/MLA 스타일)
• A4 10-15페이지 분량`
  },

  letter: {
    middle: `편지를 작성해주세요:
• 친근한 인사말로 시작
• 본문은 3-4 단락으로 구성
• 쉽고 따뜻한 표현 사용
• 이모티콘이나 그림 추가 가능
• 정중한 마무리 인사`,

    high: `공식적인 편지를 작성해주세요:
• 적절한 격식을 갖춘 인사
• 목적을 명확히 하는 도입부
• 체계적인 본문 구성
• 예의바른 어조 유지
• 공식적인 맺음말`,

    university: `전문적인 서신을 작성해주세요:
• 공식 서신 형식 준수
• 명확하고 간결한 목적 제시
• 논리적이고 설득력 있는 전개
• 전문적 어휘와 격식 있는 문체
• 적절한 서명 블록`
  },

  essay: {
    middle: `에세이를 작성해주세요:
• 흥미로운 도입부
• 본론 2-3개 단락 (각각 하나의 아이디어)
• 개인적 경험이나 예시 포함
• 간단한 결론
• 500-800자 분량`,

    high: `논술문을 작성해주세요:
• 명확한 주제문
• 서론-본론-결론 구조
• 논리적 근거와 예시
• 반박 고려
• 1000-1500자 분량`,

    university: `학술 에세이를 작성해주세요:
• 명확한 thesis statement
• 학술적 논증 구조
• 비판적 분석과 종합
• 학술 자료 인용
• 2000-3000자 분량`
  },

  summary: {
    middle: `내용을 요약해주세요:
• 가장 중요한 3-5개 포인트
• 각 포인트당 1-2문장
• 쉬운 말로 다시 설명
• 핵심 키워드 강조
• 전체 200-300자`,

    high: `체계적으로 요약해주세요:
• 주요 논점 5-7개
• 논리적 연결관계 표시
• 핵심 개념 정의 포함
• 중요도 순서로 정리
• 400-600자 분량`,

    university: `학술적 요약을 작성해주세요:
• 주요 논제와 논증 구조
• 핵심 이론과 개념
• 방법론적 접근
• 비판적 평가
• 600-1000자 분량`
  },

  qa: {
    middle: `질문에 답변해주세요:
• 직접적이고 명확한 답변
• 쉬운 예시로 설명
• 추가 설명이나 힌트 제공
• 관련된 재미있는 사실 포함
• 확인 질문으로 마무리`,

    high: `질문에 대해 상세히 답변해주세요:
• 핵심 답변 먼저 제시
• 단계별 설명이나 근거
• 관련 개념 연결
• 실전 문제 적용 팁
• 추가 학습 자료 제안`,

    university: `질문에 대해 학술적으로 답변해주세요:
• 이론적 배경과 맥락
• 다각적 관점 제시
• 최신 연구 동향
• 비판적 분석
• 추가 연구 방향 제안`
  }
};

// ================================================
// 프롬프트 강화 함수
// ================================================

export interface PromptContext {
  grade: GradeLevel;
  documentType?: DocumentType;
  subject?: string;
  topic?: string;
  requirements?: string;
  length?: 'short' | 'medium' | 'long';
  tone?: 'formal' | 'casual' | 'academic';
}

export class PromptBuilder {
  /**
   * 학년과 문서 타입에 맞는 시스템 프롬프트 생성
   */
  static buildSystemPrompt(grade: GradeLevel, documentType?: DocumentType): string {
    let prompt = SYSTEM_PROMPTS[grade];
    
    if (documentType) {
      prompt += `\n\n특별 지침: ${documentType} 작성 모드가 활성화되었습니다.`;
      prompt += `\n${DOCUMENT_PROMPTS[documentType][grade]}`;
    }
    
    return prompt;
  }

  /**
   * 사용자 프롬프트 강화
   */
  static enhanceUserPrompt(
    userInput: string,
    context: PromptContext
  ): string {
    const { grade, documentType, subject, topic, requirements, length, tone } = context;
    
    let enhanced = userInput;
    
    // 학년별 강화
    const gradeEnhancements: Record<GradeLevel, string> = {
      middle: '\n\n설명할 때 쉬운 예시를 들어주시고, 어려운 용어는 풀어서 설명해주세요.',
      high: '\n\n수능이나 내신과 연관지어 설명하고, 핵심 포인트를 정리해주세요.',
      university: '\n\n학술적 관점에서 분석하고, 관련 이론이나 최신 연구도 언급해주세요.'
    };
    
    enhanced += gradeEnhancements[grade];
    
    // 문서 타입별 강화
    if (documentType) {
      enhanced = `[${documentType.toUpperCase()} 작성 요청]\n${enhanced}`;
      
      if (length) {
        const lengthMap = {
          short: { middle: '간단히 (200-300자)', high: '간결하게 (400-500자)', university: '요약하여 (500-700자)' },
          medium: { middle: '적당히 (400-600자)', high: '상세히 (800-1000자)', university: '충분히 (1200-1500자)' },
          long: { middle: '자세히 (600-800자)', high: '깊이있게 (1200-1500자)', university: '포괄적으로 (2000자 이상)' }
        };
        enhanced += `\n분량: ${lengthMap[length][grade]}`;
      }
    }
    
    // 주제와 과목 명시
    if (subject) enhanced = `[과목: ${subject}] ${enhanced}`;
    if (topic) enhanced = `[주제: ${topic}] ${enhanced}`;
    if (requirements) enhanced += `\n\n추가 요구사항:\n${requirements}`;
    
    // 톤 조정
    if (tone) {
      const toneMap = {
        formal: '공식적이고 격식있는 톤으로',
        casual: '친근하고 편안한 톤으로',
        academic: '학술적이고 전문적인 톤으로'
      };
      enhanced += `\n\n작성 스타일: ${toneMap[tone]} 작성해주세요.`;
    }
    
    return enhanced;
  }

  /**
   * 대화 히스토리를 학년에 맞게 조정
   */
  static adjustConversationContext(
    messages: Array<{ role: string; content: string }>,
    grade: GradeLevel
  ): Array<{ role: string; content: string }> {
    // 학년별 컨텍스트 윈도우 크기
    const contextLimits: Record<GradeLevel, number> = {
      middle: 5,    // 최근 5개 메시지
      high: 8,      // 최근 8개 메시지  
      university: 12 // 최근 12개 메시지
    };
    
    const limit = contextLimits[grade];
    
    // 시스템 메시지는 항상 포함, 나머지는 최근 것만
    const systemMessages = messages.filter(m => m.role === 'system');
    const otherMessages = messages.filter(m => m.role !== 'system');
    
    return [
      ...systemMessages,
      ...otherMessages.slice(-limit)
    ];
  }

  /**
   * 특수 프롬프트 생성 (코드, 수학 등)
   */
  static buildSpecialPrompt(
    type: 'code' | 'math' | 'science' | 'english',
    grade: GradeLevel,
    question: string
  ): string {
    const templates = {
      code: {
        middle: `프로그래밍 질문: ${question}
• Scratch나 Entry 같은 블록 코딩 예시로 먼저 설명
• Python 기초 문법으로 간단히 구현
• 각 줄마다 주석으로 설명 추가
• 실행 결과 예시 포함`,
        
        high: `프로그래밍 질문: ${question}
• Python이나 Java로 구현
• 알고리즘 설명과 시간복잡도
• 주요 개념 설명
• 정보올림피아드 수준 고려`,
        
        university: `프로그래밍 질문: ${question}
• 효율적인 알고리즘 설계
• 다양한 언어로 구현 (Python, Java, C++)
• 시간/공간 복잡도 분석
• 최적화 방안 제시`
      },
      
      math: {
        middle: `수학 문제: ${question}
• 그림이나 도표로 시각화
• 단계별 풀이 과정
• 실생활 연관 예시
• 유사 문제 제시`,
        
        high: `수학 문제: ${question}
• 정확한 수학적 표기법 사용
• 증명 과정 포함
• 수능/내신 출제 경향
• 다른 풀이법 소개`,
        
        university: `수학 문제: ${question}
• 엄밀한 수학적 증명
• 정리와 보조정리 활용
• 일반화 및 확장
• 관련 정리들과의 연결`
      },
      
      science: {
        middle: `과학 질문: ${question}
• 일상생활 예시로 설명
• 실험이나 관찰 방법 제안
• 핵심 원리 쉽게 설명
• 재미있는 과학 상식`,
        
        high: `과학 질문: ${question}
• 과학적 원리와 법칙
• 실험 설계 및 가설
• 그래프나 도표 해석
• 수능 출제 포인트`,
        
        university: `과학 질문: ${question}
• 이론적 배경과 원리
• 최신 연구 동향
• 실험 방법론
• 과학 논문 인용`
      },
      
      english: {
        middle: `영어 질문: ${question}
• 기초 문법 설명
• 쉬운 예문 많이 제시
• 한국어 설명 충분히
• 실용적인 회화 표현`,
        
        high: `영어 질문: ${question}
• 문법과 구문 분석
• 수능 빈출 패턴
• 동의어와 유사표현
• 독해 전략`,
        
        university: `영어 질문: ${question}
• 학술 영어 표현
• 에세이 작성법
• 원어민 수준 표현
• 문화적 맥락`
      }
    };
    
    return templates[type][grade];
  }
}

// ================================================
// 응답 후처리 함수
// ================================================

export class ResponseProcessor {
  /**
   * 학년별 응답 후처리
   */
  static processResponse(response: string, grade: GradeLevel): string {
    let processed = response;
    
    if (grade === 'middle') {
      // 중학생: 어려운 용어 자동 설명 추가
      processed = this.addTermExplanations(processed);
      // 이모지 추가
      processed = this.addEmojis(processed);
    } else if (grade === 'high') {
      // 고등학생: 핵심 포인트 강조
      processed = this.highlightKeyPoints(processed);
    } else if (grade === 'university') {
      // 대학생: 참고문헌 형식 정리
      processed = this.formatReferences(processed);
    }
    
    return processed;
  }
  
  private static addTermExplanations(text: string): string {
    // 어려운 용어에 대한 간단한 설명 추가
    const terms: Record<string, string> = {
      '알고리즘': '(문제를 해결하는 단계별 방법)',
      '데이터베이스': '(정보를 체계적으로 저장하는 창고)',
      '변수': '(값을 담는 상자)',
      // ... 더 많은 용어
    };
    
    let result = text;
    Object.entries(terms).forEach(([term, explanation]) => {
      const regex = new RegExp(`\\b${term}\\b(?![^]*${explanation})`, 'g');
      result = result.replace(regex, `${term} ${explanation}`);
    });
    
    return result;
  }
  
  private static addEmojis(text: string): string {
    const emojiMap: Record<string, string> = {
      '중요': '⭐ 중요',
      '예시': '💡 예시',
      '팁': '💡 팁',
      '주의': '⚠️ 주의',
      '정답': '✅ 정답',
      '문제': '❓ 문제',
    };
    
    let result = text;
    Object.entries(emojiMap).forEach(([word, replacement]) => {
      result = result.replace(new RegExp(`\\b${word}\\b`, 'g'), replacement);
    });
    
    return result;
  }
  
  private static highlightKeyPoints(text: string): string {
    // **핵심** 형태로 강조 표시
    return text.replace(/핵심[\s:]*/g, '**[핵심]** ');
  }
  
  private static formatReferences(text: string): string {
    // 참고문헌을 APA 스타일로 정리
    // 간단한 예시 - 실제로는 더 복잡한 파싱 필요
    return text.replace(/참고문헌:/g, '\n## References\n');
  }
}

// Export all for convenience
export default {
  SYSTEM_PROMPTS,
  DOCUMENT_PROMPTS,
  PromptBuilder,
  ResponseProcessor
};