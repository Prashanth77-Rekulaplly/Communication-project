"use client";

import Background from "@/components/layout/Background";
import Navbar from "@/components/layout/Navbar";
import BottomDock from "@/components/layout/BottomDock";
import GlassCard from "@/components/ui/GlassCard";
import ScoreGauge from "@/components/ui/ScoreGauge";
import { useCommunication } from "@/context/CommunicationContext";

export default function ProgressPage() {
  const { session } = useCommunication();
  const scores = session.scores;

  return (
    <div className="relative min-h-screen">
      <Background />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-28 pt-28 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Your Progress
          </h1>
          <p className="mt-2 text-[var(--text-secondary)]">
            Track your communication journey
          </p>
        </div>

        {scores ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Overall score */}
            <GlassCard className="lg:col-span-1">
              <h3 className="mb-6 text-base font-semibold text-white">
                Overall Score
              </h3>
              <div className="flex justify-center">
                <ScoreGauge value={scores.overall} label="Total" size="lg" color="cyan" delay={0} />
              </div>
            </GlassCard>

            {/* Detailed breakdown */}
            <GlassCard className="lg:col-span-2">
              <h3 className="mb-6 text-base font-semibold text-white">
                Detailed Breakdown
              </h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <ScoreGauge value={scores.grammar} label="Grammar" color="cyan" delay={200} />
                <ScoreGauge value={scores.clarity} label="Clarity" color="emerald" delay={400} />
                <ScoreGauge value={scores.fluency} label="Fluency" color="violet" delay={600} />
                <ScoreGauge value={scores.vocabulary} label="Vocabulary" color="amber" delay={800} />
              </div>
            </GlassCard>
          </div>
        ) : (
          <GlassCard className="py-16 text-center">
            <p className="text-[var(--text-secondary)]">
              Complete a practice session to see your progress.
            </p>
          </GlassCard>
        )}

        {/* Placeholder stats for future implementation */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <GlassCard padding="p-4">
            <p className="text-2xl font-bold text-white">0</p>
            <p className="text-xs text-[var(--text-secondary)]">Sessions</p>
          </GlassCard>
          <GlassCard padding="p-4">
            <p className="text-2xl font-bold text-white">0m</p>
            <p className="text-xs text-[var(--text-secondary)]">Practice Time</p>
          </GlassCard>
          <GlassCard padding="p-4">
            <p className="text-2xl font-bold text-white">0</p>
            <p className="text-xs text-[var(--text-secondary)]">Streak</p>
          </GlassCard>
          <GlassCard padding="p-4">
            <p className="text-2xl font-bold text-white">0</p>
            <p className="text-xs text-[var(--text-secondary)]">Words Spoken</p>
          </GlassCard>
        </div>
      </main>

      <BottomDock />
    </div>
  );
}
