"use client";

import { useCommunication } from "@/context/CommunicationContext";
import RippleEffect from "@/components/ui/RippleEffect";
import StatusPill from "@/components/ui/StatusPill";

export default function MicrophoneButton() {
  const { session, startListening, stopListening, resetSession, simulateError } = useCommunication();

  const status = session.status;
  const isIdle = status === "idle";
  const isListening = status === "listening";
  const isProcessing = status === "processing";
  const isFeedback = status === "feedback_ready";
  const isError = status === "error";

  const handleToggle = () => {
    if (isIdle) {
      startListening();
    } else if (isListening) {
      stopListening();
    } else if (isError) {
      startListening();
    } else {
      resetSession();
    }
  };

  const ariaLabel = isListening ? "Stop speaking" : "Start speaking";

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Outer atmospheric glow */}
      <div className="relative flex items-center justify-center">
        {/* Rotating outer glow rings */}
        {(isListening || isProcessing) && (
          <>
            <div className="absolute h-[280px] w-[280px] rounded-full border border-cyan-400/20 animate-pulse-ring" style={{ animationDuration: "3s" }} />
            <div className="absolute h-[280px] w-[280px] rounded-full border border-violet-400/15 animate-pulse-ring" style={{ animationDelay: "1s" }} />
          </>
        )}

        {/* Inner ambient glow */}
        <div
          className={`absolute h-[220px] w-[220px] rounded-full transition-all duration-700 ${
            isListening || isProcessing
              ? "bg-cyan-400/10 blur-2xl shadow-[0_0_80px_rgba(0,212,255,0.3)]"
              : isFeedback
                ? "bg-emerald-400/10 blur-2xl shadow-[0_0_60px_rgba(0,255,200,0.2)]"
                : "bg-cyan-400/5 blur-xl"
          }`}
        />

        {/* Main mic button */}
        <RippleEffect
          onClick={handleToggle}
          ariaLabel={ariaLabel}
          className={`relative z-10 flex h-[180px] w-[180px] items-center justify-center rounded-full border-2 transition-all duration-500 sm:h-[200px] sm:w-[200px] cursor-pointer ${
            isIdle
              ? "border-cyan-400/40 bg-gradient-to-b from-cyan-400/10 to-violet-500/5 hover:border-cyan-400/70 hover:shadow-[0_0_40px_rgba(0,212,255,0.3)]"
              : isListening
                ? "border-cyan-400/70 bg-gradient-to-b from-cyan-400/20 to-violet-500/10 shadow-[0_0_50px_rgba(0,212,255,0.35)] scale-105"
                : isProcessing
                  ? "border-amber-400/60 bg-gradient-to-b from-amber-400/10 to-orange-500/5 shadow-[0_0_50px_rgba(255,176,0,0.3)] scale-105"
                  : isFeedback
                    ? "border-emerald-400/60 bg-gradient-to-b from-emerald-400/10 to-teal-500/5 shadow-[0_0_50px_rgba(0,255,200,0.3)] scale-105"
                    : "border-red-400/60 bg-gradient-to-b from-red-400/10 to-red-500/5 shadow-[0_0_40px_rgba(255,82,82,0.25)]"
          }`}
        >
          {/* Glass inner surface */}
          <div className="absolute inset-[2px] rounded-full bg-gradient-to-b from-white/[0.04] to-transparent backdrop-blur-sm" />

          {/* Microphone icon */}
          <div
            className={`z-10 flex flex-col items-center gap-2 transition-all duration-300 ${
              isListening ? "scale-105" : ""
            }`}
          >
            <svg
              className={`h-10 w-10 transition-colors duration-300 sm:h-12 sm:w-12 ${
                isIdle
                  ? "text-cyan-200"
                  : isListening
                    ? "text-cyan-300 drop-shadow-[0_0_15px_rgba(0,212,255,0.8)]"
                    : isProcessing
                      ? "text-amber-300 drop-shadow-[0_0_15px_rgba(255,176,0,0.8)]"
                      : isFeedback
                        ? "text-emerald-300 drop-shadow-[0_0_15px_rgba(0,255,200,0.8)]"
                        : "text-red-300"
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="1" width="6" height="12" rx="3" />
              <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
              <line x1="12" x2="12" y1="18" y2="22" />
              <line x1="8" x2="16" y1="22" y2="22" />
            </svg>
          </div>

          {/* Recording indicator dot */}
          {isListening && (
            <div className="absolute right-10 top-10 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-pulse" />
          )}
        </RippleEffect>
      </div>

      {/* Text below mic */}
      <div className="flex flex-col items-center gap-2">
        <h2
          className={`text-lg font-semibold transition-all duration-300 ${
            isIdle
              ? "text-white"
              : isListening
                ? "text-cyan-300 drop-shadow-[0_0_12px_rgba(0,212,255,0.5)]"
                : isProcessing
                  ? "text-amber-300 drop-shadow-[0_0_12px_rgba(255,176,0,0.5)]"
                  : isFeedback
                    ? "text-emerald-300 drop-shadow-[0_0_12px_rgba(0,255,200,0.5)]"
                    : "text-red-300"
          }`}
        >
          {isIdle && "Tap to Start Speaking"}
          {isListening && "Listening..."}
          {isProcessing && "Analyzing your communication..."}
          {isFeedback && "Feedback ready"}
          {isError && "Something went wrong. Try again."}
        </h2>

        <StatusPill
          label={
            isIdle
              ? "Ready to listen"
              : isListening
                ? "Recording"
                : isProcessing
                  ? "Processing"
                  : isFeedback
                    ? "Ready"
                    : "Error"
          }
          variant={
            isIdle
              ? "ready"
              : isListening
                ? "live"
                : isProcessing
                  ? "processing"
                  : isFeedback
                    ? "ready"
                    : "error"
          }
        />
      </div>
    </div>
  );
}
