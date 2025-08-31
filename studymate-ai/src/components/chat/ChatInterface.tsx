'use client'

import { useState, useRef, useEffect } from 'react'
import { Message } from '@/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, Bot, User, Loader2, Sparkles, FileText, X } from 'lucide-react'
import { FileUploadButton } from './FileUploadButton'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useChat } from '@/hooks/useChat'
import { cn } from '@/lib/utils'
import { DocumentPreview, DocumentContent } from './DocumentPreview'
import { QuickDocumentButtons } from './QuickDocumentButtons'
import { detectAcademicQuery, searchAcademicPapers, formatAcademicResponse } from '@/lib/academic/academic-chat-integration'

export function ChatInterface() {
  const [input, setInput] = useState('')
  const [selectedModel, setSelectedModel] = useState<'claude' | 'gpt'>('claude')
  const [attachedFile, setAttachedFile] = useState<{ content: string; name: string } | null>(null)
  const [activeDocument, setActiveDocument] = useState<DocumentContent | null>(null)
  const [showDocument, setShowDocument] = useState(false)
  const { messages, isLoading, sendMessage, error } = useChat({ modelType: selectedModel })
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Document creation detection
  const detectDocumentRequest = (text: string): { isDocument: boolean; type?: DocumentContent['type']; title?: string } => {
    const patterns = [
      { regex: /(?:작성|만들|생성).*(?:편지|letter)/i, type: 'letter' as const },
      { regex: /(?:작성|만들|생성).*(?:보고서|리포트|report)/i, type: 'report' as const },
      { regex: /(?:작성|만들|생성).*(?:발표|프레젠테이션|ppt|파워포인트)/i, type: 'ppt' as const },
      { regex: /(?:작성|만들|생성).*(?:에세이|essay|수필)/i, type: 'essay' as const },
      { regex: /(?:문서|자료|과제).*(?:작성|만들|생성)/i, type: 'general' as const },
    ]

    for (const pattern of patterns) {
      if (pattern.regex.test(text)) {
        // Extract title from the request
        const titleMatch = text.match(/(?:제목|주제|topic)[:\s]+([^\n.!?]+)/i) ||
                          text.match(/["']([^"']+)["']/)
        return {
          isDocument: true,
          type: pattern.type,
          title: titleMatch?.[1] || '새 문서'
        }
      }
    }

    return { isDocument: false }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    let userInput = input
    
    // 파일이 첨부되어 있으면 내용 추가
    if (attachedFile) {
      userInput = `${userInput}\n\n${attachedFile.content}`
      setAttachedFile(null) // 전송 후 파일 제거
    }

    // Check for academic search request
    const academicQuery = await detectAcademicQuery(userInput)
    if (academicQuery.isAcademic && academicQuery.query) {
      // Perform academic search
      setInput('')
      
      // Add user message to chat
      const userMessage: Message = {
        id: Date.now().toString(),
        conversation_id: '',
        role: 'user' as const,
        content: userInput,
        created_at: new Date().toISOString()
      }
      
      // Add assistant searching message
      const searchingMessage: Message = {
        id: (Date.now() + 1).toString(),
        conversation_id: '',
        role: 'assistant' as const,
        content: '🔍 학술 자료를 검색하고 있습니다...',
        created_at: new Date().toISOString()
      }
      
      // Update messages state
      const newMessages = [...messages, userMessage, searchingMessage]
      // Note: We need to update the messages through the parent component or state management
      
      // Perform search
      const searchResults = await searchAcademicPapers(
        academicQuery.query,
        academicQuery.source || 'all'
      )
      
      const formattedResponse = formatAcademicResponse(searchResults, userInput)
      
      // Update the last message with search results
      searchingMessage.content = formattedResponse
      
      return
    }
    
    // Check if user is requesting document creation
    const docRequest = detectDocumentRequest(userInput)
    if (docRequest.isDocument) {
      // Add instruction for structured document output
      userInput = `${userInput}\n\n[중요: 구조화된 문서 형식으로 작성해주세요. 마크다운 형식을 사용하고, 섹션을 명확히 구분해주세요.]`
    }
    
    setInput('')
    
    // Send message and handle response
    const response = await sendMessage(userInput)
    
    // If document was requested and response received, create document preview
    if (docRequest.isDocument && response) {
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
      setShowDocument(true)
    }
  }
  
  const handleFileProcessed = (content: string, fileName: string) => {
    setAttachedFile({ content, name: fileName })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  // Handle document edit from preview
  const handleDocumentEdit = async (newContent: string) => {
    if (!activeDocument) return
    
    // Update the document
    setActiveDocument({
      ...activeDocument,
      content: newContent,
      updatedAt: new Date().toISOString()
    })

    // Send edit request to AI for acknowledgment
    const editMessage = `문서가 수정되었습니다. 수정된 내용을 확인하고 피드백을 제공해주세요:\n\n${newContent.substring(0, 500)}${newContent.length > 500 ? '...' : ''}`
    await sendMessage(editMessage)
  }

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex h-[calc(100vh-60px)] bg-background">
      {/* Main Chat Area */}
      <div className={cn(
        "flex flex-col flex-1 transition-all duration-300",
        showDocument ? "w-1/2" : "w-full"
      )}>
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur flex-shrink-0">
        <div className="flex items-center justify-between px-4 py-3 max-w-4xl mx-auto">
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
      <div className="flex-1 overflow-y-auto" ref={scrollAreaRef}>
        <div className="max-w-4xl mx-auto py-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center px-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mb-4">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-2">StudyMate AI에 오신 것을 환영합니다!</h2>
              <p className="text-muted-foreground max-w-md">
                학습에 대한 질문을 자유롭게 물어보세요. AI가 당신의 학습을 도와드립니다.
              </p>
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
                  <div 
                    className={cn(
                      "flex-1 max-w-[85%]",
                      message.role === 'user' ? "flex justify-end" : ""
                    )}
                  >
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-3",
                        message.role === 'user' 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-muted/50 border"
                      )}
                    >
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
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center animate-pulse">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="bg-muted/50 border rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                      <span className="text-sm text-muted-foreground animate-pulse">AI가 답변을 생성중입니다</span>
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
                    <p className="text-sm text-destructive/80 mt-1">{error}</p>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Area - Fixed at bottom */}
      <div className="border-t bg-background flex-shrink-0">
        <div className="max-w-4xl mx-auto p-4">
          {/* Quick Document Buttons */}
          {messages.length === 0 && (
            <QuickDocumentButtons 
              onSelectType={(prompt) => setInput(prompt)}
              disabled={isLoading}
            />
          )}

        <form onSubmit={handleSubmit}>
          {/* 첨부된 파일 표시 */}
          {attachedFile && (
            <div className="mb-2 p-2 bg-muted rounded-lg text-sm">
              📎 첨부됨: {attachedFile.name}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="ml-2"
                onClick={() => setAttachedFile(null)}
              >
                제거
              </Button>
            </div>
          )}
          
          <div className="flex gap-3 items-end">
            <FileUploadButton 
              onFileProcessed={handleFileProcessed}
              disabled={isLoading}
            />
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="메시지를 입력하세요... (Shift+Enter로 줄바꿈)"
              className="resize-none min-h-[80px] max-h-[200px] flex-1"
              disabled={isLoading}
              rows={3}
            />
            <Button 
              type="submit" 
              size="icon"
              className="h-[80px] w-[80px]"
              disabled={!input.trim() || isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
        </form>
        </div>
      </div>
      </div>

      {/* Document Preview Panel */}
      {showDocument && activeDocument && (
        <div className="w-1/2 border-l flex flex-col">
          <div className="flex items-center justify-between p-2 border-b bg-muted/50">
            <span className="text-sm font-medium">문서 미리보기</span>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8"
              onClick={() => setShowDocument(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 p-4">
            <DocumentPreview
              document={activeDocument}
              onEdit={handleDocumentEdit}
              className="h-full"
            />
          </div>
        </div>
      )}
    </div>
  )
}