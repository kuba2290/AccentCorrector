/**
 * Voice Activity Detection (VAD) using Web Audio API
 * Detects silence using RMS (Root Mean Square) energy calculation
 */

export interface VADConfig {
  silenceThreshold: number;  // RMS threshold (0-1, default: 0.01)
  silenceDuration: number;    // Seconds of silence before auto-stop (default: 2.0)
  sampleRate: number;         // Analysis interval in ms (default: 100)
}

export class VoiceActivityDetector {
  private audioContext: AudioContext;
  private analyser: AnalyserNode;
  private dataArray: Uint8Array<ArrayBuffer>;
  private config: VADConfig;
  private intervalId: number | null = null;
  private volumeIntervalId: number | null = null;
  private silentFrames: number = 0;

  constructor(stream: MediaStream, config: VADConfig) {
    this.config = config;

    // Initialize Web Audio API
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.audioContext = new AudioContextClass();

    // Create analyser node
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.8;

    // Connect audio stream to analyser
    const source = this.audioContext.createMediaStreamSource(stream);
    source.connect(this.analyser);

    // Initialize data array for frequency analysis
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
  }

  /**
   * Calculate RMS (Root Mean Square) energy from audio samples
   * Returns a value between 0 (silence) and 1 (loud)
   */
  private calculateRMS(): number {
    this.analyser.getByteTimeDomainData(this.dataArray);

    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      // Normalize to range [-1, 1]
      const normalized = (this.dataArray[i] - 128) / 128;
      sum += normalized * normalized;
    }

    return Math.sqrt(sum / this.dataArray.length);
  }

  /**
   * Start monitoring for silence
   * Calls onSilenceDetected when silence duration threshold is exceeded
   */
  start(onSilenceDetected: () => void): void {
    // Calculate how many consecutive silent frames we need
    const framesNeeded = Math.ceil(
      (this.config.silenceDuration * 1000) / this.config.sampleRate
    );

    console.log(`VAD: Started monitoring. Need ${framesNeeded} silent frames (${this.config.silenceDuration}s) with threshold ${this.config.silenceThreshold}`);

    this.intervalId = window.setInterval(() => {
      const rms = this.calculateRMS();

      if (rms < this.config.silenceThreshold) {
        // Silent frame detected
        this.silentFrames++;

        // Only log at start of silence detection and when close to threshold
        if (this.silentFrames === 1 || this.silentFrames === framesNeeded) {
          console.log(`VAD: Silent frame ${this.silentFrames}/${framesNeeded} (RMS: ${rms.toFixed(4)})`);
        }

        if (this.silentFrames >= framesNeeded) {
          // Silence threshold exceeded - trigger callback
          console.log(`VAD: Silence detected for ${this.config.silenceDuration}s - auto-stopping`);
          this.stop();
          onSilenceDetected();
        }
      } else {
        // Speech detected - reset counter
        if (this.silentFrames > 0) {
          console.log(`VAD: Speech detected (RMS: ${rms.toFixed(4)}) - resetting silent frames from ${this.silentFrames}`);
        }
        this.silentFrames = 0;
      }
    }, this.config.sampleRate);
  }

  /**
   * Get current volume level (0-1) for visual feedback
   */
  getCurrentVolume(): number {
    return this.calculateRMS();
  }

  /**
   * Stop VAD monitoring and cleanup resources
   */
  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.volumeIntervalId !== null) {
      clearInterval(this.volumeIntervalId);
      this.volumeIntervalId = null;
    }

    if (this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(err => {
        console.error('Error closing AudioContext:', err);
      });
    }

    this.silentFrames = 0;
  }
}

/**
 * Default VAD configuration
 */
export const DEFAULT_VAD_CONFIG: VADConfig = {
  silenceThreshold: 0.02,   // Adjusted for better noise tolerance
  silenceDuration: 1.5,     // 1.5 seconds of silence before auto-stop
  sampleRate: 100,          // Check every 100ms
};
