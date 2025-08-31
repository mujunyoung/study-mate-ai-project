"use client"

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { TaskManager } from '@/components/tasks/TaskManager'
import { getUser } from '@/lib/supabase/auth'
import { User } from '@/types'

export default function TasksPage() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    loadUser()
  }, [])

  const loadUser = async () => {
    const userData = await getUser()
    setUser(userData)
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col md:ml-64">
        <Header user={user} />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">과제 관리</h1>
            <TaskManager userId={user?.id} />
          </div>
        </main>
      </div>
    </div>
  )
}