"use client";

import { useCommunication } from "@/context/CommunicationContext";
import GlassCard from "@/components/ui/GlassCard";

interface LiveCoachingProps {
  className?: string;
}

/** Live Coaching component that shows real-time communication metrics and coaching messages. */
export default function LiveCoaching({ className }: LiveCoachingProps) {
  const {
    session,
    resetLiveCoaching,
  } = useCommunication();

  const isListening = session.status === "listening";
  const isProcessing = session.status === "processing";
  const showCoaching = isListening || isProcessing;

  // Format time in mm:ss
  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <GlassCard
      variant="cyan"
      className={className}
    >
      <div className="p-4">
        {/* Header with LIVE COACHING label */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-cyan-300">
            LIVE COACHING
          </h3>
          {showCoaching && (
            <button
              onClick={resetLiveCoaching}
              className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
              title="Reset coaching stats"
            >
              Reset
            </button>
          )}
        </div>

        {/* Live coaching message */}
        {showCoaching && (
          <div className="mb-4 p-3 rounded-lg border border-cyan-500/30 bg-cyan-500/5">
            <p className="text-sm font-medium text-white">
              {session.liveCoaching.message}
            </p>
          </div>
        )}

        {/* Compact statistics section */}
        {showCoaching && (
          <div className="space-y-2">
            {/* Speaking time */}
            <div>
              <p className="text-xs text-cyan-400">Speaking</p>
              <p className="text-lg font-medium text-white">
                {formatTime(session.liveStats.speakingTimeMs)}
              </p>
            </div>

            {/* Word count */}
            <div>
              <p className="text-xs text-cyan-400">Words</p>
              <p className="text-lg font-medium text-white">
                {session.liveStats.wordCount}
              </p>
            </div>

            {/* Filler words count */}
            <div>
              <p className="text-xs text-cyan-400">Filler</p>
              <p className="text-lg font-medium text-white">
                {session.liveStats.fillerWordCount}
              </p>
            </div>

            {/* Repeated words count */}
            <div>
              <p className="text-xs text-cyan-400">Repeated</p>
              <p className="text-lg font-medium text-white">
                {session.liveStats.repeatedWordCount}
              </p>
            </div>

            {/* WPM */}
            <div>
              <p className="text-xs text-cyan-400">WPM</p>
              <p className="text-lg font-medium text-white">
                {session.liveStats.wpm}
              </p>
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}