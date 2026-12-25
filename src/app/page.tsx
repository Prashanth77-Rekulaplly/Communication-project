"use client";

import Background from "@/components/layout/Background";
import Navbar from "@/components/layout/Navbar";
import BottomDock from "@/components/layout/BottomDock";
import HeroTitle from "@/components/ui/HeroTitle";
import MicrophoneButton from "@/components/microphone/MicrophoneButton";
import VoiceWaveform from "@/components/waveform/VoiceWaveform";
import YourSpeech from "@/components/feedback/YourSpeech";
import AIFeedback from "@/components/feedback/AIFeedback";
import ImprovedSentence from "@/components/feedback/ImprovedSentence";
import LiveCoaching from "@/components/communication/LiveCoaching";
import CommunicationScore from "@/components/score/CommunicationScore";
import MotivationalQuote from "@/components/motivation/MotivationalQuote";
import { useCommunication } from "@/context/CommunicationContext";
import { useRouter } from "next/navigation";
import { PRACTICE_MODES } from "@/types/practice";

export default function Home() {
  const { session, practiceSession, resetPracticeSession } = useCommunication();
  const router = useRouter();
  const isListening = session.status === "listening";
  const isProcessing = session.status === "processing";
  const isFeedback = session.status === "feedback_ready";
  const isPracticeActive = practiceSession?.mode !== undefined && practiceSession !== null;

  return (
    <div className="relative min-h-screen">
      <Background />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-28 pt-28 sm:px-6 lg:px-8">
        {/* Hero title */}
        <div className="mb-8 text-center">
          <HeroTitle />
        </div>

        {/* Practice prompt/mode badge */}
        {isPracticeActive && practiceSession && (
          <div className="mb-4 rounded-xl border border-cyan-400/30 bg-cyan-400/5 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-cyan-200">
                  {PRACTICE_MODES.find((m) => m.mode === practiceSession.mode)?.title ?? "Practice"}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {practiceSession.prompt}
                </p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={resetPracticeSession}
                className="rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-200 transition-all hover:bg-cyan-400/20 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
              >
                Try Again
              </button>
              <button
                onClick={() => router.push("/practice")}
                className="rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/30"
              >
                Change Mode
              </button>
            </div>
          </div>
        )}

        {/* Live Coaching section (Phase 3) */}
        <div className="mb-6">
          <LiveCoaching className="w-full" />
        </div>

        {/* Three-column main area */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_auto_1fr]">
          {/* Left: Your Speech */}
          <div className="order-2 lg:order-1">
            <YourSpeech />
          </div>

          {/* Center: Microphone + Waveform */}
          <div className="order-1 flex flex-col items-center gap-6 lg:order-2">
            <MicrophoneButton />
            <VoiceWaveform
              active={isListening || isProcessing}
              bars={28}
              color={isProcessing ? "amber" : "cyan"}
            />
          </div>

          {/* Right: AI Feedback */}
          <div className="order-3 lg:order-3">
            <AIFeedback />
          </div>
        </div>

        {/* Improved Sentence (only when feedback ready) */}
        {isFeedback && (
          <div className="mt-6">
            <ImprovedSentence />
          </div>
        )}

        {/* Bottom row: Score + Motivation */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto]">
          <CommunicationScore />
          <div className="lg:w-[320px]">
            <MotivationalQuote />
          </div>
        </div>
      </main>

      <BottomDock />
    </div>
  );
}