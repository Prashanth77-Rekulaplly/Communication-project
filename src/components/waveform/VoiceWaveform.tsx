"use client";

interface VoiceWaveformProps {
  active?: boolean;
  bars?: number;
  color?: "cyan" | "violet" | "emerald" | "amber";
  className?: string;
}

export default function VoiceWaveform({
  active = false,
  bars = 24,
  color = "cyan",
  className = "",
}: VoiceWaveformProps) {
  const colorMap = {
    cyan: "bg-cyan-400 shadow-[0_0_8px_rgba(0,212,255,0.6)]",
    violet: "bg-violet-400 shadow-[0_0_8px_rgba(168,85,247,0.6)]",
    emerald: "bg-emerald-400 shadow-[0_0_8px_rgba(0,230,118,0.6)]",
    amber: "bg-amber-400 shadow-[0_0_8px_rgba(255,176,0,0.6)]",
  };

  return (
    <div
      className={`flex items-center justify-center gap-[3px] ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: bars }).map((_, index) => {
        const height = active ? Math.sin((index / bars) * Math.PI) * 6 + 2 : 1;
        const delay = (index % 5) * 0.12;
        return (
          <span
            key={index}
            className={`w-1 rounded-full transition-all duration-200 ${colorMap[color]} ${
              active ? "animate-wave" : ""
            }`}
            style={{
              height: `${height}px`,
              animationDelay: `${delay}s`,
              animationDuration: "0.6s",
            }}
          />
        );
      })}
    </div>
  );
}