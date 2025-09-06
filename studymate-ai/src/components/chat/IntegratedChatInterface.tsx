'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, X, Maximize2, Minimize2, Copy, Download, Hexagon, ChevronLeft, ChevronRight, FileCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ChatMessage } from '@/components/chat/ChatMessage'
import { useArtifactStore } from '@/stores/artifactStore'
import { ArtifactRenderer } from '@/components/artifacts/core/ArtifactRenderer'
import { FeedbackPanel } from '@/components/FeedbackPanel'
import { GradeSelector } from '@/components/GradeSelector'
import type { ArtifactData } from '@/types/artifact'
import { GradeLevel } from '@/lib/llm/ollama-client'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  artifacts?: ArtifactData[]
  timestamp: Date
}

export function IntegratedChatInterface({ conversationId }: { conversationId?: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showArtifacts, setShowArtifacts] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [selectedModel, setSelectedModel] = useState('gemma2:9b')
  const [targetGrade, setTargetGrade] = useState<GradeLevel>('high')
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const { activeArtifact, addArtifact, setActiveArtifact, getArtifact } = useArtifactStore()

  // Auto-detect artifacts in assistant responses with improved detection
  const detectAndCreateArtifacts = (content: string): ArtifactData[] => {
    const artifacts: ArtifactData[] = []
    
    // Detect code blocks with improved logic
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g
    let match
    let artifactIndex = 0
    
    while ((match = codeBlockRegex.exec(content)) !== null) {
      const language = match[1] || 'text'
      const code = match[2].trim()
      
      // Create artifact for substantial code blocks
      if (code.split('\n').length > 5 || code.length > 200) {
        const isReactComponent = language === 'jsx' || language === 'tsx' || 
                                (language === 'javascript' && code.includes('return') && code.includes('<'))
        const isHTML = language === 'html' || code.includes('<!DOCTYPE') || code.includes('<html')
        
        const artifact: ArtifactData = {
          id: `artifact-${Date.now()}-${artifactIndex++}`,
          type: isReactComponent ? 'component' : isHTML ? 'webpage' : 'code',
          title: `${language.charAt(0).toUpperCase() + language.slice(1)} ${isReactComponent ? 'Component' : isHTML ? 'Page' : 'Code'}`,
          content: code,
          language: language,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        artifacts.push(artifact)
      }
    }
    
    // Detect HTML documents
    if (content.includes('<!DOCTYPE html>') || content.includes('<html')) {
      const htmlMatch = content.match(/<!DOCTYPE html>[\s\S]*?<\/html>/i) || 
                        content.match(/<html[\s\S]*?<\/html>/i)
      if (htmlMatch) {
        const artifact: ArtifactData = {
          id: `artifact-${Date.now()}-html`,
          type: 'webpage',
          title: 'HTML Document',
          content: htmlMatch[0],
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        artifacts.push(artifact)
      }
    }
    
    // Detect React components
    if (content.includes('export default') || content.includes('function') || content.includes('const')) {
      const componentRegex = /(export default |function |const )(\w+).*?{[\s\S]*?return[\s\S]*?}/g
      const componentMatch = componentRegex.exec(content)
      if (componentMatch && (componentMatch[0].includes('jsx') || componentMatch[0].includes('tsx'))) {
        const artifact: ArtifactData = {
          id: `artifact-${Date.now()}-component`,
          type: 'component',
          title: 'React Component',
          content: componentMatch[0],
          language: 'javascript',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        artifacts.push(artifact)
      }
    }
    
    return artifacts
  }

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Ollama API 호출 (오픈소스 모델)
      const response = await fetch('/api/chat/ollama', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          })),
          model: selectedModel,
          targetGrade: targetGrade,
        }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response')
      }

      const responseContent = data.content || data.response || '응답을 받을 수 없습니다.'
      
      // 아티팩트 자동 감지 및 저장
      const detectedArtifacts = detectAndCreateArtifacts(responseContent)
      
      // 감지된 아티팩트를 스토어에 추가
      detectedArtifacts.forEach(artifact => {
        addArtifact(artifact)
      })
      
      // 첫 번째 아티팩트를 활성화
      if (detectedArtifacts.length > 0) {
        setActiveArtifact(detectedArtifacts[0].id)
        setShowArtifacts(true)
      }
      
      const assistantMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: responseContent,
        artifacts: detectedArtifacts,
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, assistantMessage])
      
      // 아티팩트가 감지되면 패널 열기
      if (detectedArtifacts.length > 0) {
        detectedArtifacts.forEach(artifact => {
          addArtifact(artifact)
        })
        setActiveArtifact(detectedArtifacts[0].id)
        setShowArtifacts(true)
      }
    } catch (error: any) {
      console.error('Chat error:', error)
      // 오류 발생 시 자세한 에러 메시지 표시
      const errorMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: `죄송합니다. 오류가 발생했습니다.\n\n${error.message}\n\n다음을 확인해주세요:\n1. API 키가 올바른지 확인하세요 (.env.local 파일)\n2. 인터넷 연결을 확인하세요\n3. 선택한 모델을 사용할 수 있는지 확인하세요`,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  // Mock response generator for demonstration
  const generateMockResponse = (userInput: string): string => {
    const input = userInput.toLowerCase()
    
    // React 컴포넌트 요청
    if (input.includes('react') || input.includes('컴포넌트') || input.includes('component')) {
      return `React 컴포넌트를 만들어드리겠습니다.

\`\`\`javascript
import React, { useState } from 'react';

const ExampleComponent = () => {
  const [count, setCount] = useState(0);
  const [text, setText] = useState('');

  const handleIncrement = () => {
    setCount(count + 1);
  };

  const handleDecrement = () => {
    setCount(count - 1);
  };

  return (
    <div className="container">
      <h1>Interactive Counter Component</h1>
      <div className="counter-section">
        <button onClick={handleDecrement}>-</button>
        <span className="count">{count}</span>
        <button onClick={handleIncrement}>+</button>
      </div>
      <div className="input-section">
        <input 
          type="text" 
          value={text} 
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter some text..."
        />
        <p>You typed: {text}</p>
      </div>
      <style jsx>{\`
        .container {
          padding: 20px;
          font-family: sans-serif;
        }
        .counter-section {
          display: flex;
          gap: 10px;
          align-items: center;
          margin: 20px 0;
        }
        .count {
          font-size: 24px;
          font-weight: bold;
          padding: 0 20px;
        }
      \`}</style>
    </div>
  );
};

export default ExampleComponent;
\`\`\`

이 컴포넌트는 상태 관리, 이벤트 핸들러, 스타일링을 포함하고 있습니다.`;
    }
    
    // HTML 웹페이지 요청
    if (input.includes('html') || input.includes('웹페이지') || input.includes('webpage') || input.includes('사이트')) {
      return `HTML 웹페이지를 만들어드리겠습니다.

\`\`\`html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sample Portfolio</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 2rem;
        }
        header {
            text-align: center;
            padding: 3rem 0;
        }
        h1 {
            font-size: 3rem;
            margin-bottom: 1rem;
        }
        .projects {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
            margin-top: 3rem;
        }
        .project-card {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 2rem;
            transition: transform 0.3s;
        }
        .project-card:hover {
            transform: translateY(-5px);
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>My Portfolio</h1>
            <p>Welcome to my creative space</p>
        </header>
        <div class="projects">
            <div class="project-card">
                <h2>Project 1</h2>
                <p>Description of an amazing project</p>
            </div>
            <div class="project-card">
                <h2>Project 2</h2>
                <p>Another fantastic creation</p>
            </div>
            <div class="project-card">
                <h2>Project 3</h2>
                <p>Something truly innovative</p>
            </div>
        </div>
    </div>
</body>
</html>
\`\`\`

고급스러운 금색 테마가 적용된 반응형 포트폴리오 웹페이지입니다.`;
    }
    
    // 일반적인 한국어 응답들
    const responses = [
      "안녕하세요! 어떤 도움이 필요하신가요?",
      "네, 말씀해주세요. 어떤 것을 도와드릴까요?",
      "물론입니다! 구체적으로 어떤 것이 궁금하신가요?",
      "좋습니다! 더 자세히 설명해주시면 도와드리겠습니다.",
      "이해했습니다. 어떤 부분을 도와드리면 될까요?",
      "안녕하세요! 학습에 관련된 어떤 것이든 물어보세요.",
      "네, 준비되어 있습니다. 무엇을 도와드릴까요?"
    ]
    
    // 학습 관련 키워드 체크
    if (input.includes('공부') || input.includes('학습') || input.includes('study')) {
      return "학습 계획을 세우는 것을 도와드릴 수 있습니다. 어떤 과목이나 주제를 공부하고 싶으신가요?"
    }
    
    if (input.includes('수학') || input.includes('math')) {
      return "수학 문제를 풀어드리거나 개념을 설명해드릴 수 있습니다. 어떤 수학 주제가 궁금하신가요?"
    }
    
    if (input.includes('영어') || input.includes('english')) {
      return "영어 학습을 도와드리겠습니다. 문법, 단어, 회화 중 어떤 것을 연습하고 싶으신가요?"
    }
    
    if (input.includes('코딩') || input.includes('프로그래밍') || input.includes('coding')) {
      return "프로그래밍을 도와드리겠습니다. 어떤 언어나 프로젝트를 진행하고 계신가요? Python, JavaScript, Java 등 다양한 언어를 지원합니다."
    }
    
    if (input.includes('안녕') || input.includes('hello') || input.includes('hi')) {
      return "안녕하세요! 반갑습니다. 오늘은 어떤 것을 배우고 싶으신가요?"
    }
    
    if (input.includes('도움') || input.includes('help')) {
      return "물론 도와드리겠습니다! 다음과 같은 것들을 할 수 있습니다:\n\n• 과제 및 학습 도움\n• 코드 작성 및 디버깅\n• 개념 설명 및 요약\n• 문제 해결 및 아이디어 제공\n\n무엇을 도와드릴까요?"
    }
    
    // 랜덤 응답 선택
    return responses[Math.floor(Math.random() * responses.length)]
  }

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight
      }
    }
  }, [messages])

  return (
    <div className={cn(
      "flex h-screen bg-white",
      isFullscreen && "fixed inset-0 z-50"
    )}>
      {/* Chat Section */}
      <div className={cn(
        "flex-1 flex flex-col transition-all duration-300",
        showArtifacts ? "w-1/2" : "w-full"
      )}>
        {/* Header */}
        <div className="border-b border-gold-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 flex items-center justify-center shadow-lg">
                  <Hexagon className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-luxury-black-900">
                  StudyMate <span className="text-gold-500">AI</span>
                </h1>
              </div>
              {/* Model Display - Gemma2:9b Only */}
              <div className="px-3 py-1.5 rounded-lg border border-gold-300 bg-gold-50 text-sm">
                <span className="text-gold-700 font-medium">Gemma 2 (9B)</span>
              </div>
            </div>
            {showArtifacts && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="text-luxury-black-700 hover:text-gold-600"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </Button>
            )}
          </div>
        </div>

        {/* Messages */}
        <ScrollArea ref={scrollAreaRef} className="flex-1 p-4 bg-gradient-to-b from-white to-gold-50/30">
          <div className="space-y-4 max-w-4xl mx-auto">
            {messages.length === 0 ? (
              <div className="text-center py-20">
                <Hexagon className="w-12 h-12 mx-auto mb-4 text-gold-500" />
                <h2 className="text-2xl font-bold mb-2 text-luxury-black-900">어떤 과제를 도와드릴까요?</h2>
                <p className="text-luxury-black-600">레포트, 에세이, 독후감 등 모든 과제를 도와드립니다</p>
              </div>
            ) : (
              messages.map(message => (
                <ChatMessage key={message.id} message={message} />
              ))
            )}
            {isLoading && (
              <div className="flex items-center gap-2 text-luxury-black-600">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gold-500 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-gold-600 rounded-full animate-bounce delay-100" />
                  <span className="w-2 h-2 bg-gold-700 rounded-full animate-bounce delay-200" />
                </div>
                <span>AI가 생각하고 있습니다...</span>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="border-t border-gold-200 bg-white p-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage()
                  }
                }}
                placeholder="메시지를 입력하세요..."
                className="min-h-[60px] resize-none border-gold-200 focus:border-gold-500"
                rows={2}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className="bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-white shadow-lg"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Side Panel - Artifact or Feedback */}
      <AnimatePresence>
        {/* Artifact Panel */}
        {showArtifacts && activeArtifact && !showFeedback && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: '50%', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="border-l border-gold-200 bg-white flex flex-col overflow-hidden"
          >
            {/* Artifact Header */}
            <div className="border-b border-gold-200 px-4 py-3 flex items-center justify-between bg-gradient-to-r from-gold-50 to-white">
              <h2 className="font-semibold text-luxury-black-900">Artifact Preview</h2>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => {}} className="text-luxury-black-700 hover:text-gold-600">
                  <Copy className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => {}} className="text-luxury-black-700 hover:text-gold-600">
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowArtifacts(false)}
                  className="text-luxury-black-700 hover:text-gold-600"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Artifact Content */}
            <div className="flex-1 overflow-hidden bg-gradient-to-b from-white to-gold-50/30">
              {activeArtifact && getArtifact(activeArtifact) && (
                <ArtifactRenderer
                  artifact={getArtifact(activeArtifact)!}
                />
              )}
            </div>
          </motion.div>
        )}
        
        {/* Feedback Panel */}
        {showFeedback && !showArtifacts && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: '50%', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="border-l border-gold-200 bg-white flex flex-col overflow-hidden"
          >
            {/* Feedback Header */}
            <div className="border-b border-gold-200 px-4 py-3 flex items-center justify-between bg-gradient-to-r from-gold-50 to-white">
              <h2 className="font-semibold text-luxury-black-900">실시간 피드백</h2>
              <div className="flex items-center gap-2">
                <GradeSelector 
                  selectedGrade={targetGrade} 
                  onGradeChange={setTargetGrade} 
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowFeedback(false)}
                  className="text-luxury-black-700 hover:text-gold-600"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Feedback Content */}
            <ScrollArea className="flex-1 p-4">
              <FeedbackPanel
                text={input}
                targetGrade={targetGrade}
                onSuggestionApply={(suggestion) => {
                  setInput(suggestion);
                }}
                autoCheck={true}
                showAIDetection={true}
              />
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}