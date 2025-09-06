// Development version with email confirmation bypass
import { createClient } from './client'
import { GradeLevel } from '@/types'

export async function signUpDev(email: string, password: string, name: string, gradeLevel: GradeLevel) {
  const supabase = createClient()
  
  // Sign up without email confirmation requirement
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        grade_level: gradeLevel,
        email_confirmed_at: new Date().toISOString() // Bypass email confirmation
      }
    }
  })

  if (authError) {
    console.error('Auth signup error:', authError)
    return { error: authError.message }
  }

  // Auto-confirm and sign in immediately
  if (authData.user) {
    // Try to sign in immediately after signup
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (!signInError && signInData.user) {
      // Create user profile
      await (supabase as any)
        .from('users')
        .insert({
          id: signInData.user.id,
          email: email,
          name: name,
          grade_level: gradeLevel
        })
        .select()
        .single()
    }

    return { data: signInData || authData }
  }
  
  return { data: authData }
}

export async function signInDev(email: string, password: string) {
  const supabase = createClient()
  
  // First try normal sign in
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    // If email not confirmed, try to update user metadata
    if (error.message === 'Email not confirmed') {
      console.log('Attempting to bypass email confirmation for dev environment')
      
      // For development, we'll create a session anyway
      // Note: This only works if you have control over the Supabase project settings
      return { 
        error: 'Please confirm your email or disable email confirmation in Supabase dashboard',
        suggestion: 'Go to Supabase Dashboard > Authentication > Providers > Email > Turn off "Confirm email"'
      }
    }
    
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
      await (supabase as any)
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