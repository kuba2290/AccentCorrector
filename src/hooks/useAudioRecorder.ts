'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { MAX_DURATION_SECONDS } from '@/lib/audio/validators';
import { VoiceActivityDetector, VADConfig, DEFAULT_VAD_CONFIG } from '@/lib/audio/vad';

export interface UseAudioRecorderOptions {
  maxDuration?: number;
  enableVAD?: boolean;
  vadConfig?: Partial<VADConfig>;
}

export interface UseAudioRecorderReturn {
  isRecording: boolean;
  recordingTime: number;
  audioBlob: Blob | null;
  error: string | null;
  currentVolume: number;      // 0-1, for visual feedback
  isVADEnabled: boolean;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  resetRecording: () => void;
  isSupported: boolean;
}

/**
 * Custom hook for managing audio recording with MediaRecorder API and Voice Activity Detection
 * @param options - Configuration options for recording and VAD
 */
export function useAudioRecorder(
  options?: UseAudioRecorderOptions
): UseAudioRecorderReturn {
  const maxDuration = options?.maxDuration ?? MAX_DURATION_SECONDS;
  const enableVAD = options?.enableVAD ?? true;
  const vadConfig = { ...DEFAULT_VAD_CONFIG, ...options?.vadConfig };

  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentVolume, setCurrentVolume] = useState(0);
  const [isSupported] = useState(() => {
    return typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const vadRef = useRef<VoiceActivityDetector | null>(null);
  const volumeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const stopRecording = useCallback(() => {
    // Check mediaRecorder state directly instead of isRecording to avoid stale closure
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      console.log('Stopping recording...');
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      // Stop VAD
      if (vadRef.current) {
        vadRef.current.stop();
        vadRef.current = null;
      }

      // Stop volume monitoring
      if (volumeIntervalRef.current) {
        clearInterval(volumeIntervalRef.current);
        volumeIntervalRef.current = null;
      }

      setCurrentVolume(0);

      // Stop all tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    }
  }, []); // Remove isRecording dependency to prevent stale closure

  const startRecording = useCallback(async () => {
    if (!isSupported) {
      setError('Audio recording is not supported in your browser');
      return;
    }

    try {
      setError(null);
      setAudioBlob(null);
      setRecordingTime(0);

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      });

      streamRef.current = stream;

      // Create MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      // Handle data available event
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      // Handle stop event
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setAudioBlob(blob);
        chunksRef.current = [];
      };

      // Start recording
      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);

      // Initialize VAD if enabled
      if (enableVAD) {
        console.log('Initializing VAD with config:', vadConfig);
        try {
          const vad = new VoiceActivityDetector(stream, vadConfig);

          vad.start(() => {
            console.log('VAD: Silence detected callback triggered, stopping recording...');
            stopRecording();
          });

          vadRef.current = vad;
          console.log('VAD initialized successfully');

          // Update volume for visual feedback
          volumeIntervalRef.current = setInterval(() => {
            if (vadRef.current) {
              const volume = vadRef.current.getCurrentVolume();
              setCurrentVolume(volume);
            }
          }, 100);
        } catch (err) {
          console.error('VAD initialization error:', err);
          // Continue without VAD if it fails
        }
      }

      // Start timer
      let seconds = 0;
      timerRef.current = setInterval(() => {
        seconds++;
        setRecordingTime(seconds);

        // Auto-stop at max duration
        if (seconds >= maxDuration) {
          stopRecording();
        }
      }, 1000);
    } catch (err) {
      console.error('Recording error:', err);
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          setError('Microphone permission denied. Please allow microphone access.');
        } else if (err.name === 'NotFoundError') {
          setError('No microphone found. Please connect a microphone.');
        } else {
          setError('Failed to start recording: ' + err.message);
        }
      } else {
        setError('Failed to start recording. Please try again.');
      }
    }
  }, [isSupported, maxDuration, enableVAD, vadConfig, stopRecording]);

  const resetRecording = useCallback(() => {
    setAudioBlob(null);
    setRecordingTime(0);
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (volumeIntervalRef.current) {
        clearInterval(volumeIntervalRef.current);
      }
      if (vadRef.current) {
        vadRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return {
    isRecording,
    recordingTime,
    audioBlob,
    error,
    currentVolume,
    isVADEnabled: enableVAD,
    startRecording,
    stopRecording,
    resetRecording,
    isSupported,
  };
}
