export default function Home() {
  return (
    <div className="min-h-screen pattern-bg gradient-mesh relative overflow-hidden">
      {/* Geometric Accent */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 geometric-accent opacity-50"></div>

      {/* Hero Section - Asymmetric Layout */}
      <div className="relative z-10 min-h-screen flex items-center">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* Left Column - Content */}
            <div className="space-y-8 animate-fadeInUp">
              <div className="inline-block">
                <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-[var(--sunset-coral)]/20 shadow-sm">
                  <div className="w-2 h-2 bg-[var(--sunset-coral)] rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-[var(--deep-purple)]">AI-Powered Speech Coach</span>
                </div>
              </div>

              <h1 className="text-6xl lg:text-7xl font-bold leading-tight">
                Speak with{' '}
                <span className="text-gradient">Confidence</span>
                {' '}Globally
              </h1>

              <p className="text-xl text-[var(--slate-gray)] leading-relaxed max-w-xl">
                Master international communication with personalized AI feedback on your pronunciation, pacing, and phrasing. Built for African professionals.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a href="/signup" className="btn-primary text-center">
                  Start Practicing Free
                  <svg className="inline-block ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </a>
                <a href="/login" className="btn-secondary text-center">
                  Sign In
                </a>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-[var(--deep-purple)]/10">
                <div className="animate-slideInRight" style={{animationDelay: '0.1s'}}>
                  <div className="text-3xl font-bold text-[var(--sunset-coral)]">2 min</div>
                  <div className="text-sm text-[var(--slate-gray)] mt-1">Quick Sessions</div>
                </div>
                <div className="animate-slideInRight" style={{animationDelay: '0.2s'}}>
                  <div className="text-3xl font-bold text-[var(--sunset-coral)]">AI</div>
                  <div className="text-sm text-[var(--slate-gray)] mt-1">Instant Feedback</div>
                </div>
                <div className="animate-slideInRight" style={{animationDelay: '0.3s'}}>
                  <div className="text-3xl font-bold text-[var(--sunset-coral)]">100%</div>
                  <div className="text-sm text-[var(--slate-gray)] mt-1">Free to Start</div>
                </div>
              </div>
            </div>

            {/* Right Column - Visual Feature Display */}
            <div className="relative lg:block hidden">
              <div className="relative animate-fadeInUp" style={{animationDelay: '0.4s'}}>
                {/* Main Card */}
                <div className="card-elevated p-8 space-y-6 bg-white relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[var(--sunset-coral)] to-[var(--sunset-amber)] rounded-xl flex items-center justify-center text-white">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-[var(--slate-gray)]">Practice Session</div>
                      <div className="text-xs text-[var(--slate-gray)]/60">2 minutes ago</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Clarity Score</span>
                      <span className="text-2xl font-bold text-[var(--sunset-coral)]">87/100</span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[var(--sunset-coral)] to-[var(--sunset-amber)] rounded-full" style={{width: '87%'}}></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[var(--deep-purple)] uppercase tracking-wide">Key Improvements</div>
                    <div className="space-y-2">
                      {['Pronunciation: "schedule"', 'Pacing: Slow down 15%', 'Phrasing: "by 9am" → "at 9am"'].map((item, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm">
                          <svg className="w-5 h-5 text-[var(--sunset-coral)] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span className="text-[var(--slate-gray)]">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating Accent Cards */}
                <div className="absolute -top-6 -right-6 w-32 h-32 bg-gradient-to-br from-[var(--sunset-amber)] to-[var(--sunset-coral)] rounded-2xl opacity-20 blur-2xl"></div>
                <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-br from-[var(--deep-purple)] to-[var(--rich-indigo)] rounded-2xl opacity-20 blur-2xl"></div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 py-20 bg-white/60 backdrop-blur-sm border-y border-[var(--deep-purple)]/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-[var(--slate-gray)] max-w-2xl mx-auto">
              Three simple steps to clearer communication
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                ),
                title: 'Record',
                description: 'Practice speaking for up to 2 minutes on any topic'
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                ),
                title: 'Analyze',
                description: 'AI analyzes pronunciation, pacing, and phrasing patterns'
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                ),
                title: 'Improve',
                description: 'Get actionable feedback and track your progress over time'
              }
            ].map((feature, i) => (
              <div key={i} className="card-elevated p-8 text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-[var(--sunset-coral)] to-[var(--sunset-amber)] rounded-2xl flex items-center justify-center text-white mx-auto mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-[var(--slate-gray)]">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
