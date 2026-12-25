"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";

import type {
  CommunicationSession,
  CommunicationScores,
  CommunicationFeedback,
  SessionStatus,
  AnalysisResponse,
  LiveCommunicationStats,
  LiveCoachingMessage,
  PracticeMode,
  PracticeSession,
} from "../types";

import {
  calculateLiveStats,
  generateLiveCoaching,
} from "../lib/realtimeCoach";

import { getTTSManager, extractSpeechText } from "../lib/tts";

import { PRACTICE_MODES } from "../types/practice";


interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

interface CommunicationContextValue {
  session: CommunicationSession;
  practiceSession: PracticeSession | null;
  startListening: () => void;
  stopListening: () => void;
  resetSession: () => void;
  simulateProcessing: () => void;
  simulateFeedback: () => void;
  simulateError: (message?: string) => void;
  analyzeTranscript: (transcript: string) => Promise<void>;
  /** Reset live coaching statistics and messages. */
  resetLiveCoaching: () => void;
  /** Start TTS playback of final feedback. */
  listenToFeedback: () => void;
  /** Stop TTS playback if currently speaking. */
  stopTTS: () => void;
  startPractice: (mode: PracticeMode) => void;
  resetPracticeSession: () => void;
  completePractice: () => void;
}

const defaultScores: CommunicationScores = {
  overall: 86,
  grammar: 89,
  clarity: 92,
  fluency: 81,
  vocabulary: 84,
};

const defaultFeedback: CommunicationFeedback = {
  grammar: { score: 89, label: "Excellent" },
  clarity: { score: 92, label: "Excellent" },
  fluency: { score: 81, label: "Good" },
  vocabulary: { score: 84, label: "Good" },
  summary:
    "Great job! Your message was clear and well-structured. A few small adjustments can make it sound even more natural.",
  originalSentence: "I am working here since two years.",
  improvedSentence: "I have been working here for two years.",
  naturalSentence: "I've been working here for two years.",
  tip: "Use 'for' when talking about a duration of time.",
};

function buildFeedbackLabel(score: number, good: string, ok: string, poor: string): string {
  if (score >= 80) return good;
  if (score >= 60) return ok;
  if (score >= 40) return poor;
  return "Needs Improvement";
}

function buildFeedbackFromAnalysis(analysis: AnalysisResponse["analysis"]): CommunicationFeedback {
  const grammarScore = analysis.grammar;
  const clarityScore = analysis.clarity;
  const fluencyScore = analysis.fluency;
  const vocabularyScore = analysis.vocabulary;

  return {
    grammar: { score: grammarScore, label: buildFeedbackLabel(grammarScore, "Excellent", "Good", "Needs Improvement") },
    clarity: { score: clarityScore, label: buildFeedbackLabel(clarityScore, "Excellent", "Good", "Needs Improvement") },
    fluency: { score: fluencyScore, label: buildFeedbackLabel(fluencyScore, "Good", "Fair", "Needs Improvement") },
    vocabulary: { score: vocabularyScore, label: buildFeedbackLabel(vocabularyScore, "Excellent", "Good", "Limited") },
    summary: analysis.summary ?? "",
    originalSentence: analysis.originalSentence ?? "",
    improvedSentence: analysis.correctedSentence ?? analysis.naturalSentence ?? "",
    naturalSentence: analysis.naturalSentence ?? analysis.correctedSentence ?? "",
    tip: analysis.tip ?? "Practice speaking clearly and concisely.",
    fillerWords: analysis.fillerWords ?? [],
    repeatedWords: analysis.repeatedWords ?? [],
    mistakes: analysis.mistakes ?? [],
  };
}

function getPracticeMode(mode: PracticeMode): PracticeMode {
  return mode;
}

function getPracticeModeDetails(mode: PracticeMode) {
  return PRACTICE_MODES.find((entry) => entry.mode === mode);
}

async function fetchAnalysis(
  transcript: string,
  mode?: PracticeMode,
): Promise<AnalysisResponse["analysis"] | null> {
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript, mode }),
    });

  if (!res.ok) {
  const errorText = await res.text().catch(() => "");
  console.error("API request failed");
  console.error("Status:", res.status);
  console.error("Response:", errorText);
  return null;
}

    const data = (await res.json()) as { analysis: unknown } | null;
    return data?.analysis ? (data.analysis as AnalysisResponse["analysis"]) : null;
  } catch (err) {
    console.error("API call failed:", err);
    return null;
  }
}

function extractOriginalSentence(transcript: string): string {
  const trimmed = transcript.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/^[^.!?]*[.!?]/);
  if (match) return match[0].trim();
  return trimmed.length > 60 ? trimmed.substring(0, 60) + "..." : trimmed;
}

