'use client';

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GradeLevel } from '@/lib/llm/ollama-client';
import { DocumentType } from '@/lib/llm/prompts';
import { useOllama } from '@/hooks/useOllama';
import { processDocument } from '@/lib/documentProcessor';
import {
  Sparkles,
  GraduationCap,
  BookOpen,
  Wand2,
  Target,
  RefreshCw,
  Check,
  X,
  Loader2,
  FileText,
  Lightbulb,
  Brain,
  Library
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AIAssistPanelProps {
  content: string;
  selectedText?: string;
  grade: GradeLevel;
  documentType: DocumentType | 'markdown';
  onApplySuggestion: (newContent: string, isPartial?: boolean) => void;
  className?: string;
}

// Reference sources by grade level
const REFERENCE_SOURCES: Record<GradeLevel, { name: string; url: string; icon: React.ReactNode }[]> = {
  middle: [
    { name: '네이버 지식백과', url: 'https://terms.naver.com', icon: <BookOpen className="h-4 w-4" /> },
    { name: 'EBS 중학', url: 'https://mid.ebs.co.kr', icon: <GraduationCap className="h-4 w-4" /> },
    { name: '위키백과', url: 'https://ko.wikipedia.org', icon: <Library className="h-4 w-4" /> }
  ],
  high: [
    { name: 'EBS 수능', url: 'https://www.ebsi.co.kr', icon: <GraduationCap className="h-4 w-4" /> },
    { name: '학술연구정보', url: 'https://www.riss.kr', icon: <Library className="h-4 w-4" /> },
    { name: '네이버 학술정보', url: 'https://academic.naver.com', icon: <BookOpen className="h-4 w-4" /> }
  ],
  university: [
    { name: 'Google Scholar', url: 'https://scholar.google.com', icon: <Library className="h-4 w-4" /> },
    { name: 'RISS', url: 'https://www.riss.kr', icon: <BookOpen className="h-4 w-4" /> },
    { name: 'DBpia', url: 'https://www.dbpia.co.kr', icon: <GraduationCap className="h-4 w-4" /> }
  ]
};

export default function AIAssistPanel({
  content,
  selectedText,
  grade,
  documentType,
  onApplySuggestion,
  className
}: AIAssistPanelProps) {
  const [activeTab, setActiveTab] = useState<'improve' | 'adjust' | 'reference'>('improve');
  const [targetGrade, setTargetGrade] = useState<GradeLevel>(grade);
  const [improvementType, setImprovementType] = useState<'clarity' | 'structure' | 'vocabulary' | 'engagement'>('clarity');
  const [customPrompt, setCustomPrompt] = useState('');
  const [suggestions, setSuggestions] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResponse, setLastResponse] = useState<string>('');
  
  const { sendMessage, isStreaming, currentResponse } = useOllama({
    defaultGrade: grade
  });
  
  // Update lastResponse when streaming completes
  React.useEffect(() => {
    if (!isStreaming && currentResponse) {
      setLastResponse(currentResponse);
    }
  }, [isStreaming, currentResponse]);

  // Process content for improvement
  const handleImprove = useCallback(async () => {
    const textToImprove = selectedText || content;
    if (!textToImprove) return;

    setIsProcessing(true);
    setSuggestions('');

    const improvementPrompts = {
      clarity: `다음 텍스트를 ${grade === 'middle' ? '중학생' : grade === 'high' ? '고등학생' : '대학생'}이 이해하기 쉽도록 명확하게 개선해주세요:\n\n${textToImprove}`,
      structure: `다음 텍스트의 구조를 개선하여 논리적 흐름을 강화해주세요:\n\n${textToImprove}`,
      vocabulary: `다음 텍스트의 어휘를 ${grade === 'middle' ? '쉽고 친근하게' : grade === 'high' ? '적절한 수준으로' : '학술적으로'} 개선해주세요:\n\n${textToImprove}`,
      engagement: `다음 텍스트를 더 흥미롭고 매력적으로 만들어주세요 (${grade} 수준):\n\n${textToImprove}`
    };

    try {
      await sendMessage(
        customPrompt || improvementPrompts[improvementType],
        { grade }
      );
      // Wait for response to complete
      setTimeout(() => {
        if (lastResponse) {
          setSuggestions(lastResponse);
        }
      }, 100)
    } catch (error) {
      console.error('Improvement error:', error);
      setSuggestions('개선 제안을 생성하는 중 오류가 발생했습니다.');
    } finally {
      setIsProcessing(false);
    }
  }, [content, selectedText, grade, documentType, improvementType, customPrompt, sendMessage]);

  // Adjust grade level
  const handleGradeAdjustment = useCallback(async () => {
    const textToAdjust = selectedText || content;
    if (!textToAdjust || targetGrade === grade) return;

    setIsProcessing(true);
    setSuggestions('');

    const gradeLabels = {
      middle: '중학생',
      high: '고등학생',
      university: '대학생'
    };

    const prompt = `다음 텍스트를 ${gradeLabels[targetGrade]} 수준으로 조정해주세요. 
    ${targetGrade === 'middle' ? '어려운 단어는 쉽게 바꾸고, 이모지를 적절히 사용하세요.' : 
      targetGrade === 'high' ? '적절한 전문용어를 유지하되, 너무 어렵지 않게 설명하세요.' :
      '학술적이고 전문적인 용어를 사용하여 격식있게 작성하세요.'}
    
    원본 텍스트:\n${textToAdjust}`;

    try {
      await sendMessage(prompt, { grade: targetGrade });
      
      // Wait for response to complete
      setTimeout(() => {
        if (lastResponse) {
          // Process with document processor for vocabulary check
          processDocument(lastResponse, targetGrade).then(processed => {
            setSuggestions(processed);
          });
        }
      }, 100)
    } catch (error) {
      console.error('Grade adjustment error:', error);
      setSuggestions('학년 수준 조정 중 오류가 발생했습니다.');
    } finally {
      setIsProcessing(false);
    }
  }, [content, selectedText, grade, targetGrade, documentType, sendMessage]);

  // Add references
  const handleAddReferences = useCallback(async () => {
    const textForReference = selectedText || content;
    if (!textForReference) return;

    setIsProcessing(true);
    setSuggestions('');

    const referencePrompts = {
      middle: `다음 내용에 대한 참고자료를 추가해주세요. 중학생이 이해하기 쉬운 예시와 설명을 포함하세요:\n\n${textForReference}`,
      high: `다음 내용에 대한 참고자료와 관련 개념을 추가해주세요. 수능이나 내신에 도움이 되는 내용을 포함하세요:\n\n${textForReference}`,
      university: `다음 내용에 대한 학술적 참고문헌과 인용을 추가해주세요. APA 스타일로 작성하세요:\n\n${textForReference}`
    };

    try {
      await sendMessage(
        referencePrompts[grade],
        { grade }
      );
      // Wait for response to complete
      setTimeout(() => {
        if (lastResponse) {
          setSuggestions(lastResponse);
        }
      }, 100)
    } catch (error) {
      console.error('Reference addition error:', error);
      setSuggestions('참고자료 추가 중 오류가 발생했습니다.');
    } finally {
      setIsProcessing(false);
    }
  }, [content, selectedText, grade, documentType, sendMessage]);

  // Apply suggestion
  const handleApply = useCallback(() => {
    if (suggestions) {
      onApplySuggestion(suggestions, !!selectedText);
      setSuggestions('');
    }
  }, [suggestions, selectedText, onApplySuggestion]);

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          AI 어시스턴트
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="improve">
              <Wand2 className="h-4 w-4 mr-2" />
              개선
            </TabsTrigger>
            <TabsTrigger value="adjust">
              <GraduationCap className="h-4 w-4 mr-2" />
              수준조정
            </TabsTrigger>
            <TabsTrigger value="reference">
              <BookOpen className="h-4 w-4 mr-2" />
              참고자료
            </TabsTrigger>
          </TabsList>

          <TabsContent value="improve" className="space-y-4">
            <div className="space-y-3">
              <Label>개선 유형</Label>
              <Select value={improvementType} onValueChange={(v) => setImprovementType(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="clarity">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="h-4 w-4" />
                      명확성 개선
                    </div>
                  </SelectItem>
                  <SelectItem value="structure">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      구조 개선
                    </div>
                  </SelectItem>
                  <SelectItem value="vocabulary">
                    <div className="flex items-center gap-2">
                      <Brain className="h-4 w-4" />
                      어휘 개선
                    </div>
                  </SelectItem>
                  <SelectItem value="engagement">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      흥미도 향상
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              <div>
                <Label>커스텀 프롬프트 (선택사항)</Label>
                <Textarea
                  placeholder="AI에게 특별한 요청사항이 있다면 입력하세요..."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  rows={3}
                  className="mt-1"
                />
              </div>

              <Button 
                onClick={handleImprove} 
                disabled={isProcessing || (!content && !selectedText)}
                className="w-full"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    처리 중...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4 mr-2" />
                    {selectedText ? '선택 영역 개선' : '전체 개선'}
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="adjust" className="space-y-4">
            <div className="space-y-3">
              <Label>목표 학년</Label>
              <Select value={targetGrade} onValueChange={(v) => setTargetGrade(v as GradeLevel)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="middle">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">중학생</Badge>
                      <span className="text-sm">쉽고 친근한 표현</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="high">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">고등학생</Badge>
                      <span className="text-sm">적절한 전문용어</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="university">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">대학생</Badge>
                      <span className="text-sm">학술적 표현</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  {targetGrade === 'middle' && '✨ 어려운 단어를 쉽게 바꾸고, 이모지를 추가합니다.'}
                  {targetGrade === 'high' && '📚 적절한 전문용어를 유지하면서 이해하기 쉽게 설명합니다.'}
                  {targetGrade === 'university' && '🎓 학술적이고 전문적인 용어로 격식있게 작성합니다.'}
                </p>
              </div>

              <Button 
                onClick={handleGradeAdjustment}
                disabled={isProcessing || targetGrade === grade || (!content && !selectedText)}
                className="w-full"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    조정 중...
                  </>
                ) : (
                  <>
                    <GraduationCap className="h-4 w-4 mr-2" />
                    학년 수준 조정
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="reference" className="space-y-4">
            <div className="space-y-3">
              <Label>참고자료 소스</Label>
              <div className="space-y-2">
                {REFERENCE_SOURCES[grade].map((source) => (
                  <a
                    key={source.url}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    {source.icon}
                    <span className="text-sm font-medium">{source.name}</span>
                    <span className="text-xs text-muted-foreground ml-auto">↗</span>
                  </a>
                ))}
              </div>

              <Button 
                onClick={handleAddReferences}
                disabled={isProcessing || (!content && !selectedText)}
                className="w-full"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    생성 중...
                  </>
                ) : (
                  <>
                    <Library className="h-4 w-4 mr-2" />
                    참고자료 추가
                  </>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Suggestions Display */}
        {(suggestions || currentResponse) && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <Label>AI 제안</Label>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSuggestions('')}
                >
                  <X className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="default"
                  onClick={handleApply}
                  disabled={!suggestions}
                >
                  <Check className="h-4 w-4 mr-1" />
                  적용
                </Button>
              </div>
            </div>
            
            <div className="p-4 bg-muted rounded-lg max-h-64 overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm">
                {suggestions || currentResponse}
                {isStreaming && <span className="animate-pulse">▌</span>}
              </pre>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}