import { createClient } from './client'
import { GradeLevel } from '@/types'

export async function signUp(email: string, password: string, name: string, gradeLevel: GradeLevel) {
  const supabase = createClient()
  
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

export async function signOut() {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function getUser() {
  const supabase = createClient()
  
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    return null
  }

  // Try to get the user profile
  let { data: profile, error: profileError } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  // If profile doesn't exist, create it
  if (!profile && user.user_metadata) {
    const { error: insertError } = await supabase
      .from('users')
      .insert({
        id: user.id,
        email: user.email!,
        name: user.user_metadata.name || 'User',
        grade_level: user.user_metadata.grade_level || 'high'
      })
    
    if (!insertError) {
      // Fetch the newly created profile
      const { data: newProfile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
      
      profile = newProfile
    }
  }

  return profile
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