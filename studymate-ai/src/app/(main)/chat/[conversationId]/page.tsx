"use client"

import { useParams } from 'next/navigation'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'

export default function ConversationPage() {
  const params = useParams()
  const conversationId = params.conversationId as string

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col md:ml-64">
        <Header user={null} />
        
        <main className="flex-1 overflow-hidden">
          <ChatInterface conversationId={conversationId} />
        </main>
      </div>
    </div>
  )
}