import { GradeLevel } from '../llm/ollama-client';
import vocabularyAdjuster from '../gradeSystem/vocabularyAdjuster';
import gradeManager from '../gradeSystem/gradeManager';

export interface EvaluationResult {
  overallScore: number; // 0-100
  gradeAppropriateness: {
    score: number;
    level: 'too_easy' | 'appropriate' | 'too_hard';
    confidence: number;
  };
  vocabulary: {
    score: number;
    difficulty: 'basic' | 'intermediate' | 'advanced' | 'academic';
    inappropriateWords: string[];
    suggestions: Map<string, string>;
  };
  sentenceComplexity: {
    score: number;
    averageLength: number;
    maxLength: number;
    complexity: 'simple' | 'moderate' | 'complex' | 'very_complex';
    problematicSentences: string[];
  };
  readability: {
    score: number; // Flesch-Kincaid score
    gradeLevel: number; // US grade level equivalent
    interpretation: string;
  };
  structure: {
    paragraphCount: number;
    averageParagraphLength: number;
    hasIntroduction: boolean;
    hasConclusion: boolean;
    logicalFlow: number; // 0-100
  };
  recommendations: string[];
  warnings: string[];
}

export interface DetailedAnalysis {
  sentences: Array<{
    text: string;
    length: number;
    complexity: 'simple' | 'moderate' | 'complex';
    issues: string[];
  }>;
  paragraphs: Array<{
    text: string;
    wordCount: number;
    sentenceCount: number;
    mainIdea: string;
  }>;
  vocabulary: Array<{
    word: string;
    difficulty: string;
    frequency: number;
    alternatives: string[];
  }>;
}

export class GradeChecker {
  private static instance: GradeChecker;
  
  // 학년별 기준값
  private gradeMetrics = {
    middle: {
      idealReadability: 70, // 매우 읽기 쉬움
      maxSentenceLength: 20,
      avgSentenceLength: 12,
      maxParagraphWords: 100,
      vocabularyLevel: 'basic',
      complexityThreshold: 0.3
    },
    high: {
      idealReadability: 50, // 적당히 읽기 쉬움
      maxSentenceLength: 30,
      avgSentenceLength: 18,
      maxParagraphWords: 150,
      vocabularyLevel: 'intermediate',
      complexityThreshold: 0.5
    },
    university: {
      idealReadability: 30, // 대학 수준
      maxSentenceLength: 40,
      avgSentenceLength: 25,
      maxParagraphWords: 250,
      vocabularyLevel: 'academic',
      complexityThreshold: 0.7
    }
  };

  // 복잡한 문법 구조 패턴
  private complexPatterns = {
    subordinateClauses: /(?:때문에|므로|지만|면서|도록|러면|려고)/g,
    passiveVoice: /(?:되다|받다|당하다|되어지다|여지다)/g,
    technicalConnectives: /(?:따라서|그러므로|결과적으로|본질적으로|구체적으로)/g,
    nestedClauses: /(?:[가-힣]+(?:은|는|이|가)[^.!?]*(?:고|며|면서)[^.!?]*(?:고|며|면서))/g
  };

  private constructor() {}

  public static getInstance(): GradeChecker {
    if (!GradeChecker.instance) {
      GradeChecker.instance = new GradeChecker();
    }
    return GradeChecker.instance;
  }

  /**
   * 종합 평가 수행
   */
  public evaluate(text: string, targetGrade: GradeLevel): EvaluationResult {
    const metrics = this.gradeMetrics[targetGrade];
    
    // 기본 분석
    const sentences = this.extractSentences(text);
    const paragraphs = this.extractParagraphs(text);
    const words = this.extractWords(text);
    
    // 각 항목별 평가
    const vocabularyAnalysis = this.analyzeVocabulary(words, targetGrade);
    const sentenceAnalysis = this.analyzeSentenceComplexity(sentences, targetGrade);
    const readabilityAnalysis = this.analyzeReadability(text);
    const structureAnalysis = this.analyzeStructure(paragraphs, text);
    const appropriatenessAnalysis = this.analyzeGradeAppropriateness(
      text, 
      targetGrade,
      readabilityAnalysis.score,
      vocabularyAnalysis.difficulty,
      sentenceAnalysis.complexity
    );

    // 종합 점수 계산
    const overallScore = this.calculateOverallScore({
      appropriateness: appropriatenessAnalysis.score,
      vocabulary: vocabularyAnalysis.score,
      sentence: sentenceAnalysis.score,
      readability: this.normalizeReadabilityScore(readabilityAnalysis.score, targetGrade),
      structure: structureAnalysis.logicalFlow
    });

    // 권장사항 및 경고 생성
    const recommendations = this.generateRecommendations(
      appropriatenessAnalysis,
      vocabularyAnalysis,
      sentenceAnalysis,
      targetGrade
    );
    
    const warnings = this.generateWarnings(
      appropriatenessAnalysis,
      vocabularyAnalysis,
      sentenceAnalysis,
      targetGrade
    );

    return {
      overallScore,
      gradeAppropriateness: appropriatenessAnalysis,
      vocabulary: vocabularyAnalysis,
      sentenceComplexity: sentenceAnalysis,
      readability: readabilityAnalysis,
      structure: structureAnalysis,
      recommendations,
      warnings
    };
  }

