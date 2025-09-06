import { GradeLevel } from './llm/ollama-client';

// Vocabulary difficulty levels
interface VocabularyEntry {
  word: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'academic';
  alternatives: Record<GradeLevel, string>;
  definition?: string;
}

// Common difficult words and their grade-appropriate alternatives
const VOCABULARY_DATABASE: VocabularyEntry[] = [
  // Academic terms
  {
    word: '패러다임',
    difficulty: 'academic',
    alternatives: {
      middle: '생각의 틀',
      high: '사고방식',
      university: '패러다임'
    },
    definition: '특정 시대의 사고 체계'
  },
  {
    word: '메타포',
    difficulty: 'academic',
    alternatives: {
      middle: '비유',
      high: '은유',
      university: '메타포'
    }
  },
  {
    word: '알고리즘',
    difficulty: 'hard',
    alternatives: {
      middle: '문제 해결 방법',
      high: '알고리즘',
      university: '알고리즘'
    }
  },
  {
    word: '인프라',
    difficulty: 'hard',
    alternatives: {
      middle: '기반 시설',
      high: '인프라',
      university: '인프라스트럭처'
    }
  },
  {
    word: '컨센서스',
    difficulty: 'hard',
    alternatives: {
      middle: '의견 일치',
      high: '합의',
      university: '컨센서스'
    }
  },
  {
    word: '이노베이션',
    difficulty: 'hard',
    alternatives: {
      middle: '새로운 아이디어',
      high: '혁신',
      university: '이노베이션'
    }
  },
  {
    word: '시너지',
    difficulty: 'medium',
    alternatives: {
      middle: '협력 효과',
      high: '시너지',
      university: '시너지 효과'
    }
  },
  {
    word: '피드백',
    difficulty: 'medium',
    alternatives: {
      middle: '의견',
      high: '피드백',
      university: '피드백'
    }
  },
  {
    word: '프로세스',
    difficulty: 'medium',
    alternatives: {
      middle: '과정',
      high: '프로세스',
      university: '프로세스'
    }
  },
  {
    word: '콘텐츠',
    difficulty: 'easy',
    alternatives: {
      middle: '내용',
      high: '콘텐츠',
      university: '콘텐츠'
    }
  }
];

// Grade-specific writing characteristics
const GRADE_CHARACTERISTICS: Record<GradeLevel, {
  sentenceLength: number;
  vocabularyLevel: ('easy' | 'medium' | 'hard' | 'academic')[];
  useEmoji: boolean;
  formalityLevel: 'casual' | 'moderate' | 'formal';
  paragraphLength: number;
  technicalTerms: boolean;
}> = {
  middle: {
    sentenceLength: 15, // Average words per sentence
    vocabularyLevel: ['easy', 'medium'],
    useEmoji: true,
    formalityLevel: 'casual',
    paragraphLength: 4, // Sentences per paragraph
    technicalTerms: false
  },
  high: {
    sentenceLength: 20,
    vocabularyLevel: ['easy', 'medium', 'hard'],
    useEmoji: false,
    formalityLevel: 'moderate',
    paragraphLength: 5,
    technicalTerms: true
  },
  university: {
    sentenceLength: 25,
    vocabularyLevel: ['medium', 'hard', 'academic'],
    useEmoji: false,
    formalityLevel: 'formal',
    paragraphLength: 6,
    technicalTerms: true
  }
};

