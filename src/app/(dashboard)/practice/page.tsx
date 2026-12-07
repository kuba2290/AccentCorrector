'use client';

import { useState } from 'react';
import { PromptCategory, PracticePrompt, FeedbackResponse } from '@/types/practice';
import { CategorySelector } from '@/components/practice/CategorySelector';
import { PromptDisplay } from '@/components/practice/PromptDisplay';
import { AudioRecorder } from '@/components/audio/AudioRecorder';
import { FeedbackDisplay } from '@/components/feedback/FeedbackDisplay';
import { getRandomPrompt } from '@/lib/practice-prompts';
import { blobToFile } from '@/lib/audio/validators';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

type PracticeStep = 'category' | 'recording' | 'processing' | 'feedback';

export default function PracticePage() {
  // State management
  const [step, setStep] = useState<PracticeStep>('category');
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<PracticePrompt | null>(null);
  const [transcription, setTranscription] = useState<string>('');
  const [feedback, setFeedback] = useState<FeedbackResponse | null>(null);
  const [error, setError] = useState<string>('');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  // Loading states
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [isSavingSession, setIsSavingSession] = useState(false);

  // Handle category selection
  const handleCategorySelect = (category: PromptCategory) => {
    setSelectedCategory(category);
    const prompt = getRandomPrompt(category);
    setCurrentPrompt(prompt);
    setStep('recording');
    setError('');
  };

  // Handle next prompt
  const handleNextPrompt = () => {
    if (selectedCategory) {
      const prompt = getRandomPrompt(selectedCategory);
      setCurrentPrompt(prompt);
      setError('');
    }
  };

  // Handle recording complete
  const handleRecordingComplete = async (recordedBlob: Blob) => {
    if (!currentPrompt) return;

    setAudioBlob(recordedBlob); // Store the audio blob for playback
    setStep('processing');
    setError('');
    setIsTranscribing(true);

    try {
      // Step 1: Transcribe audio
      const audioFile = blobToFile(recordedBlob, 'recording.webm');
      const formData = new FormData();
      formData.append('audio', audioFile);

      const transcribeResponse = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!transcribeResponse.ok) {
        const errorData = await transcribeResponse.json();
        throw new Error(errorData.error || 'Transcription failed');
      }

      const transcribeData = await transcribeResponse.json();
      const { transcription: transcribedText, confidence, duration_seconds } = transcribeData;
      setTranscription(transcribedText);
      setIsTranscribing(false);

      // Step 2: Generate feedback
      setIsGeneratingFeedback(true);
      const feedbackResponse = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expected_text: currentPrompt.text,
          transcription: transcribedText,
          prompt_category: currentPrompt.category,
        }),
      });

      if (!feedbackResponse.ok) {
        const errorData = await feedbackResponse.json();
        throw new Error(errorData.error || 'Feedback generation failed');
      }

      const feedbackData = await feedbackResponse.json();
      setFeedback(feedbackData);
      setIsGeneratingFeedback(false);

      // Step 3: Save session (background, don't block UI)
      setIsSavingSession(true);
      saveSession(currentPrompt, transcribedText, confidence, duration_seconds, feedbackData)
        .finally(() => setIsSavingSession(false));

      // Move to feedback display
      setStep('feedback');
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
      setIsTranscribing(false);
      setIsGeneratingFeedback(false);
      setStep('recording');
    }
  };

  // Save session to database (async, non-blocking)
  const saveSession = async (
    prompt: PracticePrompt,
    transcriptionText: string,
    confidence: number,
    duration: number,
    feedbackData: FeedbackResponse
  ) => {
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt_id: prompt.id,
          expected_text: prompt.text,
          prompt_category: prompt.category,
          transcription: transcriptionText,
          transcription_confidence: confidence,
          audio_duration_seconds: duration,
          feedback: feedbackData,
        }),
      });

      if (!response.ok) {
        console.error('Failed to save session:', await response.text());
      }
    } catch (err) {
      console.error('Error saving session:', err);
      // Don't show error to user - this is background operation
    }
  };

  // Handle practice again
  const handlePracticeAgain = () => {
    setStep('category');
    setSelectedCategory(null);
    setCurrentPrompt(null);
    setTranscription('');
    setFeedback(null);
    setError('');
    setAudioBlob(null);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">Practice</h1>
        <p className="text-[var(--slate-gray)] mt-2">
          Record your speech and get instant AI-powered feedback on your pronunciation
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive" className="animate-slideInRight">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Session Saving Indicator */}
      {isSavingSession && (
        <Alert className="bg-blue-50 border-blue-200">
          <Loader2 className="h-4 w-4 animate-spin" />
          <AlertDescription className="ml-2">Saving your practice session...</AlertDescription>
        </Alert>
      )}

      {/* Step 1: Category Selection */}
      {step === 'category' && (
        <div className="animate-fadeInUp">
          <CategorySelector
            selectedCategory={selectedCategory}
            onCategorySelect={handleCategorySelect}
          />
        </div>
      )}

      {/* Step 2: Recording */}
      {step === 'recording' && currentPrompt && (
        <div className="space-y-6 animate-fadeInUp">
          <PromptDisplay
            prompt={currentPrompt}
            onNextPrompt={handleNextPrompt}
            disabled={false}
          />
          <AudioRecorder onRecordingComplete={handleRecordingComplete} />
        </div>
      )}

      {/* Step 3: Processing */}
      {step === 'processing' && (
        <div className="card-elevated p-12 bg-white text-center animate-fadeInUp">
          <div className="flex flex-col items-center gap-6">
            {isTranscribing && (
              <>
                <Loader2 className="h-16 w-16 text-[var(--sunset-coral)] animate-spin" />
                <div>
                  <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
                    Transcribing your audio...
                  </h3>
                  <p className="text-[var(--slate-gray)]">
                    Converting speech to text with Deepgram
                  </p>
                </div>
              </>
            )}
            {isGeneratingFeedback && (
              <>
                <Loader2 className="h-16 w-16 text-[var(--sunset-coral)] animate-spin" />
                <div>
                  <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
                    Generating AI feedback...
                  </h3>
                  <p className="text-[var(--slate-gray)]">
                    Claude is analyzing your pronunciation
                  </p>
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200 inline-block">
                    <p className="text-sm text-blue-900">
                      We heard: <span className="font-semibold italic">"{transcription}"</span>
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Step 4: Feedback Display */}
      {step === 'feedback' && feedback && currentPrompt && (
        <div className="animate-fadeInUp">
          <FeedbackDisplay
            feedback={feedback}
            transcription={transcription}
            promptText={currentPrompt.text}
            promptId={currentPrompt.id}
            audioBlob={audioBlob}
            onPracticeAgain={handlePracticeAgain}
          />
        </div>
      )}

      {/* Back to Categories Link (when in recording mode) */}
      {step === 'recording' && (
        <div className="flex justify-center pt-4">
          <button
            onClick={handlePracticeAgain}
            className="text-sm text-[var(--sunset-coral)] hover:underline"
          >
            ← Back to categories
          </button>
        </div>
      )}
    </div>
  );
}
