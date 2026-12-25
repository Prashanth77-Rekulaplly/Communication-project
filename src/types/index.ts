export type SessionStatus =
  | "idle"
  | "listening"
  | "processing"
  | "feedback_ready"
  | "error";

export interface FeedbackCategory {
  score: number;
  label: string;
}

export interface Mistake {
  original: string;
  correction: string;
  explanation: string;
}

export interface FeedbackMistake extends Mistake {
  type?: string;
}

export interface GeminiAnalysis {
  overall: number;
  grammar: number;
  clarity: number;
  fluency: number;
  vocabulary: number;
  fillerWords: string[];
  repeatedWords: string[];
  mistakes: Mistake[];
  originalSentence: string;
  correctedSentence: string;
  naturalSentence: string;
  summary: string;
  tip: string;
}

export interface AnalysisResponse {
  analysis: GeminiAnalysis;
}

export interface VocalVariety {
  speakingRate: number;
  pitchVariation: number;
  volume: number;
  engagement: number;
}

export interface CommunicationFeedback {
  grammar: FeedbackCategory;
  clarity: FeedbackCategory;
  fluency: FeedbackCategory;
  vocabulary: FeedbackCategory;
  summary: string;
  originalSentence: string;
  improvedSentence: string;
  naturalSentence: string;
  tip: string;
  fillerWords?: string[];
  repeatedWords?: string[];
  mistakes?: Mistake[];
  vocalVariety?: VocalVariety;
}

export interface CommunicationScores {
  overall: number;
  grammar: number;
  clarity: number;
  fluency: number;
  vocabulary: number;
}

export interface CommunicationSession {
  status: SessionStatus;
  transcript: string;
  feedback: CommunicationFeedback | null;
  scores: CommunicationScores | null;
  error: string | null;
  liveStats: LiveCommunicationStats;
  liveCoaching: LiveCoachingMessage;
  voiceState: "idle" | "speaking" | "unavailable";
}

import type { PracticeMode } from "./practice";

export interface PracticeSession {
  mode: PracticeMode;
  prompt: string;
  startedAt: number;
  completedAt: number | null;
}

export interface NavItem {
  label: string;
  href: string;
  icon: "home" | "practice" | "progress" | "tips" | "profile";
}

// ===== Phase 3: Real-Time Communication Coaching =====

/** Approximate live communication metrics.
 *  These are heuristic estimates, not medically or scientifically precise. */
export interface LiveCommunicationStats {
  /** Elapsed time in milliseconds since the user started speaking. */
  speakingTimeMs: number;
  /** Total word count from the transcript so far. */
  wordCount: number;
  /** Number of filler-word occurrences detected. */
  fillerWordCount: number;
  /** List of filler words detected (lower-cased). */
  fillerWords: string[];
  /** Number of obvious repeated-word occurrences detected. */
  repeatedWordCount: number;
  /** List of repeated words detected (lower-cased). */
  repeatedWords: string[];
  /** Approximate words per minute. */
  wpm: number;
}

/** A single coaching message shown to the user in real time. */
export interface LiveCoachingMessage {
  /** The message text to display. */
  message: string;
  /** Visual intent: positive / warning / neutral coaching. */
  type: "positive" | "warning" | "info";
  /** Timestamp (ms since epoch) so consumers can throttle updates. */
  updatedAt: number;
}