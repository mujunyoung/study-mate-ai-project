'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Search, FileText, Calendar, User, ExternalLink, Loader2 } from 'lucide-react'
import { KoreanSearchEngine } from '@/lib/api/korean-search'

export function SearchPanel() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const searchEngine = new KoreanSearchEngine()

  const handleSearch = async () => {
    if (!query.trim()) return

    setLoading(true)
    try {
      const searchResults = await searchEngine.searchKoreanPapers(query, {
        limit: 20
      })
      setResults(searchResults)
    } catch (error) {
      console.error('Search error:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="h-full p-4 flex flex-col">
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-3">한국 학술자료 검색</h3>
        <div className="flex gap-2">
          <Input
            placeholder="검색어를 입력하세요..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          RISS, DBpia, KISS 등 한국 학술 DB 우선 검색
        </p>
      </div>

      <ScrollArea className="flex-1">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : results.length > 0 ? (
          <div className="space-y-3">
            {results.map((result, index) => (
              <Card key={index} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm line-clamp-2 hover:text-primary">
                    {result.title}
                  </h4>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {result.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {result.year}
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {result.source}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {result.abstract}
                  </p>
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    자료 보기
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </Card>
            ))}
          </div>
        ) : query && !loading ? (
          <div className="text-center text-muted-foreground py-8">
            <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>검색 결과가 없습니다</p>
            <p className="text-xs mt-1">다른 검색어를 시도해보세요</p>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>한국 학술자료를 검색해보세요</p>
            <p className="text-xs mt-2">
              RISS, DBpia, KISS 등의 한국 학술 DB를
              <br />
              우선적으로 검색합니다
            </p>
          </div>
        )}
      </ScrollArea>
    </Card>
  )
}