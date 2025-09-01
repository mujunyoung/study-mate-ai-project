"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  MessageSquare, 
  Plus, 
  Settings, 
  FileText,
  CheckSquare,
  Menu,
  X,
  LogOut,
  Code
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Conversation } from '@/types'

interface SidebarProps {
  conversations?: Conversation[]
  onNewChat?: () => void
}

export function Sidebar({ conversations = [], onNewChat }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const menuItems = [
    { icon: MessageSquare, label: '채팅', href: '/chat' },
    { icon: Code, label: 'AI + Artifacts', href: '/chat/with-artifacts' },
    { icon: FileText, label: '문서', href: '/documents' },
    { icon: CheckSquare, label: '과제', href: '/tasks' },
    { icon: Settings, label: '설정', href: '/settings' },
  ]

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden fixed top-4 left-4 z-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X /> : <Menu />}
      </Button>

      <div className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-background border-r transform transition-transform md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b">
            <h1 className="text-xl font-bold">StudyMate AI</h1>
          </div>

          <div className="p-4">
            <Button 
              onClick={onNewChat}
              className="w-full justify-start gap-2"
            >
              <Plus className="h-4 w-4" />
              새 대화
            </Button>
          </div>

          <ScrollArea className="flex-1 px-4">
            <div className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname.startsWith(item.href)
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                      isActive 
                        ? "bg-primary text-primary-foreground" 
                        : "hover:bg-accent"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>

            {conversations.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">
                  최근 대화
                </h3>
                <div className="space-y-1">
                  {conversations.slice(0, 10).map((conv) => (
                    <Link
                      key={conv.id}
                      href={`/chat/${conv.id}`}
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-accent truncate"
                    >
                      {conv.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </ScrollArea>

          <div className="p-4 border-t">
            <Button variant="ghost" className="w-full justify-start gap-2">
              <LogOut className="h-4 w-4" />
              로그아웃
            </Button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}