// Force dynamic rendering for pages that depend on Supabase
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}