// Check vocabulary difficulty
export function checkVocabularyLevel(text: string): {
  difficulty: 'easy' | 'medium' | 'hard' | 'academic';
  difficultWords: string[];
  score: number;
} {
  const words = text.toLowerCase().split(/\s+/);
  const difficultWords: string[] = [];
  let difficultyScore = 0;
  let wordCount = 0;

  words.forEach(word => {
    const cleanWord = word.replace(/[^\w가-힣]/g, '');
    if (cleanWord.length < 2) return;

    const entry = VOCABULARY_DATABASE.find(v => 
      v.word === cleanWord || v.word.includes(cleanWord)
    );
    
    if (entry) {
      difficultWords.push(entry.word);
      switch (entry.difficulty) {
        case 'easy': difficultyScore += 1; break;
        case 'medium': difficultyScore += 2; break;
        case 'hard': difficultyScore += 3; break;
        case 'academic': difficultyScore += 4; break;
      }
      wordCount++;
    }
  });

  const avgScore = wordCount > 0 ? difficultyScore / wordCount : 0;
  
  let difficulty: 'easy' | 'medium' | 'hard' | 'academic' = 'easy';
  if (avgScore > 3) difficulty = 'academic';
  else if (avgScore > 2) difficulty = 'hard';
  else if (avgScore > 1) difficulty = 'medium';

  return {
    difficulty,
    difficultWords: [...new Set(difficultWords)],
    score: avgScore
  };
}

// Replace difficult words based on grade level
export function adjustVocabularyForGrade(text: string, targetGrade: GradeLevel): string {
  let adjustedText = text;
  const characteristics = GRADE_CHARACTERISTICS[targetGrade];

  // Replace difficult words
  VOCABULARY_DATABASE.forEach(entry => {
    // Only replace if word is too difficult for target grade
    const shouldReplace = 
      (targetGrade === 'middle' && ['hard', 'academic'].includes(entry.difficulty)) ||
      (targetGrade === 'high' && entry.difficulty === 'academic');

    if (shouldReplace) {
      const regex = new RegExp(`\\b${entry.word}\\b`, 'gi');
      adjustedText = adjustedText.replace(regex, entry.alternatives[targetGrade]);
    }
  });

  // Add emojis for middle school
  if (targetGrade === 'middle' && characteristics.useEmoji) {
    adjustedText = addEmojisToText(adjustedText);
  }

  // Remove emojis for higher grades
  if (targetGrade !== 'middle') {
    adjustedText = removeEmojisFromText(adjustedText);
  }

  return adjustedText;
}

// Add appropriate emojis to text
function addEmojisToText(text: string): string {
  const emojiMap: Record<string, string> = {
    '중요': '⭐ 중요',
    '주의': '⚠️ 주의',
    '예시': '💡 예시',
    '질문': '❓ 질문',
    '답변': '💬 답변',
    '성공': '✅ 성공',
    '실패': '❌ 실패',
    '아이디어': '💡 아이디어',
    '목표': '🎯 목표',
    '시작': '🚀 시작',
    '완료': '🎉 완료',
    '공부': '📚 공부',
    '숙제': '📝 숙제',
    '선생님': '👩‍🏫 선생님',
    '학생': '👨‍🎓 학생'
  };

  let result = text;
  Object.entries(emojiMap).forEach(([word, replacement]) => {
    const regex = new RegExp(`\\b${word}\\b`, 'g');
    result = result.replace(regex, replacement);
  });

  return result;
}

// Remove emojis from text
function removeEmojisFromText(text: string): string {
  // Remove emoji characters
  return text.replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '');
}

// Analyze sentence complexity
export function analyzeSentenceComplexity(text: string): {
  averageLength: number;
  complexity: 'simple' | 'moderate' | 'complex';
  suggestions: string[];
} {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const totalWords = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0);
  const averageLength = sentences.length > 0 ? totalWords / sentences.length : 0;

  let complexity: 'simple' | 'moderate' | 'complex' = 'simple';
  const suggestions: string[] = [];

  if (averageLength > 25) {
    complexity = 'complex';
    suggestions.push('문장이 너무 깁니다. 짧게 나누는 것을 고려하세요.');
  } else if (averageLength > 15) {
    complexity = 'moderate';
  }

  // Check for complex sentence structures
  const complexStructures = text.match(/하지만|그러나|그런데|따라서|그러므로|왜냐하면/g);
  if (complexStructures && complexStructures.length > sentences.length * 0.5) {
    suggestions.push('복잡한 접속사가 많습니다. 단순한 문장 구조를 사용해보세요.');
  }

  return {
    averageLength,
    complexity,
    suggestions
  };
}

