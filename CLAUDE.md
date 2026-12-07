# AccentCorrector - Project Context

## Project Overview

AccentCorrector is an AI-powered speech practice platform designed to help Nigerians and Africans improve their accent clarity when communicating with international audiences. Users record themselves speaking, submit for analysis, and receive comprehensive feedback on pronunciation, pacing, and phrasing.

**Core Value Proposition**: Practice speech → Get AI feedback → Improve communication clarity

## Tech Stack

- **Framework**: Next.js 15 (App Router with TypeScript)
- **Database & Auth**: Supabase (PostgreSQL + built-in authentication)
- **Speech-to-Text**: Deepgram API (nova-2 model)
- **AI Analysis**: Anthropic Claude API (Sonnet 4.5)
- **UI Components**: shadcn/ui + TailwindCSS
- **State Management**: React hooks + Zustand (minimal)
- **Deployment**: Vercel

## Project Structure

```
accentcorrector/
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── (auth)/                    # Auth pages (login, signup)
│   │   ├── (dashboard)/               # Protected dashboard pages
│   │   │   ├── practice/              # Main recording interface
│   │   │   ├── history/               # Practice session history
│   │   │   └── progress/              # Progress tracking
│   │   ├── api/                       # API routes
│   │   │   ├── transcribe/route.ts    # Deepgram integration
│   │   │   ├── feedback/route.ts      # Claude analysis
│   │   │   └── sessions/route.ts      # Session CRUD
│   │   ├── layout.tsx                 # Root layout
│   │   ├── page.tsx                   # Landing page
│   │   └── globals.css                # Global styles
│   ├── components/
│   │   ├── ui/                        # shadcn/ui components
│   │   ├── audio/                     # Recording components
│   │   ├── feedback/                  # Feedback display components
│   │   ├── progress/                  # Progress visualization
│   │   └── layout/                    # Layout components
│   ├── lib/
│   │   ├── supabase/                  # Supabase clients
│   │   │   ├── client.ts              # Client-side
│   │   │   ├── server.ts              # Server-side
│   │   │   └── middleware.ts          # Auth middleware
│   │   ├── deepgram/                  # Deepgram client wrapper
│   │   ├── anthropic/                 # Claude client wrapper
│   │   └── utils/                     # Utility functions
│   ├── hooks/                         # Custom React hooks
│   └── types/                         # TypeScript type definitions
├── supabase/
│   └── migrations/                    # Database migrations
├── public/                            # Static assets
├── CLAUDE.md                          # This file
└── package.json
```

## Database Schema

**Tables:**

1. `profiles` - User profile data (extends Supabase auth.users)
   - id, email, full_name, created_at, updated_at

2. `practice_sessions` - Recording feedback sessions
   - id, user_id, audio_duration_seconds, recorded_at
   - transcription, transcription_confidence
   - clarity_score, pronunciation_issues (JSONB), pacing_analysis (JSONB), phrasing_suggestions (JSONB), raw_feedback

**Security**: Row Level Security (RLS) enabled - users can only access their own data.

## Key Features

1. **Audio Recording** (Browser MediaRecorder API)
   - Max duration: 2 minutes
   - Format: webm/mp4 (browser-dependent)
   - No persistent storage (process in-memory)

2. **Transcription** (Deepgram)
   - Model: nova-2
   - Returns: transcription + word-level timing + confidence scores

3. **AI Feedback** (Claude)
   - Clarity score (0-100)
   - Pronunciation issues (specific words + suggestions)
   - Pacing analysis (rushed/slow sections)
   - Phrasing suggestions (Nigerian English → Western alternatives)

4. **Progress Tracking**
   - Session history
   - Clarity score trends
   - Common pronunciation issues

## Development Workflow

### Running the App

```bash
npm run dev          # Start development server (localhost:3000)
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Common Tasks

**Add a new component:**
```bash
npx shadcn@latest add [component-name]
```

**Create a new API route:**
- Create file in `src/app/api/[route-name]/route.ts`
- Export async functions: GET, POST, PUT, DELETE
- Use Supabase server client for auth: `createClient()` from `@/lib/supabase/server`

**Add a database migration:**
- Create SQL file in `supabase/migrations/`
- Run: `npx supabase db push` (requires Supabase CLI)

**Generate TypeScript types from Supabase:**
```bash
npx supabase gen types typescript --project-id [your-project-id] > src/types/database.ts
```

## API Integration Patterns

### Deepgram (Speech-to-Text)

**Server-side only** (protects API key)

```typescript
// /api/transcribe/route.ts
import { createClient } from "@deepgram/sdk";

