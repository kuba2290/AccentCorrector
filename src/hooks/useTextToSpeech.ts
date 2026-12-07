import { useState, useRef, useEffect, useCallback } from 'react';

export interface UseTextToSpeechReturn {
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  playAudio: (text: string, promptId: string) => Promise<void>;
  stopAudio: () => void;
}

export function useTextToSpeech(): UseTextToSpeechReturn {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCache = useRef<Map<string, string>>(new Map());

  // Initialize audio element
  useEffect(() => {
    audioRef.current = new Audio();

    audioRef.current.addEventListener('ended', () => {
      setIsPlaying(false);
    });

    audioRef.current.addEventListener('error', () => {
      setIsPlaying(false);
      setError('Failed to play audio');
    });

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  // Cleanup cached URLs on unmount
  useEffect(() => {
    return () => {
      audioCache.current.forEach((url) => URL.revokeObjectURL(url));
      audioCache.current.clear();
    };
  }, []);

  const playAudio = useCallback(async (text: string, promptId: string) => {
    if (!audioRef.current) return;

    setError(null);

    try {
      // Check cache first
      if (audioCache.current.has(promptId)) {
        const cachedUrl = audioCache.current.get(promptId)!;
        audioRef.current.src = cachedUrl;
        setIsPlaying(true);
        await audioRef.current.play();
        return;
      }

      // Fetch from API
      setIsLoading(true);
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate audio');
      }

      // Convert response to blob
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      // Cache the URL
      audioCache.current.set(promptId, url);

      // Play audio
      audioRef.current.src = url;
      setIsLoading(false);
      setIsPlaying(true);
      await audioRef.current.play();
    } catch (err: any) {
      console.error('Error playing audio:', err);
      setError(err.message || 'Failed to play audio');
      setIsLoading(false);
      setIsPlaying(false);
    }
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  }, []);

  return {
    isPlaying,
    isLoading,
    error,
    playAudio,
    stopAudio,
  };
}
