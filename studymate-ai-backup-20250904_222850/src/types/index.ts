export type GradeLevel = 'middle' | 'high' | 'university'
export type ModelType = 'claude' | 'gpt'
export type DocumentType = 'ppt' | 'report' | 'letter'
export type TaskStatus = 'pending' | 'in_progress' | 'completed'

export interface User {
  id: string
  email: string
  name: string
  grade_level: GradeLevel
  created_at: string
  subscription_tier?: 'free' | 'premium'
}

export interface Conversation {
  id: string
  user_id: string
  title: string
  model_type: ModelType
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  created_at: string
}

export interface Document {
  id: string
  user_id: string
  type: DocumentType
  title: string
  content: string
  grade_level: GradeLevel
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  user_id: string
  title: string
  description: string
  status: TaskStatus
  priority: 'low' | 'medium' | 'high' | 'urgent'
  due_date?: string
  created_at: string
  updated_at: string
}

export interface APIResponse<T = any> {
  data?: T
  error?: string
  success: boolean
}

export interface StreamingResponse {
  chunk: string
  done: boolean
  error?: string
}