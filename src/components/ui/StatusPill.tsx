interface StatusPillProps {
  label: string;
  variant?: "live" | "ready" | "processing" | "error";
  className?: string;
}

const variantClasses = {
  live: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  ready: "border-cyan-400/40 bg-cyan-400/10 text-cyan-300",
  processing: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  error: "border-red-400/40 bg-red-400/10 text-red-300",
};

const dotClasses = {
  live: "bg-emerald-400 shadow-[0_0_8px_rgba(0,230,118,0.9)] animate-pulse",
  ready: "bg-cyan-400 shadow-[0_0_8px_rgba(0,212,255,0.9)]",
  processing: "bg-amber-400 shadow-[0_0_8px_rgba(255,176,0,0.9)] animate-pulse",
  error: "bg-red-400 shadow-[0_0_8px_rgba(255,82,82,0.9)] animate-pulse",
};

export default function StatusPill({
  label,
  variant = "ready",
  className = "",
}: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${dotClasses[variant]}`} />
      {label}
    </span>
  );
}
