interface PubMedArticle {
  id: string
  title: string
  authors: string[]
  abstract: string
  publicationDate: string
  journal: string
  doi?: string
  pmcId?: string
  keywords: string[]
  pubmedUrl: string
}

export class PubMedAPI {
  private searchUrl = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi'
  private fetchUrl = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi'
  private summaryUrl = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi'
  
  /**
   * Search PubMed articles
   * @param query - Search query (e.g., "COVID-19", "cancer treatment")
   * @param maxResults - Maximum number of results (default: 10)
   */
  async searchArticles(
    query: string,
    maxResults: number = 10
  ): Promise<PubMedArticle[]> {
    try {
      // Step 1: Search for article IDs
      const searchParams = new URLSearchParams({
        db: 'pubmed',
        term: query,
        retmax: maxResults.toString(),
        retmode: 'json',
        sort: 'relevance'
      })

      const searchResponse = await fetch(`${this.searchUrl}?${searchParams}`)
      const searchData = await searchResponse.json()
      
      const ids = searchData.esearchresult?.idlist || []
      
      if (ids.length === 0) {
        return []
      }

      // Step 2: Fetch article details
      return await this.fetchArticleDetails(ids)
    } catch (error) {
      console.error('PubMed API error:', error)
      throw new Error('Failed to search PubMed articles')
    }
  }

  /**
   * Get article by PubMed ID
   * @param pmid - PubMed ID
   */
  async getArticleById(pmid: string): Promise<PubMedArticle | null> {
    try {
      const articles = await this.fetchArticleDetails([pmid])
      return articles[0] || null
    } catch (error) {
      console.error('PubMed API error:', error)
      return null
    }
  }

  /**
   * Search recent articles by topic
   * @param topic - Medical topic
   * @param days - Number of days to look back (default: 30)
   */
  async getRecentArticles(
    topic: string,
    days: number = 30
  ): Promise<PubMedArticle[]> {
    const dateFilter = `${days}[EDAT]`
    const query = `${topic} AND ${dateFilter}`
    
    return this.searchArticles(query, 20)
  }

  /**
   * Fetch article details by IDs
   */
  private async fetchArticleDetails(ids: string[]): Promise<PubMedArticle[]> {
    try {
      const fetchParams = new URLSearchParams({
        db: 'pubmed',
        id: ids.join(','),
        retmode: 'xml'
      })

      const fetchResponse = await fetch(`${this.fetchUrl}?${fetchParams}`)
      const xmlText = await fetchResponse.text()
      
      return this.parsePubMedResponse(xmlText)
    } catch (error) {
      console.error('Error fetching article details:', error)
      return []
    }
  }

