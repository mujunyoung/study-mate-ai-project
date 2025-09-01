"use client"

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { getUser } from '@/lib/supabase/auth'
import { getConversations } from '@/lib/supabase/conversations'
import { User, Conversation } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'

// Lazy load the chat interface for better performance
const OptimizedChatInterface = dynamic(
  () => import('@/components/chat/OptimizedChatInterface').then(mod => ({ default: mod.OptimizedChatInterface })),
  {
    loading: () => (
      <div className="h-screen flex items-center justify-center">
        <Skeleton className="h-full w-full" />
      </div>
    ),
    ssr: false
  }
)

// Keep the enhanced interface as fallback
const EnhancedChatInterface = dynamic(
  () => import('@/components/chat/EnhancedChatInterface').then(mod => ({ default: mod.EnhancedChatInterface })),
  {
    loading: () => (
      <div className="h-screen flex items-center justify-center">
        <Skeleton className="h-full w-full" />
      </div>
    ),
    ssr: false
  }
)

export default function ChatPage() {
  const [user, setUser] = useState<User | null>(null)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [useOptimized, setUseOptimized] = useState(true)

  useEffect(() => {
    loadUserAndConversations()
    
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      setUseOptimized(false)
    }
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
      <EnhancedChatInterface
        conversationId={currentConversation?.id}
      />
    </div>
  )
}