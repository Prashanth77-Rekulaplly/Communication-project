"use client";

import { useCommunication } from "@/context/CommunicationContext";
import GlassCard from "@/components/ui/GlassCard";
import ScoreGauge from "@/components/ui/ScoreGauge";

export default function CommunicationScore() {
  const { session } = useCommunication();
  const scores = session.scores;

  if (!scores) {
    return (
      <GlassCard className="w-full">
        <div className="flex items-center gap-3">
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
            <line x1="12" x2="12" y1="20" y2="10" />
            <line x1="18" x2="18" y1="20" y2="4" />
            <line x1="6" x2="6" y1="20" y2="16" />
          </svg>
          <h3 className="text-base font-semibold text-white">
            Communication Score
          </h3>
        </div>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Complete a practice session to see your score.
        </p>
      </GlassCard>
    );
  }

  const categories = [
    { key: "grammar", label: "Grammar", color: "cyan" as const },
    { key: "clarity", label: "Clarity", color: "emerald" as const },
    { key: "fluency", label: "Fluency", color: "violet" as const },
    { key: "vocabulary", label: "Vocabulary", color: "amber" as const },
  ] as const;

  return (
    <GlassCard className="w-full">
      <div className="mb-5 flex items-center gap-3">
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
          <line x1="12" x2="12" y1="20" y2="10" />
          <line x1="18" x2="18" y1="20" y2="4" />
          <line x1="6" x2="6" y1="20" y2="16" />
        </svg>
        <h3 className="text-base font-semibold text-white">
          Communication Score
        </h3>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        {/* Overall score */}
        <ScoreGauge
          value={scores.overall}
          label="Overall"
          size="lg"
          color="cyan"
          delay={0}
        />

        {/* Category scores */}
        <div className="flex flex-1 flex-wrap gap-6 sm:gap-8">
          {categories.map((category, index) => (
            <ScoreGauge
              key={category.key}
              value={scores[category.key]}
              label={category.label}
              color={category.color}
              delay={300 + index * 200}
            />
          ))}
        </div>
      </div>
    </GlassCard>
  );
}