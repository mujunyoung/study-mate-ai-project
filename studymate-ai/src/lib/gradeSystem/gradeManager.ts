import { GradeLevel } from '../llm/ollama-client';

export interface GradeProfile {
  level: GradeLevel;
  name: string;
  description: string;
  ageRange: string;
  characteristics: {
    vocabularyLevel: 'basic' | 'intermediate' | 'advanced' | 'academic';
    sentenceComplexity: 'simple' | 'moderate' | 'complex' | 'sophisticated';
    maxSentenceLength: number;
    preferredSources: string[];
    avoidSources: string[];
    citationStyle: 'none' | 'simple' | 'APA' | 'MLA' | 'Chicago';
    usePassiveVoice: boolean;
    useTechnicalTerms: boolean;
    includeExamples: boolean;
    explanationDepth: 'surface' | 'moderate' | 'detailed' | 'comprehensive';
  };
  contentGuidelines: {
    maxParagraphLength: number;
    maxWordCount: number;
    useEmojis: boolean;
    useVisualAids: boolean;
    includeQuizzes: boolean;
    interactiveElements: boolean;
  };
  assessmentCriteria: {
    readabilityScore: number; // Flesch-Kincaid score target
    vocabularyDiversity: number; // Type-token ratio
    sentenceVariety: number; // Standard deviation of sentence lengths
    technicalAccuracy: number; // Percentage of technical terms used correctly
  };
}

export class GradeManager {
  private static instance: GradeManager;
  private currentGrade: GradeLevel = 'high';
  private autoDetectEnabled: boolean = true;
  private manualOverride: boolean = false;
  
  private gradeProfiles: Record<GradeLevel, GradeProfile> = {
    middle: {
      level: 'middle',
      name: '중학생',
      description: '기초 개념과 쉬운 설명 중심',
      ageRange: '13-15세',
      characteristics: {
        vocabularyLevel: 'basic',
        sentenceComplexity: 'simple',
        maxSentenceLength: 20,
        preferredSources: [
          '네이버 지식백과',
          '위키백과',
          'EBS 교육자료',
          '교과서',
          '어린이 과학동아'
        ],
        avoidSources: [
          'NASA',
          'Nature',
          'Science',
          'IEEE',
          'PubMed',
          '학술 논문'
        ],
        citationStyle: 'none',
        usePassiveVoice: false,
        useTechnicalTerms: false,
        includeExamples: true,
        explanationDepth: 'surface'
      },
      contentGuidelines: {
        maxParagraphLength: 100,
        maxWordCount: 500,
        useEmojis: true,
        useVisualAids: true,
        includeQuizzes: true,
        interactiveElements: true
      },
      assessmentCriteria: {
        readabilityScore: 70, // Very easy to read
        vocabularyDiversity: 0.4,
        sentenceVariety: 5,
        technicalAccuracy: 0.6
      }
    },
    high: {
      level: 'high',
      name: '고등학생',
      description: '심화 개념과 균형잡힌 설명',
      ageRange: '16-18세',
      characteristics: {
        vocabularyLevel: 'intermediate',
        sentenceComplexity: 'moderate',
        maxSentenceLength: 30,
        preferredSources: [
          '네이버 지식백과',
          '위키백과',
          'Khan Academy',
          '교과서',
          '과학동아',
          'TED-Ed'
        ],
        avoidSources: [
          '고도로 전문적인 학술지',
          '대학원 수준 논문'
        ],
        citationStyle: 'simple',
        usePassiveVoice: true,
        useTechnicalTerms: true,
        includeExamples: true,
        explanationDepth: 'moderate'
      },
      contentGuidelines: {
        maxParagraphLength: 150,
        maxWordCount: 1000,
        useEmojis: false,
        useVisualAids: true,
        includeQuizzes: true,
        interactiveElements: false
      },
      assessmentCriteria: {
        readabilityScore: 50, // Fairly easy to read
        vocabularyDiversity: 0.5,
        sentenceVariety: 8,
        technicalAccuracy: 0.75
      }
    },
    university: {
      level: 'university',
      name: '대학생',
      description: '전문적이고 학술적인 내용',
      ageRange: '19세 이상',
      characteristics: {
        vocabularyLevel: 'academic',
        sentenceComplexity: 'sophisticated',
        maxSentenceLength: 50,
        preferredSources: [
          'Google Scholar',
          'PubMed',
          'IEEE Xplore',
          'Nature',
          'Science',
          'ArXiv',
          'JSTOR',
          '학술 논문'
        ],
        avoidSources: [],
        citationStyle: 'APA',
        usePassiveVoice: true,
        useTechnicalTerms: true,
        includeExamples: false,
        explanationDepth: 'comprehensive'
      },
      contentGuidelines: {
        maxParagraphLength: 250,
        maxWordCount: 3000,
        useEmojis: false,
        useVisualAids: false,
        includeQuizzes: false,
        interactiveElements: false
      },
      assessmentCriteria: {
        readabilityScore: 30, // College level
        vocabularyDiversity: 0.65,
        sentenceVariety: 12,
        technicalAccuracy: 0.9
      }
    }
  };

