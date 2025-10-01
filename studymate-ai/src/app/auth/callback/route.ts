import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// Configure runtime to use Node.js instead of Edge Runtime for Supabase compatibility
export const runtime = 'nodejs';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(new URL('/chat', requestUrl.origin))
}