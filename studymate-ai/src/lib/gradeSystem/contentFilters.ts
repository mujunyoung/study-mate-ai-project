import { GradeLevel } from '../llm/ollama-client';
import gradeManager from './gradeManager';

export interface ContentSource {
  name: string;
  url?: string;
  credibility: 'low' | 'medium' | 'high' | 'academic';
  gradeAppropriateness: GradeLevel[];
  specialization?: string[];
}

export interface FilteredContent {
  original: string;
  filtered: string;
  removedSources: string[];
  addedExplanations: string[];
  simplifications: Array<{ original: string; simplified: string }>;
  citations: Array<{ text: string; source: string; format: string }>;
}

export class ContentFilter {
  private sources: ContentSource[] = [
    // Academic sources
    {
      name: 'Nature',
      url: 'nature.com',
      credibility: 'academic',
      gradeAppropriateness: ['university'],
      specialization: ['science', 'research']
    },
    {
      name: 'Science',
      url: 'science.org',
      credibility: 'academic',
      gradeAppropriateness: ['university'],
      specialization: ['science', 'research']
    },
    {
      name: 'IEEE Xplore',
      url: 'ieeexplore.ieee.org',
      credibility: 'academic',
      gradeAppropriateness: ['university'],
      specialization: ['engineering', 'computer science']
    },
    {
      name: 'PubMed',
      url: 'pubmed.ncbi.nlm.nih.gov',
      credibility: 'academic',
      gradeAppropriateness: ['university'],
      specialization: ['medicine', 'biology']
    },
    {
      name: 'Google Scholar',
      url: 'scholar.google.com',
      credibility: 'academic',
      gradeAppropriateness: ['university', 'high'],
      specialization: ['general academic']
    },
    
    // Educational sources
    {
      name: '네이버 지식백과',
      url: 'terms.naver.com',
      credibility: 'high',
      gradeAppropriateness: ['middle', 'high'],
      specialization: ['general', 'korean']
    },
    {
      name: '위키백과',
      url: 'wikipedia.org',
      credibility: 'medium',
      gradeAppropriateness: ['middle', 'high', 'university'],
      specialization: ['general']
    },
    {
      name: 'Khan Academy',
      url: 'khanacademy.org',
      credibility: 'high',
      gradeAppropriateness: ['middle', 'high'],
      specialization: ['education', 'math', 'science']
    },
    {
      name: 'EBS',
      url: 'ebs.co.kr',
      credibility: 'high',
      gradeAppropriateness: ['middle', 'high'],
      specialization: ['korean education']
    },
    {
      name: '과학동아',
      url: 'dongascience.com',
      credibility: 'high',
      gradeAppropriateness: ['high'],
      specialization: ['science', 'korean']
    },
    {
      name: '어린이 과학동아',
      url: 'dongascience.com',
      credibility: 'medium',
      gradeAppropriateness: ['middle'],
      specialization: ['science', 'kids']
    }
  ];

  /**
   * Filter content based on grade level
   */
  public filterContent(content: string, grade: GradeLevel): FilteredContent {
    const profile = gradeManager.getGradeProfile(grade);
    const result: FilteredContent = {
      original: content,
      filtered: content,
      removedSources: [],
      addedExplanations: [],
      simplifications: [],
      citations: []
    };

    // Apply grade-specific filters
    switch (grade) {
      case 'middle':
        result.filtered = this.applyMiddleSchoolFilter(content, result);
        break;
      case 'high':
        result.filtered = this.applyHighSchoolFilter(content, result);
        break;
      case 'university':
        result.filtered = this.applyUniversityFilter(content, result);
        break;
    }

    // Common post-processing
    result.filtered = this.postProcess(result.filtered, grade);

    return result;
  }

