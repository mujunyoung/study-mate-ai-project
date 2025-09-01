'use client'

import { useState, useRef, useEffect } from 'react'
import { Message } from '@/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Sparkles, 
  FileText, 
  X, 
  Search, 
  ExternalLink, 
  Eye,
  MoreVertical,
  Copy,
  Edit2,
  Trash2,
  Check,
  Clock
} from 'lucide-react'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ConversationSidebar } from './ConversationSidebar'
import { motion, AnimatePresence } from 'framer-motion'

interface EnhancedMessage extends Message {
  timestamp?: string
  edited?: boolean
  editedAt?: string
}

interface Conversation {
  id: string
  title: string
  lastMessage?: string
  createdAt: string
  updatedAt: string
}

interface ChatInterfaceProps {
  conversationId?: string
}

export function EnhancedChatInterface({ conversationId: initialConversationId }: ChatInterfaceProps = {}) {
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
  
  // New states for enhanced features
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null)
  const [editedContent, setEditedContent] = useState('')
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null)
  const [showSidebar, setShowSidebar] = useState(true)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversationId, setCurrentConversationId] = useState(initialConversationId)
  const [isTyping, setIsTyping] = useState(false)
  
  const { messages: rawMessages, isLoading, sendMessage, error } = useChat({ 
    modelType: selectedModel,
    conversationId: currentConversationId
  })
  
  // Transform messages to include timestamps
  const messages: EnhancedMessage[] = rawMessages.map(msg => ({
    ...msg,
    timestamp: msg.timestamp || new Date().toISOString()
  }))
  
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load conversations on mount
  useEffect(() => {
    loadConversations()
  }, [])

  // Simulate typing indicator
  useEffect(() => {
    if (isLoading) {
      setIsTyping(true)
      const timer = setTimeout(() => setIsTyping(false), 500)
      return () => clearTimeout(timer)
    }
  }, [isLoading])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadConversations = () => {
    // Simulate loading conversations from storage
    const storedConversations = [
      {
        id: '1',
        title: '수학 질문',
        lastMessage: '피타고라스 정리에 대해 설명해드렸습니다.',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: '2',
        title: 'PPT 작성',
        lastMessage: '환경보호 PPT를 생성했습니다.',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        updatedAt: new Date(Date.now() - 172800000).toISOString()
      }
    ]
    setConversations(storedConversations)
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return '방금 전'
    if (diffMins < 60) return `${diffMins}분 전`
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}시간 전`
    
    return date.toLocaleString('ko-KR', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleEditMessage = (message: EnhancedMessage) => {
    setEditingMessageId(message.id)
    setEditedContent(message.content)
  }

  const handleSaveEdit = async () => {
    if (editingMessageId && editedContent.trim()) {
      // Update message in state
      // In real app, this would update the database
      const updatedMessages = messages.map(msg => 
        msg.id === editingMessageId 
          ? { ...msg, content: editedContent, edited: true, editedAt: new Date().toISOString() }
          : msg
      )
      
      setEditingMessageId(null)
      setEditedContent('')
    }
  }

  const handleDeleteMessage = (messageId: string) => {
    // In real app, this would delete from database
    const confirmed = window.confirm('이 메시지를 삭제하시겠습니까?')
    if (confirmed) {
      // Remove message from state
      console.log('Deleting message:', messageId)
    }
  }

  const handleCopyMessage = async (content: string) => {
    await navigator.clipboard.writeText(content)
    // Show toast notification
  }

  const handleNewConversation = () => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title: '새 대화',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    setConversations([newConversation, ...conversations])
    setCurrentConversationId(newConversation.id)
  }

  const handleDeleteConversation = (id: string) => {
    setConversations(conversations.filter(c => c.id !== id))
    if (currentConversationId === id) {
      setCurrentConversationId(undefined)
    }
  }

  const handleUpdateConversationTitle = (id: string, title: string) => {
    setConversations(conversations.map(c => 
      c.id === id ? { ...c, title } : c
    ))
  }

  // Document creation detection
  const detectDocumentRequest = (text: string): { isDocument: boolean; type?: DocumentContent['type']; title?: string } => {
    const patterns = [
      { regex: /(?:PPT|ppt|피피티|발표|프레젠테이션|파워포인트).*(?:작성|만들|생성|제작|준비|해줘|해 줘|부탁)/i, type: 'ppt' as const },
      { regex: /(?:작성|만들|생성|제작|준비|해줘|해 줘|부탁).*(?:PPT|ppt|피피티|발표|프레젠테이션|파워포인트)/i, type: 'ppt' as const },
      { regex: /(?:보고서|리포트|report|레포트).*(?:작성|만들|생성|제작|써|쓰기|해줘|해 줘|부탁)/i, type: 'report' as const },
      { regex: /(?:작성|만들|생성|제작|써|쓰기|해줘|해 줘|부탁).*(?:보고서|리포트|report|레포트)/i, type: 'report' as const },
      { regex: /(?:편지|letter|메일|이메일).*(?:작성|만들|생성|써|쓰기|보내|해줘|해 줘|부탁)/i, type: 'letter' as const },
      { regex: /(?:작성|만들|생성|써|쓰기|보내|해줘|해 줘|부탁).*(?:편지|letter|메일|이메일)/i, type: 'letter' as const },
    ]

    for (const pattern of patterns) {
      if (pattern.regex.test(text)) {
        const titleMatch = text.match(/(?:제목|주제|topic|테마|about|관련|대한)[:\s]*["']?([^\n.!?"']+)["']?/i) ||
                          text.match(/["']([^"']+)["']/)
        
        let title = titleMatch?.[1]?.trim()
        if (!title) {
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
        await sendMessage(userInput)
        const searchResults = await searchAcademicPapers(
          academicQuery.query,
          academicQuery.source || 'all'
        )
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
    
    const response = await sendMessage(userInput)
    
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

  const handleDocumentEdit = async (newContent: string) => {
    if (!activeDocument) return
    
    setActiveDocument({
      ...activeDocument,
      content: newContent,
      updatedAt: new Date().toISOString()
    })

    const editMessage = `문서가 수정되었습니다. 수정된 내용을 확인하고 개선 제안을 해주세요:\n\n${newContent.substring(0, 500)}${newContent.length > 500 ? '...' : ''}`
    await sendMessage(editMessage)
  }

  return (
    <div className="flex h-full bg-gradient-to-br from-background via-background to-primary/5">
      {/* Conversation Sidebar */}
      <ConversationSidebar
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={setCurrentConversationId}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
        onUpdateTitle={handleUpdateConversationTitle}
        isOpen={showSidebar}
        onToggle={() => setShowSidebar(!showSidebar)}
      />

      {/* Main Chat Area */}
      <ResizablePanelGroup
        direction="horizontal"
        className="flex-1"
      >
        <ResizablePanel defaultSize={showDocument ? 50 : 100} minSize={30}>
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="border-b bg-gradient-to-r from-background/95 to-primary/5 backdrop-blur flex-shrink-0">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-lg">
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
                    <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center mb-4 shadow-lg animate-pulse">
                      <Sparkles className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">StudyMate AI와 함께 학습하세요!</h2>
                    <p className="text-muted-foreground max-w-md mb-4">
                      대화로 모든 것을 해결하세요! 질문하기, PPT 만들기, 보고서 작성, 편지 쓰기, 학술 자료 검색까지!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 px-4 pb-4">
                    <AnimatePresence>
                      {messages.map((message, index) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3 }}
                          className={cn(
                            "flex gap-3 group",
                            message.role === 'user' ? "flex-row-reverse" : "flex-row"
                          )}
                          onMouseEnter={() => setHoveredMessageId(message.id)}
                          onMouseLeave={() => setHoveredMessageId(null)}
                        >
                          {/* Avatar */}
                          <div className="flex-shrink-0">
                            {message.role === 'user' ? (
                              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-primary/80 flex items-center justify-center shadow-md">
                                <User className="w-5 h-5 text-primary-foreground" />
                              </div>
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-md">
                                <Bot className="w-5 h-5 text-white" />
                              </div>
                            )}
                          </div>

                          {/* Message Content */}
                          <div className={cn(
                            "flex-1 max-w-[85%]",
                            message.role === 'user' ? "flex justify-end" : ""
                          )}>
                            <div className="relative">
                              {editingMessageId === message.id ? (
                                <div className="flex gap-2">
                                  <Textarea
                                    value={editedContent}
                                    onChange={(e) => setEditedContent(e.target.value)}
                                    className="flex-1"
                                    autoFocus
                                  />
                                  <div className="flex flex-col gap-1">
                                    <Button size="sm" onClick={handleSaveEdit} className="bg-gradient-to-r from-success to-success/80 hover:from-success/90 hover:to-success/70 text-white transition-all duration-200">
                                      <Check className="w-4 h-4" />
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => {
                                        setEditingMessageId(null)
                                        setEditedContent('')
                                      }}
                                    >
                                      <X className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className={cn(
                                    "rounded-2xl px-4 py-3 transition-all duration-200 hover:shadow-md",
                                    message.role === 'user' 
                                      ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-sm" 
                                      : "bg-card/80 backdrop-blur border border-border/50"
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
                                          }}
                                        >
                                          {message.content}
                                        </ReactMarkdown>
                                      </div>
                                    ) : (
                                      <p className="whitespace-pre-wrap">{message.content}</p>
                                    )}
                                    
                                    {/* Timestamp and edit indicator */}
                                    <div className="flex items-center gap-2 mt-2 text-xs opacity-70">
                                      <Clock className="w-3 h-3" />
                                      <span>{formatTimestamp(message.timestamp!)}</span>
                                      {message.edited && (
                                        <>
                                          <span>•</span>
                                          <span>수정됨</span>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  {/* Message Actions */}
                                  {hoveredMessageId === message.id && (
                                    <div className={cn(
                                      "absolute top-0",
                                      message.role === 'user' ? "left-0 -translate-x-full pr-2" : "right-0 translate-x-full pl-2"
                                    )}>
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-primary/10"
                                          >
                                            <MoreVertical className="w-4 h-4" />
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align={message.role === 'user' ? "end" : "start"}>
                                          <DropdownMenuItem onClick={() => handleCopyMessage(message.content)}>
                                            <Copy className="mr-2 h-4 w-4" />
                                            복사
                                          </DropdownMenuItem>
                                          {message.role === 'user' && (
                                            <DropdownMenuItem onClick={() => handleEditMessage(message)}>
                                              <Edit2 className="mr-2 h-4 w-4" />
                                              수정
                                            </DropdownMenuItem>
                                          )}
                                          <DropdownMenuSeparator />
                                          <DropdownMenuItem 
                                            onClick={() => handleDeleteMessage(message.id)}
                                            className="text-destructive"
                                          >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            삭제
                                          </DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {/* Typing Indicator */}
                    {(isLoading || isSearching || isTyping) && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex gap-3"
                      >
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-md animate-pulse">
                            {isSearching ? <Search className="w-5 h-5 text-white animate-pulse" /> : <Bot className="w-5 h-5 text-white" />}
                          </div>
                        </div>
                        <div className="bg-card/80 backdrop-blur border border-border/50 rounded-2xl px-4 py-3 shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="flex space-x-1">
                              <motion.div
                                className="w-2 h-2 bg-primary rounded-full"
                                animate={{ y: [0, -8, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                              />
                              <motion.div
                                className="w-2 h-2 bg-primary rounded-full"
                                animate={{ y: [0, -8, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                              />
                              <motion.div
                                className="w-2 h-2 bg-primary rounded-full"
                                animate={{ y: [0, -8, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                              />
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {isSearching ? '학술 자료를 검색중입니다...' : 'AI가 답변을 생성중입니다...'}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="border-t bg-gradient-to-t from-primary/5 to-background flex-shrink-0">
              <div className="w-full max-w-4xl mx-auto px-4 py-3">
                <form onSubmit={handleSubmit}>
                  {attachedFile && (
                    <div className="mb-2 p-2 bg-accent/10 border border-accent/20 rounded-lg text-sm flex items-center justify-between">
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
                        className="resize-none min-h-[60px] max-h-[120px] pr-12 border-primary/20 focus:border-primary transition-colors duration-200"
                        disabled={isLoading || isSearching}
                        rows={2}
                      />
                      <Button 
                        type="submit" 
                        size="icon"
                        className="absolute right-1 bottom-1 h-8 w-8 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white transition-all duration-200 shadow-md hover:shadow-lg"
                        disabled={!input.trim() || isLoading || isSearching}
                      >
                        <Send className="w-4 h-4" />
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

        {/* Document Preview Panel */}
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
    </div>
  )
}