// Main document processing function
export async function processDocument(
  content: string,
  targetGrade: GradeLevel,
  options: {
    adjustVocabulary?: boolean;
    checkComplexity?: boolean;
    addFormatting?: boolean;
  } = {}
): Promise<string> {
  let processedContent = content;

  // Default options
  const {
    adjustVocabulary = true,
    checkComplexity = true,
    addFormatting = true
  } = options;

  // Step 1: Adjust vocabulary
  if (adjustVocabulary) {
    processedContent = adjustVocabularyForGrade(processedContent, targetGrade);
  }

  // Step 2: Check and adjust sentence complexity
  if (checkComplexity) {
    const complexity = analyzeSentenceComplexity(processedContent);
    const targetComplexity = GRADE_CHARACTERISTICS[targetGrade];

    // Split long sentences for middle school
    if (targetGrade === 'middle' && complexity.averageLength > targetComplexity.sentenceLength) {
      processedContent = splitLongSentences(processedContent, targetComplexity.sentenceLength);
    }
  }

  // Step 3: Add grade-appropriate formatting
  if (addFormatting) {
    processedContent = addGradeFormatting(processedContent, targetGrade);
  }

  return processedContent;
}

// Split long sentences
function splitLongSentences(text: string, maxWords: number): string {
  const sentences = text.split(/[.!?]+/);
  return sentences.map(sentence => {
    const words = sentence.trim().split(/\s+/);
    if (words.length > maxWords) {
      // Find a good split point (conjunction or comma)
      const midPoint = Math.floor(words.length / 2);
      const firstHalf = words.slice(0, midPoint).join(' ');
      const secondHalf = words.slice(midPoint).join(' ');
      return `${firstHalf}. ${secondHalf}`;
    }
    return sentence;
  }).join('. ');
}

// Add grade-appropriate formatting
function addGradeFormatting(text: string, grade: GradeLevel): string {
  const characteristics = GRADE_CHARACTERISTICS[grade];
  let formatted = text;

  // Add appropriate headings
  if (grade === 'middle') {
    // Add emoji headings for main sections
    formatted = formatted.replace(/^#\s+(.+)$/gm, '# 📌 $1');
    formatted = formatted.replace(/^##\s+(.+)$/gm, '## ✨ $1');
  } else if (grade === 'university') {
    // Add formal numbering for university level
    let sectionCounter = 0;
    formatted = formatted.replace(/^#\s+(.+)$/gm, () => {
      sectionCounter++;
      return `# ${sectionCounter}. $1`;
    });
  }

  return formatted;
}

// Export utility functions for grade-specific content
export const GradeUtils = {
  checkVocabularyLevel,
  adjustVocabularyForGrade,
  analyzeSentenceComplexity,
  processDocument,
  
  // Get reading level
  getReadingLevel(text: string): GradeLevel {
    const vocabCheck = checkVocabularyLevel(text);
    const complexityCheck = analyzeSentenceComplexity(text);
    
    if (vocabCheck.difficulty === 'academic' || complexityCheck.complexity === 'complex') {
      return 'university';
    } else if (vocabCheck.difficulty === 'hard' || complexityCheck.complexity === 'moderate') {
      return 'high';
    }
    return 'middle';
  },

  // Get appropriate emoji for grade
  getGradeEmoji(grade: GradeLevel): string {
    const emojis = {
      middle: '🎒',
      high: '📚',
      university: '🎓'
    };
    return emojis[grade];
  },

  // Format numbers for grade
  formatNumberForGrade(num: number, grade: GradeLevel): string {
    if (grade === 'middle') {
      // Use simpler representations
      if (num >= 1000000) return `${(num / 1000000).toFixed(1)}백만`;
      if (num >= 10000) return `${(num / 10000).toFixed(1)}만`;
      return num.toLocaleString('ko-KR');
    }
    return num.toLocaleString('ko-KR');
  }
};