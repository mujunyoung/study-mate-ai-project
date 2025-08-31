"use client"

import { useState, useEffect } from 'react'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { SearchPanel } from '@/components/chat/SearchPanel'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { getUser } from '@/lib/supabase/auth'
import { getConversations } from '@/lib/supabase/conversations'
import { User, Conversation } from '@/types'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MessageSquare, Search } from 'lucide-react'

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
    <div className="flex h-screen bg-background">
      <Sidebar 
        conversations={conversations}
        onNewChat={handleNewChat}
      />
      
      <div className="flex-1 flex flex-col md:ml-64">
        <Header user={user} />
        
        <main className="flex-1 overflow-hidden">
          <Tabs defaultValue="chat" className="h-full flex flex-col">
            <div className="border-b px-4">
              <TabsList className="h-12 bg-transparent">
                <TabsTrigger value="chat" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  AI 채팅
                </TabsTrigger>
                <TabsTrigger value="search" className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  학술자료 검색
                </TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="chat" className="flex-1 m-0 p-0">
              <ChatInterface
                user={user}
                conversation={currentConversation}
                onConversationUpdate={(conv) => {
                  setCurrentConversation(conv)
                  if (!conversations.find(c => c.id === conv.id)) {
                    setConversations([conv, ...conversations])
                  }
                }}
              />
            </TabsContent>
            
            <TabsContent value="search" className="flex-1 m-0 p-4">
              <SearchPanel />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}