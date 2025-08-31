"use client"

import { useState, useRef, useEffect } from 'react'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import { GradeSelector } from '../ui/GradeSelector'
import { User, Conversation, ModelType, GradeLevel } from '@/types'
import { useChat } from '@/hooks/useChat'
import { Button } from '@/components/ui/button'
import { RefreshCw, Trash2, StopCircle } from 'lucide-react'

interface ChatInterfaceProps {
  user: User | null
  conversation: Conversation | null
  onConversationUpdate?: (conversation: Conversation) => void
}

export function ChatInterface({ user, conversation, onConversationUpdate }: ChatInterfaceProps) {
  const [modelType, setModelType] = useState<ModelType>('claude')
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>(user?.grade_level || 'high')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    regenerateLastMessage,
    clearMessages,
    stopGeneration
  } = useChat({
    modelType,
    gradeLevel,
    conversationId: conversation?.id,
    onError: (error) => {
      console.error('Chat error:', error)
    }
  })

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (content: string) => {
    if (!user) return
    await sendMessage(content, user.id)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold">
            {conversation?.title || '새 대화'}
          </h2>
        </div>
        
        <div className="flex items-center gap-4">
          <GradeSelector
            value={gradeLevel}
            onValueChange={setGradeLevel}
          />
          
          <div className="flex gap-2">
            <button
              onClick={() => setModelType('claude')}
              className={`px-3 py-1 rounded-md text-sm ${
                modelType === 'claude' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted'
              }`}
            >
              Claude
            </button>
            <button
              onClick={() => setModelType('gpt')}
              className={`px-3 py-1 rounded-md text-sm ${
                modelType === 'gpt' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted'
              }`}
            >
              GPT
            </button>
          </div>
          
          <div className="flex gap-2">
            {isLoading && (
              <Button
                size="icon"
                variant="ghost"
                onClick={stopGeneration}
                title="중지"
              >
                <StopCircle className="h-4 w-4" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={regenerateLastMessage}
              disabled={messages.length === 0 || isLoading}
              title="다시 생성"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={clearMessages}
              disabled={messages.length === 0}
              title="대화 초기화"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      
      <MessageList messages={messages} isLoading={isLoading} />
      
      <div ref={messagesEndRef} />
      
      <MessageInput
        onSendMessage={handleSendMessage}
        disabled={isLoading || !user}
        placeholder={user ? "메시지를 입력하세요..." : "로그인이 필요합니다"}
      />
    </div>
  )
}