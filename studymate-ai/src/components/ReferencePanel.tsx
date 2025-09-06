'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { GradeLevel } from '@/lib/llm/ollama-client';
import sourceManager, { ReferenceSource, SearchResult } from '@/lib/references/sourceManager';
import citationFormatter, { CitationStyle, CitationType, Citation } from '@/lib/references/citationFormatter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Search,
  BookOpen,
  GraduationCap,
  School,
  Copy,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  FileText,
  Database,
  Newspaper,
  BookMarked,
  Lock,
  Unlock,
  RefreshCw,
  Info,
  Quote,
  ListOrdered,
  ChevronDown,
  ChevronRight,
  Shield
} from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface ReferencePanelProps {
  currentGrade: GradeLevel;
  onCitationInsert?: (citation: string) => void;
  onReferencesUpdate?: (references: Citation[]) => void;
  initialQuery?: string;
  showPlagiarismCheck?: boolean;
}

interface PlagiarismResult {
  similarity: number;
  sources: Array<{
    source: string;
    similarity: number;
    matchedText: string;
  }>;
  status: 'safe' | 'warning' | 'danger';
}

export function ReferencePanel({
  currentGrade,
  onCitationInsert,
  onReferencesUpdate,
  initialQuery = '',
  showPlagiarismCheck = true
}: ReferencePanelProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedSource, setSelectedSource] = useState<SearchResult | null>(null);
  const [citations, setCitations] = useState<Citation[]>([]);
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('simple');
  const [citationType, setCitationType] = useState<CitationType>('inline');
  const [sources, setSources] = useState<ReferenceSource[]>([]);
  const [showCitationDialog, setShowCitationDialog] = useState(false);
  const [plagiarismResult, setPlagiarismResult] = useState<PlagiarismResult | null>(null);
  const [isCheckingPlagiarism, setIsCheckingPlagiarism] = useState(false);
  const [expandedSources, setExpandedSources] = useState<Set<string>>(new Set());

  useEffect(() => {
    // 학년별 자료 소스 로드
    const gradeSources = sourceManager.getSourcesByGrade(currentGrade);
    setSources(gradeSources);

    // 학년별 기본 인용 스타일 설정
    const recommendations = citationFormatter.getStyleRecommendations(currentGrade);
    setCitationStyle(recommendations.recommended);
  }, [currentGrade]);

  useEffect(() => {
    if (onReferencesUpdate) {
      onReferencesUpdate(citations);
    }
  }, [citations, onReferencesUpdate]);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const results = await sourceManager.searchReferences(
        searchQuery,
        currentGrade,
        { limit: 20 }
      );
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, currentGrade]);

  const handleAddCitation = useCallback((result: SearchResult) => {
    const citation = citationFormatter.addCitation(result, currentGrade, {
      style: citationStyle,
      type: citationType
    });
    setCitations(prev => [...prev, citation]);
    setSelectedSource(result);
    setShowCitationDialog(true);
  }, [currentGrade, citationStyle, citationType]);

  const handleRemoveCitation = useCallback((citationId: string) => {
    citationFormatter.removeCitation(citationId);
    setCitations(prev => prev.filter(c => c.id !== citationId));
  }, []);

  const handleCopyInlineCitation = useCallback((citation: Citation) => {
    const text = citation.inlineText || citation.formattedText;
    navigator.clipboard.writeText(text);
    if (onCitationInsert) {
      onCitationInsert(text);
    }
  }, [onCitationInsert]);

  const handleCopyBibliography = useCallback(() => {
    const bibliography = citationFormatter.generateBibliography(citationStyle);
    navigator.clipboard.writeText(bibliography);
  }, [citationStyle]);

  const handlePlagiarismCheck = useCallback(async (text: string) => {
    setIsCheckingPlagiarism(true);
    
    // 표절 검사 시뮬레이션 (실제로는 API 호출)
    setTimeout(() => {
      const similarity = Math.random() * 100;
      const result: PlagiarismResult = {
        similarity: similarity,
        sources: [
          {
            source: '네이버 지식백과',
            similarity: Math.random() * 30,
            matchedText: text.substring(0, 50) + '...'
          },
          {
            source: '위키백과',
            similarity: Math.random() * 20,
            matchedText: text.substring(50, 100) + '...'
          }
        ],
        status: similarity < 30 ? 'safe' : similarity < 60 ? 'warning' : 'danger'
      };
      setPlagiarismResult(result);
      setIsCheckingPlagiarism(false);
    }, 2000);
  }, []);

  const toggleSourceExpansion = useCallback((sourceId: string) => {
    setExpandedSources(prev => {
      const next = new Set(prev);
      if (next.has(sourceId)) {
        next.delete(sourceId);
      } else {
        next.add(sourceId);
      }
      return next;
    });
  }, []);

  const getSourceIcon = (type: ReferenceSource['type']) => {
    switch (type) {
      case 'textbook': return <BookOpen className="w-4 h-4" />;
      case 'educational': return <School className="w-4 h-4" />;
      case 'news': return <Newspaper className="w-4 h-4" />;
      case 'academic': return <GraduationCap className="w-4 h-4" />;
      case 'database': return <Database className="w-4 h-4" />;
      case 'journal': return <BookMarked className="w-4 h-4" />;
      case 'exam': return <FileText className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getAccessIcon = (level: ReferenceSource['accessLevel']) => {
    switch (level) {
      case 'free': return <Unlock className="w-3 h-3 text-green-500" />;
      case 'subscription': return <Lock className="w-3 h-3 text-yellow-500" />;
      case 'institutional': return <Lock className="w-3 h-3 text-red-500" />;
      default: return null;
    }
  };

  return (
    <TooltipProvider>
      <div className="h-full flex flex-col space-y-4">
        {/* 검색 바 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Search className="w-5 h-5" />
              참고자료 검색
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder={`${currentGrade === 'middle' ? '중학생' : currentGrade === 'high' ? '고등학생' : '대학생'} 수준의 자료 검색...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button onClick={handleSearch} disabled={isSearching}>
                {isSearching ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 탭 컨텐츠 */}
        <Tabs defaultValue="sources" className="flex-1">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="sources">자료원</TabsTrigger>
            <TabsTrigger value="results">검색결과</TabsTrigger>
            <TabsTrigger value="citations">인용</TabsTrigger>
            {showPlagiarismCheck && (
              <TabsTrigger value="plagiarism">표절검사</TabsTrigger>
            )}
          </TabsList>

          {/* 자료원 탭 */}
          <TabsContent value="sources" className="h-full">
            <ScrollArea className="h-[400px]">
              <div className="space-y-2">
                {sources.map(source => (
                  <Collapsible
                    key={source.id}
                    open={expandedSources.has(source.id)}
                    onOpenChange={() => toggleSourceExpansion(source.id)}
                  >
                    <CollapsibleTrigger asChild>
                      <Card className="cursor-pointer hover:shadow-md transition-shadow">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getSourceIcon(source.type)}
                              <span>{source.nameKo}</span>
                              {getAccessIcon(source.accessLevel)}
                            </div>
                            {expandedSources.has(source.id) ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </CardTitle>
                        </CardHeader>
                      </Card>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <Card className="mt-1 border-l-4 border-primary">
                        <CardContent className="pt-4 space-y-2">
                          <p className="text-sm text-muted-foreground">
                            {source.description}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            <Badge variant="outline" className="text-xs">
                              {source.type === 'textbook' && '교과서'}
                              {source.type === 'educational' && '교육자료'}
                              {source.type === 'news' && '뉴스'}
                              {source.type === 'academic' && '학술자료'}
                              {source.type === 'database' && '데이터베이스'}
                              {source.type === 'journal' && '학술지'}
                              {source.type === 'exam' && '시험자료'}
                            </Badge>
                            <Badge 
                              variant={source.credibility === 'verified' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {source.credibility === 'verified' && '검증됨'}
                              {source.credibility === 'high' && '높음'}
                              {source.credibility === 'medium' && '보통'}
                              {source.credibility === 'low' && '낮음'}
                            </Badge>
                            {source.subject?.map(subj => (
                              <Badge key={subj} variant="outline" className="text-xs">
                                {subj}
                              </Badge>
                            ))}
                          </div>
                          {source.url && (
                            <Button
                              variant="link"
                              size="sm"
                              className="p-0 h-auto"
                              onClick={() => window.open(source.url, '_blank')}
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              웹사이트 방문
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* 검색결과 탭 */}
          <TabsContent value="results" className="h-full">
            <ScrollArea className="h-[400px]">
              {searchResults.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  검색 결과가 없습니다. 검색어를 입력하세요.
                </div>
              ) : (
                <div className="space-y-2">
                  {searchResults.map((result, idx) => (
                    <Card key={idx} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">
                          {result.title}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {result.authors.join(', ')} ({result.year})
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-muted-foreground mb-2">
                          {result.abstract}
                        </p>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">
                            {result.source.nameKo}
                          </Badge>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleAddCitation(result)}
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            인용 추가
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          {/* 인용 탭 */}
          <TabsContent value="citations" className="h-full space-y-4">
            <div className="flex gap-2">
              <Select value={citationStyle} onValueChange={(value) => setCitationStyle(value as CitationStyle)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="simple">간단</SelectItem>
                  {currentGrade !== 'middle' && (
                    <>
                      <SelectItem value="APA">APA</SelectItem>
                      <SelectItem value="MLA">MLA</SelectItem>
                    </>
                  )}
                  {currentGrade === 'university' && (
                    <>
                      <SelectItem value="Chicago">Chicago</SelectItem>
                      <SelectItem value="IEEE">IEEE</SelectItem>
                      <SelectItem value="Vancouver">Vancouver</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
              <Select value={citationType} onValueChange={(value) => setCitationType(value as CitationType)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inline">본문</SelectItem>
                  <SelectItem value="footnote">각주</SelectItem>
                  <SelectItem value="endnote">미주</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyBibliography}
                disabled={citations.length === 0}
              >
                <Copy className="w-4 h-4 mr-1" />
                참고문헌 복사
              </Button>
            </div>

            <ScrollArea className="h-[350px]">
              {citations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  추가된 인용이 없습니다.
                </div>
              ) : (
                <div className="space-y-2">
                  {citations.map(citation => (
                    <Card key={citation.id}>
                      <CardContent className="pt-4">
                        <div className="space-y-2">
                          <div className="text-sm font-mono bg-muted p-2 rounded">
                            {citation.formattedText}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCopyInlineCitation(citation)}
                            >
                              <Copy className="w-3 h-3 mr-1" />
                              본문 복사
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveCitation(citation.id)}
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              삭제
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          {/* 표절검사 탭 */}
          {showPlagiarismCheck && (
            <TabsContent value="plagiarism" className="h-full space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    표절 검사
                  </CardTitle>
                  <CardDescription>
                    텍스트의 독창성을 확인하고 인용이 필요한 부분을 찾습니다.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={() => handlePlagiarismCheck('샘플 텍스트')}
                    disabled={isCheckingPlagiarism}
                    className="w-full"
                  >
                    {isCheckingPlagiarism ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        검사 중...
                      </>
                    ) : (
                      <>
                        <Shield className="w-4 h-4 mr-2" />
                        표절 검사 시작
                      </>
                    )}
                  </Button>

                  {plagiarismResult && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">유사도</span>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={plagiarismResult.similarity}
                            className={`w-32 ${
                              plagiarismResult.status === 'safe' ? 'bg-green-100' :
                              plagiarismResult.status === 'warning' ? 'bg-yellow-100' :
                              'bg-red-100'
                            }`}
                          />
                          <span className="text-sm font-bold">
                            {plagiarismResult.similarity.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      <Alert variant={
                        plagiarismResult.status === 'safe' ? 'default' :
                        plagiarismResult.status === 'warning' ? 'default' :
                        'destructive'
                      }>
                        {plagiarismResult.status === 'safe' && (
                          <CheckCircle className="h-4 w-4" />
                        )}
                        {plagiarismResult.status === 'warning' && (
                          <AlertCircle className="h-4 w-4" />
                        )}
                        {plagiarismResult.status === 'danger' && (
                          <AlertCircle className="h-4 w-4" />
                        )}
                        <AlertTitle>
                          {plagiarismResult.status === 'safe' && '안전'}
                          {plagiarismResult.status === 'warning' && '주의'}
                          {plagiarismResult.status === 'danger' && '위험'}
                        </AlertTitle>
                        <AlertDescription>
                          {plagiarismResult.status === 'safe' && '독창적인 내용입니다.'}
                          {plagiarismResult.status === 'warning' && '일부 인용이 필요할 수 있습니다.'}
                          {plagiarismResult.status === 'danger' && '인용 표시가 반드시 필요합니다.'}
                        </AlertDescription>
                      </Alert>

                      {plagiarismResult.sources.length > 0 && (
                        <div className="space-y-2">
                          <Label className="text-sm">유사 출처</Label>
                          {plagiarismResult.sources.map((source, idx) => (
                            <Card key={idx}>
                              <CardContent className="pt-4">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-medium">{source.source}</span>
                                  <Badge variant="outline">
                                    {source.similarity.toFixed(1)}%
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {source.matchedText}
                                </p>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>

        {/* 인용 추가 다이얼로그 */}
        <Dialog open={showCitationDialog} onOpenChange={setShowCitationDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>인용이 추가되었습니다</DialogTitle>
              <DialogDescription>
                아래 형식으로 문서에 인용을 추가할 수 있습니다.
              </DialogDescription>
            </DialogHeader>
            {selectedSource && (
              <div className="space-y-4">
                <div>
                  <Label className="text-sm">본문 인용</Label>
                  <div className="mt-1 p-2 bg-muted rounded text-sm font-mono">
                    {citations[citations.length - 1]?.inlineText}
                  </div>
                </div>
                <div>
                  <Label className="text-sm">참고문헌</Label>
                  <div className="mt-1 p-2 bg-muted rounded text-sm">
                    {citations[citations.length - 1]?.bibliographyText}
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  if (citations.length > 0) {
                    handleCopyInlineCitation(citations[citations.length - 1]);
                  }
                }}
              >
                <Copy className="w-4 h-4 mr-2" />
                복사
              </Button>
              <Button onClick={() => setShowCitationDialog(false)}>
                확인
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

export default ReferencePanel;