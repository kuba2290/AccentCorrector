import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

async function SignOutButton() {
  return (
    <form action="/auth/signout" method="post">
      <button
        type="submit"
        className="px-4 py-2 text-sm font-medium text-[var(--deep-purple)] hover:text-[var(--sunset-coral)] transition-colors"
      >
        Sign Out
      </button>
    </form>
  )
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user's first name from email or full name
  const displayName = user.user_metadata?.full_name?.split(' ')[0] || user.email?.split('@')[0] || 'User'

  return (
    <div className="min-h-screen pattern-bg">
      {/* Header with gradient accent */}
      <header className="relative bg-white/80 backdrop-blur-md border-b border-[var(--deep-purple)]/10 sticky top-0 z-50">
        {/* Gradient accent bar */}
        <div className="h-1 bg-gradient-to-r from-[var(--sunset-coral)] via-[var(--sunset-amber)] to-[var(--deep-purple)]"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Logo & Navigation */}
            <div className="flex items-center gap-8">
              <Link href="/practice" className="flex items-center gap-2 group">
                <div className="w-8 h-8 bg-gradient-to-br from-[var(--sunset-coral)] to-[var(--sunset-amber)] rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <span className="text-xl font-bold text-gradient hidden sm:block">AccentCorrector</span>
              </Link>

              <nav className="hidden md:flex items-center gap-1">
                <NavLink href="/practice">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                  Practice
                </NavLink>
                <NavLink href="/history">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  History
                </NavLink>
                <NavLink href="/progress">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Progress
                </NavLink>
              </nav>
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-[var(--warm-sand)] to-white rounded-full border border-[var(--sunset-coral)]/20">
                <div className="w-8 h-8 bg-gradient-to-br from-[var(--sunset-coral)] to-[var(--sunset-amber)] rounded-full flex items-center justify-center text-white text-sm font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <div className="text-sm">
                  <div className="font-semibold text-[var(--text-primary)]">Hey, {displayName}!</div>
                  <div className="text-xs text-[var(--slate-gray)]">{user.email}</div>
                </div>
              </div>
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer with geometric accent */}
      <footer className="mt-20 border-t border-[var(--deep-purple)]/10 bg-white/60 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-[var(--slate-gray)]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gradient">AccentCorrector</span>
              <span>•</span>
              <span>Speak with Confidence</span>
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-[var(--sunset-coral)] transition-colors">Help</a>
              <a href="#" className="hover:text-[var(--sunset-coral)] transition-colors">Privacy</a>
              <a href="#" className="hover:text-[var(--sunset-coral)] transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[var(--slate-gray)] hover:text-[var(--sunset-coral)] hover:bg-white/60 transition-all group"
    >
      {children}
    </Link>
  )
}
