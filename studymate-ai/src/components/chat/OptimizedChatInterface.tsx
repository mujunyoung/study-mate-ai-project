'use client'

import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react'
import { motion, AnimatePresence, useDragControls } from 'framer-motion'
import { Message } from '@/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton, SkeletonMessage } from '@/components/ui/skeleton'
import { Progress, IndeterminateProgress } from '@/components/ui/progress'
import { 
  Send, Bot, User, Loader2, Sparkles, Menu, X, 
  ChevronDown, RefreshCw, Settings, Search, Plus
} from 'lucide-react'
import { useChat } from '@/hooks/useChat'
import { cn } from '@/lib/utils'
import { animations, variants, gestures } from '@/lib/animations'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import dynamic from 'next/dynamic'

// Lazy load heavy components
const DocumentPreview = dynamic(() => import('../documents/DocumentPreview').then(mod => ({ default: mod.DocumentPreview })), {
  loading: () => <Skeleton className="h-full w-full" />
})

const ConversationSidebar = dynamic(() => import('./ConversationSidebar').then(mod => ({ default: mod.ConversationSidebar })), {
  loading: () => <Skeleton className="h-full w-72" />
})

// Memoized message component for performance
const MessageItem = memo(({ 
  message, 
  onEdit, 
  onDelete, 
  onCopy 
}: { 
  message: Message
  onEdit?: (message: Message) => void
  onDelete?: (id: string) => void
  onCopy?: (content: string) => void
}) => {
  const [isLongPressed, setIsLongPressed] = useState(false)
  const longPressTimer = useRef<NodeJS.Timeout>()

  const handleTouchStart = useCallback(() => {
    longPressTimer.current = setTimeout(() => {
      setIsLongPressed(true)
      // Vibrate on mobile if supported
      if ('vibrate' in navigator) {
        navigator.vibrate(50)
      }
    }, 500)
  }, [])

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
    }
  }, [])

  return (
    <motion.div
      {...animations.fadeInUp}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className={cn(
        "flex gap-3 p-4 rounded-lg transition-all",
        message.role === 'user' ? "flex-row-reverse" : "flex-row",
        "hover:bg-accent/5 focus-within:ring-2 focus-within:ring-primary/20"
      )}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="article"
      aria-label={`Message from ${message.role === 'user' ? 'you' : 'AI'}`}
    >
      {/* Avatar with animation */}
      <motion.div 
        className="flex-shrink-0"
        whileHover={{ rotate: 360 }}
        transition={{ duration: 0.5 }}
      >
        <div className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center shadow-lg",
          message.role === 'user' 
            ? "bg-gradient-to-r from-primary to-primary/80" 
            : "bg-gradient-to-r from-primary to-secondary"
        )}>
          {message.role === 'user' ? (
            <User className="w-6 h-6 text-white" />
          ) : (
            <Bot className="w-6 h-6 text-white" />
          )}
        </div>
      </motion.div>

      {/* Message content with animations */}
      <div className={cn(
        "flex-1 max-w-[85%]",
        message.role === 'user' ? "text-right" : "text-left"
      )}>
        <motion.div
          className={cn(
            "inline-block rounded-2xl px-4 py-3",
            message.role === 'user' 
              ? "bg-gradient-to-r from-primary to-primary/90 text-white"
              : "bg-card border border-border/50",
            "shadow-sm hover:shadow-md transition-shadow"
          )}
          layoutId={`message-${message.id}`}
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
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="whitespace-pre-wrap">{message.content}</p>
          )}
        </motion.div>

        {/* Long press menu for mobile */}
        <AnimatePresence>
          {isLongPressed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="mt-2 flex gap-2 justify-end"
            >
              <Button size="sm" variant="ghost" onClick={() => onCopy?.(message.content)}>
                Copy
              </Button>
              {message.role === 'user' && (
                <Button size="sm" variant="ghost" onClick={() => onEdit?.(message)}>
                  Edit
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => onDelete?.(message.id)}>
                Delete
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setIsLongPressed(false)}>
                Cancel
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
})

MessageItem.displayName = 'MessageItem'