const deepgram = createClient(process.env.DEEPGRAM_API_KEY);
const { result } = await deepgram.listen.prerecorded.transcribeFile(audioFile, {
  model: "nova-2",
  smart_format: true,
  punctuate: true,
  utterances: true,
});
```

### Claude (AI Feedback)

**Server-side only** (protects API key)

```typescript
// /api/feedback/route.ts
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const message = await anthropic.messages.create({
  model: "claude-sonnet-4-5-20250929",
  max_tokens: 2048,
  messages: [{ role: "user", content: promptTemplate }],
});
```

### Supabase (Database + Auth)

**Client-side** (for auth UI and client queries):
```typescript
import { createClient } from "@/lib/supabase/client";
const supabase = createClient();
```

**Server-side** (for API routes and server components):
```typescript
import { createClient } from "@/lib/supabase/server";
const supabase = createClient();
const { data: { user } } = await supabase.auth.getUser();
```

## Environment Variables

Required in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://[project].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
DEEPGRAM_API_KEY=...
ANTHROPIC_API_KEY=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
MAX_RECORDING_DURATION_SECONDS=120
MAX_AUDIO_FILE_SIZE_MB=10
```

See `.env.local.example` for template.

## Important Patterns & Conventions

### Audio Recording Flow

1. User grants microphone permission
2. MediaRecorder captures audio blob
3. Client sends FormData to `/api/transcribe`
4. Server validates auth + audio
5. Server calls Deepgram API
6. Client sends transcription to `/api/feedback`
7. Server calls Claude API
8. Server saves to `practice_sessions` table
9. Client displays feedback

### Authentication

- Supabase handles JWT tokens automatically via cookies
- Protected routes use middleware to check auth
- Client-side: use `supabase.auth.signIn/signUp/signOut`
- Server-side: use `supabase.auth.getUser()` to validate requests

### Error Handling

- API routes return JSON with `{ error: string }` on failure
- Client components show user-friendly error messages
- Use try-catch blocks in all API integrations
- Log errors server-side (future: add monitoring)

### Cost Optimization

- **No audio storage**: Process in-memory, discard after transcription
- **Rate limiting**: 10 recordings/day for free tier users (future)
- **Duration limit**: 2 minutes max recording length
- **Claude prompt caching**: Use Anthropic's prompt caching for system messages

## Testing Strategy

1. **Manual Testing**:
   - Test on Chrome, Safari, Firefox (MediaRecorder support varies)
   - Test with actual Nigerian/African accents
   - Test error states (API failures, no mic permission)

2. **Focus Areas**:
   - Audio recording permissions
   - Transcription accuracy
   - Feedback relevance for Nigerian English patterns
   - Progress tracking calculations

## Known Limitations (MVP)

- No audio playback (audio not stored)
- No real-time transcription (async workflow only)
- Single language support (English)
- Basic UI (polish in later iterations)
- No social features or collaboration
- No mobile app (web only)

## Future Enhancements

- Real-time transcription (Deepgram websockets)
- Audio storage + playback (Vercel Blob or S3)
- Practice scenarios/prompts
- Comparative analysis (before/after recordings)
- Mobile app
- Multi-language support
- Integration with 11labs for pronunciation examples

## Dependencies Overview

**Core Framework:**
- `next`, `react`, `react-dom` - Next.js 15
- `typescript` - Type safety

**APIs & Services:**
- `@supabase/supabase-js`, `@supabase/ssr` - Database + Auth
- `@deepgram/sdk` - Speech-to-text
- `@anthropic-ai/sdk` - AI feedback

**UI:**
- `tailwindcss` - Styling
- `lucide-react` - Icons
- `class-variance-authority`, `clsx`, `tailwind-merge` - shadcn/ui utilities

**Utilities:**
- `zustand` - State management (minimal use)
- `date-fns` - Date formatting
- `recharts` - Progress charts

## Resources

- Next.js Docs: https://nextjs.org/docs
- Supabase Docs: https://supabase.com/docs
- Deepgram Docs: https://developers.deepgram.com/
- Anthropic Docs: https://docs.anthropic.com/
- shadcn/ui: https://ui.shadcn.com/

## Notes for AI Assistants

- Prioritize MVP simplicity over feature completeness
- Keep code readable (user is new to app development)
- Always validate auth before API calls
- Never expose API keys client-side
- Use TypeScript strictly (no `any` types)
- Follow Next.js App Router conventions (server components by default)
- Use server actions sparingly (prefer API routes for clarity)
