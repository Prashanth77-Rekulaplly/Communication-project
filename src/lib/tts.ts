"use client";

/**
 * Text-to-speech utility using browser's SpeechSynthesis API.
 *
 * Handles:
 * - Checking for SpeechSynthesis availability
 * - Managing speech state
 * - Preventing overlapping speech
 * - Extracting concise text from feedback
 */

export interface TTSState {
  isSpeaking: boolean;
  isAvailable: boolean;
}

export type TTSEventType = 'start' | 'end' | 'error' | 'cancelled';

export interface TTSEvent {
  type: TTSEventType;
  message?: string;
}

export type TTSEventHandler = (event: TTSEvent) => void;

export class TTSManager {
  private utterance: SpeechSynthesisUtterance | null = null;
  private isInitialized = false;
  private eventHandlers: TTSEventHandler[] = [];
  private synthesis: SpeechSynthesis;

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.init();
  }

  private init(): void {
    if (typeof window === 'undefined' || typeof SpeechSynthesis === 'undefined') {
      this.isInitialized = false;
      return;
    }

    // Check if speech synthesis is available
    if (this.synthesis.speaking) {
      // Already speaking, wait for it to finish
      this.synthesis.cancel();
    }

    this.isInitialized = true;

    // Listen for speech events
    this.synthesis.addEventListener('speaking', () => {
      this.notify('start');
    });

    this.synthesis.addEventListener('end', () => {
      this.notify('end');
    });

    this.synthesis.addEventListener('error', (event: Event) => {
      const synthEvent = event as SpeechSynthesisErrorEvent;
      this.notify('error', `Speech synthesis error: ${synthEvent.error}`);
    });
  }

  private notify(type: TTSEventType, message?: string): void {
    this.eventHandlers.forEach((handler) => {
      handler({ type, message });
    });
  }

  public on(event: TTSEventType, handler: TTSEventHandler): () => void {
    const wrapper: TTSEventHandler = (eventObj) => {
      if (eventObj.type === event) {
        handler(eventObj);
      }
    };

    this.eventHandlers.push(wrapper);

    return () => {
      this.eventHandlers = this.eventHandlers.filter((h) => h !== wrapper);
    };
  }

  public isSpeechAvailable(): boolean {
    return this.isInitialized && 'speechSynthesis' in window;
  }

  public isCurrentlySpeaking(): boolean {
    return this.isInitialized && this.synthesis.speaking;
  }

  public async speak(text: string, options?: Partial<SpeechSynthesisUtterance>): Promise<void> {
    if (!this.isSpeechAvailable()) {
      throw new Error('Speech synthesis is not available in this browser');
    }

    // Cancel any ongoing speech
    this.synthesis.cancel();
    await new Promise<void>((resolve) => {
      if (!this.synthesis.speaking) {
        resolve();
      } else {
        const checkSpeaking = () => {
          if (!this.synthesis.speaking) {
            resolve();
          } else {
            setTimeout(checkSpeaking, 50);
          }
        };
        checkSpeaking();
      }
    });

    this.utterance = new SpeechSynthesisUtterance(text);

    // Configure utterance
    if (options?.rate) this.utterance.rate = options.rate;
    if (options?.pitch) this.utterance.pitch = options.pitch;
    if (options?.voice) this.utterance.voice = options.voice;

    return new Promise((resolve) => {
      this.utterance!.onend = () => {
        resolve();
      };

      this.utterance!.onerror = (event) => {
        console.error('Speech synthesis error:', event.error);
        resolve(); // Still resolve to allow future attempts
      };

      try {
        this.synthesis.speak(this.utterance!);
      } catch (error) {
        console.error('Failed to speak:', error);
        resolve();
      }
    });
  }

  public stop(): void {
    if (this.isInitialized) {
      this.synthesis.cancel();
    }
  }

  public getState(): TTSState {
    return {
      isSpeaking: this.isCurrentlySpeaking(),
      isAvailable: this.isSpeechAvailable(),
    };
  }

  public destroy(): void {
    this.stop();
    this.eventHandlers = [];
    this.isInitialized = false;
    // Allow a fresh instance to be created on next getTTSManager() call
    ttsManager = null;
  }
}

// Singleton instance
let ttsManager: TTSManager | null = null;

export function getTTSManager(): TTSManager {
  if (!ttsManager) {
    ttsManager = new TTSManager();
  }
  return ttsManager;
}

/**
 * Extract concise text for speech from AI feedback.
 *
 * Prioritizes: summary + tip, or summary alone if tip is generic.
 */
export function extractSpeechText(feedback: {
  summary?: string;
  tip?: string;
  [key: string]: any;
}): string {
  const { summary, tip } = feedback;

  if (!summary) return '';

  // If we have a tip that's meaningful (not generic), combine with summary
  if (tip && tip.length > 20 && !tip.toLowerCase().includes('practice speaking')) {
    return `${summary} ${tip}`;
  }

  return summary;
}