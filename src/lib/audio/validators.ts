// Audio validation utilities

export const MAX_AUDIO_SIZE_MB = 10;
export const MAX_AUDIO_SIZE_BYTES = MAX_AUDIO_SIZE_MB * 1024 * 1024; // 10MB in bytes
export const MAX_DURATION_SECONDS = 10; // 10 seconds for prompts
export const SUPPORTED_AUDIO_TYPES = [
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
];

export interface AudioValidationError {
  isValid: false;
  error: string;
  errorCode:
    | 'FILE_TOO_LARGE'
    | 'DURATION_TOO_LONG'
    | 'UNSUPPORTED_FORMAT'
    | 'INVALID_FILE'
    | 'NO_FILE';
}

export interface AudioValidationSuccess {
  isValid: true;
  file: File;
  sizeInMB: number;
}

export type AudioValidationResult = AudioValidationSuccess | AudioValidationError;

/**
 * Validate an audio file for upload
 */
export function validateAudioFile(file: File | null | undefined): AudioValidationResult {
  // Check if file exists
  if (!file) {
    return {
      isValid: false,
      error: 'No audio file provided',
      errorCode: 'NO_FILE',
    };
  }

  // Check file size
  if (file.size > MAX_AUDIO_SIZE_BYTES) {
    const actualSizeMB = (file.size / (1024 * 1024)).toFixed(2);
    return {
      isValid: false,
      error: `File too large: ${actualSizeMB}MB (max ${MAX_AUDIO_SIZE_MB}MB)`,
      errorCode: 'FILE_TOO_LARGE',
    };
  }

  // Check file type
  if (!SUPPORTED_AUDIO_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: `Unsupported audio format: ${file.type}. Supported formats: ${SUPPORTED_AUDIO_TYPES.join(', ')}`,
      errorCode: 'UNSUPPORTED_FORMAT',
    };
  }

  // Validation passed
  return {
    isValid: true,
    file,
    sizeInMB: file.size / (1024 * 1024),
  };
}

/**
 * Validate audio duration
 */
export function validateAudioDuration(durationSeconds: number): {
  isValid: boolean;
  error?: string;
} {
  if (durationSeconds > MAX_DURATION_SECONDS) {
    return {
      isValid: false,
      error: `Recording too long: ${durationSeconds}s (max ${MAX_DURATION_SECONDS}s)`,
    };
  }

  if (durationSeconds < 1) {
    return {
      isValid: false,
      error: 'Recording too short: must be at least 1 second',
    };
  }

  return { isValid: true };
}

/**
 * Format duration in MM:SS format
 */
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Convert blob to File object
 */
export function blobToFile(blob: Blob, filename: string): File {
  return new File([blob], filename, {
    type: blob.type || 'audio/webm',
    lastModified: Date.now(),
  });
}
