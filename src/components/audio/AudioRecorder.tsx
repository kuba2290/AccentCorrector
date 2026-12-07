'use client';

import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { formatDuration, MAX_DURATION_SECONDS } from '@/lib/audio/validators';
import { Button } from '@/components/ui/button';

interface AudioRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void;
  disabled?: boolean;
  maxDuration?: number;
}

export function AudioRecorder({
  onRecordingComplete,
  disabled = false,
  maxDuration = MAX_DURATION_SECONDS,
}: AudioRecorderProps) {
  const {
    isRecording,
    recordingTime,
    audioBlob,
    error,
    currentVolume,
    isVADEnabled,
    startRecording,
    stopRecording,
    resetRecording,
    isSupported,
  } = useAudioRecorder({ maxDuration });

  const handleStartStop = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleSubmit = () => {
    if (audioBlob) {
      onRecordingComplete(audioBlob);
      resetRecording();
    }
  };

  if (!isSupported) {
    return (
      <div className="card-elevated p-6 bg-red-50 border border-red-200">
        <div className="flex items-start gap-3">
          <svg
            className="w-6 h-6 text-red-600 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div>
            <h3 className="text-lg font-semibold text-red-900 mb-1">
              Audio Recording Not Supported
            </h3>
            <p className="text-sm text-red-800">
              Your browser doesn't support audio recording. Please try using Chrome, Firefox, or
              Safari.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-elevated p-8 bg-white space-y-6">
      {/* Error display */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 px-4 py-3 rounded-r-lg animate-slideInRight">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Recording indicator and timer */}
      <div className="text-center space-y-4">
        {/* Microphone icon with pulse animation */}
        <div className="flex justify-center">
          <div
            className={`
              w-24 h-24 rounded-full flex items-center justify-center
              ${
                isRecording
                  ? 'bg-gradient-to-br from-red-500 to-red-600 animate-pulse'
                  : 'bg-gradient-to-br from-[var(--sunset-coral)] to-[var(--sunset-amber)]'
              }
            `}
          >
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>

        {/* Timer */}
        <div>
          <div className="text-5xl font-bold text-[var(--text-primary)] font-mono tabular-nums">
            {formatDuration(recordingTime)}
          </div>
          <div className="text-sm text-[var(--slate-gray)] mt-1">
            {isRecording ? 'Recording...' : audioBlob ? 'Ready to submit' : 'Ready to record'}
          </div>
        </div>

        {/* Progress bar for max duration */}
        {isRecording && (
          <div className="w-full max-w-md mx-auto space-y-4">
            <div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--sunset-coral)] to-[var(--sunset-amber)] transition-all duration-1000"
                  style={{
                    width: `${(recordingTime / maxDuration) * 100}%`,
                  }}
                />
              </div>
              <div className="text-xs text-[var(--slate-gray)] mt-1 text-center">
                {maxDuration - recordingTime}s remaining
              </div>
            </div>

            {/* Volume meter with VAD indicator */}
            {isVADEnabled && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[var(--slate-gray)]">
                  <span className="font-medium">Volume Level</span>
                  <span className="text-[var(--sunset-coral)] font-semibold flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Auto-stop enabled
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--sunset-coral)] transition-all duration-100 ease-out"
                    style={{
                      width: `${Math.min(currentVolume * 100, 100)}%`,
                    }}
                  />
                </div>
                <div className="text-xs text-center text-[var(--slate-gray)] opacity-75">
                  Recording will stop after 1.5 seconds of silence
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        {!audioBlob ? (
          <Button
            onClick={handleStartStop}
            disabled={disabled}
            size="lg"
            className={`
              px-8 py-6 text-lg font-semibold
              ${
                isRecording
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-gradient-to-r from-[var(--sunset-coral)] to-[var(--sunset-amber)] hover:shadow-lg'
              }
            `}
          >
            {isRecording ? (
              <>
                <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z"
                    clipRule="evenodd"
                  />
                </svg>
                Stop Recording
              </>
            ) : (
              <>
                <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z"
                    clipRule="evenodd"
                  />
                </svg>
                Start Recording
              </>
            )}
          </Button>
        ) : (
          <>
            <Button onClick={handleSubmit} size="lg" className="btn-primary px-8 py-6 text-lg">
              <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Submit Recording
            </Button>
            <Button
              onClick={resetRecording}
              variant="outline"
              size="lg"
              className="px-8 py-6 text-lg"
            >
              <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Try Again
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
