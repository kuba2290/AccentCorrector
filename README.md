# AccentCorrector

AI-powered speech practice platform to help Nigerians and Africans improve accent clarity for international communication.

## Features

- Record audio in your browser (max 2 minutes)
- Get instant AI feedback on:
  - Pronunciation clarity
  - Speaking pace
  - Nigerian English → Western English phrasing suggestions
  - Overall clarity score (0-100)
- Track your progress over time
- View practice history

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Speech-to-Text**: Deepgram API
- **AI Analysis**: Anthropic Claude API
- **UI Components**: shadcn/ui

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- npm or yarn
- A Supabase account
- API keys for Deepgram and Anthropic

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to finish setting up (~2 minutes)
3. Go to Settings → API to get your credentials
4. Go to SQL Editor and run the migration in `supabase/migrations/001_initial_schema.sql`

### 3. Get API Keys

**Deepgram:**
1. Sign up at [console.deepgram.com](https://console.deepgram.com)
2. Create a new API key
3. Copy the key

**Anthropic Claude:**
1. Sign up at [console.anthropic.com](https://console.anthropic.com)
2. Create an API key
3. Copy the key

### 4. Configure Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Then fill in your credentials:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Deepgram
DEEPGRAM_API_KEY=your-deepgram-key

# Anthropic
ANTHROPIC_API_KEY=your-anthropic-key

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
MAX_RECORDING_DURATION_SECONDS=120
MAX_AUDIO_FILE_SIZE_MB=10
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
accentcorrector/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Authentication pages
│   │   ├── (dashboard)/       # Protected pages
│   │   ├── api/               # API routes
│   │   └── ...
│   ├── components/            # React components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── audio/            # Audio recording
│   │   ├── feedback/         # Feedback display
│   │   └── ...
│   ├── lib/                   # Utility libraries
│   │   ├── supabase/         # Supabase clients
│   │   ├── deepgram/         # Deepgram client
│   │   └── anthropic/        # Claude client
│   ├── hooks/                 # Custom React hooks
│   └── types/                 # TypeScript definitions
└── supabase/
    └── migrations/            # Database migrations
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Adding shadcn/ui Components

```bash
npx shadcn@latest add [component-name]
```

### Database Migrations

Run migrations in Supabase SQL Editor or use the Supabase CLI:

```bash
npx supabase db push
```

## How It Works

1. **User signs up/logs in** via Supabase Auth
2. **User records audio** using browser MediaRecorder API
3. **Audio sent to /api/transcribe** which calls Deepgram API
4. **Transcription sent to /api/feedback** which calls Claude API
5. **Claude analyzes** for pronunciation, pacing, phrasing issues
6. **Feedback saved** to Supabase database
7. **User sees results** with actionable suggestions
8. **Progress tracked** over multiple sessions

## API Cost Optimization

- Audio is processed in-memory and discarded (no storage costs)
- Recording limited to 2 minutes max
- Rate limiting: 10 recordings/day per user (future)
- Claude prompt caching reduces API costs

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import repository in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

Make sure to update `NEXT_PUBLIC_APP_URL` to your production URL.

## Future Enhancements

- Real-time transcription (websockets)
- Audio playback (requires storage)
- Practice scenarios/prompts
- Social features (leaderboards)
- Mobile app
- Multi-language support
- Integration with 11labs for pronunciation examples

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