  /**
   * 상세 분석 수행
   */
  public getDetailedAnalysis(text: string, targetGrade: GradeLevel): DetailedAnalysis {
    const sentences = this.extractSentences(text);
    const paragraphs = this.extractParagraphs(text);
    const words = this.extractWords(text);
    
    // 문장별 상세 분석
    const sentenceDetails = sentences.map(sentence => {
      const length = sentence.split(/\s+/).length;
      const complexity = this.getSentenceComplexity(sentence);
      const issues = this.identifySentenceIssues(sentence, targetGrade);
      
      return {
        text: sentence,
        length,
        complexity,
        issues
      };
    });

    // 단락별 분석
    const paragraphDetails = paragraphs.map(paragraph => {
      const words = paragraph.split(/\s+/).filter(w => w.length > 0);
      const sentences = paragraph.split(/[.!?]+/).filter(s => s.trim().length > 0);
      
      return {
        text: paragraph,
        wordCount: words.length,
        sentenceCount: sentences.length,
        mainIdea: this.extractMainIdea(paragraph)
      };
    });

    // 어휘 분석
    const wordFrequency = this.calculateWordFrequency(words);
    const vocabularyDetails = Array.from(wordFrequency.entries())
      .map(([word, frequency]) => {
        const difficulty = this.getWordDifficulty(word);
        const alternatives = this.getWordAlternatives(word, targetGrade);
        
        return {
          word,
          difficulty,
          frequency,
          alternatives
        };
      })
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 50); // 상위 50개 단어

