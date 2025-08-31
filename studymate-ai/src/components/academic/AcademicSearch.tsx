'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Search, BookOpen, FileText, ExternalLink, Loader2, Brain, Heart } from 'lucide-react'
import { arxivAPI, ARXIV_CATEGORIES } from '@/lib/academic/arxiv-api'
import { pubmedAPI, MEDICAL_TOPICS } from '@/lib/academic/pubmed-api'
import { AIModelManager } from '@/lib/api/ai-models'

interface SearchResult {
  id: string
  title: string
  authors: string[]
  summary: string
  date: string
  source: 'arxiv' | 'pubmed'
  url: string
  pdfUrl?: string
  category?: string
}

export function AcademicSearch() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchSource, setSearchSource] = useState<'all' | 'arxiv' | 'pubmed'>('all')
  const [arxivCategory, setArxivCategory] = useState<string>('')
  const [isSearching, setIsSearching] = useState(false)
  const [results, setResults] = useState<SearchResult[]>([])
  const [selectedPaper, setSelectedPaper] = useState<SearchResult | null>(null)
  const [isTranslating, setIsTranslating] = useState(false)
  const [translatedSummary, setTranslatedSummary] = useState<string>('')

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    
    setIsSearching(true)
    setResults([])
    
    try {
      const searchResults: SearchResult[] = []
      
      // Search arXiv
      if (searchSource === 'all' || searchSource === 'arxiv') {
        const arxivPapers = await arxivAPI.searchPapers(
          searchQuery, 
          10, 
          arxivCategory || undefined
        )
        
        searchResults.push(...arxivPapers.map(paper => ({
          id: paper.id,
          title: paper.title,
          authors: paper.authors,
          summary: paper.summary,
          date: paper.published,
          source: 'arxiv' as const,
          url: paper.abstractUrl,
          pdfUrl: paper.pdfUrl,
          category: paper.category
        })))
      }
      
      // Search PubMed
      if (searchSource === 'all' || searchSource === 'pubmed') {
        const pubmedArticles = await pubmedAPI.searchArticles(searchQuery, 10)
        
        searchResults.push(...pubmedArticles.map(article => ({
          id: article.id,
          title: article.title,
          authors: article.authors,
          summary: article.abstract,
          date: article.publicationDate,
          source: 'pubmed' as const,
          url: article.pubmedUrl,
          category: article.keywords[0]
        })))
      }
      
      // Sort by date (newest first)
      searchResults.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      
      setResults(searchResults)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleTranslate = async (paper: SearchResult) => {
    setSelectedPaper(paper)
    setIsTranslating(true)
    setTranslatedSummary('')
    
    try {
      const aiManager = new AIModelManager('claude', 'high')
      
      const prompt = `
다음 학술 논문을 한국 학생들이 이해하기 쉽게 한국어로 요약해주세요:

제목: ${paper.title}
저자: ${paper.authors.slice(0, 3).join(', ')}
초록: ${paper.summary}

다음 형식으로 요약해주세요:
1. 🎯 핵심 주제 (1-2문장)
2. 📚 주요 연구 내용 (3-4문장)
3. 💡 연구의 중요성 (1-2문장)
4. 📝 핵심 개념 설명:
   - 중요 용어와 그 의미를 쉽게 설명
5. 🔗 학생들이 추가로 공부하면 좋을 내용
      `.trim()
      
      const response = await aiManager.sendMessage(
        [{
          id: '1',
          conversation_id: '',
          role: 'user',
          content: prompt,
          created_at: new Date().toISOString()
        }],
        {
          stream: false,
          userId: 'academic-search'
        }
      )
      
      if (response) {
        setTranslatedSummary(response)
      }
    } catch (error) {
      console.error('Translation error:', error)
      setTranslatedSummary('번역 중 오류가 발생했습니다.')
    } finally {
      setIsTranslating(false)
    }
  }

  const getSourceIcon = (source: string) => {
    return source === 'arxiv' ? <Brain className="w-4 h-4" /> : <Heart className="w-4 h-4" />
  }

  const getSourceColor = (source: string) => {
    return source === 'arxiv' ? 'bg-blue-500' : 'bg-green-500'
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          학술 자료 검색
        </CardTitle>
        <CardDescription>
          arXiv와 PubMed에서 최신 연구 논문을 검색하고 한국어로 요약받으세요
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Search Controls */}
          <div className="flex gap-2">
            <Input
              placeholder="검색어를 입력하세요 (예: machine learning, COVID-19)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Select value={searchSource} onValueChange={(v: any) => setSearchSource(v)}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="arxiv">arXiv</SelectItem>
                <SelectItem value="pubmed">PubMed</SelectItem>
              </SelectContent>
            </Select>
            {searchSource !== 'pubmed' && (
              <Select value={arxivCategory} onValueChange={setArxivCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="카테고리 (선택)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">전체 카테고리</SelectItem>
                  {Object.entries(ARXIV_CATEGORIES).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button onClick={handleSearch} disabled={isSearching}>
              {isSearching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Quick Search Tags */}
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground">빠른 검색:</span>
            {['machine learning', 'quantum computing', 'COVID-19', 'cancer research', 'climate change'].map(tag => (
              <Badge
                key={tag}
                variant="outline"
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                onClick={() => {
                  setSearchQuery(tag)
                  handleSearch()
                }}
              >
                {tag}
              </Badge>
            ))}
          </div>

          {/* Results */}
          {results.length > 0 && (
            <Tabs defaultValue="list" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="list">검색 결과 ({results.length})</TabsTrigger>
                <TabsTrigger value="summary" disabled={!selectedPaper}>
                  한국어 요약
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="list">
                <ScrollArea className="h-[500px] w-full pr-4">
                  <div className="space-y-4">
                    {results.map((paper) => (
                      <Card key={paper.id} className="p-4">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-sm line-clamp-2">
                              {paper.title}
                            </h3>
                            <Badge className={getSourceColor(paper.source)}>
                              {getSourceIcon(paper.source)}
                              <span className="ml-1">{paper.source}</span>
                            </Badge>
                          </div>
                          
                          <p className="text-xs text-muted-foreground">
                            {paper.authors.slice(0, 3).join(', ')}
                            {paper.authors.length > 3 && ', et al.'}
                          </p>
                          
                          <p className="text-sm line-clamp-3">
                            {paper.summary}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              {new Date(paper.date).toLocaleDateString('ko-KR')}
                            </span>
                            
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleTranslate(paper)}
                              >
                                한국어 요약
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                asChild
                              >
                                <a href={paper.url} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-3 h-3 mr-1" />
                                  원문
                                </a>
                              </Button>
                              {paper.pdfUrl && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  asChild
                                >
                                  <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer">
                                    <FileText className="w-3 h-3 mr-1" />
                                    PDF
                                  </a>
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="summary">
                {selectedPaper && (
                  <div className="space-y-4">
                    <Card className="p-4 bg-muted/50">
                      <h3 className="font-semibold mb-2">{selectedPaper.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedPaper.authors.slice(0, 3).join(', ')}
                        {selectedPaper.authors.length > 3 && ', et al.'}
                      </p>
                    </Card>
                    
                    {isTranslating ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin mr-2" />
                        <span>한국어로 번역 중...</span>
                      </div>
                    ) : translatedSummary ? (
                      <Card className="p-4">
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <div className="whitespace-pre-wrap">{translatedSummary}</div>
                        </div>
                      </Card>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        논문을 선택하고 "한국어 요약" 버튼을 클릭하세요
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
          
          {/* Empty State */}
          {!isSearching && results.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>검색어를 입력하고 학술 자료를 검색해보세요</p>
              <p className="text-sm mt-2">arXiv와 PubMed의 수백만 개 논문에 접근할 수 있습니다</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}