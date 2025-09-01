'use client'

import { useState, useRef, useEffect } from 'react'
import { Message } from '@/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, Bot, User, Loader2, Sparkles, FileText, X, Search, ExternalLink, Eye } from 'lucide-react'
import { FileUploadButton } from './FileUploadButton'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useChat } from '@/hooks/useChat'
import { cn } from '@/lib/utils'
import { DocumentPreview, DocumentContent } from '../documents/DocumentPreview'
import { PPTPreview } from './PPTPreview'
import { detectAcademicQuery, searchAcademicPapers, formatAcademicResponse } from '@/lib/academic/academic-chat-integration'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable'

interface ChatInterfaceProps {
  conversationId?: string
}

export function ChatInterface({ conversationId }: ChatInterfaceProps = {}) {
  const [input, setInput] = useState('')
  const [selectedModel, setSelectedModel] = useState<'claude' | 'gpt'>('claude')
  const [attachedFile, setAttachedFile] = useState<{ content: string; name: string } | null>(null)
  const [activeDocument, setActiveDocument] = useState<DocumentContent | null>(null)
  const [showDocument, setShowDocument] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [documentContent, setDocumentContent] = useState<string>('')
  const [documentTitle, setDocumentTitle] = useState<string>('')
  const [documentType, setDocumentType] = useState<'ppt' | 'report' | 'letter' | null>(null)
  const [lastDocument, setLastDocument] = useState<{content: string, title: string, type: string} | null>(null)
  
  const { messages, isLoading, sendMessage, error } = useChat({ 
    modelType: selectedModel,
    conversationId 
  })
  
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Document creation detection
  const detectDocumentRequest = (text: string): { isDocument: boolean; type?: DocumentContent['type']; title?: string } => {
    const patterns = [
      { regex: /(?:PPT|ppt|피피티|발표|프레젠테이션|파워포인트).*(?:작성|만들|생성|제작|준비|해줘|해 줘|부탁)/i, type: 'ppt' as const },
      { regex: /(?:작성|만들|생성|제작|준비|해줘|해 줘|부탁).*(?:PPT|ppt|피피티|발표|프레젠테이션|파워포인트)/i, type: 'ppt' as const },
      { regex: /(?:보고서|리포트|report|레포트).*(?:작성|만들|생성|제작|써|쓰기|해줘|해 줘|부탁)/i, type: 'report' as const },
      { regex: /(?:작성|만들|생성|제작|써|쓰기|해줘|해 줘|부탁).*(?:보고서|리포트|report|레포트)/i, type: 'report' as const },
      { regex: /(?:편지|letter|메일|이메일).*(?:작성|만들|생성|써|쓰기|보내|해줘|해 줘|부탁)/i, type: 'letter' as const },
      { regex: /(?:작성|만들|생성|써|쓰기|보내|해줘|해 줘|부탁).*(?:편지|letter|메일|이메일)/i, type: 'letter' as const },
      { regex: /(?:에세이|essay|수필|글).*(?:작성|만들|생성|써|쓰기|해줘|해 줘|부탁)/i, type: 'essay' as const },
      { regex: /(?:작성|만들|생성|써|쓰기|해줘|해 줘|부탁).*(?:에세이|essay|수필)/i, type: 'essay' as const },
    ]

    for (const pattern of patterns) {
      if (pattern.regex.test(text)) {
        // Extract title from various patterns
        const titleMatch = text.match(/(?:제목|주제|topic|테마|about|관련|대한)[:\s]*["']?([^\n.!?"']+)["']?/i) ||
                          text.match(/["']([^"']+)["']/) ||
                          text.match(/(?:PPT|ppt|피피티|발표|프레젠테이션|보고서|리포트|report|편지|letter)[\s]*(?:제목|주제)?[:\s]*([^\n.!?]+)/i)
        
        // Extract the main topic from the text if no explicit title
        let title = titleMatch?.[1]?.trim()
        if (!title) {
          // Try to extract the topic from common patterns
          const topicMatch = text.match(/(?:에 대한|에 관한|about|regarding|on)\s+([^\n.!?]+)/i)
          title = topicMatch?.[1]?.trim() || '새 문서'
        }
        
        return {
          isDocument: true,
          type: pattern.type,
          title: title
        }
      }
    }

    return { isDocument: false }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading || isSearching) return

    let userInput = input
    
    // 파일이 첨부되어 있으면 내용 추가
    if (attachedFile) {
      userInput = `${userInput}\n\n파일 내용:\n${attachedFile.content}`
      setAttachedFile(null)
    }

    // Check for academic search request
    const academicQuery = await detectAcademicQuery(userInput)
    if (academicQuery.isAcademic && academicQuery.query) {
      setInput('')
      setIsSearching(true)
      
      try {
        // Send user message first
        await sendMessage(userInput)
        
        // Perform academic search
        const searchResults = await searchAcademicPapers(
          academicQuery.query,
          academicQuery.source || 'all'
        )
        
        // Send search results as assistant message
        const formattedResponse = formatAcademicResponse(searchResults, userInput)
        await sendMessage(`📚 학술 검색 결과:\n\n${formattedResponse}`)
      } catch (error) {
        console.error('Academic search error:', error)
        await sendMessage('학술 검색 중 오류가 발생했습니다. 다시 시도해주세요.')
      } finally {
        setIsSearching(false)
      }
      return
    }
    
    // Check if user is requesting document creation
    const docRequest = detectDocumentRequest(userInput)
    if (docRequest.isDocument) {
      userInput = `${userInput}\n\n[중요: 구조화된 문서 형식으로 작성해주세요. 마크다운 형식을 사용하고, 섹션을 명확히 구분해주세요.]`
    }
    
    setInput('')
    
    // Send message and handle response
    const response = await sendMessage(userInput)
    
    // If document was requested and response received, create document preview
    if (docRequest.isDocument && response) {
      const docData = {
        content: response,
        title: docRequest.title!,
        type: docRequest.type!
      }
      setLastDocument(docData)
      setDocumentContent(response)
      setDocumentTitle(docRequest.title!)
      setDocumentType(docRequest.type as 'ppt' | 'report' | 'letter')
      // Don't auto-open, let user click the button
      
      const newDocument: DocumentContent = {
        id: Date.now().toString(),
        type: docRequest.type!,
        title: docRequest.title!,
        content: response,
        metadata: {
          gradeLevel: selectedModel === 'claude' ? 'high' : 'middle'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      setActiveDocument(newDocument)
    }
  }
  
  const handleFileProcessed = (content: string, fileName: string) => {
    setAttachedFile({ content, name: fileName })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e as any)
    }
  }

  // Handle document edit from preview
  const handleDocumentEdit = async (newContent: string) => {
    if (!activeDocument) return
    
    setActiveDocument({
      ...activeDocument,
      content: newContent,
      updatedAt: new Date().toISOString()
    })

    // Send edit request to AI for acknowledgment
    const editMessage = `문서가 수정되었습니다. 수정된 내용을 확인하고 개선 제안을 해주세요:\n\n${newContent.substring(0, 500)}${newContent.length > 500 ? '...' : ''}`
    await sendMessage(editMessage)
  }

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="h-full"
    >
      {/* Main Chat Area */}
      <ResizablePanel defaultSize={showDocument ? 50 : 100} minSize={30}>
        <div className="flex flex-col h-full">
        {/* Header */}
        <div className="border-b bg-background/95 backdrop-blur flex-shrink-0">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold">StudyMate AI</span>
            </div>
            <Select value={selectedModel} onValueChange={(value: any) => setSelectedModel(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="claude">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4" />
                    Claude Haiku (초경량)
                  </div>
                </SelectItem>
                <SelectItem value="gpt">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4" />
                    GPT-4
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto py-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[50vh] text-center px-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mb-4">
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold mb-2">StudyMate AI와 함께 학습하세요!</h2>
                <p className="text-muted-foreground max-w-md mb-4">
                  대화로 모든 것을 해결하세요! 질문하기, PPT 만들기, 보고서 작성, 편지 쓰기, 학술 자료 검색까지!
                </p>
                <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">이렇게 말해보세요:</div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <Button variant="outline" size="sm" onClick={() => setInput("환경보호에 대한 PPT 만들어줘")}>
                      📊 "환경보호 PPT 만들어줘"
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setInput("인공지능에 관한 보고서 작성해줘")}>
                      📝 "AI 보고서 작성해줘"
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setInput("선생님께 감사 편지 써줘")}>
                      ✉️ "감사 편지 써줘"
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setInput("machine learning 최신 논문 찾아줘")}>
                      🔍 "ML 논문 찾아줘"
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setInput("피타고라스 정리 쉽게 설명해줘")}>
                      📐 "수학 개념 설명해줘"
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 px-4 pb-4">
                {messages.map((message, index) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
                      message.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {/* Avatar */}
                    <div className="flex-shrink-0">
                      {message.role === 'user' ? (
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                          <User className="w-5 h-5 text-primary-foreground" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                          <Bot className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Message Content */}
                    <div className={cn(
                      "flex-1 max-w-[85%]",
                      message.role === 'user' ? "flex justify-end" : ""
                    )}>
                      <div className={cn(
                        "rounded-2xl px-4 py-3",
                        message.role === 'user' 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-muted/50 border"
                      )}>
                        {message.role === 'assistant' ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            <ReactMarkdown
                              components={{
                                code({ node, inline, className, children, ...props }: any) {
                                  const match = /language-(\w+)/.exec(className || '')
                                  return !inline && match ? (
                                    <SyntaxHighlighter
                                      style={oneDark}
                                      language={match[1]}
                                      PreTag="div"
                                      {...props}
                                    >
                                      {String(children).replace(/\n$/, '')}
                                    </SyntaxHighlighter>
                                  ) : (
                                    <code className="bg-muted px-1 py-0.5 rounded text-sm" {...props}>
                                      {children}
                                    </code>
                                  )
                                },
                                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                ul: ({ children }) => <ul className="list-disc pl-4 mb-2">{children}</ul>,
                                ol: ({ children }) => <ol className="list-decimal pl-4 mb-2">{children}</ol>,
                              }}
                            >
                              {message.content}
                            </ReactMarkdown>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">{message.content}</p>
                        )}
                        
                        {/* Artifact-style button for documents */}
                        {message.role === 'assistant' && lastDocument && 
                         messages[messages.length - 1].id === message.id && (
                          <div className="mt-3 pt-3 border-t">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setDocumentContent(lastDocument.content)
                                setDocumentTitle(lastDocument.title)
                                setDocumentType(lastDocument.type as 'ppt' | 'report' | 'letter')
                                setShowDocument(true)
                              }}
                              className="flex items-center gap-2 hover:bg-primary/10"
                            >
                              <Eye className="w-4 h-4" />
                              {lastDocument.type === 'ppt' ? 'PPT 미리보기' : 
                               lastDocument.type === 'report' ? '보고서 보기' :
                               lastDocument.type === 'letter' ? '편지 보기' : '문서 보기'}
                              <ExternalLink className="w-3 h-3 ml-1" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {(isLoading || isSearching) && (
                  <div className="flex gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center animate-pulse">
                        {isSearching ? <Search className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                      </div>
                    </div>
                    <div className="bg-muted/50 border rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                        <span className="text-sm text-muted-foreground animate-pulse">
                          {isSearching ? '학술 자료를 검색중입니다...' : 'AI가 답변을 생성중입니다...'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="flex items-start gap-3 bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                    <div className="text-destructive">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-destructive">오류가 발생했습니다</p>
                      <p className="text-sm text-destructive/80 mt-1">{error.message || error}</p>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area - Fixed at bottom */}
        <div className="border-t bg-background flex-shrink-0">
          <div className="w-full max-w-4xl mx-auto px-4 py-3">
            <form onSubmit={handleSubmit}>
              {/* 첨부된 파일 표시 */}
              {attachedFile && (
                <div className="mb-2 p-2 bg-muted rounded-lg text-sm flex items-center justify-between">
                  <span>📎 첨부됨: {attachedFile.name}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setAttachedFile(null)}
                  >
                    제거
                  </Button>
                </div>
              )}
              
              <div className="flex gap-2 items-end">
                <FileUploadButton 
                  onFileProcessed={handleFileProcessed}
                  disabled={isLoading || isSearching}
                />
                <div className="flex-1 relative">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="무엇이든 물어보세요! 예: 'PPT 만들어줘', '보고서 작성해줘', '편지 써줘', '논문 찾아줘'..."
                    className="resize-none min-h-[60px] max-h-[120px] pr-12"
                    disabled={isLoading || isSearching}
                    rows={2}
                  />
                  <Button 
                    type="submit" 
                    size="icon"
                    className="absolute right-1 bottom-1 h-8 w-8"
                    disabled={!input.trim() || isLoading || isSearching}
                  >
                    {isLoading || isSearching ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
        </div>
      </ResizablePanel>

      {/* Resizable Handle */}
      {showDocument && (
        <ResizableHandle withHandle className="bg-border" />
      )}

      {/* Document Preview Panel - Claude Style */}
      {showDocument && documentType === 'ppt' && (
        <ResizablePanel defaultSize={50} minSize={30}>
          <div className="flex flex-col h-full bg-background overflow-hidden">
            <PPTPreview
              content={documentContent}
              title={documentTitle}
              onClose={() => {
                setShowDocument(false)
                setDocumentType(null)
              }}
              onEdit={(content) => {
                setDocumentContent(content)
                handleDocumentEdit(content)
              }}
            />
          </div>
        </ResizablePanel>
      )}
      
      {/* Other Document Types */}
      {showDocument && activeDocument && documentType !== 'ppt' && (
        <ResizablePanel defaultSize={50} minSize={30}>
          <div className="flex flex-col h-full">
            <DocumentPreview
              document={activeDocument}
              onEdit={handleDocumentEdit}
              onClose={() => {
                setShowDocument(false)
                setDocumentType(null)
              }}
              className="h-full"
            />
          </div>
        </ResizablePanel>
      )}
    </ResizablePanelGroup>
  )
}