  /**
   * Parse PubMed XML response
   */
  private parsePubMedResponse(xmlText: string): PubMedArticle[] {
    const articles: PubMedArticle[] = []
    
    // Extract articles from XML
    const articleMatches = xmlText.match(/<PubmedArticle>([\s\S]*?)<\/PubmedArticle>/g) || []
    
    for (const articleXml of articleMatches) {
      // Extract PMID
      const pmidMatch = articleXml.match(/<PMID[^>]*>(\d+)<\/PMID>/)
      const id = pmidMatch ? pmidMatch[1] : ''
      
      // Extract title
      const titleMatch = articleXml.match(/<ArticleTitle>([^<]*)<\/ArticleTitle>/)
      const title = titleMatch ? titleMatch[1] : ''
      
      // Extract abstract
      const abstractMatch = articleXml.match(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/)
      const abstract = abstractMatch ? 
        abstractMatch[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() : ''
      
      // Extract authors
      const authorMatches = articleXml.match(/<Author[^>]*>([\s\S]*?)<\/Author>/g) || []
      const authors = authorMatches.map(authorXml => {
        const lastNameMatch = authorXml.match(/<LastName>([^<]*)<\/LastName>/)
        const foreNameMatch = authorXml.match(/<ForeName>([^<]*)<\/ForeName>/)
        const lastName = lastNameMatch ? lastNameMatch[1] : ''
        const foreName = foreNameMatch ? foreNameMatch[1] : ''
        return `${foreName} ${lastName}`.trim()
      }).filter(name => name)
      
      // Extract journal
      const journalMatch = articleXml.match(/<Title>([^<]*)<\/Title>/)
      const journal = journalMatch ? journalMatch[1] : ''
      
      // Extract publication date
      const yearMatch = articleXml.match(/<Year>(\d{4})<\/Year>/)
      const monthMatch = articleXml.match(/<Month>([^<]*)<\/Month>/)
      const dayMatch = articleXml.match(/<Day>(\d+)<\/Day>/)
      const year = yearMatch ? yearMatch[1] : ''
      const month = monthMatch ? monthMatch[1] : '01'
      const day = dayMatch ? dayMatch[1] : '01'
      const publicationDate = `${year}-${month}-${day}`
      
      // Extract DOI
      const doiMatch = articleXml.match(/<ArticleId IdType="doi">([^<]*)<\/ArticleId>/)
      const doi = doiMatch ? doiMatch[1] : undefined
      
      // Extract PMC ID
      const pmcMatch = articleXml.match(/<ArticleId IdType="pmc">([^<]*)<\/ArticleId>/)
      const pmcId = pmcMatch ? pmcMatch[1] : undefined
      
      // Extract keywords
      const keywordMatches = articleXml.match(/<Keyword[^>]*>([^<]*)<\/Keyword>/g) || []
      const keywords = keywordMatches.map(match => {
        const keywordMatch = match.match(/>([^<]*)/)
        return keywordMatch ? keywordMatch[1] : ''
      }).filter(k => k)
      
      articles.push({
        id,
        title,
        authors,
        abstract,
        publicationDate,
        journal,
        doi,
        pmcId,
        keywords,
        pubmedUrl: `https://pubmed.ncbi.nlm.nih.gov/${id}/`
      })
    }
    
    return articles
  }

  /**
   * Format article for display
   */
  formatArticleForDisplay(article: PubMedArticle): string {
    return `
**${article.title}**
Authors: ${article.authors.slice(0, 3).join(', ')}${article.authors.length > 3 ? ', et al.' : ''}
Journal: ${article.journal}
Published: ${new Date(article.publicationDate).toLocaleDateString('ko-KR')}
${article.doi ? `DOI: ${article.doi}` : ''}

**Abstract:**
${article.abstract || 'No abstract available'}

**Keywords:** ${article.keywords.join(', ') || 'None'}

**Links:**
- [PubMed](${article.pubmedUrl})
${article.pmcId ? `- [Free Full Text](https://www.ncbi.nlm.nih.gov/pmc/articles/${article.pmcId}/)` : ''}
    `.trim()
  }

  /**
   * Get Korean summary of article using AI
   */
  async getKoreanSummary(article: PubMedArticle, aiCallback: (text: string) => Promise<string>): Promise<string> {
    const prompt = `
다음 의학 논문을 한국 학생들이 이해하기 쉽게 한국어로 요약해주세요:

제목: ${article.title}
저자: ${article.authors.slice(0, 3).join(', ')}
초록: ${article.abstract}

다음 형식으로 요약해주세요:
1. 연구 주제 (1-2문장)
2. 연구 방법 (2-3문장)
3. 주요 발견 (2-3문장)
4. 의학적 중요성 (1-2문장)
5. 핵심 의학 용어 설명 (3-5개)
    `.trim()

    return await aiCallback(prompt)
  }
}

// Export singleton instance
export const pubmedAPI = new PubMedAPI()

// Common medical topics for students
export const MEDICAL_TOPICS = {
  'cancer': '암',
  'diabetes': '당뇨병',
  'COVID-19': '코로나19',
  'heart disease': '심장병',
  'mental health': '정신건강',
  'neuroscience': '신경과학',
  'genetics': '유전학',
  'immunology': '면역학',
  'infectious diseases': '감염병',
  'pediatrics': '소아과학'
}