  private constructor() {}

  public static getInstance(): GradeManager {
    if (!GradeManager.instance) {
      GradeManager.instance = new GradeManager();
    }
    return GradeManager.instance;
  }

  /**
   * Detect grade level from content characteristics
   */
  public detectGradeFromContent(content: string): GradeLevel {
    if (!this.autoDetectEnabled || this.manualOverride) {
      return this.currentGrade;
    }

    const metrics = this.analyzeContent(content);
    
    // Score each grade level based on metrics
    const scores = {
      middle: 0,
      high: 0,
      university: 0
    };

    // Readability score matching
    if (metrics.readabilityScore >= 60) scores.middle += 3;
    else if (metrics.readabilityScore >= 40) scores.high += 3;
    else scores.university += 3;

    // Sentence complexity
    if (metrics.avgSentenceLength <= 20) scores.middle += 2;
    else if (metrics.avgSentenceLength <= 30) scores.high += 2;
    else scores.university += 2;

    // Vocabulary complexity
    if (metrics.complexWordRatio < 0.1) scores.middle += 2;
    else if (metrics.complexWordRatio < 0.2) scores.high += 2;
    else scores.university += 2;

    // Technical terms
    if (metrics.technicalTermCount === 0) scores.middle += 1;
    else if (metrics.technicalTermCount <= 3) scores.high += 1;
    else scores.university += 1;

    // Citations
    if (metrics.hasCitations) {
      scores.university += 2;
      scores.high += 1;
    }

    // Find the grade with highest score
    const detectedGrade = Object.entries(scores).reduce((a, b) => 
      scores[a[0] as GradeLevel] > scores[b[0] as GradeLevel] ? a : b
    )[0] as GradeLevel;

    return detectedGrade;
  }

  /**
   * Analyze content metrics
   */
  private analyzeContent(content: string): {
    readabilityScore: number;
    avgSentenceLength: number;
    complexWordRatio: number;
    technicalTermCount: number;
    hasCitations: boolean;
  } {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = content.split(/\s+/).filter(w => w.length > 0);
    
    // Calculate average sentence length
    const avgSentenceLength = sentences.length > 0 
      ? words.length / sentences.length 
      : 0;

    // Count complex words (3+ syllables)
    const complexWords = words.filter(w => this.countSyllables(w) >= 3).length;
    const complexWordRatio = words.length > 0 ? complexWords / words.length : 0;

    // Detect technical terms (simplified)
    const technicalTerms = [
      'algorithm', 'paradigm', 'methodology', 'hypothesis', 'correlation',
      'synthesis', 'analysis', 'theorem', 'axiom', 'derivative'
    ];
    const technicalTermCount = words.filter(w => 
      technicalTerms.includes(w.toLowerCase())
    ).length;

    // Check for citations
    const hasCitations = /\([A-Z][a-z]+,?\s+\d{4}\)/.test(content) || 
                        /\[\d+\]/.test(content) ||
                        /References|Bibliography/i.test(content);

    // Calculate Flesch Reading Ease score (simplified Korean version)
    const readabilityScore = Math.max(0, Math.min(100, 
      206.835 - 1.015 * avgSentenceLength - 84.6 * complexWordRatio
    ));

    return {
      readabilityScore,
      avgSentenceLength,
      complexWordRatio,
      technicalTermCount,
      hasCitations
    };
  }

