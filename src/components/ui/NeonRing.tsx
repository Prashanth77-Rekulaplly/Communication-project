interface NeonRingProps {
  size?: string;
  color?: "cyan" | "violet" | "blue" | "amber";
  animated?: boolean;
  children?: React.ReactNode;
  className?: string;
}

const colorClasses = {
  cyan: "border-cyan-400 shadow-[0_0_20px_rgba(0,212,255,0.4)]",
  violet: "border-violet-400 shadow-[0_0_20px_rgba(168,85,247,0.4)]",
  blue: "border-blue-500 shadow-[0_0_20px_rgba(0,102,255,0.4)]",
  amber: "border-amber-400 shadow-[0_0_20px_rgba(255,176,0,0.4)]",
};

export default function NeonRing({
  size = "h-32 w-32",
  color = "cyan",
  animated = false,
  children,
  className = "",
}: NeonRingProps) {
  return (
    <div
      className={`relative flex items-center justify-center rounded-full border-2 ${colorClasses[color]} ${
        animated ? "animate-pulse-ring" : ""
      } ${className}`}
      style={{ width: size.includes("w-") ? "auto" : undefined }}
    >
      <div className={`${size} flex items-center justify-center rounded-full`}>
        {children}
      </div>
      {animated && (
        <>
          <div className="absolute inset-0 rounded-full border border-current opacity-50 animate-pulse-ring" />
          <div className="absolute inset-0 rounded-full border border-current opacity-30 animate-pulse-ring" style={{ animationDelay: "0.8s" }} />
        </>
      )}
    </div>
  );
}
