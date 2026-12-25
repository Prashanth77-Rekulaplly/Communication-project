"use client";

import { useCommunication } from "@/context/CommunicationContext";

export default function HeroTitle() {
  const { session } = useCommunication();
  const isFeedback = session.status === "feedback_ready";

  if (isFeedback) {
    return (
      <div className="text-center">
        <p className="mb-2 inline-block rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1 text-xs font-semibold tracking-[0.2em] text-emerald-300 uppercase">
          Feedback Ready
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Great Progress!
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Keep practicing to improve further.
        </p>
      </div>
    );
  }

  return (
    <div className="text-center">
      <p className="mb-2 inline-block rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs font-semibold tracking-[0.2em] text-[var(--text-secondary)] uppercase">
        AI Powered
      </p>
      <h1 className="gradient-text mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
        Communication AI
      </h1>
      <p className="mt-2 text-base text-[var(--text-secondary)]">
        Your personal AI communication coach
      </p>
    </div>
  );
}