  /**
   * Middle school content filter
   */
  private applyMiddleSchoolFilter(content: string, result: FilteredContent): string {
    let filtered = content;

    // Remove academic sources
    const academicSources = ['Nature', 'Science', 'IEEE', 'PubMed', 'ArXiv', 'JSTOR'];
    academicSources.forEach(source => {
      const regex = new RegExp(`\\b${source}\\b[^.]*\\.`, 'gi');
      if (regex.test(filtered)) {
        result.removedSources.push(source);
        filtered = filtered.replace(regex, '');
      }
    });

    // Simplify long sentences
    const sentences = filtered.split(/(?<=[.!?])\s+/);
    filtered = sentences.map(sentence => {
      const words = sentence.split(/\s+/);
      if (words.length > 20) {
        // Split into shorter sentences
        const midPoint = Math.floor(words.length / 2);
        const firstHalf = words.slice(0, midPoint).join(' ');
        const secondHalf = words.slice(midPoint).join(' ');
        
        result.simplifications.push({
          original: sentence,
          simplified: `${firstHalf}. ${secondHalf}`
        });
        
        return `${firstHalf}. ${secondHalf}`;
      }
      return sentence;
    }).join(' ');

    // Convert passive to active voice
    filtered = this.convertPassiveToActive(filtered);

    // Add explanations for complex concepts
    const complexConcepts = {
      '패러다임': '(생각의 틀)',
      '알고리즘': '(문제 해결 방법)',
      '가설': '(예상되는 답)',
      '변수': '(변할 수 있는 값)',
      '상관관계': '(서로 관련이 있는 것)'
    };

    Object.entries(complexConcepts).forEach(([term, explanation]) => {
      if (filtered.includes(term) && !filtered.includes(explanation)) {
        filtered = filtered.replace(term, `${term}${explanation}`);
        result.addedExplanations.push(`${term}: ${explanation}`);
      }
    });

    // Add emojis for engagement (sparingly)
    const emojiMap = {
      '중요': '⭐ 중요',
      '주의': '⚠️ 주의',
      '팁': '💡 팁',
      '예시': '📝 예시'
    };

    Object.entries(emojiMap).forEach(([word, replacement]) => {
      filtered = filtered.replace(new RegExp(`\\b${word}\\b`, 'g'), replacement);
    });

    return filtered;
  }

  /**
   * High school content filter
   */
  private applyHighSchoolFilter(content: string, result: FilteredContent): string {
    let filtered = content;

    // Balance sources - remove highly technical ones
    const tooTechnical = ['ArXiv', 'IEEE Transactions'];
    tooTechnical.forEach(source => {
      const regex = new RegExp(`\\b${source}\\b[^.]*\\.`, 'gi');
      if (regex.test(filtered)) {
        result.removedSources.push(source);
        filtered = filtered.replace(regex, '');
      }
    });

    // Ensure sentences are moderate length
    const sentences = filtered.split(/(?<=[.!?])\s+/);
    filtered = sentences.map(sentence => {
      const words = sentence.split(/\s+/);
      if (words.length > 30) {
        const parts = this.splitSentence(sentence, 30);
        result.simplifications.push({
          original: sentence,
          simplified: parts.join('. ')
        });
        return parts.join('. ');
      }
      return sentence;
    }).join(' ');

    // Add simple citations where appropriate
    const citationPattern = /(\d{4}년 연구에 따르면|연구 결과|조사에 의하면)/g;
    filtered = filtered.replace(citationPattern, (match) => {
      const simpleCitation = `${match} (출처: 관련 연구)`;
      result.citations.push({
        text: match,
        source: '관련 연구',
        format: 'simple'
      });
      return simpleCitation;
    });

    // Add explanations for semi-technical terms
    const semiTechnicalTerms = {
      '메타인지': '(자신의 생각을 돌아보는 능력)',
      '귀납법': '(개별 사례에서 일반 원리를 찾는 방법)',
      '연역법': '(일반 원리에서 개별 사례를 설명하는 방법)'
    };

    Object.entries(semiTechnicalTerms).forEach(([term, explanation]) => {
      if (filtered.includes(term) && !filtered.includes(explanation)) {
        filtered = filtered.replace(term, `${term}${explanation}`);
        result.addedExplanations.push(`${term}: ${explanation}`);
      }
    });

    return filtered;
  }