  /**
   * Count syllables in a word (simplified for Korean/English)
   */
  private countSyllables(word: string): number {
    // For Korean text, count Hangul blocks
    const koreanBlocks = word.match(/[\uAC00-\uD7AF]/g);
    if (koreanBlocks) {
      return koreanBlocks.length;
    }

    // For English text, use vowel counting (simplified)
    word = word.toLowerCase();
    let count = 0;
    const vowels = 'aeiouy';
    let previousWasVowel = false;

    for (let i = 0; i < word.length; i++) {
      const isVowel = vowels.includes(word[i]);
      if (isVowel && !previousWasVowel) {
        count++;
      }
      previousWasVowel = isVowel;
    }

    // Adjust for silent e
    if (word.endsWith('e')) {
      count--;
    }

    // Ensure at least one syllable
    return Math.max(1, count);
  }

  /**
   * Set grade level manually
   */
  public setGrade(grade: GradeLevel, override: boolean = false): void {
    this.currentGrade = grade;
    this.manualOverride = override;
  }

  /**
   * Get current grade level
   */
  public getCurrentGrade(): GradeLevel {
    return this.currentGrade;
  }

  /**
   * Get grade profile
   */
  public getGradeProfile(grade?: GradeLevel): GradeProfile {
    return this.gradeProfiles[grade || this.currentGrade];
  }

  /**
   * Enable/disable auto-detection
   */
  public setAutoDetect(enabled: boolean): void {
    this.autoDetectEnabled = enabled;
    if (!enabled) {
      this.manualOverride = true;
    }
  }

  /**
   * Check if content is appropriate for grade level
   */
  public isContentAppropriate(content: string, targetGrade?: GradeLevel): boolean {
    const grade = targetGrade || this.currentGrade;
    const profile = this.gradeProfiles[grade];
    const metrics = this.analyzeContent(content);

    // Check readability
    const readabilityDiff = Math.abs(metrics.readabilityScore - profile.assessmentCriteria.readabilityScore);
    if (readabilityDiff > 20) return false;

    // Check sentence length
    if (metrics.avgSentenceLength > profile.characteristics.maxSentenceLength) {
      return false;
    }

    return true;
  }

  /**
   * Get content recommendations for grade level
   */
  public getContentRecommendations(grade?: GradeLevel): {
    sources: string[];
    avoidSources: string[];
    writingTips: string[];
    vocabularyTips: string[];
  } {
    const profile = this.gradeProfiles[grade || this.currentGrade];
    
    const writingTips = {
      middle: [
        '짧고 명확한 문장을 사용하세요',
        '어려운 용어는 쉬운 말로 바꿔 설명하세요',
        '구체적인 예시를 많이 들어주세요',
        '이미지나 도표를 활용하세요'
      ],
      high: [
        '논리적 구조를 갖춰 작성하세요',
        '전문 용어를 적절히 사용하세요',
        '근거와 출처를 명시하세요',
        '다양한 관점을 제시하세요'
      ],
      university: [
        '학술적 어조를 유지하세요',
        'APA 형식으로 인용하세요',
        '비판적 사고를 반영하세요',
        '연구 방법론을 명확히 서술하세요'
      ]
    };

    const vocabularyTips = {
      middle: [
        '일상적인 어휘를 사용하세요',
        '전문 용어는 풀어서 설명하세요',
        '은유와 비유를 활용하세요'
      ],
      high: [
        '교과 과정에 맞는 용어를 사용하세요',
        '동의어를 활용해 어휘를 다양화하세요',
        '학술적 표현을 점진적으로 도입하세요'
      ],
      university: [
        '전문 용어를 정확히 사용하세요',
        '학술적 어휘를 구사하세요',
        '분야별 관용 표현을 숙지하세요'
      ]
    };

    return {
      sources: profile.characteristics.preferredSources,
      avoidSources: profile.characteristics.avoidSources,
      writingTips: writingTips[profile.level],
      vocabularyTips: vocabularyTips[profile.level]
    };
  }
}

export default GradeManager.getInstance();