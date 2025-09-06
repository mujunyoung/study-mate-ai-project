import { GradeLevel } from '../llm/ollama-client';

export interface ReferenceSource {
  id: string;
  name: string;
  nameKo: string;
  type: 'textbook' | 'educational' | 'news' | 'academic' | 'database' | 'journal' | 'exam';
  url?: string;
  apiEndpoint?: string;
  apiKey?: string;
  gradeLevel: GradeLevel[];
  subject?: string[];
  credibility: 'low' | 'medium' | 'high' | 'verified';
  accessLevel: 'free' | 'subscription' | 'institutional';
  description: string;
  citationInfo?: {
    publisher?: string;
    issn?: string;
    doi?: string;
  };
  searchCapabilities?: {
    keyword: boolean;
    author: boolean;
    year: boolean;
    subject: boolean;
    fullText: boolean;
  };
}

export interface SearchResult {
  source: ReferenceSource;
  title: string;
  authors: string[];
  year: number;
  abstract?: string;
  url: string;
  doi?: string;
  pages?: string;
  volume?: string;
  issue?: string;
  citationCount?: number;
  relevanceScore: number;
}

export interface SourceStatistics {
  totalSources: number;
  byGrade: Record<GradeLevel, number>;
  byType: Record<string, number>;
  byAccessLevel: Record<string, number>;
  mostUsed: string[];
  recentSearches: SearchResult[];
}

export class SourceManager {
  private static instance: SourceManager;
  private sources: ReferenceSource[] = [];
  private searchHistory: SearchResult[] = [];
  private sourceUsageCount: Map<string, number> = new Map();

  private constructor() {
    this.initializeSources();
  }

  public static getInstance(): SourceManager {
    if (!SourceManager.instance) {
      SourceManager.instance = new SourceManager();
    }
    return SourceManager.instance;
  }

