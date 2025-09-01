'use client'

import { useState, useRef, useEffect } from 'react'
import { Message } from '@/types'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Sparkles,
  MoreVertical,
  Copy,
  Edit2,
  Trash2,
  Check,
  Clock,
  Code
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useChat } from '@/hooks/useChat'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { useArtifacts } from '@/contexts/ArtifactsContext'
import { extractArtifacts, markArtifactReferences } from '@/lib/artifactDetector'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface EnhancedMessage extends Message {
  timestamp?: string
  edited?: boolean
  editedAt?: string
  artifactIds?: string[]
}

export function ChatWithArtifacts() {
  const [input, setInput] = useState('')
  const [selectedModel, setSelectedModel] = useState<'claude' | 'gpt'>('claude')
  const { messages: rawMessages, isLoading, sendMessage, error } = useChat({ 
    modelType: selectedModel
  })
  
  // Artifacts integration
  const { addArtifact, artifacts, setActiveArtifact } = useArtifacts()
  const [processedMessageIds, setProcessedMessageIds] = useState<Set<string>>(new Set())
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Transform messages to include timestamps and artifacts
  const messages: EnhancedMessage[] = rawMessages.map(msg => ({
    ...msg,
    timestamp: msg.timestamp || new Date().toISOString()
  }))

  // Process AI messages for artifacts
  useEffect(() => {
    messages.forEach(message => {
      if (
        message.role === 'assistant' && 
        message.id && 
        !processedMessageIds.has(message.id)
      ) {
        const detectedArtifacts = extractArtifacts(message.content)
        
        if (detectedArtifacts.length > 0) {
          const artifactIds: string[] = []
          
          detectedArtifacts.forEach(artifactData => {
            const id = addArtifact(artifactData)
            artifactIds.push(id)
          })
          
          // 첫 번째 아티팩트를 활성화
          if (artifactIds.length > 0) {
            setActiveArtifact(artifactIds[0])
          }
          
          // 처리된 메시지 ID 기록
          setProcessedMessageIds(prev => new Set([...prev, message.id]))
        }
      }
    })
  }, [messages, processedMessageIds, addArtifact, setActiveArtifact])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    
    await sendMessage(input)
    setInput('')
  }

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('ko-KR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <div className="border-b bg-gradient-to-r from-background/95 to-primary/5 backdrop-blur flex-shrink-0">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold">StudyMate AI with Artifacts</span>
          </div>
          <Select value={selectedModel} onValueChange={(value: any) => setSelectedModel(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="claude">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4" />
                  Claude Haiku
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
      <ScrollArea className="flex-1 overflow-y-auto" ref={scrollAreaRef}>
        <div className="max-w-4xl mx-auto py-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center px-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center mb-4 shadow-lg animate-pulse">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-2">StudyMate AI + Artifacts</h2>
              <p className="text-muted-foreground max-w-md mb-4">
                코드와 문서를 실시간으로 생성하고 편집할 수 있습니다!
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                <Button variant="outline" size="sm" onClick={() => setInput("React로 투두리스트 만들어줘")}>
                  <Code className="w-4 h-4 mr-2" />
                  React 컴포넌트
                </Button>
                <Button variant="outline" size="sm" onClick={() => setInput("HTML로 포트폴리오 페이지 만들어줘")}>
                  <Code className="w-4 h-4 mr-2" />
                  HTML 페이지
                </Button>
                <Button variant="outline" size="sm" onClick={() => setInput("README 문서 작성해줘")}>
                  <Code className="w-4 h-4 mr-2" />
                  Markdown
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 px-4 pb-4">
              <AnimatePresence>
                {messages.map((message) => {
                  const hasArtifacts = artifacts.some(a => 
                    message.content.includes(a.title) || 
                    message.content.includes('```')
                  )
                  
                  return (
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
                          <div className={cn(
                            "rounded-2xl px-4 py-3 transition-all duration-200 hover:shadow-md",
                            message.role === 'user' 
                              ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-sm" 
                              : "bg-card/80 backdrop-blur border border-border/50",
                            hasArtifacts && message.role === 'assistant' && "border-primary/30"
                          )}>
                            {hasArtifacts && message.role === 'assistant' && (
                              <div className="flex items-center gap-2 mb-2 pb-2 border-b border-primary/20">
                                <Code className="w-4 h-4 text-primary" />
                                <span className="text-xs text-primary">
                                  아티팩트가 생성되었습니다
                                </span>
                              </div>
                            )}
                            
                            {message.role === 'assistant' ? (
                              <div className="prose prose-sm dark:prose-invert max-w-none">
                                <ReactMarkdown
                                  components={{
                                    code({ node, inline, className, children, ...props }: any) {
                                      const match = /language-(\w+)/.exec(className || '')
                                      
                                      // 인라인 코드는 아티팩트로 만들지 않음
                                      if (inline) {
                                        return (
                                          <code className="bg-muted px-1 py-0.5 rounded text-sm" {...props}>
                                            {children}
                                          </code>
                                        )
                                      }
                                      
                                      // 코드 블록은 간단하게 표시 (아티팩트로 이미 처리됨)
                                      return (
                                        <div className="my-2 p-3 bg-muted/50 rounded-lg border border-border">
                                          <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs text-muted-foreground">
                                              {match?.[1] || 'code'}
                                            </span>
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              onClick={() => handleCopyMessage(String(children))}
                                            >
                                              <Copy className="w-3 h-3" />
                                            </Button>
                                          </div>
                                          <pre className="text-xs overflow-x-auto">
                                            <code>{String(children).replace(/\n$/, '')}</code>
                                          </pre>
                                        </div>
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
                            
                            {/* Timestamp */}
                            <div className="flex items-center gap-2 mt-2 text-xs opacity-70">
                              <Clock className="w-3 h-3" />
                              <span>{formatTimestamp(message.timestamp!)}</span>
                            </div>
                          </div>

                          {/* Message Actions */}
                          <div className={cn(
                            "absolute top-0 opacity-0 group-hover:opacity-100 transition-all duration-200",
                            message.role === 'user' ? "left-0 -translate-x-full pr-2" : "right-0 translate-x-full pl-2"
                          )}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 hover:bg-primary/10"
                                >
                                  <MoreVertical className="w-4 h-4 text-gray-500" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align={message.role === 'user' ? "end" : "start"}>
                                <DropdownMenuItem onClick={() => handleCopyMessage(message.content)}>
                                  <Copy className="mr-2 h-4 w-4" />
                                  복사
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>

              {/* Typing Indicator */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex gap-3"
                >
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-md animate-pulse">
                      <Bot className="w-5 h-5 text-white" />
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
                        AI가 답변을 생성중입니다...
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
            <div className="flex gap-2 items-end">
              <div className="flex-1 relative">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSubmit(e as any)
                    }
                  }}
                  placeholder="코드나 문서를 생성해보세요. 예: 'React로 투두리스트 만들어줘'"
                  className="resize-none min-h-[60px] max-h-[120px] pr-12 border-primary/20 focus:border-primary transition-colors duration-200"
                  disabled={isLoading}
                  rows={2}
                />
                <Button 
                  type="submit" 
                  size="icon"
                  className="absolute right-1 bottom-1 h-8 w-8 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white transition-all duration-200 shadow-md hover:shadow-lg"
                  disabled={!input.trim() || isLoading}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}