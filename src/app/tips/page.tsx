import Background from "@/components/layout/Background";
import Navbar from "@/components/layout/Navbar";
import BottomDock from "@/components/layout/BottomDock";
import GlassCard from "@/components/ui/GlassCard";

const tips = [
  {
    title: "Reduce filler words",
    description: "Try to minimize 'um', 'ah', and 'like'. Pause instead.",
  },
  {
    title: "Speak in shorter sentences",
    description: "Shorter sentences are easier to follow and sound more confident.",
  },
  {
    title: "Pause instead of saying 'um'",
    description: "A brief pause sounds more authoritative than a filler word.",
  },
  {
    title: "Use stronger vocabulary",
    description: "Replace weak words with precise, powerful alternatives.",
  },
  {
    title: "Slow down when explaining",
    description: "Complex ideas deserve a slower pace for clarity.",
  },
  {
    title: "Vary your intonation",
    description: "Monotone speech loses attention. Use pitch to emphasize points.",
  },
  {
    title: "End with a summary",
    description: "Summarize key points at the end of your speech.",
  },
  {
    title: "Record and review",
    description: "Listening to yourself helps identify areas for improvement.",
  },
];

export default function TipsPage() {
  return (
    <div className="relative min-h-screen">
      <Background />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-28 pt-28 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Communication Tips
          </h1>
          <p className="mt-2 text-[var(--text-secondary)]">
            Personalized guidance to improve your communication
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tips.map((tip, index) => (
            <GlassCard
              key={index}
              padding="p-5"
              className="transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:shadow-[0_0_30px_rgba(0,212,255,0.15)]"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300">
                <span className="text-sm font-bold">{index + 1}</span>
              </div>
              <h3 className="text-sm font-semibold text-white">
                {tip.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {tip.description}
              </p>
            </GlassCard>
          ))}
        </div>
      </main>

      <BottomDock />
    </div>
  );
}
