'use client';

import { FeedbackResponse } from '@/types/practice';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { Volume2, Loader2, Play, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRef, useState, useEffect } from 'react';

interface FeedbackDisplayProps {
  feedback: FeedbackResponse;
  transcription: string;
  promptText: string;
  promptId: string;
  audioBlob: Blob | null;
  onPracticeAgain: () => void;
}

export function FeedbackDisplay({
  feedback,
  transcription,
  promptText,
  promptId,
  audioBlob,
  onPracticeAgain,
}: FeedbackDisplayProps) {
  const { clarity_score, pronunciation_issues, pacing_analysis, positive_feedback, next_steps } =
    feedback;

  // Determine score color
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-600';
    if (score >= 70) return 'text-amber-600';
    return 'text-red-600';
  };

  const getScoreGradient = (score: number) => {
    if (score >= 85)
      return 'from-emerald-500 to-emerald-600';
    if (score >= 70) return 'from-amber-500 to-amber-600';
    return 'from-red-500 to-red-600';
  };

  // TTS hook for AI coach pronunciation
  const { isPlaying: isTTSPlaying, isLoading: isTTSLoading, error: ttsError, playAudio, stopAudio } = useTextToSpeech();

  // User recording playback
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const [userAudioUrl, setUserAudioUrl] = useState<string | null>(null);
  const [isUserPlaying, setIsUserPlaying] = useState(false);

  // Create audio URL from blob
  useEffect(() => {
    if (audioBlob) {
      const url = URL.createObjectURL(audioBlob);
      setUserAudioUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [audioBlob]);

  // Setup user audio element
  useEffect(() => {
    if (!userAudioRef.current) {
      userAudioRef.current = new Audio();
      userAudioRef.current.onplay = () => setIsUserPlaying(true);
      userAudioRef.current.onpause = () => setIsUserPlaying(false);
      userAudioRef.current.onended = () => setIsUserPlaying(false);
    }
  }, []);

  const handleUserPlayback = () => {
    if (!userAudioRef.current || !userAudioUrl) return;

    if (isUserPlaying) {
      userAudioRef.current.pause();
    } else {
      userAudioRef.current.src = userAudioUrl;
      userAudioRef.current.play();
    }
  };

  const handleCoachPlayback = () => {
    if (isTTSPlaying) {
      stopAudio();
    } else {
      playAudio(promptText, promptId);
    }
  };

  return (
    <div className="space-y-6 animate-fadeInUp">
      {/* Audio Playback Comparison */}
      <div className="card-elevated p-6 bg-white">
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4 text-center">
          Compare Pronunciations
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {/* AI Coach Pronunciation */}
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-purple-200 flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-700" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-purple-900">AI Coach</p>
                  <p className="text-xs text-purple-700">Correct pronunciation</p>
                </div>
              </div>
            </div>
            <Button
              onClick={handleCoachPlayback}
              disabled={isTTSLoading}
              variant="outline"
              className={cn(
                "w-full border-purple-300 text-purple-700 hover:bg-purple-100",
                isTTSPlaying && "bg-purple-100"
              )}
            >
              {isTTSLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : isTTSPlaying ? (
                <Pause className="w-4 h-4 mr-2" />
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              {isTTSLoading ? 'Loading...' : isTTSPlaying ? 'Playing...' : 'Play'}
            </Button>
            {ttsError && (
              <p className="text-xs text-red-600 mt-2 text-center">{ttsError}</p>
            )}
          </div>

          {/* User Recording */}
          <div className="bg-gradient-to-br from-[var(--sunset-coral)]/10 to-[var(--sunset-amber)]/10 border-2 border-[var(--sunset-coral)]/30 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-[var(--sunset-coral)]/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-[var(--sunset-coral)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">Your Recording</p>
                  <p className="text-xs text-[var(--slate-gray)]">Your pronunciation</p>
                </div>
              </div>
            </div>
            <Button
              onClick={handleUserPlayback}
              disabled={!audioBlob}
              variant="outline"
              className={cn(
                "w-full border-[var(--sunset-coral)]/30 text-[var(--sunset-coral)] hover:bg-[var(--sunset-coral)]/10",
                isUserPlaying && "bg-[var(--sunset-coral)]/10"
              )}
            >
              {isUserPlaying ? (
                <Pause className="w-4 h-4 mr-2" />
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              {isUserPlaying ? 'Playing...' : 'Play'}
            </Button>
            {!audioBlob && (
              <p className="text-xs text-[var(--slate-gray)] mt-2 text-center">Recording not available</p>
            )}
          </div>
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-[var(--slate-gray)]">
            Listen to both pronunciations to hear the difference and improve your accent
          </p>
        </div>
      </div>

      {/* Clarity Score Card */}
      <div className="card-elevated p-8 bg-white text-center">
        <h3 className="text-lg font-semibold text-[var(--slate-gray)] mb-4">Clarity Score</h3>
        <div className={`text-7xl font-bold ${getScoreColor(clarity_score)} mb-2`}>
          {clarity_score}
          <span className="text-3xl">/100</span>
        </div>
        <div className="max-w-md mx-auto mt-6">
          <Progress value={clarity_score} className="h-3" />
        </div>
        <p className="text-sm text-[var(--slate-gray)] mt-4">
          {clarity_score >= 85 && '🎉 Excellent pronunciation!'}
          {clarity_score >= 70 && clarity_score < 85 && '👍 Good effort! Room for improvement.'}
          {clarity_score < 70 && '💪 Keep practicing! You can do this.'}
        </p>
      </div>

      {/* Transcription */}
      <div className="card-elevated p-6 bg-white">
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
          <svg className="w-5 h-5 text-[var(--sunset-coral)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          What We Heard
        </h3>
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-lg text-[var(--text-primary)] italic">"{transcription}"</p>
        </div>
      </div>

      {/* Positive Feedback */}
      {positive_feedback && (
        <div className="card-elevated p-6 bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-200">
          <h3 className="text-lg font-semibold text-emerald-900 mb-3 flex items-center gap-2">
            <svg className="w-5 h-5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            What You Did Well
          </h3>
          <p className="text-emerald-800">{positive_feedback}</p>
        </div>
      )}

      {/* Pronunciation Issues */}
      {pronunciation_issues && pronunciation_issues.length > 0 && (
        <div className="card-elevated p-6 bg-white">
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-[var(--sunset-coral)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            Pronunciation Issues ({pronunciation_issues.length})
          </h3>
          <div className="space-y-3">
            {pronunciation_issues.map((issue, idx) => (
              <div
                key={idx}
                className="bg-amber-50 border-l-4 border-amber-500 px-4 py-3 rounded-r-lg"
              >
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-semibold text-amber-900 mb-1">Expected:</p>
                    <p className="text-lg font-bold text-amber-800">{issue.expected_word}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-amber-900 mb-1">You said:</p>
                    <p className="text-lg font-bold text-red-700">{issue.heard_as}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-amber-200">
                  <p className="text-sm text-amber-900 mb-1">
                    <strong>Issue:</strong> {issue.issue}
                  </p>
                  <p className="text-sm text-amber-900">
                    <strong>How to fix:</strong> {issue.suggestion}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pacing Analysis */}
      {pacing_analysis && (
        <div className="card-elevated p-6 bg-white">
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
            <svg className="w-5 h-5 text-[var(--sunset-coral)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Pacing Analysis
          </h3>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[var(--slate-gray)]">Overall Pace:</span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  pacing_analysis.overall_pace === 'good'
                    ? 'bg-emerald-100 text-emerald-800'
                    : pacing_analysis.overall_pace === 'too_fast'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {pacing_analysis.overall_pace === 'good' && '✓ Good'}
                {pacing_analysis.overall_pace === 'too_fast' && '⚡ Too Fast'}
                {pacing_analysis.overall_pace === 'too_slow' && '🐌 Too Slow'}
              </span>
            </div>
            <div className="bg-blue-50 border-l-4 border-blue-500 px-4 py-3 rounded-r-lg mt-3">
              <p className="text-sm text-blue-900">{pacing_analysis.recommendations}</p>
            </div>
          </div>
        </div>
      )}

      {/* Next Steps */}
      {next_steps && (
        <div className="card-elevated p-6 bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200">
          <h3 className="text-lg font-semibold text-purple-900 mb-3 flex items-center gap-2">
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Next Steps
          </h3>
          <p className="text-purple-800">{next_steps}</p>
        </div>
      )}

      {/* Practice Again Button */}
      <div className="flex justify-center pt-4">
        <Button onClick={onPracticeAgain} size="lg" className="btn-primary px-8">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Practice Again
        </Button>
      </div>
    </div>
  );
}
