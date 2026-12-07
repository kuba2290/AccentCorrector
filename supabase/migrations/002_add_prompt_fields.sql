-- Add prompt-related fields to practice_sessions table
-- This migration adds support for tracking which prompt was used during practice

ALTER TABLE practice_sessions
ADD COLUMN IF NOT EXISTS prompt_id TEXT,
ADD COLUMN IF NOT EXISTS expected_text TEXT,
ADD COLUMN IF NOT EXISTS prompt_category TEXT;

-- Create index for filtering by category
CREATE INDEX IF NOT EXISTS idx_sessions_prompt_category ON practice_sessions(prompt_category);

-- Add comments
COMMENT ON COLUMN practice_sessions.prompt_id IS 'ID of the practice prompt that was used';
COMMENT ON COLUMN practice_sessions.expected_text IS 'The expected text the user was supposed to say';
COMMENT ON COLUMN practice_sessions.prompt_category IS 'Category of the prompt (e.g., th_sounds, consonant_clusters)';
