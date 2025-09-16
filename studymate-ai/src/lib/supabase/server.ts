import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Database } from '@/types/database'

export async function createClient() {
  const cookieStore = await cookies()
  
  // Check if environment variables are set
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  
  // Check if Supabase is properly configured
  const isConfigured = url && 
    anonKey && 
    url.startsWith('https://') && 
    url.includes('.supabase.co')
  
  if (!isConfigured) {
    // Return null if Supabase is not configured
    return null as any
  }
  
  return createServerClient<Database>(
    url,
    anonKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
          }
        },
      },
    }
  )
}

// Alias for backward compatibility
export const createServerSupabase = createClient