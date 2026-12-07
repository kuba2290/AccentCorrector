'use client';

import { PracticePrompt } from '@/types/practice';
import { CATEGORY_LABELS } from '@/lib/practice-prompts';
import { Button } from '@/components/ui/button';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { Volume2, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PromptDisplayProps {
  prompt: PracticePrompt;
  onNextPrompt: () => void;
  disabled?: boolean;
}

export function PromptDisplay({ prompt, onNextPrompt, disabled = false }: PromptDisplayProps) {
  const { isPlaying, isLoading, error, playAudio, stopAudio } = useTextToSpeech();

  const difficultyColors = {
    easy: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    medium: 'bg-amber-100 text-amber-800 border-amber-300',
    hard: 'bg-red-100 text-red-800 border-red-300',
  };

  return (
    <div className="card-elevated p-8 bg-white space-y-6">
      {/* Header with badges */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-[var(--sunset-coral)]/20 to-[var(--sunset-amber)]/20 text-[var(--deep-purple)] border border-[var(--sunset-coral)]/30">
            {CATEGORY_LABELS[prompt.category]}
          </span>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${difficultyColors[prompt.difficulty]}`}
          >
            {prompt.difficulty.charAt(0).toUpperCase() + prompt.difficulty.slice(1)}
          </span>
        </div>

        <Button
          onClick={onNextPrompt}
          disabled={disabled}
          variant="outline"
          size="sm"
          className="text-[var(--sunset-coral)] border-[var(--sunset-coral)]/30 hover:bg-[var(--sunset-coral)]/10"
        >
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Next Prompt
        </Button>
      </div>

      {/* Prompt text - Large and centered */}
      <div className="py-8 space-y-4">
        <p className="text-sm text-[var(--slate-gray)] mb-3 text-center">Say this:</p>
        <p className="text-3xl md:text-4xl font-bold text-center leading-relaxed text-[var(--text-primary)]">
          "{prompt.text}"
        </p>

        {/* TTS Play Button */}
        <div className="flex justify-center pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => isPlaying ? stopAudio() : playAudio(prompt.text, prompt.id)}
            disabled={isLoading || disabled}
            className={cn(
              "text-[var(--sunset-coral)] border-[var(--sunset-coral)]/30 hover:bg-[var(--sunset-coral)]/10",
              isPlaying && "bg-[var(--sunset-coral)]/10"
            )}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Volume2
                className={cn(
                  "w-4 h-4 mr-2",
                  isPlaying && "animate-pulse"
                )}
              />
            )}
            {isLoading ? 'Loading...' : isPlaying ? 'Playing...' : 'Hear pronunciation'}
          </Button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="flex items-center justify-center gap-2 text-sm text-red-600">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Tips section */}
      {prompt.tips && (
        <div className="bg-blue-50 border-l-4 border-blue-500 px-4 py-3 rounded-r-lg">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">Pronunciation Tip</p>
              <p className="text-sm text-blue-800">{prompt.tips}</p>
            </div>
          </div>
        </div>
      )}

      {/* Target sounds (optional display) */}
      {prompt.targetSounds && prompt.targetSounds.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-[var(--slate-gray)]">
          <span className="font-semibold">Target sounds:</span>
          <div className="flex gap-1">
            {prompt.targetSounds.map((sound, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 bg-gray-100 rounded border border-gray-200 font-mono"
              >
                {sound}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
