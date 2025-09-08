import { createClient } from './client'
import { Database } from '@/types/database'

type Conversation = Database['public']['Tables']['conversations']['Row']
type Message = Database['public']['Tables']['messages']['Row']

export async function createConversation(
  userId: string,
  title: string,
  modelType: 'claude' | 'gpt' = 'claude'
): Promise<Conversation | null> {
  const supabase = createClient()
  
  if (!supabase) {
    return null // Return null if Supabase not configured
  }
  
  const { data, error } = await supabase
    .from('conversations')
    .insert({
      user_id: userId,
      title: title || '새 대화',
      model_type: modelType
    })
    .select()
    .single()
  
  if (error) {
    console.error('Error creating conversation:', error)
    return null
  }
  
  return data
}

export async function getConversations(userId: string): Promise<Conversation[]> {
  const supabase = createClient()
  
  if (!supabase) {
    return [] // Return empty array if Supabase not configured
  }
  
  const { data, error } = await supabase
    .from('conversations')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
  
  if (error) {
    console.error('Error fetching conversations:', error)
    return []
  }
  
  return data || []
}

export async function getConversation(conversationId: string): Promise<Conversation | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('conversations')
    .select('*')
    .eq('id', conversationId)
    .single()
  
  if (error) {
    console.error('Error fetching conversation:', error)
    return null
  }
  
  return data
}

export async function updateConversationTitle(
  conversationId: string,
  title: string
): Promise<boolean> {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('conversations')
    .update({ 
      title,
      updated_at: new Date().toISOString()
    })
    .eq('id', conversationId)
  
  if (error) {
    console.error('Error updating conversation:', error)
    return false
  }
  
  return true
}

export async function deleteConversation(conversationId: string): Promise<boolean> {
  const supabase = createClient()
  
  // 먼저 관련 메시지들 삭제
  const { error: messagesError } = await supabase
    .from('messages')
    .delete()
    .eq('conversation_id', conversationId)
  
  if (messagesError) {
    console.error('Error deleting messages:', messagesError)
    return false
  }
  
  // 대화 삭제
  const { error } = await supabase
    .from('conversations')
    .delete()
    .eq('id', conversationId)
  
  if (error) {
    console.error('Error deleting conversation:', error)
    return false
  }
  
  return true
}

// 메시지 관련 함수들
export async function saveMessage(
  conversationId: string,
  role: 'user' | 'assistant' | 'system',
  content: string
): Promise<Message | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      role,
      content
    })
    .select()
    .single()
  
  if (error) {
    console.error('Error saving message:', error)
    return null
  }
  
  // 대화 updated_at 업데이트
  await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversationId)
  
  return data
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
  
  if (error) {
    console.error('Error fetching messages:', error)
    return []
  }
  
  return data || []
}

// 대화 요약 생성 (첫 메시지 기반)
export function generateConversationTitle(firstMessage: string): string {
  // 첫 50자 정도를 제목으로 사용
  const maxLength = 50
  const cleaned = firstMessage.trim().replace(/\n/g, ' ')
  
  if (cleaned.length <= maxLength) {
    return cleaned
  }
  
  return cleaned.substring(0, maxLength) + '...'
}