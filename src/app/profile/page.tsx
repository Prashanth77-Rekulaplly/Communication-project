"use client";

import Background from "@/components/layout/Background";
import Navbar from "@/components/layout/Navbar";
import BottomDock from "@/components/layout/BottomDock";
import GlassCard from "@/components/ui/GlassCard";
import ScoreGauge from "@/components/ui/ScoreGauge";
import { useCommunication } from "@/context/CommunicationContext";

export default function ProfilePage() {
  const { session } = useCommunication();
  const scores = session.scores;

  return (
    <div className="relative min-h-screen">
      <Background />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-3xl px-4 pb-28 pt-28 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Your Profile
          </h1>
        </div>

        {/* Profile header */}
        <GlassCard className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 shadow-[0_0_30px_rgba(0,212,255,0.3)]">
            <span className="text-3xl font-bold text-white">P</span>
          </div>
          <h2 className="text-xl font-semibold text-white">Prashanth</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Communication Level: Intermediate
          </p>
        </GlassCard>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <GlassCard padding="p-4" className="text-center">
            <p className="text-2xl font-bold text-white">{scores?.overall ?? "--"}</p>
            <p className="text-xs text-[var(--text-secondary)]">Current Score</p>
          </GlassCard>
          <GlassCard padding="p-4" className="text-center">
            <p className="text-2xl font-bold text-white">0</p>
            <p className="text-xs text-[var(--text-secondary)]">Practice Streak</p>
          </GlassCard>
          <GlassCard padding="p-4" className="text-center">
            <p className="text-2xl font-bold text-white">0</p>
            <p className="text-xs text-[var(--text-secondary)]">Total Sessions</p>
          </GlassCard>
          <GlassCard padding="p-4" className="text-center">
            <p className="text-2xl font-bold text-white">0m</p>
            <p className="text-xs text-[var(--text-secondary)]">Practice Time</p>
          </GlassCard>
        </div>

        {/* Score breakdown */}
        {scores && (
          <GlassCard className="mb-6">
            <h3 className="mb-5 text-base font-semibold text-white">
              Skill Breakdown
            </h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <ScoreGauge value={scores.grammar} label="Grammar" color="cyan" delay={0} />
              <ScoreGauge value={scores.clarity} label="Clarity" color="emerald" delay={150} />
              <ScoreGauge value={scores.fluency} label="Fluency" color="violet" delay={300} />
              <ScoreGauge value={scores.vocabulary} label="Vocabulary" color="amber" delay={450} />
            </div>
          </GlassCard>
        )}

        {/* Areas to improve */}
        <GlassCard>
          <h3 className="mb-3 text-base font-semibold text-white">
            Areas to Improve
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--text-secondary)]">Filler words</span>
              <span className="text-xs font-medium text-amber-300">Medium</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--text-secondary)]">Sentence variety</span>
              <span className="text-xs font-medium text-cyan-300">Low</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--text-secondary)]">Speaking pace</span>
              <span className="text-xs font-medium text-emerald-300">Good</span>
            </div>
          </div>
        </GlassCard>
      </main>

      <BottomDock />
    </div>
  );
}
