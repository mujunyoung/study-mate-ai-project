import { createBrowserClient } from '@supabase/ssr'
import { Database } from '@/types/database'

export function createClient() {
  // Check if environment variables are set
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  
  // Check if Supabase is properly configured
  const isConfigured = url && 
    anonKey && 
    url.startsWith('https://') && 
    url.includes('.supabase.co')
  
  if (!isConfigured) {
    // Return null if Supabase is not properly configured
    // Components should handle this gracefully
    return null as any
  }
  
  return createBrowserClient<Database>(url, anonKey)
}