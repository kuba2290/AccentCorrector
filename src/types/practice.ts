// Type definitions for pronunciation practice system

export type PromptCategory =
  | 'th_sounds'
  | 'consonant_clusters'
  | 'final_consonants'
  | 'vowel_pairs'
  | 'ng_sounds'
  | 'diphthongs'
  | 'spelling'
  | 'stress';

export type PromptDifficulty = 'easy' | 'medium' | 'hard';

export interface PracticePrompt {
  id: string;
  text: string;
  category: PromptCategory;
  difficulty: PromptDifficulty;
  targetSounds: string[];
  tips?: string;
}

export interface TranscriptionResponse {
  transcription: string;
  confidence: number;
  duration_seconds: number;
}

export interface PronunciationIssue {
  expected_word: string;
  heard_as: string;
  issue: string;
  suggestion: string;
}

export interface PacingAnalysis {
  overall_pace: 'too_fast' | 'good' | 'too_slow';
  recommendations: string;
}

export interface FeedbackResponse {
  clarity_score: number;
  pronunciation_issues: PronunciationIssue[];
  pacing_analysis: PacingAnalysis;
  positive_feedback: string;
  next_steps: string;
}

export interface PracticeSession {
  id: string;
  user_id: string;
  prompt_id: string;
  expected_text: string;
  prompt_category?: PromptCategory;
  transcription: string;
  transcription_confidence: number;
  audio_duration_seconds: number;
  clarity_score: number;
  pronunciation_issues: PronunciationIssue[];
  pacing_analysis: PacingAnalysis;
  raw_feedback: string;
  recorded_at: string;
  created_at: string;
  updated_at: string;
}