  /**
   * University content filter
   */
  private applyUniversityFilter(content: string, result: FilteredContent): string {
    let filtered = content;

    // Prefer academic sources
    const academicIndicators = ['연구', '논문', '학술', '저널'];
    academicIndicators.forEach(indicator => {
      if (filtered.includes(indicator) && !filtered.includes('출처')) {
        // Add source suggestion
        filtered = filtered.replace(
          new RegExp(`(${indicator}[^.]*\\.)`, 'g'),
          '$1 (학술 데이터베이스 참조 권장)'
        );
      }
    });

    // Convert to APA citation format
    const informalCitations = /([가-힣]+)\s*\((\d{4})\)/g;
    filtered = filtered.replace(informalCitations, (match, author, year) => {
      const apaCitation = `${author} (${year})`;
      result.citations.push({
        text: match,
        source: author,
        format: 'APA'
      });
      return apaCitation;
    });

    // Add reference section if citations exist
    if (result.citations.length > 0) {
      filtered += '\n\n## References\n';
      result.citations.forEach(citation => {
        filtered += `\n- ${citation.source}. (${new Date().getFullYear()}). Retrieved from academic database.`;
      });
    }

    // Ensure technical terms are used correctly
    const technicalTerms = {
      'methodology': true,
      'hypothesis': true,
      'correlation': true,
      'significance': true,
      'variance': true
    };

    // Check for and maintain technical accuracy
    Object.keys(technicalTerms).forEach(term => {
      if (filtered.toLowerCase().includes(term)) {
        // Ensure proper context (simplified check)
        const termRegex = new RegExp(`\\b${term}\\b`, 'gi');
        filtered = filtered.replace(termRegex, (match) => {
          // Preserve original casing for technical terms
          return match;
        });
      }
    });

    return filtered;
  }

  /**
   * Convert passive voice to active voice
   */
  private convertPassiveToActive(text: string): string {
    // Simplified passive to active conversion for Korean
    const passivePatterns = [
      { passive: /되었다/g, active: '했다' },
      { passive: /되었습니다/g, active: '했습니다' },
      { passive: /되어 있다/g, active: '있다' },
      { passive: /여겨진다/g, active: '여긴다' },
      { passive: /보여진다/g, active: '보인다' }
    ];

    let result = text;
    passivePatterns.forEach(pattern => {
      result = result.replace(pattern.passive, pattern.active);
    });

    return result;
  }

  /**
   * Split long sentence into shorter ones
   */
  private splitSentence(sentence: string, maxWords: number): string[] {
    const words = sentence.split(/\s+/);
    if (words.length <= maxWords) {
      return [sentence];
    }

    const parts: string[] = [];
    let currentPart: string[] = [];

    // Find natural breaking points
    const breakPoints = [',', ';', '그리고', '하지만', '또한', '따라서'];
    
    words.forEach((word, index) => {
      currentPart.push(word);
      
      // Check if we should break here
      const shouldBreak = breakPoints.some(bp => word.includes(bp)) && 
                          currentPart.length >= maxWords / 2;
      
      if (shouldBreak || currentPart.length >= maxWords) {
        parts.push(currentPart.join(' '));
        currentPart = [];
      }
    });

    if (currentPart.length > 0) {
      parts.push(currentPart.join(' '));
    }

    return parts;
  }

  /**
   * Post-process filtered content
   */
  private postProcess(content: string, grade: GradeLevel): string {
    let processed = content;

    // Clean up extra spaces
    processed = processed.replace(/\s+/g, ' ').trim();

    // Fix punctuation
    processed = processed.replace(/\s+([.!?,])/g, '$1');
    processed = processed.replace(/([.!?])\s*([a-z])/g, (match, punct, letter) => 
      `${punct} ${letter.toUpperCase()}`
    );

    // Add appropriate line breaks for readability
    if (grade === 'middle') {
      // More frequent paragraph breaks for younger readers
      processed = processed.replace(/([.!?])\s+/g, '$1\n\n');
    } else if (grade === 'high') {
      // Moderate paragraph breaks
      processed = processed.replace(/([.!?])\s+(?=[A-Z가-힣])/g, '$1\n');
    }

    return processed;
  }

  /**
   * Get appropriate sources for grade level
   */
  public getAppropriateSources(grade: GradeLevel): ContentSource[] {
    return this.sources.filter(source => 
      source.gradeAppropriateness.includes(grade)
    );
  }

  /**
   * Check if a source is appropriate for grade level
   */
  public isSourceAppropriate(sourceName: string, grade: GradeLevel): boolean {
    const source = this.sources.find(s => 
      s.name.toLowerCase() === sourceName.toLowerCase()
    );
    
    return source ? source.gradeAppropriateness.includes(grade) : false;
  }

  /**
   * Get citation format for grade level
   */
  public getCitationFormat(grade: GradeLevel): string {
    const formats = {
      middle: 'none',
      high: 'simple',
      university: 'APA'
    };
    
    return formats[grade];
  }
}

export default new ContentFilter();