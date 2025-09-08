import { GradeLevel } from '../llm/ollama-client';

export interface VocabularyEntry {
  word: string;
  difficulty: 'basic' | 'intermediate' | 'advanced' | 'academic';
  pos: 'noun' | 'verb' | 'adjective' | 'adverb' | 'other'; // Part of speech
  alternatives: {
    middle: string;
    high: string;
    university: string;
  };
  context?: string; // Usage context
  explanation?: string; // Additional explanation if needed
  frequency?: number; // Word frequency in general usage
}

export interface AdjustmentResult {
  original: string;
  adjusted: string;
  replacements: Array<{
    original: string;
    replacement: string;
    reason: string;
  }>;
  addedExplanations: Array<{
    term: string;
    explanation: string;
  }>;
  readabilityScore: {
    before: number;
    after: number;
  };
}

export class VocabularyAdjuster {
  private vocabulary: VocabularyEntry[] = [
    // Academic/Advanced terms
    {
      word: '패러다임',
      difficulty: 'academic',
      pos: 'noun',
      alternatives: {
        middle: '생각의 틀',
        high: '사고방식',
        university: '패러다임'
      },
      explanation: '특정 시대나 분야의 사고 체계'
    },
    {
      word: '메타인지',
      difficulty: 'advanced',
      pos: 'noun',
      alternatives: {
        middle: '생각에 대한 생각',
        high: '자기 인식 능력',
        university: '메타인지'
      },
      explanation: '자신의 사고 과정을 인식하고 조절하는 능력'
    },
    {
      word: '알고리즘',
      difficulty: 'intermediate',
      pos: 'noun',
      alternatives: {
        middle: '문제 해결 방법',
        high: '알고리즘',
        university: '알고리즘'
      }
    },
    {
      word: '가설',
      difficulty: 'intermediate',
      pos: 'noun',
      alternatives: {
        middle: '예상되는 답',
        high: '가설',
        university: '가설'
      }
    },
    {
      word: '상관관계',
      difficulty: 'advanced',
      pos: 'noun',
      alternatives: {
        middle: '서로의 관계',
        high: '상관관계',
        university: '상관관계'
      }
    },
    {
      word: '인과관계',
      difficulty: 'advanced',
      pos: 'noun',
      alternatives: {
        middle: '원인과 결과',
        high: '인과관계',
        university: '인과관계'
      }
    },
    {
      word: '귀납법',
      difficulty: 'advanced',
      pos: 'noun',
      alternatives: {
        middle: '예시에서 규칙 찾기',
        high: '귀납적 추론',
        university: '귀납법'
      }
    },
    {
      word: '연역법',
      difficulty: 'advanced',
      pos: 'noun',
      alternatives: {
        middle: '규칙에서 답 찾기',
        high: '연역적 추론',
        university: '연역법'
      }
    },
    {
      word: '변수',
      difficulty: 'intermediate',
      pos: 'noun',
      alternatives: {
        middle: '변하는 값',
        high: '변수',
        university: '변수'
      }
    },
    {
      word: '함수',
      difficulty: 'intermediate',
      pos: 'noun',
      alternatives: {
        middle: '입력과 출력의 관계',
        high: '함수',
        university: '함수'
      }
    },
    
    // Verbs
    {
      word: '분석하다',
      difficulty: 'intermediate',
      pos: 'verb',
      alternatives: {
        middle: '자세히 살펴보다',
        high: '분석하다',
        university: '분석하다'
      }
    },
    {
      word: '종합하다',
      difficulty: 'advanced',
      pos: 'verb',
      alternatives: {
        middle: '모아서 정리하다',
        high: '종합하다',
        university: '종합하다'
      }
    },
    {
      word: '추론하다',
      difficulty: 'advanced',
      pos: 'verb',
      alternatives: {
        middle: '생각해서 답을 찾다',
        high: '추론하다',
        university: '추론하다'
      }
    },
    {
      word: '검증하다',
      difficulty: 'advanced',
      pos: 'verb',
      alternatives: {
        middle: '맞는지 확인하다',
        high: '검증하다',
        university: '검증하다'
      }
    },
    {
      word: '구현하다',
      difficulty: 'intermediate',
      pos: 'verb',
      alternatives: {
        middle: '실제로 만들다',
        high: '구현하다',
        university: '구현하다'
      }
    },
    
    // Adjectives
    {
      word: '추상적',
      difficulty: 'advanced',
      pos: 'adjective',
      alternatives: {
        middle: '구체적이지 않은',
        high: '추상적인',
        university: '추상적'
      }
    },
    {
      word: '구체적',
      difficulty: 'intermediate',
      pos: 'adjective',
      alternatives: {
        middle: '자세하고 분명한',
        high: '구체적인',
        university: '구체적'
      }
    },
    {
      word: '효율적',
      difficulty: 'intermediate',
      pos: 'adjective',
      alternatives: {
        middle: '낭비 없이 잘하는',
        high: '효율적인',
        university: '효율적'
      }
    },
    {
      word: '체계적',
      difficulty: 'intermediate',
      pos: 'adjective',
      alternatives: {
        middle: '순서대로 정리된',
        high: '체계적인',
        university: '체계적'
      }
    },
    {
      word: '논리적',
      difficulty: 'intermediate',
      pos: 'adjective',
      alternatives: {
        middle: '이치에 맞는',
        high: '논리적인',
        university: '논리적'
      }
    },
    
    // Common academic expressions
    {
      word: '따라서',
      difficulty: 'intermediate',
      pos: 'adverb',
      alternatives: {
        middle: '그래서',
        high: '따라서',
        university: '따라서'
      }
    },
    {
      word: '결과적으로',
      difficulty: 'intermediate',
      pos: 'adverb',
      alternatives: {
        middle: '결국',
        high: '결과적으로',
        university: '결과적으로'
      }
    },
    {
      word: '본질적으로',
      difficulty: 'advanced',
      pos: 'adverb',
      alternatives: {
        middle: '가장 중요하게는',
        high: '본질적으로',
        university: '본질적으로'
      }
    },
    {
      word: '일반적으로',
      difficulty: 'intermediate',
      pos: 'adverb',
      alternatives: {
        middle: '보통',
        high: '일반적으로',
        university: '일반적으로'
      }
    },
    {
      word: '구체적으로',
      difficulty: 'intermediate',
      pos: 'adverb',
      alternatives: {
        middle: '자세히 말하면',
        high: '구체적으로',
        university: '구체적으로'
      }
    }
  ];

