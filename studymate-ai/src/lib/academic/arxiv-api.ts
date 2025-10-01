interface ArxivPaper {
  id: string
  title: string
  authors: string[]
  summary: string
  published: string
  updated: string
  category: string
  pdfUrl: string
  abstractUrl: string
}

export class ArxivAPI {
  private baseUrl = 'https://export.arxiv.org/api/query'
  
  /**
   * Search arXiv papers
   * @param query - Search query (e.g., "quantum computing", "machine learning")
   * @param maxResults - Maximum number of results (default: 10)
   * @param category - Category filter (e.g., "cs.AI", "physics.quant-ph")
   */
  async searchPapers(
    query: string, 
    maxResults: number = 10,
    category?: string
  ): Promise<ArxivPaper[]> {
    try {
      // Build search query
      let searchQuery = `all:${query}`
      if (category) {
        searchQuery = `${searchQuery} AND cat:${category}`
      }

      const params = new URLSearchParams({
        search_query: searchQuery,
        start: '0',
        max_results: maxResults.toString(),
        sortBy: 'relevance',
        sortOrder: 'descending'
      })

      const response = await fetch(`${this.baseUrl}?${params}`).catch(err => {
        console.error('Network error fetching from ArXiv:', err);
        throw new Error('Network error: Failed to connect to ArXiv API');
      });
      const xmlText = await response.text().catch(err => {
        console.error('Error reading response text:', err);
        throw new Error('Failed to read response from ArXiv API');
      });
      
      return this.parseArxivResponse(xmlText)
    } catch (error) {
      console.error('ArXiv API error:', error)
      throw new Error('Failed to fetch papers from arXiv')
    }
  }

  /**
   * Get paper by arXiv ID
   * @param arxivId - arXiv ID (e.g., "2301.00001")
   */
  async getPaperById(arxivId: string): Promise<ArxivPaper | null> {
    try {
      const params = new URLSearchParams({
        id_list: arxivId
      })

      const response = await fetch(`${this.baseUrl}?${params}`).catch(err => {
        console.error('Network error fetching ArXiv paper by ID:', err);
        throw new Error('Network error: Failed to connect to ArXiv API');
      });
      const xmlText = await response.text().catch(err => {
        console.error('Error reading response text:', err);
        throw new Error('Failed to read response from ArXiv API');
      });
      
      const papers = this.parseArxivResponse(xmlText)
      return papers[0] || null
    } catch (error) {
      console.error('ArXiv API error:', error)
      return null
    }
  }

  /**
   * Search papers by category
   * @param category - arXiv category (e.g., "cs.AI", "math.PR")
   * @param maxResults - Maximum number of results
   */
  async getPapersByCategory(
    category: string,
    maxResults: number = 10
  ): Promise<ArxivPaper[]> {
    try {
      const params = new URLSearchParams({
        search_query: `cat:${category}`,
        start: '0',
        max_results: maxResults.toString(),
        sortBy: 'submittedDate',
        sortOrder: 'descending'
      })

      const response = await fetch(`${this.baseUrl}?${params}`).catch(err => {
        console.error('Network error fetching ArXiv papers by category:', err);
        throw new Error('Network error: Failed to connect to ArXiv API');
      });
      const xmlText = await response.text().catch(err => {
        console.error('Error reading response text:', err);
        throw new Error('Failed to read response from ArXiv API');
      });
      
      return this.parseArxivResponse(xmlText)
    } catch (error) {
      console.error('ArXiv API error:', error)
      throw new Error('Failed to fetch papers by category')
    }
  }

  /**
   * Parse arXiv XML response
   */
  private parseArxivResponse(xmlText: string): ArxivPaper[] {
    const papers: ArxivPaper[] = []
    
    // Simple XML parsing without external dependencies
    const entries = xmlText.match(/<entry>([\s\S]*?)<\/entry>/g) || []
    
    for (const entry of entries) {
      const id = this.extractXmlValue(entry, 'id')
      const title = this.extractXmlValue(entry, 'title').replace(/\s+/g, ' ').trim()
      const summary = this.extractXmlValue(entry, 'summary').replace(/\s+/g, ' ').trim()
      const published = this.extractXmlValue(entry, 'published')
      const updated = this.extractXmlValue(entry, 'updated')
      
      // Extract authors
      const authorMatches = entry.match(/<author>\s*<name>(.*?)<\/name>/g) || []
      const authors = authorMatches.map(match => 
        this.extractXmlValue(match, 'name')
      )
      
      // Extract category
      const categoryMatch = entry.match(/<arxiv:primary_category[^>]*term="([^"]*)"/)
      const category = categoryMatch ? categoryMatch[1] : ''
      
      // Extract PDF URL
      const pdfMatch = entry.match(/<link[^>]*title="pdf"[^>]*href="([^"]*)"/)
      const pdfUrl = pdfMatch ? pdfMatch[1] : id.replace('http://arxiv.org/abs/', 'https://arxiv.org/pdf/') + '.pdf'
      
      papers.push({
        id: id.split('/').pop() || id,
        title,
        authors,
        summary,
        published,
        updated,
        category,
        pdfUrl,
        abstractUrl: id
      })
    }
    
    return papers
  }

  /**
   * Extract value from XML tag
   */
  private extractXmlValue(xml: string, tag: string): string {
    const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`)
    const match = xml.match(regex)
    return match ? match[1].trim() : ''
  }

  /**
   * Format paper for display
   */
  formatPaperForDisplay(paper: ArxivPaper): string {
    return `
**${paper.title}**
Authors: ${paper.authors.join(', ')}
Category: ${paper.category}
Published: ${new Date(paper.published).toLocaleDateString('ko-KR')}

**Abstract:**
${paper.summary}

**Links:**
- [Abstract](${paper.abstractUrl})
- [PDF](${paper.pdfUrl})
    `.trim()
  }

  /**
   * Get Korean summary of paper using AI
   */
  async getKoreanSummary(paper: ArxivPaper, aiCallback: (text: string) => Promise<string>): Promise<string> {
    const prompt = `
다음 학술 논문을 한국 학생들이 이해하기 쉽게 한국어로 요약해주세요:

제목: ${paper.title}
저자: ${paper.authors.join(', ')}
초록: ${paper.summary}

다음 형식으로 요약해주세요:
1. 핵심 주제 (1-2문장)
2. 주요 연구 내용 (3-4문장)
3. 연구의 중요성 (1-2문장)
4. 학생들이 알아야 할 핵심 개념 (불릿 포인트 3-5개)
    `.trim()

    return await aiCallback(prompt)
  }
}

// Export singleton instance
export const arxivAPI = new ArxivAPI()

// Common arXiv categories for students
export const ARXIV_CATEGORIES = {
  // Computer Science
  'cs.AI': '인공지능',
  'cs.LG': '기계학습',
  'cs.CV': '컴퓨터 비전',
  'cs.CL': '자연어 처리',
  'cs.RO': '로봇공학',
  
  // Physics
  'physics.class-ph': '고전 물리학',
  'physics.quant-ph': '양자 물리학',
  'physics.atom-ph': '원자 물리학',
  
  // Mathematics
  'math.PR': '확률론',
  'math.ST': '통계학',
  'math.CO': '조합론',
  
  // Biology
  'q-bio.BM': '생물분자',
  'q-bio.GN': '유전체학',
  'q-bio.NC': '신경과학',
}