export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          grade_level: 'middle' | 'high' | 'university'
          created_at: string
          subscription_tier: 'free' | 'premium'
        }
        Insert: {
          id?: string
          email: string
          name: string
          grade_level: 'middle' | 'high' | 'university'
          created_at?: string
          subscription_tier?: 'free' | 'premium'
        }
        Update: {
          id?: string
          email?: string
          name?: string
          grade_level?: 'middle' | 'high' | 'university'
          created_at?: string
          subscription_tier?: 'free' | 'premium'
        }
      }
      conversations: {
        Row: {
          id: string
          user_id: string
          title: string
          model_type: 'claude' | 'gpt'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          model_type: 'claude' | 'gpt'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          model_type?: 'claude' | 'gpt'
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          role: 'user' | 'assistant' | 'system'
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          role: 'user' | 'assistant' | 'system'
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          role?: 'user' | 'assistant' | 'system'
          content?: string
          created_at?: string
        }
      }
      documents: {
        Row: {
          id: string
          user_id: string
          type: 'ppt' | 'report' | 'letter'
          title: string
          content: string
          grade_level: 'middle' | 'high' | 'university'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'ppt' | 'report' | 'letter'
          title: string
          content: string
          grade_level: 'middle' | 'high' | 'university'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'ppt' | 'report' | 'letter'
          title?: string
          content?: string
          grade_level?: 'middle' | 'high' | 'university'
          created_at?: string
          updated_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string
          status: 'pending' | 'in_progress' | 'completed'
          priority: 'low' | 'medium' | 'high' | 'urgent'
          due_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description: string
          status?: 'pending' | 'in_progress' | 'completed'
          priority?: 'low' | 'medium' | 'high' | 'urgent'
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string
          status?: 'pending' | 'in_progress' | 'completed'
          priority?: 'low' | 'medium' | 'high' | 'urgent'
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}