  // Common sentence patterns by grade
  private sentencePatterns = {
    middle: {
      explanation: '{subject}은/는 {definition}입니다.',
      example: '예를 들어, {example}',
      conclusion: '그래서 {result}',
      comparison: '{A}와/과 {B}는 비슷합니다.'
    },
    high: {
      explanation: '{subject}은/는 {definition}을/를 의미합니다.',
      example: '구체적인 예시로 {example}을/를 들 수 있습니다.',
      conclusion: '따라서 {result}라고 할 수 있습니다.',
      comparison: '{A}와/과 {B}는 {aspect} 측면에서 유사합니다.'
    },
    university: {
      explanation: '{subject}은/는 {definition}으로 정의됩니다.',
      example: '{example}의 사례에서 이를 확인할 수 있습니다.',
      conclusion: '결론적으로 {result}임을 알 수 있습니다.',
      comparison: '{A}와/과 {B}는 {aspect}의 관점에서 상관관계를 보입니다.'
    }
  };

  /**
   * Adjust vocabulary for target grade level
   */
  public adjustVocabulary(text: string, targetGrade: GradeLevel): AdjustmentResult {
    const result: AdjustmentResult = {
      original: text,
      adjusted: text,
      replacements: [],
      addedExplanations: [],
      readabilityScore: {
        before: this.calculateReadability(text),
        after: 0
      }
    };

    // Process each vocabulary entry
    this.vocabulary.forEach(entry => {
      const pattern = new RegExp(`\\b${entry.word}\\b`, 'gi');
      if (pattern.test(result.adjusted)) {
        const replacement = entry.alternatives[targetGrade];
        
        // Only replace if the alternative is different
        if (replacement !== entry.word) {
          result.adjusted = result.adjusted.replace(pattern, replacement);
          
          result.replacements.push({
            original: entry.word,
            replacement: replacement,
            reason: `Grade-appropriate alternative for ${targetGrade} level`
          });

          // Add explanation for middle school if needed
          if (targetGrade === 'middle' && entry.explanation) {
            result.addedExplanations.push({
              term: replacement,
              explanation: entry.explanation
            });
          }
        }
      }
    });

    // Adjust sentence complexity
    result.adjusted = this.adjustSentenceComplexity(result.adjusted, targetGrade);

    // Add explanations inline for middle school
    if (targetGrade === 'middle') {
      result.addedExplanations.forEach(exp => {
        const pattern = new RegExp(`(${exp.term})(?![^(]*\\))`, 'g');
        result.adjusted = result.adjusted.replace(pattern, `$1(${exp.explanation})`);
      });
    }

    // Calculate final readability score
    result.readabilityScore.after = this.calculateReadability(result.adjusted);

    return result;
  }

  /**
   * Adjust sentence complexity based on grade level
   */
  private adjustSentenceComplexity(text: string, grade: GradeLevel): string {
    const sentences = text.split(/(?<=[.!?])\s+/);
    const maxLengths = {
      middle: 15,
      high: 25,
      university: 40
    };

    const maxLength = maxLengths[grade];
    
    return sentences.map(sentence => {
      const words = sentence.split(/\s+/);
      
      if (words.length > maxLength) {
        // Split long sentences
        const chunks: string[] = [];
        let currentChunk: string[] = [];
        
        words.forEach(word => {
          currentChunk.push(word);
          
          // Look for natural break points
          if (currentChunk.length >= maxLength / 2 && 
              (word.includes(',') || word.includes(';') || 
               ['그리고', '하지만', '또한', '그러나'].includes(word))) {
            chunks.push(currentChunk.join(' '));
            currentChunk = [];
          }
        });
        
        if (currentChunk.length > 0) {
          chunks.push(currentChunk.join(' '));
        }
        
        return chunks.join('. ');
      }
      
      return sentence;
    }).join(' ');
  }

