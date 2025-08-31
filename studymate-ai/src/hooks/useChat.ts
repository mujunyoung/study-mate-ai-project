import { useState, useCallback, useRef, useEffect } from 'react'
import { Message, ModelType, GradeLevel, Conversation } from '@/types'
import { AIModelManager } from '@/lib/api/ai-models'
import { createClient } from '@/lib/supabase/client'

interface UseChatOptions {
  modelType?: ModelType
  gradeLevel?: GradeLevel
  conversationId?: string
  onError?: (error: Error) => void
}

interface ChatState {
  messages: Message[]
  isLoading: boolean
  error: Error | null
  conversation: Conversation | null
}

export function useChat(options: UseChatOptions = {}) {
  const {
    modelType = 'claude',
    gradeLevel = 'high',
    conversationId,
    onError
  } = options

  const [state, setState] = useState<ChatState>({
    messages: [],
    isLoading: false,
    error: null,
    conversation: null
  })

  const aiManager = useRef(new AIModelManager(modelType, gradeLevel))
  const abortControllerRef = useRef<AbortController | null>(null)
  const supabase = createClient()

  useEffect(() => {
    aiManager.current.setModel(modelType)
  }, [modelType])

  useEffect(() => {
    aiManager.current.setGradeLevel(gradeLevel)
  }, [gradeLevel])

  useEffect(() => {
    if (conversationId) {
      loadConversation(conversationId)
    }
  }, [conversationId])

  const loadConversation = async (id: string) => {
    try {
      const { data: conversation } = await supabase
        .from('conversations')
        .select('*')
        .eq('id', id)
        .single()

      if (conversation) {
        setState(prev => ({ ...prev, conversation }))
        await loadMessages(id)
      }
    } catch (error) {
      console.error('Error loading conversation:', error)
    }
  }

  const loadMessages = async (conversationId: string) => {
    try {
      const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (messages) {
        setState(prev => ({ ...prev, messages }))
      }
    } catch (error) {
      console.error('Error loading messages:', error)
    }
  }

  const createConversation = async (title: string, userId: string): Promise<Conversation | null> => {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          user_id: userId,
          title: title.slice(0, 100),
          model_type: modelType
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error creating conversation:', error)
      return null
    }
  }

  const saveMessage = async (
    conversationId: string,
    role: 'user' | 'assistant',
    content: string
  ): Promise<Message | null> => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          role,
          content
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error saving message:', error)
      return null
    }
  }

  const sendMessage = useCallback(async (
    content: string,
    userId?: string
  ): Promise<string> => {
    // Clean up any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()

    // Clear error and set loading state
    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null
    }))

    let currentConversation = state.conversation

    if (!currentConversation && userId) {
      currentConversation = await createConversation(content, userId)
      if (currentConversation) {
        setState(prev => ({ ...prev, conversation: currentConversation }))
      }
    }

    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      conversation_id: currentConversation?.id || '',
      role: 'user',
      content,
      created_at: new Date().toISOString()
    }

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage]
    }))

    if (currentConversation) {
      await saveMessage(currentConversation.id, 'user', content)
    }

    const assistantMessage: Message = {
      id: `temp-${Date.now() + 1}`,
      conversation_id: currentConversation?.id || '',
      role: 'assistant',
      content: '',
      created_at: new Date().toISOString()
    }

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, assistantMessage]
    }))

    try {
      let fullResponse = ''
      let lastUpdateTime = Date.now()
      
      await aiManager.current.sendMessage(
        [...state.messages, userMessage],
        {
          stream: true,
          signal: abortControllerRef.current.signal,
          onChunk: (chunk) => {
            fullResponse += chunk
            const now = Date.now()
            
            // Throttle updates to every 50ms for better performance
            if (now - lastUpdateTime > 50) {
              lastUpdateTime = now
              setState(prev => {
                const newMessages = [...prev.messages]
                const lastMessage = newMessages[newMessages.length - 1]
                if (lastMessage && lastMessage.role === 'assistant') {
                  lastMessage.content = fullResponse
                }
                return { ...prev, messages: newMessages }
              })
            }
          },
          onError: (error) => {
            // Handle different error types
            let errorMessage = 'An error occurred while generating the response'
            
            if (error.name === 'AbortError') {
              errorMessage = 'Response generation was cancelled'
            } else if (error.message?.includes('rate limit')) {
              errorMessage = 'Rate limit exceeded. Please wait a moment and try again'
            } else if (error.message?.includes('network')) {
              errorMessage = 'Network error. Please check your connection'
            } else if (error.message) {
              errorMessage = error.message
            }
            
            const customError = new Error(errorMessage)
            setState(prev => ({ ...prev, error: customError, isLoading: false }))
            onError?.(customError)
          },
          onComplete: async () => {
            // Final update with complete response
            setState(prev => {
              const newMessages = [...prev.messages]
              const lastMessage = newMessages[newMessages.length - 1]
              if (lastMessage && lastMessage.role === 'assistant') {
                lastMessage.content = fullResponse
              }
              return { ...prev, messages: newMessages }
            })
            
            // Save to database
            if (currentConversation && fullResponse) {
              await saveMessage(currentConversation.id, 'assistant', fullResponse)
            }
            
            setState(prev => ({ ...prev, isLoading: false }))
          }
        }
      )
      
      return fullResponse
    } catch (error) {
      const err = error as Error
      
      // Only show error if not aborted
      if (err.name !== 'AbortError') {
        let errorMessage = 'Failed to send message'
        
        if (err.message?.includes('Failed to fetch')) {
          errorMessage = 'Connection error. Please check your network'
        } else if (err.message) {
          errorMessage = err.message
        }
        
        const customError = new Error(errorMessage)
        setState(prev => ({
          ...prev,
          error: customError,
          isLoading: false
        }))
        onError?.(customError)
      } else {
        setState(prev => ({ ...prev, isLoading: false }))
      }
    }
    
    return ''
  }, [state.messages, state.conversation, modelType, gradeLevel, onError])

  const regenerateLastMessage = useCallback(async () => {
    const lastUserMessageIndex = state.messages.findLastIndex(m => m.role === 'user')
    if (lastUserMessageIndex === -1) return

    const messagesUpToLastUser = state.messages.slice(0, lastUserMessageIndex + 1)
    setState(prev => ({
      ...prev,
      messages: messagesUpToLastUser
    }))

    const lastUserMessage = state.messages[lastUserMessageIndex]
    await sendMessage(lastUserMessage.content)
  }, [state.messages, sendMessage])

  const clearMessages = useCallback(() => {
    setState(prev => ({
      ...prev,
      messages: [],
      conversation: null,
      error: null
    }))
  }, [])

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      setState(prev => ({ ...prev, isLoading: false }))
    }
  }, [])

  const deleteMessage = useCallback(async (messageId: string) => {
    setState(prev => ({
      ...prev,
      messages: prev.messages.filter(m => m.id !== messageId)
    }))

    if (!messageId.startsWith('temp-')) {
      await supabase
        .from('messages')
        .delete()
        .eq('id', messageId)
    }
  }, [])

  const editMessage = useCallback(async (messageId: string, newContent: string) => {
    setState(prev => ({
      ...prev,
      messages: prev.messages.map(m =>
        m.id === messageId ? { ...m, content: newContent } : m
      )
    }))

    if (!messageId.startsWith('temp-')) {
      await supabase
        .from('messages')
        .update({ content: newContent })
        .eq('id', messageId)
    }
  }, [])

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    error: state.error,
    conversation: state.conversation,
    sendMessage,
    regenerateLastMessage,
    clearMessages,
    stopGeneration,
    deleteMessage,
    editMessage
  }
}