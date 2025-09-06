'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { GradeLevel } from '@/lib/llm/ollama-client';
import gradeChecker, { EvaluationResult, DetailedAnalysis } from '@/lib/evaluation/gradeChecker';
import antiPlagiarism, { AIDetectionResult } from '@/lib/evaluation/antiPlagiarism';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  AlertCircle,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  Info,
  Lightbulb,
  Brain,
  Bot,
  User,
  FileText,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Target,
  AlertTriangle,
  Shield,
  Zap,
  BookOpen,
  MessageSquare,
  BarChart3,
  RefreshCw
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface FeedbackPanelProps {
  text: string;
  targetGrade: GradeLevel;
  onSuggestionApply?: (suggestion: string) => void;
  autoCheck?: boolean;
  showAIDetection?: boolean;
}

interface FeedbackMetrics {
  evaluation: EvaluationResult | null;
  aiDetection: AIDetectionResult | null;
  detailedAnalysis: DetailedAnalysis | null;
  isAnalyzing: boolean;
  lastAnalyzed: Date | null;
}

export function FeedbackPanel({
  text,
  targetGrade,
  onSuggestionApply,
  autoCheck = true,
  showAIDetection = true
}: FeedbackPanelProps) {
  const [metrics, setMetrics] = useState<FeedbackMetrics>({
    evaluation: null,
    aiDetection: null,
    detailedAnalysis: null,
    isAnalyzing: false,
    lastAnalyzed: null
  });
  
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['warnings']));
  const [selectedTab, setSelectedTab] = useState<string>('overview');

  // 분석 수행
  const analyzeText = useCallback(async () => {
    if (!text || text.trim().length < 10) {
      setMetrics(prev => ({
        ...prev,
        evaluation: null,
        aiDetection: null,
        detailedAnalysis: null
      }));
      return;
    }

    setMetrics(prev => ({ ...prev, isAnalyzing: true }));

    try {
      // 평가 수행
      const evaluation = gradeChecker.evaluate(text, targetGrade);
      const detailedAnalysis = gradeChecker.getDetailedAnalysis(text, targetGrade);
      
      // AI 감지 (선택적)
      let aiDetection = null;
      if (showAIDetection) {
        aiDetection = antiPlagiarism.detectAI(text, targetGrade);
      }

      setMetrics({
        evaluation,
        aiDetection,
        detailedAnalysis,
        isAnalyzing: false,
        lastAnalyzed: new Date()
      });
    } catch (error) {
      console.error('Analysis error:', error);
      setMetrics(prev => ({ ...prev, isAnalyzing: false }));
    }
  }, [text, targetGrade, showAIDetection]);

  // 자동 검사
  useEffect(() => {
    if (autoCheck && text) {
      const timer = setTimeout(() => {
        analyzeText();
      }, 500); // 디바운스

      return () => clearTimeout(timer);
    }
  }, [text, targetGrade, autoCheck, analyzeText]);

  // 섹션 확장 토글
  const toggleSection = useCallback((section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  }, []);

  // 점수에 따른 색상 결정
  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  // 점수에 따른 아이콘
  const getScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (score >= 60) return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    return <XCircle className="w-5 h-5 text-red-600" />;
  };

  // 경고 렌더링
  const renderWarnings = useMemo(() => {
    if (!metrics.evaluation) return null;
    const { warnings } = metrics.evaluation;
    
    if (warnings.length === 0) return null;

    return (
      <Alert variant="destructive" className="mb-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>주의사항</AlertTitle>
        <AlertDescription>
          <ul className="list-disc list-inside space-y-1 mt-2">
            {warnings.map((warning, idx) => (
              <li key={idx} className="text-sm">{warning}</li>
            ))}
          </ul>
        </AlertDescription>
      </Alert>
    );
  }, [metrics.evaluation]);

  // 권장사항 렌더링
  const renderRecommendations = useMemo(() => {
    if (!metrics.evaluation) return null;
    const { recommendations } = metrics.evaluation;
    
    if (recommendations.length === 0) return null;

    return (
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Lightbulb className="w-4 h-4" />
            개선 제안
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-sm">{rec}</span>
                {onSuggestionApply && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-auto p-1 ml-auto"
                    onClick={() => onSuggestionApply(rec)}
                  >
                    적용
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    );
  }, [metrics.evaluation, onSuggestionApply]);

  if (!text || text.trim().length < 10) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>텍스트를 입력하면 실시간 피드백이 표시됩니다.</p>
      </div>
    );
  }

  if (metrics.isAnalyzing) {
    return (
      <div className="text-center py-8">
        <RefreshCw className="w-8 h-8 mx-auto mb-4 animate-spin text-primary" />
        <p className="text-muted-foreground">분석 중...</p>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="space-y-4">
        {/* 경고 메시지 */}
        {renderWarnings}

        {/* 종합 점수 카드 */}
        {metrics.evaluation && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <span className="text-lg">종합 평가</span>
                <Badge variant={metrics.evaluation.overallScore >= 70 ? 'default' : 'destructive'}>
                  {targetGrade === 'middle' ? '중학생' : targetGrade === 'high' ? '고등학생' : '대학생'} 수준
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getScoreIcon(metrics.evaluation.overallScore)}
                  <span className={`text-2xl font-bold ${getScoreColor(metrics.evaluation.overallScore)}`}>
                    {metrics.evaluation.overallScore}점
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={analyzeText}
                  disabled={metrics.isAnalyzing}
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  재분석
                </Button>
              </div>
              <Progress value={metrics.evaluation.overallScore} className="mb-2" />
              
              {/* 적합성 레벨 표시 */}
              {metrics.evaluation.gradeAppropriateness.level !== 'appropriate' && (
                <Alert className="mt-3">
                  {metrics.evaluation.gradeAppropriateness.level === 'too_easy' ? (
                    <TrendingDown className="h-4 w-4" />
                  ) : (
                    <TrendingUp className="h-4 w-4" />
                  )}
                  <AlertDescription>
                    {metrics.evaluation.gradeAppropriateness.level === 'too_easy' 
                      ? '현재 내용이 목표 학년보다 쉽습니다.'
                      : '현재 내용이 목표 학년보다 어렵습니다.'}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {/* 개선 제안 */}
        {renderRecommendations}

        {/* 상세 분석 탭 */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">개요</TabsTrigger>
            <TabsTrigger value="vocabulary">어휘</TabsTrigger>
            <TabsTrigger value="structure">구조</TabsTrigger>
            {showAIDetection && (
              <TabsTrigger value="ai">AI 감지</TabsTrigger>
            )}
          </TabsList>

          {/* 개요 탭 */}
          <TabsContent value="overview" className="space-y-4">
            {metrics.evaluation && (
              <>
                {/* 가독성 */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      가독성 분석
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">가독성 점수</span>
                        <div className="flex items-center gap-2">
                          <Progress value={metrics.evaluation.readability.score} className="w-24" />
                          <span className="text-sm font-medium">
                            {metrics.evaluation.readability.score.toFixed(0)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">학년 수준</span>
                        <Badge variant="outline">
                          {metrics.evaluation.readability.gradeLevel.toFixed(0)}학년
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {metrics.evaluation.readability.interpretation}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* 문장 복잡도 */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      문장 분석
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">평균 길이</span>
                        <span className="text-sm font-medium">
                          {metrics.evaluation.sentenceComplexity.averageLength.toFixed(1)}단어
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">최대 길이</span>
                        <span className="text-sm font-medium">
                          {metrics.evaluation.sentenceComplexity.maxLength}단어
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">복잡도</span>
                        <Badge variant={
                          metrics.evaluation.sentenceComplexity.complexity === 'simple' ? 'default' :
                          metrics.evaluation.sentenceComplexity.complexity === 'moderate' ? 'secondary' :
                          'destructive'
                        }>
                          {metrics.evaluation.sentenceComplexity.complexity === 'simple' && '단순'}
                          {metrics.evaluation.sentenceComplexity.complexity === 'moderate' && '보통'}
                          {metrics.evaluation.sentenceComplexity.complexity === 'complex' && '복잡'}
                          {metrics.evaluation.sentenceComplexity.complexity === 'very_complex' && '매우 복잡'}
                        </Badge>
                      </div>
                      {metrics.evaluation.sentenceComplexity.problematicSentences.length > 0 && (
                        <Alert>
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            {metrics.evaluation.sentenceComplexity.problematicSentences.length}개의 문장이 너무 깁니다.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* 어휘 탭 */}
          <TabsContent value="vocabulary" className="space-y-4">
            {metrics.evaluation && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Brain className="w-4 h-4" />
                    어휘 난이도
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">어휘 점수</span>
                      <div className="flex items-center gap-2">
                        <Progress value={metrics.evaluation.vocabulary.score} className="w-24" />
                        <span className="text-sm font-medium">
                          {metrics.evaluation.vocabulary.score.toFixed(0)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">난이도</span>
                      <Badge>
                        {metrics.evaluation.vocabulary.difficulty === 'basic' && '기초'}
                        {metrics.evaluation.vocabulary.difficulty === 'intermediate' && '중급'}
                        {metrics.evaluation.vocabulary.difficulty === 'advanced' && '고급'}
                        {metrics.evaluation.vocabulary.difficulty === 'academic' && '학술'}
                      </Badge>
                    </div>
                    
                    {metrics.evaluation.vocabulary.inappropriateWords.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm">부적절한 어휘</Label>
                        <div className="flex flex-wrap gap-2">
                          {metrics.evaluation.vocabulary.inappropriateWords.map((word, idx) => (
                            <Badge key={idx} variant="destructive" className="text-xs">
                              {word}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {metrics.evaluation.vocabulary.suggestions.size > 0 && (
                      <Accordion type="single" collapsible>
                        <AccordionItem value="suggestions">
                          <AccordionTrigger className="text-sm">
                            대체 어휘 제안
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-2">
                              {Array.from(metrics.evaluation.vocabulary.suggestions.entries()).map(([original, replacement], idx) => (
                                <div key={idx} className="flex items-center justify-between text-sm">
                                  <span className="text-muted-foreground">{original}</span>
                                  <span>→</span>
                                  <Badge variant="outline">{replacement}</Badge>
                                </div>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 상위 빈출 어휘 */}
            {metrics.detailedAnalysis && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">빈출 어휘 (상위 10개)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[200px]">
                    <div className="space-y-2">
                      {metrics.detailedAnalysis.vocabulary.slice(0, 10).map((vocab, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span>{vocab.word}</span>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {vocab.frequency}회
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              {vocab.difficulty}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* 구조 탭 */}
          <TabsContent value="structure" className="space-y-4">
            {metrics.evaluation && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    문서 구조
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">단락 수</span>
                      <span className="text-sm font-medium">
                        {metrics.evaluation.structure.paragraphCount}개
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">평균 단락 길이</span>
                      <span className="text-sm font-medium">
                        {metrics.evaluation.structure.averageParagraphLength.toFixed(0)}단어
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">도입부</span>
                      {metrics.evaluation.structure.hasIntroduction ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">결론부</span>
                      {metrics.evaluation.structure.hasConclusion ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">논리적 흐름</span>
                      <div className="flex items-center gap-2">
                        <Progress value={metrics.evaluation.structure.logicalFlow} className="w-24" />
                        <span className="text-sm font-medium">
                          {metrics.evaluation.structure.logicalFlow}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 문제가 있는 문장 */}
            {metrics.detailedAnalysis && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">문장별 분석</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {metrics.detailedAnalysis.sentences
                        .filter(s => s.issues.length > 0)
                        .slice(0, 5)
                        .map((sentence, idx) => (
                          <Card key={idx}>
                            <CardContent className="pt-3">
                              <p className="text-sm text-muted-foreground mb-2">
                                {sentence.text.substring(0, 100)}...
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {sentence.issues.map((issue, iIdx) => (
                                  <Badge key={iIdx} variant="destructive" className="text-xs">
                                    {issue}
                                  </Badge>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* AI 감지 탭 */}
          {showAIDetection && metrics.aiDetection && (
            <TabsContent value="ai" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    AI 작성 감지
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* 자연스러움 점수 */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {metrics.aiDetection.naturalness.score >= 70 ? (
                          <User className="w-5 h-5 text-green-600" />
                        ) : metrics.aiDetection.naturalness.score >= 40 ? (
                          <Brain className="w-5 h-5 text-yellow-600" />
                        ) : (
                          <Bot className="w-5 h-5 text-red-600" />
                        )}
                        <span className="text-sm font-medium">자연스러움</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={metrics.aiDetection.naturalness.score} className="w-24" />
                        <span className="text-sm font-bold">
                          {metrics.aiDetection.naturalness.score}%
                        </span>
                      </div>
                    </div>

                    {/* AI 확률 */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm">AI 작성 확률</span>
                      <Badge variant={
                        metrics.aiDetection.aiProbability < 30 ? 'default' :
                        metrics.aiDetection.aiProbability < 60 ? 'secondary' :
                        'destructive'
                      }>
                        {metrics.aiDetection.aiProbability.toFixed(0)}%
                      </Badge>
                    </div>

                    {/* 자연스러움 레벨 */}
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        {metrics.aiDetection.naturalness.level === 'very_natural' && '매우 자연스러운 인간의 글입니다.'}
                        {metrics.aiDetection.naturalness.level === 'natural' && '자연스러운 글입니다.'}
                        {metrics.aiDetection.naturalness.level === 'somewhat_artificial' && '다소 인위적인 부분이 있습니다.'}
                        {metrics.aiDetection.naturalness.level === 'artificial' && 'AI가 작성했을 가능성이 높습니다.'}
                      </AlertDescription>
                    </Alert>

                    {/* 의심스러운 패턴 */}
                    {metrics.aiDetection.patterns && (
                      <div className="space-y-2">
                        <Label className="text-sm">감지된 패턴</Label>
                        <div className="space-y-1">
                          {metrics.aiDetection.patterns.repetitiveStructures > 0 && (
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">반복적 구조</span>
                              <Badge variant="outline">
                                {metrics.aiDetection.patterns.repetitiveStructures}개
                              </Badge>
                            </div>
                          )}
                          {metrics.aiDetection.patterns.formulaicPhrases > 0 && (
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">정형화된 표현</span>
                              <Badge variant="outline">
                                {metrics.aiDetection.patterns.formulaicPhrases}개
                              </Badge>
                            </div>
                          )}
                          {metrics.aiDetection.patterns.perfectGrammar && (
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">완벽한 문법</span>
                              <CheckCircle className="w-4 h-4 text-yellow-600" />
                            </div>
                          )}
                          {metrics.aiDetection.patterns.lackOfPersonalVoice && (
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">개인적 목소리 부족</span>
                              <AlertCircle className="w-4 h-4 text-yellow-600" />
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* 인간화 제안 */}
                    {metrics.aiDetection.humanizationSuggestions.length > 0 && (
                      <Accordion type="single" collapsible>
                        <AccordionItem value="humanization">
                          <AccordionTrigger className="text-sm">
                            자연스럽게 만들기
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-3">
                              {metrics.aiDetection.humanizationSuggestions.map((suggestion, idx) => (
                                <Card key={idx}>
                                  <CardContent className="pt-3">
                                    {suggestion.original && (
                                      <div className="mb-2">
                                        <span className="text-xs text-muted-foreground">원문:</span>
                                        <p className="text-sm line-through">{suggestion.original}</p>
                                      </div>
                                    )}
                                    <div className="mb-2">
                                      <span className="text-xs text-muted-foreground">제안:</span>
                                      <p className="text-sm font-medium">{suggestion.suggestion}</p>
                                    </div>
                                    <p className="text-xs text-muted-foreground">{suggestion.reason}</p>
                                    {onSuggestionApply && suggestion.original && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="mt-2"
                                        onClick={() => onSuggestionApply(suggestion.suggestion)}
                                      >
                                        적용
                                      </Button>
                                    )}
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* 학년 일관성 */}
              {metrics.aiDetection.gradeConsistency && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">학년 일관성</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">일관성</span>
                        {metrics.aiDetection.gradeConsistency.consistent ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      {!metrics.aiDetection.gradeConsistency.consistent && (
                        <>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">예상 학년</span>
                            <Badge variant="outline">
                              {metrics.aiDetection.gradeConsistency.expectedGrade === 'middle' && '중학생'}
                              {metrics.aiDetection.gradeConsistency.expectedGrade === 'high' && '고등학생'}
                              {metrics.aiDetection.gradeConsistency.expectedGrade === 'university' && '대학생'}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">감지된 학년</span>
                            <Badge variant="outline">
                              {metrics.aiDetection.gradeConsistency.detectedGrade === 'middle' && '중학생'}
                              {metrics.aiDetection.gradeConsistency.detectedGrade === 'high' && '고등학생'}
                              {metrics.aiDetection.gradeConsistency.detectedGrade === 'university' && '대학생'}
                            </Badge>
                          </div>
                          {metrics.aiDetection.gradeConsistency.inconsistencies.map((issue, idx) => (
                            <Alert key={idx}>
                              <AlertCircle className="h-4 w-4" />
                              <AlertDescription>{issue}</AlertDescription>
                            </Alert>
                          ))}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          )}
        </Tabs>
      </div>
    </TooltipProvider>
  );
}

export default FeedbackPanel;

// Label 컴포넌트가 없으면 추가
const Label = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`text-sm font-medium ${className}`}>{children}</div>
);