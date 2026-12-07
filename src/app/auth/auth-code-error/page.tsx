export default function AuthCodeErrorPage() {
  return (
    <div className="min-h-screen pattern-bg gradient-mesh relative overflow-hidden flex items-center justify-center px-4">
      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-gradient-to-br from-[var(--sunset-coral)] to-[var(--sunset-amber)] rounded-full opacity-10 blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-64 h-64 bg-gradient-to-br from-[var(--deep-purple)] to-[var(--rich-indigo)] rounded-full opacity-10 blur-3xl"></div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-fadeInUp">
          <a href="/" className="inline-block">
            <h1 className="text-3xl font-bold text-gradient">AccentCorrector</h1>
          </a>
        </div>

        {/* Error Card */}
        <div className="card-elevated p-8 bg-white animate-fadeInUp" style={{animationDelay: '0.1s'}}>
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-2 text-[var(--text-primary)]">Email Confirmation Failed</h2>
            <p className="text-[var(--slate-gray)]">
              We couldn't verify your email confirmation link.
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="bg-amber-50 border-l-4 border-amber-500 text-amber-800 px-4 py-3 rounded-r-lg">
              <p className="text-sm font-medium mb-2">Common causes:</p>
              <ul className="text-sm space-y-1 list-disc list-inside">
                <li><strong>Expired link:</strong> Confirmation links expire after 1 hour</li>
                <li><strong>Already used:</strong> The link can only be used once</li>
                <li><strong>Invalid link:</strong> The link may be corrupted or incomplete</li>
              </ul>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-800 px-4 py-3 rounded-r-lg">
              <p className="text-sm font-medium mb-1">Solution:</p>
              <p className="text-sm">Sign up again and click the confirmation link within a few minutes.</p>
            </div>
          </div>

          <div className="space-y-3">
            <a
              href="/signup"
              className="btn-primary w-full text-center block"
            >
              Try Signing Up Again
            </a>
            <a
              href="/login"
              className="btn-secondary w-full text-center block"
            >
              Back to Login
            </a>
          </div>
        </div>

        <p className="text-center text-sm text-[var(--slate-gray)] mt-6 animate-fadeInUp" style={{animationDelay: '0.2s'}}>
          Need help? Contact support
        </p>
      </div>
    </div>
  )
}
