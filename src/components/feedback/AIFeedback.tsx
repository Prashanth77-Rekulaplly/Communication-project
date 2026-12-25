"use client";

import { useCommunication } from "@/context/CommunicationContext";
import GlassCard from "@/components/ui/GlassCard";
import StatusPill from "@/components/ui/StatusPill";

const categories = [
  { key: "grammar", label: "Grammar", color: "text-cyan-300" },
  { key: "clarity", label: "Clarity", color: "text-violet-300" },
  { key: "fluency", label: "Fluency", color: "text-emerald-300" },
  { key: "vocabulary", label: "Vocabulary", color: "text-amber-300" },
] as const;

export default function AIFeedback() {
  const { session, listenToFeedback, stopTTS } = useCommunication();
  const feedback = session.feedback;
  const isFeedback = session.status === "feedback_ready";
  const isError = session.status === "error";
  const isProcessing = session.status === "processing";
  const voiceState = session.voiceState;
  const isSpeaking = voiceState === "speaking";

  return (
    <GlassCard variant="violet" className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg
            className="h-5 w-5 text-violet-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" />
            <path d="M8 12l3 3 5-5" />
          </svg>
          <h3 className="text-base font-semibold text-white">AI Feedback</h3>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill
            label={
              isFeedback
                ? "Ready"
                : isError
                  ? "Error"
                  : isProcessing
                    ? "Analyzing"
                    : "Waiting for your speech"
            }
            variant={
              isFeedback
                ? "ready"
                : isError
                  ? "error"
                  : isProcessing
                    ? "processing"
                    : "ready"
            }
          />
          {isSpeaking && (
            <span className="inline-flex items-center gap-1 rounded-full border border-red-400/40 bg-red-400/10 px-2 py-1 text-xs font-medium text-red-300">
              <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
              Speaking
            </span>
          )}
        </div>
      </div>

      {/* Voice control buttons (only when feedback is ready) */}
      {isFeedback && feedback && (
        <div className="mb-3 flex gap-2">
          {!isSpeaking ? (
            <button
              onClick={listenToFeedback}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-violet-400/40 bg-violet-400/10 px-3 py-2 text-sm font-medium text-violet-200 transition-all hover:bg-violet-400/20 focus:outline-none focus:ring-2 focus:ring-violet-400/50"
              aria-label="Listen to feedback"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              Listen to Feedback
            </button>
          ) : (
            <button
              onClick={stopTTS}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-400/40 bg-red-400/10 px-3 py-2 text-sm font-medium text-red-200 transition-all hover:bg-red-400/20 focus:outline-none focus:ring-2 focus:ring-red-400/50"
              aria-label="Stop speaking"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="6" y="6" width="12" height="12" />
              </svg>
              Stop Speaking
            </button>
          )}
        </div>
      )}

      <div className="flex-1">
        {!feedback ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center">
            <svg
              className="mb-3 h-8 w-8 text-violet-300/60"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9.663 17h4.673M12 3v1m0 16v1m-8.485-8.485h1.001m13.999 0h1m-2.343-6.364l-.707.707m-12.02 12.02l-.707.707m15.364-15.364l.707.707m-12.02 12.02l.707.707" />
              <circle cx="12" cy="12" r="4" />
            </svg>
            <p className="text-sm text-[var(--text-secondary)]">
              Your communication feedback will appear here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Summary */}
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <div className="mb-2 flex items-start gap-2">
                <svg
                  className="mt-0.5 h-4 w-4 flex-shrink-0 text-violet-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21c0 1 0 1 1 1z" />
                  <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4" />
                </svg>
                <p className="text-sm font-semibold text-white">
                  {feedback.summary}
                </p>
              </div>
            </div>

            {/* Category indicators */}
            <div className="grid grid-cols-2 gap-3">
              {categories.map((category) => {
                const data = feedback[category.key];
                return (
                  <div
                    key={category.key}
                    className="rounded-xl border border-white/5 bg-white/[0.02] p-3"
                  >
                    <p className="text-xs text-[var(--text-secondary)]">
                      {data.label}
                    </p>
                    <p className={`text-lg font-semibold ${category.color}`}>
                      {data.score}/100
                    </p>
                  </div>
                );
              })}
            </div>
          {/** Filler Words */}
          {feedback.fillerWords && feedback.fillerWords.length > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 mb-3">
              <p className="text-sm text-[var(--text-secondary)] mb-1">Filler Words</p>
              <div className="flex flex-wrap gap-1">
                {feedback.fillerWords.map((word, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-amber-500/50 bg-amber-500/10 text-amber-300 text-xs px-2 py-0.5"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}
          {/** Repeated Words */}
          {feedback.repeatedWords && feedback.repeatedWords.length > 0 && (
            <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-3 mb-3">
              <p className="text-sm text-[var(--text-secondary)] mb-1">Repeated Words</p>
              <div className="flex flex-wrap gap-1">
                {feedback.repeatedWords.map((word, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-violet-500/50 bg-violet-500/10 text-violet-300 text-xs px-2 py-0.5"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}
          {/** Mistakes (Grammar) */}
          {feedback.mistakes && feedback.mistakes.length > 0 && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-3">
              <p className="text-sm text-[var(--text-secondary)] mb-1">Grammar Mistakes</p>
              <div className="space-y-2">
                {feedback.mistakes.map((mistake, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-red-400">✕</span>
                    <span className="flex-1 text-sm text-white">{mistake.original}</span>
                    <span className="text-emerald-400">✓</span>
                    <span className="ml-2 text-emerald-300 text-xs">{mistake.correction}</span>
                    <span className="text-[var(--text-secondary)] text-xs ml-auto">{mistake.explanation}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/** Vocal Variety */}
          {feedback.vocalVariety && (
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-3">
              <p className="text-sm text-[var(--text-secondary)] mb-2">Vocal Variety</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2">
                  <p className="text-[10px] text-[var(--text-secondary)]">Speaking Rate</p>
                  <p className="text-sm font-semibold text-cyan-300">{feedback.vocalVariety.speakingRate}</p>
                </div>
                <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2">
                  <p className="text-[10px] text-[var(--text-secondary)]">Pitch Variation</p>
                  <p className="text-sm font-semibold text-cyan-300">{feedback.vocalVariety.pitchVariation}</p>
                </div>
                <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2">
                  <p className="text-[10px] text-[var(--text-secondary)]">Volume</p>
                  <p className="text-sm font-semibold text-cyan-300">{feedback.vocalVariety.volume}</p>
                </div>
                <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2">
                  <p className="text-[10px] text-[var(--text-secondary)]">Engagement</p>
                  <p className="text-sm font-semibold text-cyan-300">{feedback.vocalVariety.engagement}</p>
                </div>
              </div>
            </div>
          )}
          </div>
        )}
      </div>

      {/* Motivational quote */}
      <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.02] p-3">
        <div className="flex items-start gap-2">
          <svg
            className="mt-0.5 h-4 w-4 flex-shrink-0 text-violet-300/60"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21c0 1 0 1 1 1z" />
            <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4" />
          </svg>
          <p className="text-xs italic text-[var(--text-secondary)]">
            Good communication opens doors to endless opportunities.
          </p>
        </div>
      </div>
    </GlassCard>
  );
}