/** @file Real-time communication coaching logic.
 *  Local browser-side analysis of live transcript data.
 *  Responsibilities: word counting, filler detection, repeated-word detection,
 *  WPM calculation, sentence-length analysis, coaching message generation.
 *  All metrics are approximate and not medically/scientifically precise. */

/**
 * Filler words/phrases for local detection.
 * Detection is case-insensitive and handles simple multi-word phrases like "you know".
 */
const FILLER_WORDS: ReadonlySet<string> = new Set([
  "um",
  "uh",
  "like",
  "actually",
  "basically",
  "you know",
  "so",
  "okay",
  "i mean",
]);

/**
 * Clean a word by stripping leading/trailing punctuation.
 */
function cleanWord(word: string): string {
  return word.replace(/^[.,!?;:]+/, "").replace(/[.,!?;:]+$/, "");
}

/**
 * Calculate live communication statistics from a transcript text.
 *
 * @param transcript - The live transcript text.
 * @param elapsedMs - Elapsed time in milliseconds since speaking started.
 * @returns LiveCommunicationStats with approximate metrics.
 */
export function calculateLiveStats(
  transcript: string,
  elapsedMs: number,
): {
  speakingTimeMs: number;
  wordCount: number;
  fillerWordCount: number;
  fillerWords: string[];
  repeatedWordCount: number;
  repeatedWords: string[];
  wpm: number;
} {
  // Word count: split on whitespace, filter out empty strings
  const trimmed = transcript.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  // ---- Filler word detection ----
  // Tokenize and detect fillers (case-insensitive).
  // We handle multi-word fillers like "you know" by checking adjacent tokens.
  const words = trimmed.toLowerCase().split(/\s+/);
  const fillerWords: string[] = [];

  let i = 0;
  while (i < words.length) {
    // Check for multi-word filler first (e.g., "you know")
    const potentialMulti = words.slice(i, i + 2).join(" ");
    if (FILLER_WORDS.has(potentialMulti)) {
      fillerWords.push(potentialMulti);
      i += 2;
      continue;
    }
    // Check single-word filler
    const clean = cleanWord(words[i]);
    if (FILLER_WORDS.has(clean)) {
      fillerWords.push(clean);
    }
    i += 1;
  }

  // ---- Repeated word detection ----
  // Track word frequencies (ignore words shorter than 3 chars to avoid noise).
  const wordFreq: Record<string, number> = {};
  words.forEach((w) => {
    const cw = cleanWord(w);
    if (cw.length > 3) {
      wordFreq[cw] = (wordFreq[cw] || 0) + 1;
    }
  });
  const repeatedWords: string[] = [];
  let repeatedWordCount = 0;
  Object.entries(wordFreq).forEach(([word, count]) => {
    if (count > 1) {
      repeatedWords.push(word);
      repeatedWordCount += count - 1; // count each repetition beyond the first
    }
  });

  // ---- WPM calculation ----
  // Words per minute = (wordCount / elapsedMs) * 60000
  const wpm = elapsedMs > 0 ? Math.round((wordCount / elapsedMs) * 60000) : 0;

  return {
    speakingTimeMs: elapsedMs,
    wordCount,
    fillerWordCount: fillerWords.length,
    fillerWords,
    repeatedWordCount,
    repeatedWords,
    wpm,
  };
}

/** Generate a single live coaching message based on current stats.
 *  Caller should throttle - this function returns null if throttled (lastUpdated < 2s ago).
 *
 * @param stats - Live communication stats.
 * @param lastUpdated - Timestamp (ms) of the last coaching message shown.
 * @returns LiveCoachingMessage or null if throttled.
 */
export function generateLiveCoaching(
  stats: {
    wpm: number;
    fillerWordCount: number;
    repeatedWordCount: number;
    wordCount: number;
  },
  lastUpdated: number,
): {
  message: string;
  type: "positive" | "warning" | "info";
  updatedAt: number;
} | null {
  const now = Date.now();

  // Throttle to max once per 2 seconds to avoid UI spamming
  if (now - lastUpdated < 2000) {
    return null;
  }

  const { wpm, fillerWordCount, repeatedWordCount, wordCount } = stats;

  // Positive feedback (occasional)
  if (wordCount > 10 && Math.random() < 0.25) {
    return {
      message: "Good flow so far!",
      type: "positive",
      updatedAt: now,
    };
  }

  // Speed feedback
  if (wpm > 150) {
    return {
      message: "You're speaking quite quickly. Try slowing down slightly.",
      type: "warning",
      updatedAt: now,
    };
  } else if (wpm < 80 && wordCount > 5) {
    return {
      message: "Your pace is a little slow. Try maintaining a natural rhythm.",
      type: "info",
      updatedAt: now,
    };
  }

  // Filler words feedback
  if (fillerWordCount >= 3) {
    return {
      message: "You've used filler words several times. Try replacing them with pauses.",
      type: "warning",
      updatedAt: now,
    };
  }

  // Repeated words feedback
  if (repeatedWordCount >= 2) {
    return {
      message: "Notice some repetition. Try varying your vocabulary.",
      type: "info",
      updatedAt: now,
    };
  }

  // Default steady message
  return {
    message: "Your speaking pace is steady.",
    type: "info",
    updatedAt: now,
  };
}

/** Return a list of filler words found in the transcript.
 *  This is a simplified view - the full detection is in calculateLiveStats.
 */
export function getFillerWordsInTranscript(transcript: string): string[] {
  const trimmed = transcript.trim();
  if (!trimmed) return [];

  const words = trimmed.toLowerCase().split(/\s+/);
  const found: string[] = [];

  let i = 0;
  while (i < words.length) {
    const potentialMulti = words.slice(i, i + 2).join(" ");
    if (FILLER_WORDS.has(potentialMulti)) {
      found.push(potentialMulti);
      i += 2;
      continue;
    }
    const clean = cleanWord(words[i]);
    if (FILLER_WORDS.has(clean) && !found.includes(clean)) {
      found.push(clean);
    }
    i += 1;
  }

  return found;
}

/** Detect repeated (consecutive or near-consecutive) words in a transcript.
 *  Returns the set of repeated words (lower-cased, cleaned).
 */
export function getRepeatedWordsInTranscript(transcript: string): string[] {
  const trimmed = transcript.trim();
  if (!trimmed) return [];

  const words = trimmed.toLowerCase().split(/\s+/);
  const repeated: string[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < words.length - 1; i++) {
    const cleanI = cleanWord(words[i]);
    const cleanJ = cleanWord(words[i + 1]);
    if (cleanI === cleanJ && cleanI.length > 3) {
      if (!seen.has(cleanI)) {
        repeated.push(cleanI);
        seen.add(cleanI);
      }
    }
  }

  return repeated;
}

/** Export TTS utilities for Phase 4 */
export { getTTSManager, extractSpeechText } from './tts';