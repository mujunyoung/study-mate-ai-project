import { arxivAPI } from './arxiv-api'
import { pubmedAPI } from './pubmed-api'

export async function detectAcademicQuery(text: string): Promise<{
  isAcademic: boolean
  source?: 'arxiv' | 'pubmed' | 'all'
  query?: string
}> {
  const lowerText = text.toLowerCase()
  
  // Academic query patterns
  const patterns = {
    arxiv: [
      /(?:arxiv|아카이브).*(검색|찾|논문)/,
      /(?:물리|수학|컴퓨터|cs|ml|ai|기계학습|인공지능).*(논문|연구|paper)/,
      /quantum|양자|machine learning|딥러닝/
    ],
    pubmed: [
      /(?:pubmed|펍메드).*(검색|찾|논문)/,
      /(?:의학|의료|질병|치료|약물|바이오).*(논문|연구|paper)/,
      /covid|코로나|cancer|암|diabetes|당뇨/
    ],
    general: [
      /학술.*(?:검색|자료|논문)/,
      /(?:논문|paper|연구).*(?:검색|찾|알려|요약)/,
      /최신.*(?:연구|논문)/
    ]
  }
  
  // Check for specific sources
  for (const pattern of patterns.arxiv) {
    if (pattern.test(lowerText)) {
      // Extract search query
      const queryMatch = text.match(/["']([^"']+)["']/) || 
                        text.match(/(?:about|관한|대한)\s+(.+?)(?:\s+논문|\s+연구|$)/i)
      return {
        isAcademic: true,
        source: 'arxiv',
        query: queryMatch?.[1] || text
      }
    }
  }
  
  for (const pattern of patterns.pubmed) {
    if (pattern.test(lowerText)) {
      const queryMatch = text.match(/["']([^"']+)["']/) || 
                        text.match(/(?:about|관한|대한)\s+(.+?)(?:\s+논문|\s+연구|$)/i)
      return {
        isAcademic: true,
        source: 'pubmed',
        query: queryMatch?.[1] || text
      }
    }
  }
  
  for (const pattern of patterns.general) {
    if (pattern.test(lowerText)) {
      const queryMatch = text.match(/["']([^"']+)["']/) || 
                        text.match(/(?:about|관한|대한)\s+(.+?)(?:\s+논문|\s+연구|$)/i)
      return {
        isAcademic: true,
        source: 'all',
        query: queryMatch?.[1] || text
      }
    }
  }
  
  return { isAcademic: false }
}

export async function searchAcademicPapers(
  query: string,
  source: 'arxiv' | 'pubmed' | 'all' = 'all'
): Promise<string> {
  const results: string[] = []
  
  try {
    // Search arXiv
    if (source === 'arxiv' || source === 'all') {
      const papers = await arxivAPI.searchPapers(query, 5)
      if (papers.length > 0) {
        results.push('## 📚 arXiv 검색 결과\n')
        papers.forEach((paper, idx) => {
          results.push(`
**${idx + 1}. ${paper.title}**
- 저자: ${paper.authors.slice(0, 3).join(', ')}${paper.authors.length > 3 ? ' 외' : ''}
- 발행일: ${new Date(paper.published).toLocaleDateString('ko-KR')}
- 카테고리: ${paper.category}
- [논문 보기](${paper.abstractUrl}) | [PDF](${paper.pdfUrl})

요약: ${paper.summary.substring(0, 200)}...
`)
        })
      }
    }
    
    // Search PubMed
    if (source === 'pubmed' || source === 'all') {
      const articles = await pubmedAPI.searchArticles(query, 5)
      if (articles.length > 0) {
        results.push('\n## 🏥 PubMed 검색 결과\n')
        articles.forEach((article, idx) => {
          results.push(`
**${idx + 1}. ${article.title}**
- 저자: ${article.authors.slice(0, 3).join(', ')}${article.authors.length > 3 ? ' 외' : ''}
- 저널: ${article.journal}
- 발행일: ${new Date(article.publicationDate).toLocaleDateString('ko-KR')}
- [PubMed 링크](${article.pubmedUrl})

초록: ${article.abstract.substring(0, 200)}...
`)
        })
      }
    }
    
    if (results.length === 0) {
      return '검색 결과가 없습니다. 다른 검색어를 시도해보세요.'
    }
    
    return results.join('\n') + '\n\n💡 **팁**: 논문 제목을 클릭하면 전체 내용을 볼 수 있고, "한국어로 요약해줘"라고 요청하면 AI가 쉽게 설명해드립니다.'
    
  } catch (error) {
    console.error('Academic search error:', error)
    return '학술 검색 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
  }
}

export function formatAcademicResponse(searchResults: string, userQuery: string): string {
  return `
${userQuery}에 대한 학술 자료를 검색했습니다.

${searchResults}

**다음 단계:**
1. 관심있는 논문의 링크를 클릭하여 전문을 확인하세요
2. 특정 논문에 대해 "1번 논문을 한국어로 요약해줘"라고 요청하세요
3. 더 구체적인 검색을 원하시면 검색어를 수정해주세요

**추가 검색 옵션:**
- arXiv만 검색: "arXiv에서 [검색어] 검색해줘"
- PubMed만 검색: "PubMed에서 [검색어] 검색해줘"
- 최신 논문: "최근 1개월 이내 [주제] 논문 찾아줘"
`.trim()
}