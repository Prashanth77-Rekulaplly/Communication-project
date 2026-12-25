import type { FeedbackMistake } from "@/types";

const FILLER_WORDS = new Set([
  "um",
  "uh",
  "er",
  "hmm",
  "like",
  "you know",
  "you know what",
  "i mean",
  "i guess",
  "kind of",
  "kinda",
  "sort of",
  "sorta",
  "actually",
  "basically",
  "literally",
  "right",
  "well",
  "so",
  "okay",
  "ok",
  "yeah",
  "yes",
  "no",
  "anyway",
  "whatever",
  "just",
  "stuff",
  "things",
  "a lot",
]);

const REPEATED_WORDS = new Set([
  "um",
  "uh",
  "like",
  "very",
  "really",
  "actually",
  "so",
  "just",
  "yeah",
  "okay",
  "good",
  "nice",
  "fine",
]);

const CAPITALIZATION_PRESERVE = new Set([
  "i",
  "i'm",
  "i’m",
  "i've",
  "i’ve",
  "i'll",
  "i’ll",
  "i'd",
  "i’d",
  "you",
  "a",
  "an",
  "the",
  "and",
  "but",
  "or",
  "for",
  "nor",
  "so",
  "yet",
  "to",
  "of",
  "in",
  "on",
  "at",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "can",
  "could",
  "will",
  "would",
  "should",
  "need",
  "might",
  "speech",
  "grammar",
  "clarity",
  "fluency",
  "vocabulary",
  "english",
  "communication",
  "conversation",
  "apple",
  "banana",
]);

interface CorrectionResult {
  corrections: FeedbackMistake[];
  fillers: string[];
  repeated: string[];
}

function splitSentence(sentence: string): {
  head: string;
  body: string;
  tail: string;
} {
  const match = sentence.match(/^(\s*)(.*?)([.!?…]*)(\s*)$/);
  if (!match) {
    return { head: "", body: sentence, tail: "" };
  }
  const [, head = "", body = sentence, tail = "", trailing = ""] = match;
  return {
    head,
    body: body || sentence,
    tail: (tail ?? "") + (trailing ?? ""),
  };
}

function splitLines(lines: string[]): string[] {
  const result: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed) result.push(trimmed);
  }
  return result;
}

