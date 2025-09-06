"use client"

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { getUser } from '@/lib/supabase/auth'
import { getConversations } from '@/lib/supabase/conversations'
import { User, Conversation } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'

// Load the new integrated chat interface with artifacts
const IntegratedChatInterface = dynamic(
  () => import('@/components/chat/IntegratedChatInterface').then(mod => ({ default: mod.IntegratedChatInterface })),
  {
    loading: () => (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-yellow-50 to-purple-50">
        <div className="text-center">
          <div className="flex gap-2 justify-center mb-4">
            <span className="w-3 h-3 bg-orange-500 rounded-full animate-bounce" />
            <span className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce delay-100" />
            <span className="w-3 h-3 bg-purple-500 rounded-full animate-bounce delay-200" />
          </div>
          <p className="text-gray-600">채팅 인터페이스를 불러오는 중...</p>
        </div>
      </div>
    ),
    ssr: false
  }
)

export default function ChatPage() {
  const [user, setUser] = useState<User | null>(null)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)

  useEffect(() => {
    loadUserAndConversations()
  }, [])

  const loadUserAndConversations = async () => {
    const userData = await getUser()
    setUser(userData)
    
    // 사용자의 대화 목록 불러오기
    if (userData) {
      const userConversations = await getConversations(userData.id)
      setConversations(userConversations)
    }
  }

  const handleNewChat = () => {
    setCurrentConversation(null)
  }

  return (
    <div className="h-screen overflow-hidden">
      <IntegratedChatInterface
        conversationId={currentConversation?.id}
      />
    </div>
  )
}