    return {
      sentences: sentenceDetails,
      paragraphs: paragraphDetails,
      vocabulary: vocabularyDetails
    };
  }

  /**
   * 학년 적합성 분석
   */
  private analyzeGradeAppropriateness(
    text: string,
    targetGrade: GradeLevel,
    readabilityScore: number,
    vocabularyDifficulty: string,
    sentenceComplexity: string
  ): EvaluationResult['gradeAppropriateness'] {
    const metrics = this.gradeMetrics[targetGrade];
    
    // 각 요소별 점수 계산
    const readabilityDiff = Math.abs(readabilityScore - metrics.idealReadability);
    const readabilityMatch = Math.max(0, 100 - readabilityDiff * 2);
    
    const vocabularyMatch = this.getVocabularyMatch(vocabularyDifficulty, metrics.vocabularyLevel);
    const complexityMatch = this.getComplexityMatch(sentenceComplexity, targetGrade);
    
    // 종합 적합성 점수
    const score = (readabilityMatch * 0.4 + vocabularyMatch * 0.3 + complexityMatch * 0.3);
    
    // 적합성 수준 판단
    let level: 'too_easy' | 'appropriate' | 'too_hard';
    if (score >= 70) {
      level = 'appropriate';
    } else if (readabilityScore > metrics.idealReadability + 20) {
      level = 'too_easy';
    } else {
      level = 'too_hard';
    }
    
    // 신뢰도 계산
    const confidence = Math.min(100, score + 20);
    
    return {
      score,
      level,
      confidence
    };
  }

  /**
   * 어휘 분석
   */
  private analyzeVocabulary(
    words: string[],
    targetGrade: GradeLevel
  ): EvaluationResult['vocabulary'] {
    const inappropriateWords: string[] = [];
    const suggestions = new Map<string, string>();
    let difficultyScore = 0;
    
    // 어휘 난이도 분석
    words.forEach(word => {
      const difficulty = this.getWordDifficulty(word);
      
      if (targetGrade === 'middle' && (difficulty === 'advanced' || difficulty === 'academic')) {
        inappropriateWords.push(word);
        const alternative = this.getSimpleAlternative(word);
        if (alternative) {
          suggestions.set(word, alternative);
        }
      } else if (targetGrade === 'high' && difficulty === 'academic') {
        inappropriateWords.push(word);
        const alternative = this.getIntermediateAlternative(word);
        if (alternative) {
          suggestions.set(word, alternative);
        }
      }
      
      // 난이도 점수 계산
      switch (difficulty) {
        case 'basic': difficultyScore += 1; break;
        case 'intermediate': difficultyScore += 2; break;
        case 'advanced': difficultyScore += 3; break;
        case 'academic': difficultyScore += 4; break;
      }
    });
    
    const avgDifficulty = words.length > 0 ? difficultyScore / words.length : 1;
    const difficulty = this.getDifficultyLevel(avgDifficulty);
    
    // 학년별 목표 난이도와 비교
    const targetDifficulty = {
      middle: 1.5,
      high: 2.5,
      university: 3.5
    };
    
    const score = Math.max(0, 100 - Math.abs(avgDifficulty - targetDifficulty[targetGrade]) * 30);
    
    return {
      score,
      difficulty,
      inappropriateWords: Array.from(new Set(inappropriateWords)),
      suggestions
    };
  }

  /**
   * 문장 복잡도 분석
   */
  private analyzeSentenceComplexity(
    sentences: string[],
    targetGrade: GradeLevel
  ): EvaluationResult['sentenceComplexity'] {
    const metrics = this.gradeMetrics[targetGrade];
    const problematicSentences: string[] = [];
    
    let totalLength = 0;
    let maxLength = 0;
    let complexityScore = 0;
    
    sentences.forEach(sentence => {
      const words = sentence.split(/\s+/);
      const length = words.length;
      
      totalLength += length;
      maxLength = Math.max(maxLength, length);
      
      // 문제가 있는 문장 식별
      if (length > metrics.maxSentenceLength) {
        problematicSentences.push(sentence.substring(0, 50) + '...');
      }
      
      // 복잡도 점수 계산
      const complexity = this.calculateSentenceComplexity(sentence);
      complexityScore += complexity;
    });
    
    const avgLength = sentences.length > 0 ? totalLength / sentences.length : 0;
    const avgComplexity = sentences.length > 0 ? complexityScore / sentences.length : 0;
    
    // 복잡도 수준 결정
    const complexity = this.getComplexityLevel(avgComplexity);
    
    // 점수 계산 (목표 길이와의 차이 기반)
    const lengthDiff = Math.abs(avgLength - metrics.avgSentenceLength);
    const score = Math.max(0, 100 - lengthDiff * 3);
    
    return {
      score,
      averageLength: avgLength,
      maxLength,
      complexity,
      problematicSentences: problematicSentences.slice(0, 5) // 최대 5개
    };
  }

  /**
   * 가독성 분석
   */
  private analyzeReadability(text: string): EvaluationResult['readability'] {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const syllables = this.countSyllables(text);
    
    if (sentences.length === 0 || words.length === 0) {
      return {
        score: 100,
        gradeLevel: 1,
        interpretation: '텍스트가 너무 짧습니다.'
      };
    }
    
    // Flesch Reading Ease (한국어 조정)
    const avgSentenceLength = words.length / sentences.length;
    const avgSyllablesPerWord = syllables / words.length;
    const readabilityScore = Math.max(0, Math.min(100,
      206.835 - 1.015 * avgSentenceLength - 84.6 * avgSyllablesPerWord
    ));
    
    // Flesch-Kincaid Grade Level (한국어 조정)
    const gradeLevel = Math.max(1, Math.min(20,
      0.39 * avgSentenceLength + 11.8 * avgSyllablesPerWord - 15.59
    ));
    
    // 해석
    let interpretation = '';
    if (readabilityScore >= 70) {
      interpretation = '매우 읽기 쉬움 (중학생 수준)';
    } else if (readabilityScore >= 50) {
      interpretation = '읽기 쉬움 (고등학생 수준)';
    } else if (readabilityScore >= 30) {
      interpretation = '적당한 난이도 (대학생 수준)';
    } else {
      interpretation = '어려움 (대학원 수준)';
    }
    
    return {
      score: readabilityScore,
      gradeLevel,
      interpretation
    };
  }

  /**
   * 구조 분석
   */
  private analyzeStructure(
    paragraphs: string[],
    text: string
  ): EvaluationResult['structure'] {
    const wordCounts = paragraphs.map(p => p.split(/\s+/).filter(w => w.length > 0).length);
    const avgParagraphLength = wordCounts.length > 0 
      ? wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length 
      : 0;
    
    // 도입부 확인 (첫 단락에 주제 제시)
    const hasIntroduction = paragraphs.length > 0 && 
      (paragraphs[0].includes('소개') || paragraphs[0].includes('시작') || 
       paragraphs[0].includes('목적') || paragraphs[0].includes('주제'));
    
    // 결론부 확인 (마지막 단락에 정리)
    const hasConclusion = paragraphs.length > 0 && 
      (paragraphs[paragraphs.length - 1].includes('결론') || 
       paragraphs[paragraphs.length - 1].includes('정리') ||
       paragraphs[paragraphs.length - 1].includes('마지막') ||
       paragraphs[paragraphs.length - 1].includes('요약'));
    
    // 논리적 흐름 점수 (연결어 사용 등)
    const logicalFlow = this.calculateLogicalFlow(text);
    
    return {
      paragraphCount: paragraphs.length,
      averageParagraphLength: avgParagraphLength,
      hasIntroduction,
      hasConclusion,
      logicalFlow
    };
  }

  /**
   * 문장 추출
   */
  private extractSentences(text: string): string[] {
    return text.split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  /**
   * 단락 추출
   */
  private extractParagraphs(text: string): string[] {
    return text.split(/\n\n+/)
      .map(p => p.trim())
      .filter(p => p.length > 0);
  }

  /**
   * 단어 추출
   */
  private extractWords(text: string): string[] {
    return text.split(/\s+/)
      .map(w => w.replace(/[^\w가-힣]/g, ''))
      .filter(w => w.length > 0);
  }

  /**
   * 음절 수 계산
   */
  private countSyllables(text: string): number {
    const words = text.split(/\s+/);
    let totalSyllables = 0;
    
    words.forEach(word => {
      // 한글 음절 계산
      const koreanSyllables = word.match(/[가-힣]/g);
      if (koreanSyllables) {
        totalSyllables += koreanSyllables.length;
      }
      
      // 영어 음절 계산 (간단화)
      const englishWord = word.replace(/[^a-zA-Z]/g, '');
      if (englishWord) {
        const vowels = englishWord.match(/[aeiouAEIOU]/g);
        totalSyllables += vowels ? Math.max(1, vowels.length) : 1;
      }
    });
    
    return totalSyllables;
  }

  /**
   * 문장 복잡도 계산
   */
  private calculateSentenceComplexity(sentence: string): number {
    let complexity = 0;
    
    // 종속절 확인
    const subordinates = sentence.match(this.complexPatterns.subordinateClauses);
    complexity += subordinates ? subordinates.length * 0.2 : 0;
    
    // 수동태 확인
    const passives = sentence.match(this.complexPatterns.passiveVoice);
    complexity += passives ? passives.length * 0.15 : 0;
    
    // 전문 연결어 확인
    const technicals = sentence.match(this.complexPatterns.technicalConnectives);
    complexity += technicals ? technicals.length * 0.25 : 0;
    
    // 중첩절 확인
    const nested = sentence.match(this.complexPatterns.nestedClauses);
    complexity += nested ? nested.length * 0.3 : 0;
    
    // 문장 길이에 따른 복잡도
    const words = sentence.split(/\s+/);
    if (words.length > 30) complexity += 0.3;
    else if (words.length > 20) complexity += 0.2;
    else if (words.length > 15) complexity += 0.1;
    
    return Math.min(1, complexity);
  }

  /**
   * 논리적 흐름 계산
   */
  private calculateLogicalFlow(text: string): number {
    let score = 50; // 기본 점수
    
    // 연결어 사용 확인
    const connectives = [
      '첫째', '둘째', '셋째',
      '먼저', '다음으로', '마지막으로',
      '그러나', '하지만', '그래서',
      '따라서', '결과적으로', '예를 들어'
    ];
    
    connectives.forEach(conn => {
      if (text.includes(conn)) score += 5;
    });
    
    // 문단 전환 확인
    const paragraphs = this.extractParagraphs(text);
    if (paragraphs.length >= 3 && paragraphs.length <= 10) {
      score += 20;
    }
    
    return Math.min(100, score);
  }

  /**
   * 단어 난이도 확인
   */
  private getWordDifficulty(word: string): string {
    // 실제 구현에서는 어휘 데이터베이스 사용
    const academicWords = ['패러다임', '메타인지', '귀납법', '연역법', '인과관계'];
    const advancedWords = ['분석', '종합', '추론', '검증', '가설'];
    const intermediateWords = ['설명', '이해', '생각', '문제', '해결'];
    
    if (academicWords.includes(word)) return 'academic';
    if (advancedWords.includes(word)) return 'advanced';
    if (intermediateWords.includes(word)) return 'intermediate';
    return 'basic';
  }

  /**
   * 단어 빈도 계산
   */
  private calculateWordFrequency(words: string[]): Map<string, number> {
    const frequency = new Map<string, number>();
    
    words.forEach(word => {
      const count = frequency.get(word) || 0;
      frequency.set(word, count + 1);
    });
    
    return frequency;
  }

  /**
   * 주요 아이디어 추출
   */
  private extractMainIdea(paragraph: string): string {
    // 간단한 구현 - 첫 문장 반환
    const firstSentence = paragraph.split(/[.!?]/)[0];
    return firstSentence ? firstSentence.trim() : '주제 파악 불가';
  }

  /**
   * 문장 문제점 식별
   */
  private identifySentenceIssues(sentence: string, grade: GradeLevel): string[] {
    const issues: string[] = [];
    const metrics = this.gradeMetrics[grade];
    const words = sentence.split(/\s+/);
    
    if (words.length > metrics.maxSentenceLength) {
      issues.push(`문장이 너무 깁니다 (${words.length}단어)`);
    }
    
    if (grade === 'middle') {
      if (sentence.match(this.complexPatterns.passiveVoice)) {
        issues.push('수동태 사용');
      }
      if (sentence.match(this.complexPatterns.technicalConnectives)) {
        issues.push('어려운 연결어 사용');
      }
    }
    
    if (sentence.match(this.complexPatterns.nestedClauses)) {
      issues.push('중첩된 절 구조');
    }
    
    return issues;
  }

  /**
   * 대체 단어 제안
   */
  private getWordAlternatives(word: string, grade: GradeLevel): string[] {
    // vocabularyAdjuster 활용
    const recommendations = vocabularyAdjuster.getVocabularyRecommendations(grade);
    const alternatives = recommendations.alternatives.get(word);
    
    if (alternatives) {
      return [alternatives];
    }
    
    return [];
  }

  /**
   * 간단한 대체어 제안
   */
  private getSimpleAlternative(word: string): string | null {
    const alternatives: Record<string, string> = {
      '패러다임': '생각의 틀',
      '메타인지': '생각에 대한 생각',
      '귀납법': '예시에서 규칙 찾기',
      '연역법': '규칙에서 답 찾기'
    };
    
    return alternatives[word] || null;
  }

  /**
   * 중급 대체어 제안
   */
  private getIntermediateAlternative(word: string): string | null {
    const alternatives: Record<string, string> = {
      '패러다임': '사고방식',
      '메타인지': '자기 인식 능력'
    };
    
    return alternatives[word] || null;
  }

  // 헬퍼 메서드들
  private getDifficultyLevel(score: number): 'basic' | 'intermediate' | 'advanced' | 'academic' {
    if (score < 1.5) return 'basic';
    if (score < 2.5) return 'intermediate';
    if (score < 3.5) return 'advanced';
    return 'academic';
  }

  private getComplexityLevel(score: number): 'simple' | 'moderate' | 'complex' | 'very_complex' {
    if (score < 0.3) return 'simple';
    if (score < 0.5) return 'moderate';
    if (score < 0.7) return 'complex';
    return 'very_complex';
  }

  private getSentenceComplexity(sentence: string): 'simple' | 'moderate' | 'complex' {
    const complexity = this.calculateSentenceComplexity(sentence);
    if (complexity < 0.3) return 'simple';
    if (complexity < 0.6) return 'moderate';
    return 'complex';
  }

  private getVocabularyMatch(difficulty: string, target: string): number {
    const difficultyMap: Record<string, number> = {
      'basic': 1,
      'intermediate': 2,
      'advanced': 3,
      'academic': 4
    };
    
    const diff = Math.abs(difficultyMap[difficulty] - difficultyMap[target]);
    return Math.max(0, 100 - diff * 30);
  }

  private getComplexityMatch(complexity: string, grade: GradeLevel): number {
    const targetComplexity = {
      middle: 'simple',
      high: 'moderate',
      university: 'complex'
    };
    
    if (complexity === targetComplexity[grade]) return 100;
    
    const complexityMap: Record<string, number> = {
      'simple': 1,
      'moderate': 2,
      'complex': 3,
      'very_complex': 4
    };
    
    const diff = Math.abs(complexityMap[complexity] - complexityMap[targetComplexity[grade]]);
    return Math.max(0, 100 - diff * 30);
  }

  private normalizeReadabilityScore(score: number, grade: GradeLevel): number {
    const target = this.gradeMetrics[grade].idealReadability;
    const diff = Math.abs(score - target);
    return Math.max(0, 100 - diff);
  }

  private calculateOverallScore(scores: {
    appropriateness: number;
    vocabulary: number;
    sentence: number;
    readability: number;
    structure: number;
  }): number {
    const weights = {
      appropriateness: 0.25,
      vocabulary: 0.2,
      sentence: 0.2,
      readability: 0.2,
      structure: 0.15
    };
    
    return Math.round(
      scores.appropriateness * weights.appropriateness +
      scores.vocabulary * weights.vocabulary +
      scores.sentence * weights.sentence +
      scores.readability * weights.readability +
      scores.structure * weights.structure
    );
  }

  private generateRecommendations(
    appropriateness: EvaluationResult['gradeAppropriateness'],
    vocabulary: EvaluationResult['vocabulary'],
    sentence: EvaluationResult['sentenceComplexity'],
    grade: GradeLevel
  ): string[] {
    const recommendations: string[] = [];
    
    if (appropriateness.level === 'too_hard') {
      recommendations.push('문장을 더 짧고 간단하게 만드세요.');
      recommendations.push('쉬운 단어로 바꿔보세요.');
    } else if (appropriateness.level === 'too_easy') {
      recommendations.push('더 다양한 어휘를 사용해보세요.');
      recommendations.push('문장 구조를 다양화해보세요.');
    }
    
    if (vocabulary.inappropriateWords.length > 0) {
      recommendations.push(`다음 단어를 쉽게 바꿔보세요: ${vocabulary.inappropriateWords.slice(0, 3).join(', ')}`);
    }
    
    if (sentence.averageLength > this.gradeMetrics[grade].maxSentenceLength) {
      recommendations.push('긴 문장을 나누어 짧게 만드세요.');
    }
    
    if (sentence.problematicSentences.length > 0) {
      recommendations.push(`${sentence.problematicSentences.length}개의 문장이 너무 복잡합니다.`);
    }
    
    return recommendations;
  }

  private generateWarnings(
    appropriateness: EvaluationResult['gradeAppropriateness'],
    vocabulary: EvaluationResult['vocabulary'],
    sentence: EvaluationResult['sentenceComplexity'],
    grade: GradeLevel
  ): string[] {
    const warnings: string[] = [];
    
    if (appropriateness.level === 'too_hard' && appropriateness.confidence > 80) {
      warnings.push(`⚠️ ${grade === 'middle' ? '중학생' : grade === 'high' ? '고등학생' : '대학생'}에게 너무 어려워요!`);
    }
    
    if (appropriateness.level === 'too_easy' && appropriateness.confidence > 80) {
      warnings.push(`⚠️ ${grade === 'middle' ? '중학생' : grade === 'high' ? '고등학생' : '대학생'}에게 너무 쉬워요!`);
    }
    
    if (vocabulary.inappropriateWords.length > 5) {
      warnings.push('⚠️ 부적절한 난이도의 어휘가 많습니다.');
    }
    
    if (sentence.maxLength > this.gradeMetrics[grade].maxSentenceLength * 1.5) {
      warnings.push('⚠️ 매우 긴 문장이 있습니다.');
    }
    
    return warnings;
  }
}

export default GradeChecker.getInstance();