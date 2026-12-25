interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "strong" | "cyan" | "violet";
  padding?: string;
  rounded?: string;
  onClick?: () => void;
  role?: string;
  tabIndex?: number;
  ariaLabel?: string;
}

export default function GlassCard({
  children,
  className = "",
  variant = "default",
  padding = "p-6",
  rounded = "rounded-2xl",
  onClick,
  role,
  tabIndex,
  ariaLabel,
}: GlassCardProps) {
  const variantClasses = {
    default: "glass",
    strong: "glass-strong",
    cyan: "glass glass-border-cyan",
    violet: "glass glass-border-violet",
  };

  return (
    <div
      className={`${variantClasses[variant]} ${padding} ${rounded} ${className}`}
      onClick={onClick}
      role={role}
      tabIndex={tabIndex}
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}
