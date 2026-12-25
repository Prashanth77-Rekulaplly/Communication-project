"use client";

import GlassCard from "@/components/ui/GlassCard";

export default function MotivationalQuote() {
  return (
    <GlassCard padding="p-4" rounded="rounded-xl">
      <p className="text-sm font-semibold text-white">Keep Growing</p>
      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
        Every conversation is an opportunity to become a better communicator.
      </p>
    </GlassCard>
  );
}
