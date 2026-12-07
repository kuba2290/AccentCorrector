-- AccentCorrector Initial Database Schema
-- This migration creates the core tables for user profiles and practice sessions

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User profiles table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Practice sessions table
CREATE TABLE IF NOT EXISTS practice_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Audio metadata
  audio_duration_seconds INTEGER NOT NULL CHECK (audio_duration_seconds > 0 AND audio_duration_seconds <= 120),
  recorded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Transcription data from Deepgram
  transcription TEXT NOT NULL,
  transcription_confidence DECIMAL(5,4) CHECK (transcription_confidence >= 0 AND transcription_confidence <= 1),

  -- Feedback from Claude API (stored as JSONB for flexibility)
  clarity_score INTEGER CHECK (clarity_score >= 0 AND clarity_score <= 100),
  pronunciation_issues JSONB DEFAULT '[]'::jsonb,
  pacing_analysis JSONB DEFAULT '{}'::jsonb,
  phrasing_suggestions JSONB DEFAULT '[]'::jsonb,
  raw_feedback TEXT,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON practice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON practice_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_clarity_score ON practice_sessions(clarity_score DESC);

-- Progress snapshots table (for aggregated metrics over time)
CREATE TABLE IF NOT EXISTS progress_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Aggregated metrics for a time period
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  total_sessions INTEGER NOT NULL DEFAULT 0,
  average_clarity_score DECIMAL(5,2),
  common_issues JSONB DEFAULT '[]'::jsonb,
  improvement_percentage DECIMAL(5,2),

  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_progress_user_id ON progress_snapshots(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_period ON progress_snapshots(period_start, period_end);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_snapshots ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles table
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- RLS Policies for practice_sessions table
CREATE POLICY "Users can view their own sessions"
  ON practice_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own sessions"
  ON practice_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own sessions"
  ON practice_sessions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own sessions"
  ON practice_sessions FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for progress_snapshots table
CREATE POLICY "Users can view their own progress"
  ON progress_snapshots FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own progress snapshots"
  ON progress_snapshots FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to update updated_at on record changes
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sessions_updated_at
  BEFORE UPDATE ON practice_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create user profile automatically on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile when new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Comments for documentation
COMMENT ON TABLE profiles IS 'User profile information extending Supabase auth.users';
COMMENT ON TABLE practice_sessions IS 'Individual speech practice sessions with AI feedback';
COMMENT ON TABLE progress_snapshots IS 'Aggregated progress metrics over time periods';

COMMENT ON COLUMN practice_sessions.pronunciation_issues IS 'Array of {word, issue, suggestion} objects from Claude';
COMMENT ON COLUMN practice_sessions.pacing_analysis IS 'Object with {overall_pace, rushed_sections, slow_sections, recommendations}';
COMMENT ON COLUMN practice_sessions.phrasing_suggestions IS 'Array of {original, suggested, reason} objects';
