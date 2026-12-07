'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export default function SignUpPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) throw error

      if (data?.user) {
        setMessage('Check your email to confirm your account!')
        // Clear form
        setEmail('')
        setPassword('')
        setFullName('')
      }
    } catch (error: any) {
      setError(error.message || 'An error occurred during sign up')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pattern-bg gradient-mesh relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-20 right-10 w-64 h-64 bg-gradient-to-br from-[var(--sunset-coral)] to-[var(--sunset-amber)] rounded-full opacity-10 blur-3xl"></div>
      <div className="absolute bottom-20 left-10 w-64 h-64 bg-gradient-to-br from-[var(--deep-purple)] to-[var(--rich-indigo)] rounded-full opacity-10 blur-3xl"></div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Logo/Brand */}
          <div className="text-center mb-8 animate-fadeInUp">
            <a href="/" className="inline-block">
              <h1 className="text-3xl font-bold text-gradient">AccentCorrector</h1>
            </a>
          </div>

          {/* Card */}
          <div className="card-elevated p-8 bg-white animate-fadeInUp" style={{animationDelay: '0.1s'}}>
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-2">Create your account</h2>
              <p className="text-[var(--slate-gray)]">
                Start your journey to clearer communication
              </p>
            </div>

            <form onSubmit={handleSignUp} className="space-y-5">
              {error && (
                <div className="bg-red-50 border-l-4 border-red-500 text-red-800 px-4 py-3 rounded-r-lg animate-slideInRight">
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}
              {message && (
                <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 px-4 py-3 rounded-r-lg animate-slideInRight">
                  <p className="text-sm font-medium">{message}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-sm font-semibold text-[var(--text-primary)]">
                  Full Name
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="h-12 px-4 rounded-lg border-2 border-gray-200 focus:border-[var(--sunset-coral)] transition-colors"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold text-[var(--text-primary)]">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 px-4 rounded-lg border-2 border-gray-200 focus:border-[var(--sunset-coral)] transition-colors"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-semibold text-[var(--text-primary)]">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="h-12 px-4 rounded-lg border-2 border-gray-200 focus:border-[var(--sunset-coral)] transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating account...
                  </span>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-[var(--slate-gray)]">
                Already have an account?{' '}
                <a href="/login" className="text-[var(--sunset-coral)] hover:text-[var(--primary-dark)] font-semibold transition-colors">
                  Sign in
                </a>
              </p>
            </div>
          </div>

          <p className="text-center text-sm text-[var(--slate-gray)] mt-6 animate-fadeInUp" style={{animationDelay: '0.2s'}}>
            By signing up, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  )
}
