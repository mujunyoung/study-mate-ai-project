import { createClient } from './client'
import { GradeLevel, User } from '@/types'

export async function signUp(email: string, password: string, name: string, gradeLevel: GradeLevel) {
  const supabase = createClient()
  
  if (!supabase) {
    return { error: 'Supabase not configured. Using demo mode.' }
  }
  
  // First, sign up the user with Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        grade_level: gradeLevel
      }
    }
  })

  if (authError) {
    console.error('Auth signup error:', authError)
    return { error: authError.message }
  }

  // After signup, immediately sign in the user
  if (authData.user) {
    // Wait a moment for the user to be created
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Try to sign in
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (signInData?.user) {
      // Create user profile
      await supabase
        .from('users')
        .insert({
          id: signInData.user.id,
          email: signInData.user.email!,
          name: name,
          grade_level: gradeLevel
        })
        .select()
        .single()
      
      return { data: signInData }
    }
  }
  
  return { data: authData }
}

export async function signIn(email: string, password: string) {
  const supabase = createClient()
  
  if (!supabase) {
    return { error: 'Supabase not configured. Using demo mode.' }
  }
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    console.error('Login error:', error)
    return { error: error.message }
  }

  // If login successful, ensure user profile exists
  if (data.user) {
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single()

    // If profile doesn't exist, create it
    if (!profile) {
      await supabase
        .from('users')
        .insert({
          id: data.user.id,
          email: data.user.email!,
          name: data.user.user_metadata?.name || 'User',
          grade_level: data.user.user_metadata?.grade_level || 'high'
        })
    }
  }

  return { data }
}

export async function getUser(): Promise<User | null> {
  const supabase = createClient()
  
  if (!supabase) {
    // Return mock user for development without Supabase
    return {
      id: 'dev-user-001',
      email: 'student@studymate.ai',
      name: '개발 사용자',
      grade_level: 'high',
      created_at: new Date().toISOString(),
      subscription_tier: 'free'
    }
  }
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null
  
  // Get user profile from database
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()
  
  if (profile) {
    return {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      grade_level: profile.grade_level,
      created_at: profile.created_at,
      subscription_tier: profile.subscription_tier
    }
  }
  
  // Fallback to auth user data
  return {
    id: user.id,
    email: user.email || '',
    name: user.user_metadata?.name || 'User',
    grade_level: user.user_metadata?.grade_level || 'high',
    created_at: user.created_at || new Date().toISOString()
  }
}

export async function signOut() {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    return { error: error.message }
  }

  return { success: true }
}


export async function updateProfile(updates: {
  name?: string
  grade_level?: GradeLevel
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}