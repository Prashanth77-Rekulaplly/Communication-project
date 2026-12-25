"use client";

"use client";

import Background from "@/components/layout/Background";
import Navbar from "@/components/layout/Navbar";
import BottomDock from "@/components/layout/BottomDock";
import GlassCard from "@/components/ui/GlassCard";
import { useCommunication } from "@/context/CommunicationContext";
import { useRouter } from "next/navigation";
import type { PracticeMode } from "@/types/practice";
import { PRACTICE_MODES } from "@/types/practice";

const icons = {
  mic: (
    <svg
      className="h-6 w-6"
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
  ),
  target: (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  ),
  presentation: (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v13" />
      <path d="m9 10 3-3 3 3" />
      <rect x="3" y="16" width="18" height="5" rx="1" />
    </svg>
  ),
  book: (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  message: (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z" />
    </svg>
  ),
};

export default function PracticePage() {
  const { startPractice } = useCommunication();
  const router = useRouter();

  const startSession = (mode: PracticeMode) => {
    startPractice(mode);
    router.push("/");
  };

  return (
    <div className="relative min-h-screen">
      <Background />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-28 pt-28 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Practice Modes
          </h1>
          <p className="mt-2 text-[var(--text-secondary)]">
            Choose a mode to start improving
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PRACTICE_MODES.map((mode) => (
            <GlassCard
              key={mode.mode}
              className="group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:shadow-[0_0_30px_rgba(0,212,255,0.15)]"
              padding="p-6"
              onClick={() => startSession(mode.mode)}
              role="button"
              tabIndex={0}
              ariaLabel={`Start ${mode.title} practice`}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-cyan-300 transition-all duration-300 group-hover:border-cyan-400/40 group-hover:shadow-[0_0_20px_rgba(0,212,255,0.2)] group-hover:-translate-y-0.5">
                {icons[mode.icon]}
              </div>
              <h3 className="text-sm font-semibold tracking-wide text-white">
                {mode.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {mode.description}
              </p>
            </GlassCard>
          ))}
        </div>
      </main>

      <BottomDock />
    </div>
  );
}