const initialSession: CommunicationSession = {
  status: "idle",
  transcript: "",
  feedback: null,
  scores: null,
  error: null,
  liveStats: {
    speakingTimeMs: 0,
    wordCount: 0,
    fillerWordCount: 0,
    fillerWords: [],
    repeatedWordCount: 0,
    repeatedWords: [],
    wpm: 0,
  },
  liveCoaching: {
    message: "Start speaking to receive live coaching.",
    type: "info",
    updatedAt: 0,
  },
  voiceState: "idle",
};

const CommunicationContext = createContext<CommunicationContextValue | undefined>(
  undefined,
);

export function CommunicationProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<CommunicationSession>(initialSession);
  const [practiceSession, setPracticeSession] = useState<PracticeSession | null>(null);
  const practiceSessionRef = useRef<PracticeSession | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const processingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finalTranscriptRef = useRef("");
  const analysisStartedRef = useRef(false);
  const userStoppedRef = useRef(false);

  // Phase 3 refs
  const liveStartTimeRef = useRef<number | null>(null);
  const lastCoachingUpdateRef = useRef<number>(0);

  // Phase 4: TTS ref
  const ttsManagerRef = useRef<ReturnType<typeof getTTSManager> | null>(null);

  // Initialize TTS manager on mount
  useEffect(() => {
    ttsManagerRef.current = getTTSManager();

    // Listen for TTS state changes
    const offSpeaking = ttsManagerRef.current.on('start', () => {
      setSession((current) => ({
        ...current,
        voiceState: 'speaking',
      }));
    });

    const offEnd = ttsManagerRef.current.on('end', () => {
      setSession((current) => ({
        ...current,
        voiceState: 'idle',
      }));
    });

    const offError = ttsManagerRef.current.on('error', (event) => {
      setSession((current) => ({
        ...current,
        voiceState: 'idle',
        error: event.message || 'Voice playback failed',
      }));
    });

    return () => {
      offSpeaking();
      offEnd();
      offError();
      if (ttsManagerRef.current) {
        ttsManagerRef.current.destroy();
        ttsManagerRef.current = null;
      }
    };
  }, []);


  const clearProcessingTimer = useCallback(() => {
    if (processingTimerRef.current) {
      clearTimeout(processingTimerRef.current);
      processingTimerRef.current = null;
    }
  }, []);

  const setStatus = useCallback((status: SessionStatus) => {
    setSession((current) => ({ ...current, status, error: null }));
  }, []);

  useEffect(
    () => () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup errors
        }
        recognitionRef.current = null;
      }
      clearProcessingTimer();
      if (processingTimerRef.current) {
        clearTimeout(processingTimerRef.current);
        processingTimerRef.current = null;
      }
    },
    [clearProcessingTimer],
  );

  const startListening = useCallback(() => {
    if (session.status !== "idle") return;

    // Phase 4: Cancel any ongoing TTS when starting new recording
    if (ttsManagerRef.current) {
      ttsManagerRef.current.stop();
      setSession((current) => ({
        ...current,
        voiceState: "idle",
      }));
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSession((current) => ({
        ...current,
        status: "error",
        error: "Browser speech recognition is not supported.",
      }));
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    clearProcessingTimer();

    finalTranscriptRef.current = "";
    analysisStartedRef.current = false;
    userStoppedRef.current = false;
    // Phase 3: Reset live coaching state
    liveStartTimeRef.current = Date.now();
    lastCoachingUpdateRef.current = 0;

    setSession((current) => ({
      ...current,
      status: "listening",
      transcript: "",
      feedback: null,
      scores: null,
      error: null,
      liveStats: {
        speakingTimeMs: 0,
        wordCount: 0,
        fillerWordCount: 0,
        fillerWords: [],
        repeatedWordCount: 0,
        repeatedWords: [],
        wpm: 0,
      },
      liveCoaching: {
        message: "Listening... Speak naturally.",
        type: "info",
        updatedAt: 0,
      },
    }));

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setStatus("listening");
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalText = "";
      let interimText = "";

      // Rebuild the transcript from the browser's current result list.
      // This prevents interim text from being appended repeatedly.
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;

        if (result.isFinal) {
          finalText += text;
        } else {
          interimText += text;
        }
      }

      finalTranscriptRef.current = finalText;

      const displayTranscript = [finalText, interimText]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      // Phase 3: Update live coaching stats from the current transcript
      const elapsedMs =
        liveStartTimeRef.current !== null
          ? Math.max(0, Date.now() - liveStartTimeRef.current)
          : 0;
      const liveStats = calculateLiveStats(displayTranscript, elapsedMs);

      // Phase 3: Generate live coaching message (throttled internally)
      const coaching = generateLiveCoaching(liveStats, lastCoachingUpdateRef.current);

      setSession((current) => {
        if (!coaching) {
          return {
            ...current,
            transcript: displayTranscript,
            status: "listening",
            error: null,
            liveStats,
          };
        }
        lastCoachingUpdateRef.current = coaching.updatedAt;
        return {
          ...current,
          transcript: displayTranscript,
          status: "listening",
          error: null,
          liveStats,
          liveCoaching: coaching,
        };
      });
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);

      recognitionRef.current = null;

      setSession((current) => ({
        ...current,
        status: "error",
        error: event.error || "Speech recognition failed.",
      }));
    };

    recognition.onend = () => {
      recognitionRef.current = null;

      // Chrome can end Web Speech recognition automatically.
      // If the user has NOT clicked Stop, restart recognition instead
      // of analyzing the incomplete transcript.
      if (!userStoppedRef.current) {
        if (analysisStartedRef.current) return;

        try {
          recognition.start();
          recognitionRef.current = recognition;
          console.log("Speech recognition restarted automatically.");
        } catch (error) {
          console.error(
            "Failed to restart speech recognition:",
            error,
          );
        }

        return;
      }

      // Only analyze after the user explicitly stopped.
      if (analysisStartedRef.current) return;

      const transcript = finalTranscriptRef.current.trim();

      if (!transcript) {
        setSession((current) => ({
          ...current,
          status: "idle",
        }));
        return;
      }

      analysisStartedRef.current = true;
      setStatus("processing");

      fetchAnalysis(transcript, practiceSessionRef.current?.mode).then((analysis) => {
        if (analysis) {
          const feedback = buildFeedbackFromAnalysis(analysis);

          const scores: CommunicationScores = {
            overall: analysis.overall,
            grammar: analysis.grammar,
            clarity: analysis.clarity,
            fluency: analysis.fluency,
            vocabulary: analysis.vocabulary,
          };

          setSession((current) => ({
            ...current,
            status: "feedback_ready",
            feedback,
            scores,
            error: null,
          }));
        } else {
          setSession((current) => ({
            ...current,
            status: "error",
            error: "Analysis failed. Try again.",
          }));
        }
      });
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch (err) {
      console.error("Failed to start speech recognition:", err);

      recognitionRef.current = null;

      setSession((current) => ({
        ...current,
        status: "error",
        error: "Could not start speech recognition.",
      }));
    }
  }, [session.status, setStatus, clearProcessingTimer]);

  const stopListening = useCallback(() => {
    userStoppedRef.current = true;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
  }, []);

  const simulateProcessing = useCallback(() => {
    setStatus("processing");
  }, [setStatus]);

  const simulateFeedback = useCallback(() => {
    setSession((current) => ({
      ...current,
      status: "feedback_ready",
      feedback: defaultFeedback,
      scores: defaultScores,
      error: null,
      voiceState: "idle",
    }));
  }, []);

  const simulateError = useCallback(
    (message = "Something went wrong. Try again.") => {
      setSession((current) => ({ ...current, status: "error", error: message }));
    },
    [],
  );

  /** Reset live coaching statistics and messages (Phase 3). */
  const resetLiveCoaching = useCallback(() => {
    liveStartTimeRef.current = null;
    lastCoachingUpdateRef.current = 0;
    setSession((current) => ({
      ...current,
      liveStats: {
        speakingTimeMs: 0,
        wordCount: 0,
        fillerWordCount: 0,
        fillerWords: [],
        repeatedWordCount: 0,
        repeatedWords: [],
        wpm: 0,
      },
      liveCoaching: {
        message: "Start speaking to receive live coaching.",
        type: "info",
        updatedAt: Date.now(),
      },
    }));
  }, []);

  const resetSession = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    clearProcessingTimer();
    // Phase 3: Reset live coaching refs
    liveStartTimeRef.current = null;
    lastCoachingUpdateRef.current = 0;
    // Phase 4: Cancel TTS on reset
    if (ttsManagerRef.current) {
      ttsManagerRef.current.stop();
    }
    // Also reset live coaching by calling resetLiveCoaching
    resetLiveCoaching();
  }, [clearProcessingTimer, resetLiveCoaching]);

  const startPractice = useCallback((mode: PracticeMode) => {
    const promptEntry = PRACTICE_MODES.find((entry) => entry.mode === mode);
    if (!promptEntry) return;
    const session: PracticeSession = {
      mode,
      prompt: promptEntry.prompt,
      startedAt: Date.now(),
      completedAt: null,
    };
    setPracticeSession(session);
    practiceSessionRef.current = session;
    // If currently idle, start listening
    if (session.status === "idle") {
      startListening();
    }
  }, [startListening]);

  const resetPracticeSession = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    clearProcessingTimer();
    liveStartTimeRef.current = null;
    lastCoachingUpdateRef.current = 0;
    if (ttsManagerRef.current) ttsManagerRef.current.stop();
    resetLiveCoaching();
    // Reset session to idle, clear transcript and feedback
    setSession((current) => ({
      ...current,
      status: "idle",
      transcript: "",
      feedback: null,
      scores: null,
      error: null,
    }));
  }, [clearProcessingTimer, resetLiveCoaching]);

  const completePractice = useCallback(() => {
    setPracticeSession((current) =>
      current ? { ...current, completedAt: Date.now() } : null
    );
    if (practiceSessionRef.current) {
      practiceSessionRef.current = { ...practiceSessionRef.current, completedAt: Date.now() };
    }
  }, []);

  /** Start TTS playback of final feedback (Phase 4). */
  const listenToFeedback = useCallback(async () => {
    const feedback = session.feedback;
    const tts = ttsManagerRef.current;

    // No feedback available
    if (!feedback || !tts) {
      setSession((current) => ({
        ...current,
        error: "No feedback available to read.",
      }));
      return;
    }

    // Check if SpeechSynthesis is available
    if (!tts.isSpeechAvailable()) {
      setSession((current) => ({
        ...current,
        voiceState: 'unavailable',
        error: 'Speech synthesis is not available in this browser.',
      }));
      return;
    }

    // Prevent overlapping speech (requirement 7)
    if (tts.isCurrentlySpeaking()) {
      tts.stop();
      await new Promise<void>((resolve) => {
        const check = () => {
          if (!tts.isCurrentlySpeaking()) {
            resolve();
          } else {
            setTimeout(check, 50);
          }
        };
        check();
      });
    }

    // Extract concise speech text from final feedback (requirement 11)
    const speechText = extractSpeechText(feedback);

    if (!speechText.trim()) {
      setSession((current) => ({
        ...current,
        error: "No speech content available.",
      }));
      return;
    }

    try {
      // Use a slightly slower rate for clarity
      await tts.speak(speechText, { rate: 0.95 });
    } catch (err) {
      console.error('TTS playback failed:', err);
      setSession((current) => ({
        ...current,
        voiceState: 'idle',
        error: 'Voice playback failed.',
      }));
    }
  }, [session.feedback]);

  /** Stop TTS playback if currently speaking (Phase 4). */
  const stopTTS = useCallback(() => {
    if (ttsManagerRef.current) {
      ttsManagerRef.current.stop();
      setSession((current) => ({
        ...current,
        voiceState: 'idle',
      }));
    }
  }, []);

  const analyzeTranscript = useCallback(
    async (transcript: string) => {
      if (!transcript?.trim()) {
        setSession((current) => ({
          ...current,
          status: "error",
          error: "No transcript to analyze.",
        }));
        return;
      }

      setStatus("processing");

      const analysis = await fetchAnalysis(
        transcript,
        practiceSessionRef.current?.mode,
      );

      if (analysis) {
        const feedback = buildFeedbackFromAnalysis(analysis);
        const scores: CommunicationScores = {
          overall: analysis.overall,
          grammar: analysis.grammar,
          clarity: analysis.clarity,
          fluency: analysis.fluency,
          vocabulary: analysis.vocabulary,
        };

        setSession((current) => ({
          ...current,
          status: "feedback_ready",
          feedback,
          scores,
          error: null,
          voiceState: "idle",
        }));
      } else {
        setSession((current) => ({
          ...current,
          status: "error",
          error: "Analysis service unavailable.",
        }));
      }
    },
    [setStatus],
  );

  return (
    <CommunicationContext.Provider
      value={{
        session,
        practiceSession,
        startListening,
        stopListening,
        resetSession,
        simulateProcessing,
        simulateFeedback,
        simulateError,
        analyzeTranscript,
        resetLiveCoaching,
        listenToFeedback,
        stopTTS,
        startPractice,
        resetPracticeSession,
        completePractice,
      }}
    >
      {children}
    </CommunicationContext.Provider>
  );
}

export function useCommunication(): CommunicationContextValue {
  const context = useContext(CommunicationContext);
  if (context === undefined) {
    throw new Error(
      "useCommunication must be used within a CommunicationProvider",
    );
  }
  return context;
}