'use client';

/**
 * Ollama Integration Test Page
 * Test the local LLM integration with grade-based models
 */

import { useState } from 'react';
import { useOllama } from '@/hooks/useOllama';
import { GradeLevel } from '@/lib/llm/ollama-client';
import { DocumentType } from '@/lib/llm/prompts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Loader2, 
  Send, 
  StopCircle, 
  Trash2, 
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  GraduationCap,
  BookOpen,
  FileText
} from 'lucide-react';

export default function TestOllamaPage() {
  const [input, setInput] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>('high');
  const [selectedDocType, setSelectedDocType] = useState<DocumentType | ''>('');
  
  const {
    messages,
    isStreaming,
    currentResponse,
    error,
    grade,
    isServerReady,
    availableModels,
    sendMessage,
    chat,
    generateDocument,
    cancelStream,
    clearMessages,
    changeGrade,
    retry,
    checkServerStatus
  } = useOllama({
    defaultGrade: selectedGrade,
    onStreamStart: () => console.log('Stream started'),
    onStreamEnd: () => console.log('Stream ended'),
    onError: (err) => console.error('Error:', err)
  });

  const handleSend = () => {
    if (input.trim() && !isStreaming) {
      if (selectedDocType) {
        generateDocument(selectedDocType as DocumentType, input);
      } else {
        chat(input);
      }
      setInput('');
    }
  };

  const handleGradeChange = (newGrade: string) => {
    setSelectedGrade(newGrade as GradeLevel);
    changeGrade(newGrade as GradeLevel);
  };

  // Test prompts for different grades
  const testPrompts = {
    middle: [
      '광합성이 뭔지 쉽게 설명해줘',
      '피타고라스 정리를 재미있게 알려줘',
      '우리나라 역사에서 중요한 사건 3개만 알려줘'
    ],
    high: [
      '미적분의 기본 정리를 설명해주세요',
      '한국 전쟁의 원인과 결과를 분석해주세요',
      '셰익스피어의 햄릿 주제를 설명해주세요'
    ],
    university: [
      '양자역학의 불확정성 원리를 설명해주세요',
      '케인즈 경제학과 신자유주의 경제학을 비교해주세요',
      '딥러닝의 역전파 알고리즘을 설명해주세요'
    ]
  };

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">🚀 Ollama Integration Test</h1>
        <p className="text-muted-foreground">
          로컬 LLM과 학년별 모델 선택 테스트
        </p>
      </div>

      {/* Server Status */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>서버 상태</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isServerReady === null ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>확인 중...</span>
                </>
              ) : isServerReady ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span className="text-green-600">Ollama 서버 실행 중</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-red-500" />
                  <span className="text-red-600">Ollama 서버 연결 실패</span>
                </>
              )}
            </div>
            <Button
              onClick={checkServerStatus}
              size="sm"
              variant="outline"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              다시 확인
            </Button>
          </div>

          {/* Available Models */}
          {isServerReady && Object.keys(availableModels).length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-semibold mb-2">사용 가능한 모델:</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div>
                  <Badge variant="outline" className="mb-1">
                    <GraduationCap className="h-3 w-3 mr-1" />
                    대학생
                  </Badge>
                  <ul className="text-xs text-muted-foreground">
                    {availableModels.university?.map(m => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <Badge variant="outline" className="mb-1">
                    <BookOpen className="h-3 w-3 mr-1" />
                    고등학생
                  </Badge>
                  <ul className="text-xs text-muted-foreground">
                    {availableModels.high?.map(m => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <Badge variant="outline" className="mb-1">
                    <Sparkles className="h-3 w-3 mr-1" />
                    중학생
                  </Badge>
                  <ul className="text-xs text-muted-foreground">
                    {availableModels.middle?.map(m => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chat Interface */}
        <Card>
          <CardHeader>
            <CardTitle>채팅 테스트</CardTitle>
            <CardDescription>
              학년별 모델과 대화를 테스트하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Grade and Document Type Selection */}
            <div className="flex gap-2 mb-4">
              <Select value={selectedGrade} onValueChange={handleGradeChange}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="학년 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="middle">
                    <div className="flex items-center">
                      <Sparkles className="h-4 w-4 mr-2" />
                      중학생
                    </div>
                  </SelectItem>
                  <SelectItem value="high">
                    <div className="flex items-center">
                      <BookOpen className="h-4 w-4 mr-2" />
                      고등학생
                    </div>
                  </SelectItem>
                  <SelectItem value="university">
                    <div className="flex items-center">
                      <GraduationCap className="h-4 w-4 mr-2" />
                      대학생
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedDocType} onValueChange={(value) => setSelectedDocType(value as DocumentType | '')}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="문서 타입" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">일반 대화</SelectItem>
                  <SelectItem value="ppt">PPT</SelectItem>
                  <SelectItem value="report">보고서</SelectItem>
                  <SelectItem value="letter">편지</SelectItem>
                  <SelectItem value="essay">에세이</SelectItem>
                  <SelectItem value="summary">요약</SelectItem>
                  <SelectItem value="qa">Q&A</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Messages */}
            <ScrollArea className="h-[400px] mb-4 p-4 border rounded-lg">
              {messages.length === 0 && !currentResponse && (
                <div className="text-center text-muted-foreground py-8">
                  메시지가 없습니다. 질문을 입력해보세요!
                </div>
              )}
              
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`mb-4 ${
                    msg.role === 'user' ? 'text-right' : 'text-left'
                  }`}
                >
                  <div
                    className={`inline-block max-w-[80%] p-3 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    {msg.documentType && (
                      <Badge className="mb-1" variant="secondary">
                        <FileText className="h-3 w-3 mr-1" />
                        {msg.documentType}
                      </Badge>
                    )}
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                    <div className="text-xs opacity-70 mt-1">
                      {msg.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              
              {currentResponse && (
                <div className="mb-4 text-left">
                  <div className="inline-block max-w-[80%] p-3 rounded-lg bg-muted">
                    <div className="whitespace-pre-wrap">
                      {currentResponse}
                      <span className="animate-pulse">▋</span>
                    </div>
                  </div>
                </div>
              )}
            </ScrollArea>

            {/* Input Area */}
            <div className="flex flex-col gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  selectedDocType
                    ? `${selectedDocType} 주제를 입력하세요...`
                    : '메시지를 입력하세요...'
                }
                className="resize-none"
                rows={3}
                disabled={!isServerReady || isStreaming}
              />
              
              <div className="flex gap-2">
                {isStreaming ? (
                  <Button
                    onClick={cancelStream}
                    variant="destructive"
                    className="flex-1"
                  >
                    <StopCircle className="h-4 w-4 mr-2" />
                    중지
                  </Button>
                ) : (
                  <Button
                    onClick={handleSend}
                    disabled={!input.trim() || !isServerReady}
                    className="flex-1"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    전송
                  </Button>
                )}
                
                <Button
                  onClick={clearMessages}
                  variant="outline"
                  size="icon"
                  disabled={messages.length === 0}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                
                <Button
                  onClick={retry}
                  variant="outline"
                  size="icon"
                  disabled={messages.length === 0 || isStreaming}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <Alert variant="destructive" className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>오류</AlertTitle>
                <AlertDescription>{error.message}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Test Prompts */}
        <Card>
          <CardHeader>
            <CardTitle>테스트 프롬프트</CardTitle>
            <CardDescription>
              학년별 예시 질문을 클릭하여 테스트하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="middle">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="middle">중학생</TabsTrigger>
                <TabsTrigger value="high">고등학생</TabsTrigger>
                <TabsTrigger value="university">대학생</TabsTrigger>
              </TabsList>
              
              {Object.entries(testPrompts).map(([gradeKey, prompts]) => (
                <TabsContent key={gradeKey} value={gradeKey}>
                  <div className="space-y-2">
                    {prompts.map((prompt, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        className="w-full justify-start text-left"
                        onClick={() => {
                          setSelectedGrade(gradeKey as GradeLevel);
                          changeGrade(gradeKey as GradeLevel);
                          setInput(prompt);
                        }}
                      >
                        <span className="line-clamp-2">{prompt}</span>
                      </Button>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>

            {/* Document Generation Tests */}
            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-2">문서 생성 테스트</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedDocType('ppt');
                    setInput('인공지능의 미래');
                  }}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  PPT 생성
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedDocType('report');
                    setInput('기후변화와 환경보호');
                  }}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  보고서 생성
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedDocType('essay');
                    setInput('성공의 의미');
                  }}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  에세이 생성
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedDocType('summary');
                    setInput('로미오와 줄리엣');
                  }}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  요약 생성
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}