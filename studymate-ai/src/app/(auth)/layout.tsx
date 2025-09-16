// Force dynamic rendering for auth pages that depend on Supabase
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}