  /**
   * Calculate readability score (simplified Flesch-Kincaid for Korean)
   */
  public calculateReadability(text: string): number {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const syllables = this.countTotalSyllables(text);

    if (sentences.length === 0 || words.length === 0) {
      return 100; // Maximum readability for empty text
    }

    const avgSentenceLength = words.length / sentences.length;
    const avgSyllablesPerWord = syllables / words.length;

    // Simplified Flesch Reading Ease formula adapted for Korean
    const score = 206.835 - 1.015 * avgSentenceLength - 84.6 * avgSyllablesPerWord;
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Count total syllables in text
   */
  private countTotalSyllables(text: string): number {
    const words = text.split(/\s+/);
    return words.reduce((total, word) => {
      // For Korean, count Hangul blocks
      const koreanBlocks = word.match(/[\uAC00-\uD7AF]/g);
      if (koreanBlocks) {
        return total + koreanBlocks.length;
      }
      
      // For English, use vowel counting
      const vowels = word.match(/[aeiouy]/gi);
      return total + (vowels ? vowels.length : 1);
    }, 0);
  }

  /**
   * Get vocabulary recommendations for grade level
   */
  public getVocabularyRecommendations(grade: GradeLevel): {
    preferred: string[];
    avoid: string[];
    alternatives: Map<string, string>;
  } {
    const preferred: string[] = [];
    const avoid: string[] = [];
    const alternatives = new Map<string, string>();

    this.vocabulary.forEach(entry => {
      const gradeWord = entry.alternatives[grade];
      
      // Words to avoid (too complex for grade)
      if (grade === 'middle' && (entry.difficulty === 'advanced' || entry.difficulty === 'academic')) {
        avoid.push(entry.word);
        alternatives.set(entry.word, gradeWord);
      } else if (grade === 'high' && entry.difficulty === 'academic') {
        avoid.push(entry.word);
        alternatives.set(entry.word, gradeWord);
      }
      
      // Preferred words for grade
      if (gradeWord !== entry.word) {
        preferred.push(gradeWord);
      }
    });

    return { preferred, avoid, alternatives };
  }

  /**
   * Check if text vocabulary is appropriate for grade
   */
  public isVocabularyAppropriate(text: string, grade: GradeLevel): {
    appropriate: boolean;
    issues: string[];
    suggestions: string[];
  } {
    const issues: string[] = [];
    const suggestions: string[] = [];
    let appropriate = true;

    const recommendations = this.getVocabularyRecommendations(grade);
    
    // Check for inappropriate words
    recommendations.avoid.forEach(word => {
      const pattern = new RegExp(`\\b${word}\\b`, 'gi');
      if (pattern.test(text)) {
        appropriate = false;
        issues.push(`"${word}"는 ${grade} 수준에 적합하지 않습니다.`);
        const alternative = recommendations.alternatives.get(word);
        if (alternative) {
          suggestions.push(`"${word}" → "${alternative}"`);
        }
      }
    });

    // Check readability
    const readability = this.calculateReadability(text);
    const targetReadability = {
      middle: 70,
      high: 50,
      university: 30
    };

    if (Math.abs(readability - targetReadability[grade]) > 20) {
      appropriate = false;
      if (readability < targetReadability[grade]) {
        issues.push('문장이 너무 복잡합니다.');
        suggestions.push('문장을 짧고 간단하게 나누세요.');
      } else {
        issues.push('내용이 너무 단순할 수 있습니다.');
        suggestions.push('더 자세한 설명을 추가하세요.');
      }
    }

    return { appropriate, issues, suggestions };
  }

  /**
   * Add custom vocabulary entry
   */
  public addVocabularyEntry(entry: VocabularyEntry): void {
    // Check if word already exists
    const existingIndex = this.vocabulary.findIndex(v => v.word === entry.word);
    if (existingIndex !== -1) {
      // Update existing entry
      this.vocabulary[existingIndex] = entry;
    } else {
      // Add new entry
      this.vocabulary.push(entry);
    }
  }

  /**
   * Export vocabulary database
   */
  public exportVocabulary(): VocabularyEntry[] {
    return [...this.vocabulary];
  }

  /**
   * Import vocabulary database
   */
  public importVocabulary(entries: VocabularyEntry[]): void {
    entries.forEach(entry => this.addVocabularyEntry(entry));
  }
}

export default new VocabularyAdjuster();