  private initializeSources(): void {
    this.sources = [
      // 중학생 자료
      {
        id: 'textbook-middle',
        name: 'Korean Middle School Textbooks',
        nameKo: '중학교 교과서',
        type: 'textbook',
        gradeLevel: ['middle'],
        credibility: 'verified',
        accessLevel: 'free',
        description: '교육부 검정 중학교 교과서 자료',
        subject: ['국어', '수학', '과학', '사회', '영어'],
        searchCapabilities: {
          keyword: true,
          author: false,
          year: true,
          subject: true,
          fullText: false
        }
      },
      {
        id: 'edunet',
        name: 'EDUNET',
        nameKo: '에듀넷 티-클리어',
        type: 'educational',
        url: 'https://www.edunet.net',
        gradeLevel: ['middle', 'high'],
        credibility: 'verified',
        accessLevel: 'free',
        description: '한국교육학술정보원 제공 교육 자료 포털',
        subject: ['전과목'],
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: true
        }
      },
      {
        id: 'ebs-middle',
        name: 'EBS Middle School',
        nameKo: 'EBS 중학',
        type: 'educational',
        url: 'https://mid.ebs.co.kr',
        gradeLevel: ['middle'],
        credibility: 'verified',
        accessLevel: 'free',
        description: 'EBS 중학 강의 및 교육 자료',
        subject: ['전과목'],
        searchCapabilities: {
          keyword: true,
          author: false,
          year: true,
          subject: true,
          fullText: false
        }
      },
      {
        id: 'kids-news',
        name: 'Kids Newspaper',
        nameKo: '어린이 신문',
        type: 'news',
        gradeLevel: ['middle'],
        credibility: 'medium',
        accessLevel: 'free',
        description: '중학생 대상 시사 뉴스 자료',
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: false,
          fullText: true
        }
      },
      {
        id: 'junior-science',
        name: 'Junior Science Monthly',
        nameKo: '어린이 과학동아',
        type: 'educational',
        url: 'https://dl.dongascience.com',
        gradeLevel: ['middle'],
        credibility: 'high',
        accessLevel: 'subscription',
        description: '청소년 과학 잡지',
        subject: ['과학', '기술'],
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: false
        }
      },

      // 고등학생 자료
      {
        id: 'suneung',
        name: 'SUNEUNG Previous Exams',
        nameKo: '수능 기출문제',
        type: 'exam',
        url: 'https://www.suneung.re.kr',
        gradeLevel: ['high'],
        credibility: 'verified',
        accessLevel: 'free',
        description: '대학수학능력시험 기출문제 및 해설',
        subject: ['국어', '수학', '영어', '탐구'],
        searchCapabilities: {
          keyword: true,
          author: false,
          year: true,
          subject: true,
          fullText: false
        }
      },
      {
        id: 'ebsi',
        name: 'EBSi',
        nameKo: 'EBSi 수능',
        type: 'educational',
        url: 'https://www.ebsi.co.kr',
        gradeLevel: ['high'],
        credibility: 'verified',
        accessLevel: 'free',
        description: 'EBS 수능 강의 및 교재',
        subject: ['전과목'],
        searchCapabilities: {
          keyword: true,
          author: false,
          year: true,
          subject: true,
          fullText: false
        }
      },
      {
        id: 'university-admission',
        name: 'University Admission Data',
        nameKo: '대학 입시 자료',
        type: 'educational',
        gradeLevel: ['high'],
        credibility: 'high',
        accessLevel: 'free',
        description: '대학별 입시 요강 및 정보',
        searchCapabilities: {
          keyword: true,
          author: false,
          year: true,
          subject: false,
          fullText: false
        }
      },
      {
        id: 'general-news',
        name: 'General News',
        nameKo: '일반 뉴스',
        type: 'news',
        gradeLevel: ['high', 'university'],
        credibility: 'medium',
        accessLevel: 'free',
        description: '주요 언론사 뉴스 자료',
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: false,
          fullText: true
        }
      },
      {
        id: 'science-mag',
        name: 'Science Magazine',
        nameKo: '과학동아',
        type: 'educational',
        url: 'https://www.dongascience.com',
        gradeLevel: ['high'],
        credibility: 'high',
        accessLevel: 'subscription',
        description: '과학 전문 잡지',
        subject: ['과학', '기술'],
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: false
        }
      },

      // 대학생 자료
      {
        id: 'google-scholar',
        name: 'Google Scholar',
        nameKo: 'Google 학술검색',
        type: 'academic',
        url: 'https://scholar.google.com',
        gradeLevel: ['university'],
        credibility: 'high',
        accessLevel: 'free',
        description: '전 세계 학술 자료 검색',
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: true
        }
      },
      {
        id: 'dbpia',
        name: 'DBpia',
        nameKo: 'DBpia',
        type: 'database',
        url: 'https://www.dbpia.co.kr',
        gradeLevel: ['university'],
        credibility: 'verified',
        accessLevel: 'subscription',
        description: '국내 학술 데이터베이스',
        citationInfo: {
          publisher: '누리미디어'
        },
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: true
        }
      },
      {
        id: 'riss',
        name: 'RISS',
        nameKo: 'RISS 학술연구정보서비스',
        type: 'database',
        url: 'https://www.riss.kr',
        gradeLevel: ['university'],
        credibility: 'verified',
        accessLevel: 'free',
        description: '한국교육학술정보원 학술정보 통합검색',
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: true
        }
      },
      {
        id: 'kiss',
        name: 'KISS',
        nameKo: '한국학술정보(KISS)',
        type: 'database',
        url: 'https://kiss.kstudy.com',
        gradeLevel: ['university'],
        credibility: 'verified',
        accessLevel: 'subscription',
        description: '한국 학술 논문 데이터베이스',
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: true
        }
      },
      {
        id: 'nature',
        name: 'Nature',
        nameKo: 'Nature 저널',
        type: 'journal',
        url: 'https://www.nature.com',
        gradeLevel: ['university'],
        credibility: 'verified',
        accessLevel: 'subscription',
        description: '세계적 과학 학술지',
        citationInfo: {
          publisher: 'Nature Publishing Group',
          issn: '0028-0836'
        },
        subject: ['과학', '의학', '생물학'],
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: true
        }
      },
      {
        id: 'science-journal',
        name: 'Science',
        nameKo: 'Science 저널',
        type: 'journal',
        url: 'https://www.science.org',
        gradeLevel: ['university'],
        credibility: 'verified',
        accessLevel: 'subscription',
        description: '세계적 과학 학술지',
        citationInfo: {
          publisher: 'AAAS',
          issn: '0036-8075'
        },
        subject: ['과학', '기술'],
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: true
        }
      },
      {
        id: 'ieee-xplore',
        name: 'IEEE Xplore',
        nameKo: 'IEEE Xplore',
        type: 'database',
        url: 'https://ieeexplore.ieee.org',
        gradeLevel: ['university'],
        credibility: 'verified',
        accessLevel: 'subscription',
        description: '전기전자공학 학술 데이터베이스',
        citationInfo: {
          publisher: 'IEEE'
        },
        subject: ['공학', '컴퓨터과학', '전기전자'],
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: true
        }
      },
      {
        id: 'pubmed',
        name: 'PubMed',
        nameKo: 'PubMed',
        type: 'database',
        url: 'https://pubmed.ncbi.nlm.nih.gov',
        gradeLevel: ['university'],
        credibility: 'verified',
        accessLevel: 'free',
        description: '의학 및 생명과학 학술 데이터베이스',
        citationInfo: {
          publisher: 'NIH'
        },
        subject: ['의학', '생물학', '보건'],
        searchCapabilities: {
          keyword: true,
          author: true,
          year: true,
          subject: true,
          fullText: true
        }
      }
    ];
  }

  /**
   * Get sources for specific grade level
   */
  public getSourcesByGrade(grade: GradeLevel): ReferenceSource[] {
    return this.sources.filter(source => source.gradeLevel.includes(grade));
  }

  /**
   * Get sources by type
   */
  public getSourcesByType(type: ReferenceSource['type']): ReferenceSource[] {
    return this.sources.filter(source => source.type === type);
  }

  /**
   * Get sources by subject
   */
  public getSourcesBySubject(subject: string): ReferenceSource[] {
    return this.sources.filter(source => 
      source.subject && source.subject.includes(subject)
    );
  }

  /**
   * Search for references across sources
   */
  public async searchReferences(
    query: string,
    grade: GradeLevel,
    options?: {
      type?: ReferenceSource['type'];
      subject?: string;
      year?: number;
      limit?: number;
    }
  ): Promise<SearchResult[]> {
    const relevantSources = this.getSourcesByGrade(grade).filter(source => {
      if (options?.type && source.type !== options.type) return false;
      if (options?.subject && source.subject && !source.subject.includes(options.subject)) return false;
      return true;
    });

    const results: SearchResult[] = [];

    // Simulate search across sources (in real implementation, would call actual APIs)
    for (const source of relevantSources) {
      // Track usage
      this.sourceUsageCount.set(
        source.id,
        (this.sourceUsageCount.get(source.id) || 0) + 1
      );

      // Simulate search results
      const mockResults = this.generateMockResults(query, source, options?.year);
      results.push(...mockResults);
    }

    // Sort by relevance score
    results.sort((a, b) => b.relevanceScore - a.relevanceScore);

    // Apply limit
    const limitedResults = options?.limit ? results.slice(0, options.limit) : results;

    // Add to search history
    this.searchHistory.push(...limitedResults);

    return limitedResults;
  }

  /**
   * Generate mock search results for demonstration
   */
  private generateMockResults(
    query: string,
    source: ReferenceSource,
    year?: number
  ): SearchResult[] {
    const results: SearchResult[] = [];
    const numResults = Math.floor(Math.random() * 3) + 1;

    for (let i = 0; i < numResults; i++) {
      const result: SearchResult = {
        source,
        title: `${query} 관련 ${source.nameKo} 자료 ${i + 1}`,
        authors: this.generateMockAuthors(source.gradeLevel[0]),
        year: year || new Date().getFullYear() - Math.floor(Math.random() * 5),
        abstract: `${query}에 대한 ${source.nameKo}의 자료입니다. 이 자료는 ${source.description}을 포함하고 있습니다.`,
        url: source.url ? `${source.url}/article/${Math.random().toString(36).substr(2, 9)}` : '#',
        relevanceScore: Math.random() * 0.5 + 0.5
      };

      if (source.type === 'journal' || source.type === 'academic') {
        result.doi = `10.${Math.floor(Math.random() * 10000)}/${Math.random().toString(36).substr(2, 9)}`;
        result.volume = String(Math.floor(Math.random() * 50) + 1);
        result.issue = String(Math.floor(Math.random() * 12) + 1);
        result.pages = `${Math.floor(Math.random() * 100) + 1}-${Math.floor(Math.random() * 100) + 101}`;
        result.citationCount = Math.floor(Math.random() * 100);
      }

      results.push(result);
    }

    return results;
  }

  /**
   * Generate mock authors based on grade level
   */
  private generateMockAuthors(grade: GradeLevel): string[] {
    const authorPools = {
      middle: ['김교사', '이선생', '박교육'],
      high: ['김교수', '이연구원', '박선생'],
      university: ['Kim, J.H.', 'Lee, S.M.', 'Park, K.W.']
    };

    const pool = authorPools[grade];
    const numAuthors = Math.floor(Math.random() * 3) + 1;
    const authors: string[] = [];

    for (let i = 0; i < numAuthors && i < pool.length; i++) {
      authors.push(pool[Math.floor(Math.random() * pool.length)]);
    }

    return authors;
  }

  /**
   * Get source statistics
   */
  public getStatistics(): SourceStatistics {
    const stats: SourceStatistics = {
      totalSources: this.sources.length,
      byGrade: {
        middle: 0,
        high: 0,
        university: 0
      },
      byType: {},
      byAccessLevel: {
        free: 0,
        subscription: 0,
        institutional: 0
      },
      mostUsed: [],
      recentSearches: this.searchHistory.slice(-10)
    };

    // Count by grade
    this.sources.forEach(source => {
      source.gradeLevel.forEach(grade => {
        stats.byGrade[grade]++;
      });

      // Count by type
      stats.byType[source.type] = (stats.byType[source.type] || 0) + 1;

      // Count by access level
      stats.byAccessLevel[source.accessLevel]++;
    });

    // Get most used sources
    const sortedUsage = Array.from(this.sourceUsageCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    stats.mostUsed = sortedUsage.map(([id]) => 
      this.sources.find(s => s.id === id)?.nameKo || id
    );

    return stats;
  }

  /**
   * Check if source is accessible
   */
  public checkAccessibility(sourceId: string): {
    accessible: boolean;
    message: string;
    requiresAction?: string;
  } {
    const source = this.sources.find(s => s.id === sourceId);
    
    if (!source) {
      return {
        accessible: false,
        message: '자료를 찾을 수 없습니다.'
      };
    }

    switch (source.accessLevel) {
      case 'free':
        return {
          accessible: true,
          message: '무료로 이용 가능합니다.'
        };
      case 'subscription':
        return {
          accessible: false,
          message: '구독이 필요합니다.',
          requiresAction: '구독 신청'
        };
      case 'institutional':
        return {
          accessible: false,
          message: '기관 인증이 필요합니다.',
          requiresAction: '기관 로그인'
        };
      default:
        return {
          accessible: true,
          message: '접근 가능합니다.'
        };
    }
  }

  /**
   * Get recommended sources for a topic
   */
  public getRecommendedSources(
    topic: string,
    grade: GradeLevel
  ): ReferenceSource[] {
    const gradeSources = this.getSourcesByGrade(grade);
    
    // Simple keyword matching for recommendations
    const keywords = topic.toLowerCase().split(' ');
    const scored = gradeSources.map(source => {
      let score = 0;
      
      // Check name and description
      const searchText = `${source.name} ${source.nameKo} ${source.description}`.toLowerCase();
      keywords.forEach(keyword => {
        if (searchText.includes(keyword)) score += 2;
      });
      
      // Bonus for verified credibility
      if (source.credibility === 'verified') score += 3;
      
      // Bonus for free access
      if (source.accessLevel === 'free') score += 1;
      
      return { source, score };
    });

    // Sort by score and return top 5
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => item.source);
  }

  /**
   * Export source list
   */
  public exportSources(): ReferenceSource[] {
    return [...this.sources];
  }

  /**
   * Import custom sources
   */
  public importSources(sources: ReferenceSource[]): void {
    sources.forEach(source => {
      // Check if source already exists
      const existingIndex = this.sources.findIndex(s => s.id === source.id);
      if (existingIndex === -1) {
        this.sources.push(source);
      } else {
        // Update existing source
        this.sources[existingIndex] = source;
      }
    });
  }
}

export default SourceManager.getInstance();