function replaceWordPermissively(text: string, find: string, replace: string): string {
  const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(^|[^A-Za-z0-9])${escaped}(?=$|[^A-Za-z0-9])`, "gi");
  return text.replace(regex, (match, prefix: string | undefined) => {
    const pre = typeof prefix === "string" ? prefix : "";
    return pre + replace;
  });
}

const CONTRACTIONS: Record<string, string> = {
  "i'm": "i am",
  "i’m": "i am",
  "i've": "i have",
  "i’ve": "i have",
  "i'll": "i will",
  "i’ll": "i will",
  "i'd": "i would",
  "i’d": "i would",
  "you're": "you are",
  "you’re": "you are",
  "you've": "you have",
  "you’ve": "you have",
  "you'll": "you will",
  "you’ll": "you will",
  "you'd": "you would",
  "you’d": "you would",
  "we're": "we are",
  "we’re": "we are",
  "we've": "we have",
  "we’ve": "we have",
  "we'll": "we will",
  "we’ll": "we will",
  "we'd": "we would",
  "we’d": "we would",
  "they're": "they are",
  "they’re": "they are",
  "they've": "they have",
  "they’ve": "they have",
  "they'll": "they will",
  "they’ll": "they will",
  "they'd": "they would",
  "they’d": "they would",
  "he's": "he is",
  "he’s": "he is",
  "she's": "she is",
  "she’s": "she is",
  "it's": "it is",
  "it’s": "it is",
  "isn't": "is not",
  "isn’t": "is not",
  "aren't": "are not",
  "aren’t": "are not",
  "wasn't": "was not",
  "wasn’t": "was not",
  "weren't": "were not",
  "weren’t": "were not",
  "don't": "do not",
  "don’t": "do not",
  "doesn't": "does not",
  "doesn’t": "does not",
  "didn't": "did not",
  "didn’t": "did not",
  "can't": "cannot",
  "can’t": "cannot",
  "couldn't": "could not",
  "couldn’t": "could not",
  "wouldn't": "would not",
  "wouldn’t": "would not",
  "shouldn't": "should not",
  "shouldn’t": "should not",
  "won't": "will not",
  "won’t": "will not",
  "let's": "let us",
  "let’s": "let us",
  "that's": "that is",
  "that’s": "that is",
  "there's": "there is",
  "there’s": "there is",
  "what's": "what is",
  "what’s": "what is",
  "who's": "who is",
  "who’s": "who is",
  "here's": "here is",
  "here’s": "here is",
  "gonna": "going to",
  "wanna": "want to",
  "gotta": "got to",
  "kinda": "kind of",
  "sorta": "sort of",
};

function expandContractions(text: string): string {
  for (const [key, value] of Object.entries(CONTRACTIONS)) {
    text = replaceWordPermissively(text, key, value);
  }
  if (text === "i" || text.toLowerCase() === "i") return text;
  return text;
}

function classifyPronunciationMistake(
  original: string,
  transcript: string,
): { original: string; correction: string; explanation: string } | null {
  const lower = transcript.toLowerCase();
  if (/\bexpecially\b/.test(lower)) {
    return {
      original: "expecially",
      correction: "especially",
      explanation: "'Expecially' is not a standard word — the correct form is 'especially'.",
    };
  }
  if (/\blibary\b/.test(lower)) {
    return {
      original: "libary",
      correction: "library",
      explanation: "The word 'library' has three syllables: LI-brar-y.",
    };
  }
  if (/\b(?:axe|aks|aksed)\b/.test(lower)) {
    return {
      original: "aks",
      correction: "ask",
      explanation: "The correct form is 'ask' — try not to switch the sounds.",
    };
  }
  if (/\bexpresso\b/.test(lower)) {
    return {
      original: "expresso",
      correction: "espresso",
      explanation: "The correct pronunciation is 'espresso' — no 'x' sound.",
    };
  }
  if (/\bsupposably\b/.test(lower)) {
  return {
    original: "supposably",
    correction: "supposedly",
    explanation: "'Supposedly' is the standard form in this context.",
  };
}
  return null;
}

function collectMistakes(
  text: string,
  fillers: string[],
): { mistakes: FeedbackMistake[]; original: string; corrected: string } {
  const lower = text.toLowerCase();
  const mistakes: FeedbackMistake[] = [];
  const fillerSet = new Set(fillers.map((f) => f.toLowerCase()));

  const pronunciation = classifyPronunciationMistake(text, lower);
  if (pronunciation) {
    mistakes.push({ ...pronunciation, type: "grammar" });
    const orig = pronunciation.original;
    const corr = pronunciation.correction;
    if (lower.includes(orig)) {
      text = text.replace(new RegExp(orig, "gi"), corr);
    }
  }

  return { mistakes, original: text, corrected: text };
}

function cleanFillerPunctuation(text: string): string {
  return text.replace(/^[^A-Za-z0-9]+|[^.!?…]*$/g, "").trim();
}

function countReportedFiller(fillerSet: Set<string>, word: string): boolean {
  for (const f of fillerSet) {
    if (f.toLowerCase() === word.toLowerCase()) return true;
  }
  return false;
}

function isMostlyDigits(word: string): boolean {
  if (word.length > 2) return false;
  const digits = word.replace(/\D/g, "");
  if (word !== `${digits}.` && word !== `,${digits}` && word !== digits) return false;
  return digits.length > 0 && digits.length < 4;
}

function repeatingPatternFor(token: string): string[] {
  return [
    ...(REPEATED_WORDS.has(token) ? [token] : []),
    ...(REPEATED_WORDS.has(token.replace(/[.,!?…]$/, ""))
      ? [token.replace(/[.,!?…]$/, "")]
      : []),
  ];
}




interface ImprovedSentenceProps {
  originalSentence?: string;
  correctedSentence?: string;
  naturalSentence?: string;
  mistakes?: FeedbackMistake[];
}

function ImprovedSentence({
  originalSentence = "",
  correctedSentence = "",
  naturalSentence = "",
  mistakes = [],
}: ImprovedSentenceProps) {
  return (
    <section className="w-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-white">
          Improved Sentence
        </h2>

        <p className="mt-1 text-sm text-white/50">
          See how your sentence can be improved.
        </p>
      </div>

      <div className="space-y-4">
        {originalSentence && (
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-white/40">
              Original
            </p>

            <p className="text-sm leading-6 text-white/70">
              {originalSentence}
            </p>
          </div>
        )}

        {correctedSentence && (
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-cyan-300/70">
              Corrected
            </p>

            <p className="text-sm leading-6 text-white">
              {correctedSentence}
            </p>
          </div>
        )}

        {naturalSentence && (
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-purple-300/70">
              More Natural
            </p>

            <p className="text-sm leading-6 text-white">
              {naturalSentence}
            </p>
          </div>
        )}

        {mistakes.length > 0 && (
          <div className="space-y-3 pt-2">
            <p className="text-xs font-medium uppercase tracking-wider text-white/40">
              Mistakes
            </p>

            {mistakes.map((mistake, index) => (
              <div
                key={`${mistake.original}-${index}`}
                className="rounded-xl border border-white/10 bg-black/20 p-4"
              >
                <p className="text-sm text-white">
                  <span className="text-red-300">
                    {mistake.original}
                  </span>

                  <span className="mx-2 text-white/30">
                    →
                  </span>

                  <span className="text-emerald-300">
                    {mistake.correction}
                  </span>
                </p>

                <p className="mt-2 text-xs leading-5 text-white/50">
                  {mistake.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ImprovedSentence;
