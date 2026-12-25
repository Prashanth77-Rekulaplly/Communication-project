"use client";

import { useCommunication } from "@/context/CommunicationContext";
import GlassCard from "@/components/ui/GlassCard";
import StatusPill from "@/components/ui/StatusPill";

export default function YourSpeech() {
  const { session } = useCommunication();
  const isListening = session.status === "listening";
  const hasTranscript = session.transcript.length > 0;

  return (
    <GlassCard variant="cyan" className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg
            className="h-5 w-5 text-cyan-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
            <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
            <line x1="12" x2="12" y1="18" y2="22" />
            <line x1="8" x2="16" y1="22" y2="22" />
          </svg>
          <h3 className="text-base font-semibold text-white">Your Speech</h3>
        </div>
        {isListening && <StatusPill label="Live" variant="live" />}
      </div>

      <div className="flex-1">
        {hasTranscript ? (
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <p className="text-base leading-relaxed text-white">
              {session.transcript}
            </p>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center">
            <svg
              className="mb-3 h-8 w-8 text-cyan-300/60"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
              <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
              <line x1="12" x2="12" y1="18" y2="22" />
              <line x1="8" x2="16" y1="22" y2="22" />
            </svg>
            <p className="text-sm text-[var(--text-secondary)]">
              Start speaking and your words will appear here.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3">
        <div className="flex items-start gap-2">
          <svg
            className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
          </svg>
          <div>
            <p className="text-xs font-semibold text-amber-200">Pro Tip</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Speak naturally. Don&apos;t worry about mistakes — that&apos;s what I&apos;m here for!
            </p>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}