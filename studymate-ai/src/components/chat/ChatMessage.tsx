'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Bot, Code, FileText, Globe, Sparkles } from 'lucide-react'
import { ArtifactButton } from '@/components/artifacts/ui/ArtifactButton'
import { useArtifactStore } from '@/stores/artifactStore'
import type { ArtifactData } from '@/types/artifact'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  artifacts?: ArtifactData[]
  timestamp: Date
}

interface ChatMessageProps {
  message: Message
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const { setActiveArtifact } = useArtifactStore()
  const isUser = message.role === 'user'

  const getArtifactIcon = (type: string) => {
    switch (type) {
      case 'code':
        return <Code className="w-4 h-4" />
      case 'webpage':
        return <Globe className="w-4 h-4" />
      case 'document':
        return <FileText className="w-4 h-4" />
      default:
        return <Sparkles className="w-4 h-4" />
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex gap-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center shadow-md",
        isUser 
          ? "bg-gradient-to-r from-luxury-black-800 to-luxury-black-900" 
          : "bg-gradient-to-r from-gold-500 to-gold-600"
      )}>
        {isUser ? (
          <User className="w-5 h-5 text-white" />
        ) : (
          <Sparkles className="w-5 h-5 text-white" />
        )}
      </div>

      {/* Message Content */}
      <div className={cn(
        "flex-1 max-w-[70%]",
        isUser && "flex flex-col items-end"
      )}>
        <div className={cn(
          "rounded-2xl px-4 py-3 shadow-md",
          isUser 
            ? "bg-gradient-to-r from-luxury-black-800 to-luxury-black-900 text-white" 
            : "bg-white border border-gold-200 text-luxury-black-800"
        )}>
          <div className="whitespace-pre-wrap leading-relaxed">{message.content}</div>
          
          {/* Inline artifact indicators */}
          {message.artifacts && message.artifacts.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-3 flex flex-wrap gap-2"
            >
              {message.artifacts.map((artifact) => (
                <button
                  key={artifact.id}
                  onClick={() => setActiveArtifact(artifact.id)}
                  className={cn(
                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg",
                    "backdrop-blur border transition-all",
                    isUser 
                      ? "bg-white/10 border-white/30 hover:bg-white/20" 
                      : "border-gold-300 bg-gradient-to-r from-gold-50 to-gold-100 hover:from-gold-100 hover:to-gold-200"
                  )}
                >
                  {getArtifactIcon(artifact.type)}
                  <span className="text-sm font-medium">{artifact.title}</span>
                </button>
              ))}
            </motion.div>
          )}
        </div>
        
        {/* Timestamp */}
        <div className={cn(
          "mt-1 text-xs text-luxury-black-500",
          isUser && "text-right"
        )}>
          {new Date(message.timestamp).toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </div>
    </motion.div>
  )
}