export function OptimizedChatInterface() {
  const [input, setInput] = useState('')
  const [selectedModel, setSelectedModel] = useState<'claude' | 'gpt'>('claude')
  const [showSidebar, setShowSidebar] = useState(false)
  const [showBottomSheet, setShowBottomSheet] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const dragControls = useDragControls()
  
  const { messages = [], isLoading, sendMessage, error } = useChat({ 
    modelType: selectedModel 
  })

  // Responsive breakpoint detection
  const [isMobile, setIsMobile] = useState(false)
  const [isTablet, setIsTablet] = useState(false)

  useEffect(() => {
    const checkBreakpoint = () => {
      setIsMobile(window.innerWidth < 768)
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024)
    }
    checkBreakpoint()
    window.addEventListener('resize', checkBreakpoint)
    return () => window.removeEventListener('resize', checkBreakpoint)
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Enter to send
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        handleSubmit(e as any)
      }
      // Escape to close modals
      if (e.key === 'Escape') {
        setShowSidebar(false)
        setShowBottomSheet(false)
      }
      // Ctrl/Cmd + / for search
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault()
        // Implement search functionality
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [input])

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Pull to refresh handler
  const handlePullToRefresh = useCallback(async () => {
    setIsRefreshing(true)
    // Implement refresh logic
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsRefreshing(false)
  }, [])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    
    try {
      const trimmedInput = input.trim()
      setInput('')
      await sendMessage(trimmedInput)
      inputRef.current?.focus()
    } catch (error) {
      console.error('Error sending message:', error)
      // Restore input on error
      setInput(input)
    }
  }, [input, isLoading, sendMessage])

  // Memoized values for performance
  const textSizeClass = useMemo(() => {
    if (isMobile) return 'text-sm'
    if (isTablet) return 'text-base'
    return 'text-lg'
  }, [isMobile, isTablet])

  const buttonSizeClass = useMemo(() => {
    return isMobile ? 'min-h-[44px] min-w-[44px]' : ''
  }, [isMobile])

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header with animations */}
      <motion.header
        {...animations.fadeIn}
        className="border-b bg-background/95 backdrop-blur sticky top-0 z-40"
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowSidebar(!showSidebar)}
              className={cn(
                "p-2 rounded-lg hover:bg-accent/10 transition-colors",
                buttonSizeClass,
                "focus:outline-none focus:ring-2 focus:ring-primary"
              )}
              aria-label="Toggle sidebar"
              aria-expanded={showSidebar}
            >
              <Menu className="w-5 h-5" />
            </motion.button>
            <motion.div
              className="flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className={cn("font-semibold", textSizeClass)}>StudyMate AI</span>
            </motion.div>
          </div>
          
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={cn(
                "p-2 rounded-lg hover:bg-accent/10 transition-colors",
                buttonSizeClass,
                "focus:outline-none focus:ring-2 focus:ring-primary"
              )}
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={cn(
                "p-2 rounded-lg hover:bg-accent/10 transition-colors",
                buttonSizeClass,
                "focus:outline-none focus:ring-2 focus:ring-primary"
              )}
              aria-label="Settings"
            >
              <Settings className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        {/* Loading progress bar */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute bottom-0 left-0 right-0"
          >
            <IndeterminateProgress />
          </motion.div>
        )}
      </motion.header>

      {/* Main content area with pull to refresh */}
      <motion.div 
        className="flex-1 overflow-hidden relative"
        drag="y"
        dragConstraints={{ top: 0, bottom: 100 }}
        onDragEnd={(e, info) => {
          if (info.offset.y > 60) {
            handlePullToRefresh()
          }
        }}
      >
        {/* Refresh indicator */}
        <AnimatePresence>
          {isRefreshing && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50"
            >
              <div className="bg-primary text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span className="text-sm">Refreshing...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <ScrollArea className="h-full">
          <div className="max-w-4xl mx-auto py-4">
            {/* Welcome message */}
            {messages.length === 0 && (
              <motion.div
                {...animations.fadeInUp}
                className="flex flex-col items-center justify-center h-[60vh] text-center px-4"
              >
                <motion.div
                  animate={{ 
                    rotate: [0, 360],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    duration: 3,
                    repeat: Infinity,
                    repeatType: 'reverse'
                  }}
                  className="w-20 h-20 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center mb-6 shadow-xl"
                >
                  <Sparkles className="w-12 h-12 text-white" />
                </motion.div>
                <h1 className={cn("font-bold mb-3", isMobile ? "text-2xl" : "text-3xl")}>
                  StudyMate AI와 함께 학습하세요!
                </h1>
                <p className={cn("text-muted-foreground max-w-md", textSizeClass)}>
                  대화로 모든 것을 해결하세요! 질문하기, PPT 만들기, 보고서 작성, 편지 쓰기, 학술 자료 검색까지!
                </p>
              </motion.div>
            )}

            {/* Messages with skeleton loading */}
            <div className="space-y-4 px-4" role="log" aria-live="polite" aria-label="Chat messages">
              {isLoading && messages.length === 0 ? (
                <>
                  <SkeletonMessage />
                  <SkeletonMessage />
                  <SkeletonMessage />
                </>
              ) : (
                <AnimatePresence mode="popLayout">
                  {messages.map((message) => (
                    <MessageItem
                      key={message.id}
                      message={message}
                      onCopy={(content) => {
                        navigator.clipboard.writeText(content)
                        // Show toast notification
                      }}
                      onEdit={(msg) => {
                        // Implement edit logic
                      }}
                      onDelete={(id) => {
                        // Implement delete logic
                      }}
                    />
                  ))}
                </AnimatePresence>
              )}
              
              {/* Typing indicator */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3 p-4"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-lg">
                    <Bot className="w-6 h-6 text-white animate-pulse" />
                  </div>
                  <div className="bg-card border border-border/50 rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="w-2 h-2 bg-primary rounded-full"
                          animate={{ y: [0, -8, 0] }}
                          transition={{ 
                            duration: 0.6, 
                            repeat: Infinity,
                            delay: i * 0.2 
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </div>
        </ScrollArea>
      </motion.div>

      {/* Input area with animations */}
      <motion.div
        {...animations.slideInFromBottom}
        className="border-t bg-gradient-to-t from-primary/5 to-background p-4"
      >
        {/* Error message display */}
        {error && (
          <div className="max-w-4xl mx-auto mb-2">
            <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-lg p-3 text-sm">
              Error: {error.message}
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <div className="flex gap-2 items-end">
            <motion.div 
              className="flex-1 relative"
              whileFocus={{ scale: 1.02 }}
            >
              <Textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="무엇이든 물어보세요..."
                className={cn(
                  "resize-none pr-12 border-primary/20 focus:border-primary transition-all",
                  textSizeClass,
                  isMobile ? "min-h-[60px]" : "min-h-[80px]"
                )}
                disabled={isLoading}
                rows={isMobile ? 2 : 3}
                aria-label="Message input"
                role="textbox"
                aria-multiline="true"
              />
              <motion.button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={cn(
                  "absolute right-2 bottom-2 p-2 rounded-lg",
                  "bg-gradient-to-r from-primary to-secondary text-white",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "hover:shadow-lg transition-all",
                  buttonSizeClass,
                  "focus:outline-none focus:ring-2 focus:ring-primary"
                )}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                aria-label="Send message"
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </motion.div>
          </div>
        </form>
      </motion.div>

      {/* Mobile bottom navigation */}
      {isMobile && (
        <motion.nav
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="border-t bg-background/95 backdrop-blur"
        >
          <div className="flex justify-around py-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-3 rounded-lg hover:bg-accent/10 transition-colors"
              aria-label="New chat"
            >
              <Plus className="w-6 h-6" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-3 rounded-lg hover:bg-accent/10 transition-colors"
              onClick={() => setShowBottomSheet(!showBottomSheet)}
              aria-label="Show documents"
            >
              <ChevronDown className="w-6 h-6" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-3 rounded-lg hover:bg-accent/10 transition-colors"
              aria-label="Settings"
            >
              <Settings className="w-6 h-6" />
            </motion.button>
          </div>
        </motion.nav>
      )}

      {/* Sidebar with swipe gestures */}
      <AnimatePresence>
        {showSidebar && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40 md:hidden"
              onClick={() => setShowSidebar(false)}
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              drag="x"
              dragConstraints={{ left: -300, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, info) => {
                if (info.offset.x < -100) {
                  setShowSidebar(false)
                }
              }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-background border-r z-50 overflow-hidden"
            >
              <ConversationSidebar
                conversations={[]}
                onSelectConversation={() => {}}
                onNewConversation={() => {}}
                onDeleteConversation={() => {}}
                onUpdateTitle={() => {}}
                isOpen={true}
                onToggle={() => setShowSidebar(false)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom sheet for mobile document preview */}
      <AnimatePresence>
        {showBottomSheet && isMobile && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={() => setShowBottomSheet(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              drag="y"
              dragConstraints={{ top: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, info) => {
                if (info.offset.y > 100) {
                  setShowBottomSheet(false)
                }
              }}
              className="fixed bottom-0 left-0 right-0 h-[70vh] bg-background rounded-t-2xl z-50 overflow-hidden"
            >
              <div className="p-4 border-b">
                <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4" />
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Documents</h3>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowBottomSheet(false)}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              </div>
              <div className="p-4">
                {/* Document preview content */}
                <p className="text-muted-foreground">No documents available</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}