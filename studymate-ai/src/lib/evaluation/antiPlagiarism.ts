import { GradeLevel } from '../llm/ollama-client';

export interface AIDetectionResult {
  overallScore: number; // 0-100 (100 = 완전히 자연스러움)
  aiProbability: number; // 0-100 (AI가 작성했을 확률)
  naturalness: {
    score: number;
    level: 'very_natural' | 'natural' | 'somewhat_artificial' | 'artificial';
  };
  patterns: {
    repetitiveStructures: number;
    formulaicPhrases: number;
    unnaturalTransitions: number;
    perfectGrammar: boolean;
    lackOfPersonalVoice: boolean;
  };
  suspiciousElements: Array<{
    type: 'phrase' | 'structure' | 'transition' | 'vocabulary' | 'formatting';
    text: string;
    reason: string;
    position: number;
  }>;
  humanizationSuggestions: Array<{
    original: string;
    suggestion: string;
    reason: string;
  }>;
  gradeConsistency: {
    consistent: boolean;
    expectedGrade: GradeLevel;
    detectedGrade: GradeLevel;
    inconsistencies: string[];
  };
}

export interface TextPattern {
  pattern: RegExp;
  type: 'ai_marker' | 'formulaic' | 'transition' | 'structure';
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export class AntiPlagiarism {
  private static instance: AntiPlagiarism;
  
  // AI 작성 특징 패턴
  private aiPatterns: TextPattern[] = [
    // 전형적인 AI 문장 시작
    {
      pattern: /^(다음은|여기에|아래는|이것은|그것은)\s/gm,
      type: 'formulaic',
      description: 'AI 스타일 문장 시작',
      severity: 'medium'
    },
    {
      pattern: /^(첫째로?|둘째로?|셋째로?|마지막으로)\s/gm,
      type: 'structure',
      description: '기계적인 나열 구조',
      severity: 'low'
    },
    // 과도하게 정중한 표현
    {
      pattern: /(살펴보겠습니다|알아보겠습니다|설명드리겠습니다|소개해드리겠습니다)/g,
      type: 'formulaic',
      description: '과도하게 정중한 AI 표현',
      severity: 'medium'
    },
    // AI 특유의 전환구
    {
      pattern: /(더 나아가|게다가|뿐만 아니라|한편으로는|다른 한편으로는)/g,
      type: 'transition',
      description: 'AI 스타일 전환구',
      severity: 'low'
    },
    // 완벽한 병렬 구조
    {
      pattern: /([가-힣]+[은는이가]\s[^.]+[고,며,면서]\s){3,}/g,
      type: 'structure',
      description: '과도하게 완벽한 병렬 구조',
      severity: 'high'
    },
    // AI 요약 표현
    {
      pattern: /(요약하자면|정리하자면|결론적으로|종합적으로)/g,
      type: 'formulaic',
      description: 'AI 스타일 요약 표현',
      severity: 'medium'
    },
    // 비인간적 정확성
    {
      pattern: /(\d{1,2}\.\d{2}%|\d{4}년\s\d{1,2}월\s\d{1,2}일)/g,
      type: 'ai_marker',
      description: '과도하게 정확한 수치',
      severity: 'high'
    }
  ];

  // 자연스러운 인간 표현 패턴
  private humanPatterns = {
    colloquialisms: [
      '뭐', '좀', '그냥', '막', '진짜', '정말', '아마', '아무튼', '어쨌든'
    ],
    personalPronouns: [
      '나는', '내가', '우리', '저는', '제가', '저희'
    ],
    uncertaintyMarkers: [
      '것 같다', '아닐까', '그런가', '모르겠지만', '확실하지 않지만'
    ],
    emotionalExpressions: [
      '놀랍게도', '안타깝게도', '다행히', '아쉽게도', '흥미롭게도'
    ],
    fillers: [
      '음', '어', '그', '이제', '자'
    ]
  };

  // 학년별 자연스러운 표현
  private gradeSpecificPatterns = {
    middle: {
      vocabulary: ['엄청', '대박', '짱', '완전', '개'],
      sentenceEndings: ['거든', '잖아', '네요', '거야'],
      maxFormalityScore: 0.3
    },
    high: {
      vocabulary: ['꽤', '상당히', '제법', '나름', '은근'],
      sentenceEndings: ['습니다', '합니다', '네요', '죠'],
      maxFormalityScore: 0.6
    },
    university: {
      vocabulary: ['상당히', '비교적', '대체로', '일반적으로'],
      sentenceEndings: ['다', '습니다', '된다', '한다'],
      maxFormalityScore: 0.9
    }
  };

  private constructor() {}

  public static getInstance(): AntiPlagiarism {
    if (!AntiPlagiarism.instance) {
      AntiPlagiarism.instance = new AntiPlagiarism();
    }
    return AntiPlagiarism.instance;
  }

  /**
   * AI 작성 감지 분석
   */
  public detectAI(text: string, expectedGrade: GradeLevel): AIDetectionResult {
    // 패턴 분석
    const patterns = this.analyzePatterns(text);
    const suspiciousElements = this.findSuspiciousElements(text);
    const naturalness = this.analyzeNaturalness(text);
    const gradeConsistency = this.checkGradeConsistency(text, expectedGrade);
    
    // AI 확률 계산
    const aiProbability = this.calculateAIProbability(
      patterns,
      naturalness,
      gradeConsistency
    );
    
    // 자연스러움 점수 (100 - AI 확률)
    const overallScore = 100 - aiProbability;
    
    // 인간화 제안 생성
    const humanizationSuggestions = this.generateHumanizationSuggestions(
      text,
      suspiciousElements,
      expectedGrade
    );
    
    return {
      overallScore,
      aiProbability,
      naturalness,
      patterns,
      suspiciousElements,
      humanizationSuggestions,
      gradeConsistency
    };
  }

  /**
   * 패턴 분석
   */
  private analyzePatterns(text: string): AIDetectionResult['patterns'] {
    let repetitiveStructures = 0;
    let formulaicPhrases = 0;
    let unnaturalTransitions = 0;
    
    // AI 패턴 검사
    this.aiPatterns.forEach(pattern => {
      const matches = text.match(pattern.pattern);
      if (matches) {
        switch (pattern.type) {
          case 'structure':
            repetitiveStructures += matches.length * (pattern.severity === 'high' ? 3 : pattern.severity === 'medium' ? 2 : 1);
            break;
          case 'formulaic':
            formulaicPhrases += matches.length * (pattern.severity === 'high' ? 3 : pattern.severity === 'medium' ? 2 : 1);
            break;
          case 'transition':
            unnaturalTransitions += matches.length * (pattern.severity === 'high' ? 3 : pattern.severity === 'medium' ? 2 : 1);
            break;
        }
      }
    });
    
    // 완벽한 문법 검사
    const perfectGrammar = this.checkPerfectGrammar(text);
    
    // 개인적 목소리 부족 검사
    const lackOfPersonalVoice = this.checkPersonalVoice(text);
    
    return {
      repetitiveStructures,
      formulaicPhrases,
      unnaturalTransitions,
      perfectGrammar,
      lackOfPersonalVoice
    };
  }

  /**
   * 의심스러운 요소 찾기
   */
  private findSuspiciousElements(text: string): AIDetectionResult['suspiciousElements'] {
    const suspicious: AIDetectionResult['suspiciousElements'] = [];
    
    // AI 패턴 검사
    this.aiPatterns.forEach(pattern => {
      const regex = new RegExp(pattern.pattern.source, 'g');
      let match;
      
      while ((match = regex.exec(text)) !== null) {
        suspicious.push({
          type: pattern.type === 'formulaic' ? 'phrase' : 
                pattern.type === 'transition' ? 'transition' : 
                pattern.type === 'structure' ? 'structure' : 'vocabulary',
          text: match[0],
          reason: pattern.description,
          position: match.index
        });
      }
    });
    
    // 과도한 형식성 검사
    const formalityScore = this.calculateFormality(text);
    if (formalityScore > 0.8) {
      suspicious.push({
        type: 'formatting',
        text: '전체 문서',
        reason: '과도하게 형식적인 문체',
        position: 0
      });
    }
    
    // 반복적 문장 구조
    const sentences = text.split(/[.!?]+/);
    const sentencePatterns = new Map<string, number>();
    
    sentences.forEach(sentence => {
      const structure = this.extractSentenceStructure(sentence);
      const count = sentencePatterns.get(structure) || 0;
      sentencePatterns.set(structure, count + 1);
    });
    
    sentencePatterns.forEach((count, structure) => {
      if (count >= 3) {
        suspicious.push({
          type: 'structure',
          text: structure,
          reason: `동일한 문장 구조 ${count}회 반복`,
          position: -1
        });
      }
    });
    
    return suspicious.slice(0, 10); // 최대 10개
  }

  /**
   * 자연스러움 분석
   */
  private analyzeNaturalness(text: string): AIDetectionResult['naturalness'] {
    let score = 50; // 기본 점수
    
    // 인간적 표현 확인 (점수 증가)
    this.humanPatterns.colloquialisms.forEach(word => {
      if (text.includes(word)) score += 3;
    });
    
    this.humanPatterns.personalPronouns.forEach(pronoun => {
      if (text.includes(pronoun)) score += 2;
    });
    
    this.humanPatterns.uncertaintyMarkers.forEach(marker => {
      if (text.includes(marker)) score += 4;
    });
    
    this.humanPatterns.emotionalExpressions.forEach(expression => {
      if (text.includes(expression)) score += 3;
    });
    
    // AI 패턴 확인 (점수 감소)
    this.aiPatterns.forEach(pattern => {
      const matches = text.match(pattern.pattern);
      if (matches) {
        score -= matches.length * (pattern.severity === 'high' ? 5 : pattern.severity === 'medium' ? 3 : 1);
      }
    });
    
    // 문장 길이 변화 확인
    const sentenceLengthVariation = this.calculateSentenceLengthVariation(text);
    score += sentenceLengthVariation * 10;
    
    // 점수 정규화
    score = Math.max(0, Math.min(100, score));
    
    // 레벨 결정
    let level: AIDetectionResult['naturalness']['level'];
    if (score >= 80) level = 'very_natural';
    else if (score >= 60) level = 'natural';
    else if (score >= 40) level = 'somewhat_artificial';
    else level = 'artificial';
    
    return { score, level };
  }

  /**
   * 학년 일관성 검사
   */
  private checkGradeConsistency(text: string, expectedGrade: GradeLevel): AIDetectionResult['gradeConsistency'] {
    const detectedGrade = this.detectGradeLevel(text);
    const consistent = detectedGrade === expectedGrade;
    const inconsistencies: string[] = [];
    
    // 학년별 패턴 확인
    const gradePatterns = this.gradeSpecificPatterns[expectedGrade];
    let matchCount = 0;
    
    gradePatterns.vocabulary.forEach(word => {
      if (text.includes(word)) matchCount++;
    });
    
    gradePatterns.sentenceEndings.forEach(ending => {
      if (text.includes(ending)) matchCount++;
    });
    
    if (matchCount < 2) {
      inconsistencies.push('학년 수준에 맞지 않는 어휘 사용');
    }
    
    // 형식성 수준 확인
    const formalityScore = this.calculateFormality(text);
    if (formalityScore > gradePatterns.maxFormalityScore) {
      inconsistencies.push('과도하게 형식적인 문체');
    }
    
    // 문장 복잡도 확인
    const complexity = this.calculateComplexity(text);
    const expectedComplexity = {
      middle: 0.3,
      high: 0.5,
      university: 0.7
    };
    
    if (Math.abs(complexity - expectedComplexity[expectedGrade]) > 0.3) {
      inconsistencies.push('문장 복잡도가 학년 수준과 불일치');
    }
    
    return {
      consistent,
      expectedGrade,
      detectedGrade,
      inconsistencies
    };
  }

  /**
   * AI 확률 계산
   */
  private calculateAIProbability(
    patterns: AIDetectionResult['patterns'],
    naturalness: AIDetectionResult['naturalness'],
    gradeConsistency: AIDetectionResult['gradeConsistency']
  ): number {
    let probability = 0;
    
    // 패턴 기반 점수 (40%)
    probability += Math.min(40, 
      patterns.repetitiveStructures * 3 +
      patterns.formulaicPhrases * 2 +
      patterns.unnaturalTransitions * 2
    );
    
    // 완벽한 문법 (15%)
    if (patterns.perfectGrammar) probability += 15;
    
    // 개인적 목소리 부족 (15%)
    if (patterns.lackOfPersonalVoice) probability += 15;
    
    // 자연스러움 점수 반영 (20%)
    probability += (100 - naturalness.score) * 0.2;
    
    // 학년 불일치 (10%)
    if (!gradeConsistency.consistent) probability += 10;
    
    return Math.min(100, Math.max(0, probability));
  }

  /**
   * 인간화 제안 생성
   */
  private generateHumanizationSuggestions(
    text: string,
    suspiciousElements: AIDetectionResult['suspiciousElements'],
    grade: GradeLevel
  ): AIDetectionResult['humanizationSuggestions'] {
    const suggestions: AIDetectionResult['humanizationSuggestions'] = [];
    
    // 의심스러운 요소별 제안
    suspiciousElements.slice(0, 5).forEach(element => {
      if (element.type === 'phrase') {
        const humanized = this.humanizePhrase(element.text, grade);
        if (humanized !== element.text) {
          suggestions.push({
            original: element.text,
            suggestion: humanized,
            reason: 'AI 스타일 표현을 자연스럽게 변경'
          });
        }
      } else if (element.type === 'transition') {
        const humanized = this.humanizeTransition(element.text, grade);
        if (humanized !== element.text) {
          suggestions.push({
            original: element.text,
            suggestion: humanized,
            reason: '전환구를 더 자연스럽게 변경'
          });
        }
      }
    });
    
    // 개인적 표현 추가 제안
    if (!text.includes('나') && !text.includes('우리') && !text.includes('저')) {
      suggestions.push({
        original: '',
        suggestion: '개인적 의견이나 경험을 추가해보세요 (예: "제 생각에는", "우리가 알아야 할 것은")',
        reason: '개인적 목소리 추가'
      });
    }
    
    // 불확실성 표현 추가
    const certainPhrases = ['확실히', '분명히', '명백히'];
    certainPhrases.forEach(phrase => {
      if (text.includes(phrase)) {
        suggestions.push({
          original: phrase,
          suggestion: `${phrase} → 아마도, 어느 정도는, ~인 것 같다`,
          reason: '과도한 확신 표현 완화'
        });
      }
    });
    
    // 학년별 자연스러운 표현 추가
    const gradePatterns = this.gradeSpecificPatterns[grade];
    if (grade === 'middle') {
      suggestions.push({
        original: '',
        suggestion: `"${gradePatterns.vocabulary[0]}", "${gradePatterns.vocabulary[1]}" 같은 일상적 표현 사용`,
        reason: '중학생다운 표현 추가'
      });
    } else if (grade === 'high') {
      suggestions.push({
        original: '',
        suggestion: `"${gradePatterns.vocabulary[0]}", "${gradePatterns.vocabulary[1]}" 같은 고등학생 표현 사용`,
        reason: '고등학생다운 표현 추가'
      });
    }
    
    return suggestions;
  }

  // 헬퍼 메서드들
  private checkPerfectGrammar(text: string): boolean {
    // 문법 오류 패턴
    const errorPatterns = [
      /은는|이가|을를/g, // 조사 중복
      /하다다|되다다/g, // 동사 중복
      /\s{2,}/g, // 과도한 공백
    ];
    
    for (const pattern of errorPatterns) {
      if (pattern.test(text)) {
        return false; // 오류가 있으면 완벽하지 않음
      }
    }
    
    // 모든 문장이 올바르게 종료되는지 확인
    const sentences = text.split(/[.!?]/);
    return sentences.every(s => s.trim().length === 0 || s.trim().length > 5);
  }

  private checkPersonalVoice(text: string): boolean {
    let personalCount = 0;
    
    // 개인 대명사 확인
    this.humanPatterns.personalPronouns.forEach(pronoun => {
      if (text.includes(pronoun)) personalCount++;
    });
    
    // 감정 표현 확인
    this.humanPatterns.emotionalExpressions.forEach(expression => {
      if (text.includes(expression)) personalCount++;
    });
    
    // 개인적 경험 표현
    const personalExperiences = ['경험', '느꼈', '생각했', '봤', '들었'];
    personalExperiences.forEach(exp => {
      if (text.includes(exp)) personalCount++;
    });
    
    return personalCount < 2; // 개인적 표현이 2개 미만이면 부족
  }

  private calculateFormality(text: string): number {
    let formalCount = 0;
    let totalCount = 0;
    
    // 형식적 표현
    const formal = ['습니다', '합니다', '됩니다', '입니다', '것입니다'];
    // 비형식적 표현
    const informal = ['해요', '하죠', '거야', '거든', '네요'];
    
    formal.forEach(f => {
      const matches = text.match(new RegExp(f, 'g'));
      if (matches) formalCount += matches.length;
      if (matches) totalCount += matches.length;
    });
    
    informal.forEach(i => {
      const matches = text.match(new RegExp(i, 'g'));
      if (matches) totalCount += matches.length;
    });
    
    return totalCount > 0 ? formalCount / totalCount : 0.5;
  }

  private calculateSentenceLengthVariation(text: string): number {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    if (sentences.length < 2) return 0;
    
    const lengths = sentences.map(s => s.split(/\s+/).length);
    const avg = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const variance = lengths.reduce((sum, len) => sum + Math.pow(len - avg, 2), 0) / lengths.length;
    const stdDev = Math.sqrt(variance);
    
    // 표준편차를 0-1 범위로 정규화
    return Math.min(1, stdDev / avg);
  }

  private extractSentenceStructure(sentence: string): string {
    // 문장의 기본 구조 추출 (주어-동사-목적어 패턴)
    const structure = sentence
      .replace(/[가-힣]+/g, 'W') // 한글 단어를 W로
      .replace(/[0-9]+/g, 'N') // 숫자를 N으로
      .replace(/[a-zA-Z]+/g, 'E') // 영어를 E로
      .replace(/\s+/g, ' ')
      .trim();
    
    return structure.substring(0, 20); // 처음 20자만
  }

  private detectGradeLevel(text: string): GradeLevel {
    let middleScore = 0;
    let highScore = 0;
    let universityScore = 0;
    
    // 학년별 어휘 확인
    this.gradeSpecificPatterns.middle.vocabulary.forEach(word => {
      if (text.includes(word)) middleScore++;
    });
    
    this.gradeSpecificPatterns.high.vocabulary.forEach(word => {
      if (text.includes(word)) highScore++;
    });
    
    this.gradeSpecificPatterns.university.vocabulary.forEach(word => {
      if (text.includes(word)) universityScore++;
    });
    
    // 문장 종결 확인
    this.gradeSpecificPatterns.middle.sentenceEndings.forEach(ending => {
      if (text.includes(ending)) middleScore++;
    });
    
    this.gradeSpecificPatterns.high.sentenceEndings.forEach(ending => {
      if (text.includes(ending)) highScore++;
    });
    
    this.gradeSpecificPatterns.university.sentenceEndings.forEach(ending => {
      if (text.includes(ending)) universityScore++;
    });
    
    // 가장 높은 점수의 학년 반환
    if (middleScore >= highScore && middleScore >= universityScore) return 'middle';
    if (highScore >= universityScore) return 'high';
    return 'university';
  }

  private calculateComplexity(text: string): number {
    const sentences = text.split(/[.!?]+/);
    let totalComplexity = 0;
    
    sentences.forEach(sentence => {
      const words = sentence.split(/\s+/).length;
      const clauses = sentence.split(/[,;]/).length;
      const complexity = (words / 20) * 0.5 + (clauses / 3) * 0.5;
      totalComplexity += Math.min(1, complexity);
    });
    
    return sentences.length > 0 ? totalComplexity / sentences.length : 0;
  }

  private humanizePhrase(phrase: string, grade: GradeLevel): string {
    const replacements: Record<string, Record<GradeLevel, string>> = {
      '살펴보겠습니다': {
        middle: '한번 볼게요',
        high: '알아보죠',
        university: '검토해보겠습니다'
      },
      '설명드리겠습니다': {
        middle: '설명할게요',
        high: '설명하겠습니다',
        university: '설명하고자 합니다'
      },
      '다음은': {
        middle: '이건',
        high: '이것은',
        university: '다음 내용은'
      }
    };
    
    return replacements[phrase]?.[grade] || phrase;
  }

  private humanizeTransition(transition: string, grade: GradeLevel): string {
    const replacements: Record<string, Record<GradeLevel, string>> = {
      '더 나아가': {
        middle: '그리고',
        high: '또한',
        university: '나아가'
      },
      '게다가': {
        middle: '또',
        high: '그리고',
        university: '또한'
      },
      '뿐만 아니라': {
        middle: '그리고',
        high: '또',
        university: '더불어'
      }
    };
    
    return replacements[transition]?.[grade] || transition;
  }

  /**
   * 표절 검사 (간단한 구현)
   */
  public checkPlagiarism(text: string, sources: string[] = []): {
    isPlagiarized: boolean;
    similarity: number;
    matchedSources: Array<{ source: string; similarity: number }>;
  } {
    // 실제 구현에서는 외부 표절 검사 API 사용
    // 여기서는 간단한 시뮬레이션
    
    const matchedSources: Array<{ source: string; similarity: number }> = [];
    let maxSimilarity = 0;
    
    sources.forEach(source => {
      const similarity = this.calculateSimilarity(text, source);
      if (similarity > 30) {
        matchedSources.push({ source: source.substring(0, 50) + '...', similarity });
        maxSimilarity = Math.max(maxSimilarity, similarity);
      }
    });
    
    return {
      isPlagiarized: maxSimilarity > 70,
      similarity: maxSimilarity,
      matchedSources: matchedSources.sort((a, b) => b.similarity - a.similarity)
    };
  }

  private calculateSimilarity(text1: string, text2: string): number {
    // 간단한 자카드 유사도
    const words1 = new Set(text1.toLowerCase().split(/\s+/));
    const words2 = new Set(text2.toLowerCase().split(/\s+/));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return union.size > 0 ? (intersection.size / union.size) * 100 : 0;
  }
}

export default AntiPlagiarism.getInstance();