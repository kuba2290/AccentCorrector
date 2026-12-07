-- Fix audio_duration_seconds column type to support decimal values
-- This allows storing precise duration from Deepgram API (e.g., 5.7 seconds)

-- Drop the existing CHECK constraint first
ALTER TABLE practice_sessions
DROP CONSTRAINT IF EXISTS practice_sessions_audio_duration_seconds_check;

-- Change column type to NUMERIC(5,1) to support values like 5.7
-- NUMERIC(5,1) means: 5 total digits, 1 after decimal point
-- Range: 0.1 to 9999.9 seconds (more than enough for max 120 seconds)
ALTER TABLE practice_sessions
ALTER COLUMN audio_duration_seconds TYPE NUMERIC(5,1);

-- Re-add CHECK constraint with same logic
ALTER TABLE practice_sessions
ADD CONSTRAINT practice_sessions_audio_duration_seconds_check
CHECK (audio_duration_seconds > 0 AND audio_duration_seconds <= 120);

-- Add comment
COMMENT ON COLUMN practice_sessions.audio_duration_seconds IS 'Duration of audio recording in seconds (supports decimal precision from Deepgram API)';
