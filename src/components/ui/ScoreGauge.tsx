"use client";

import { useEffect, useState } from "react";

interface ScoreGaugeProps {
  value: number;
  label: string;
  size?: "sm" | "lg";
  color?: "cyan" | "emerald" | "violet" | "amber";
  delay?: number;
}

const sizeClasses = {
  sm: "h-16 w-16 text-sm",
  lg: "h-24 w-24 text-base",
};

const colorClasses = {
  cyan: "text-cyan-400",
  emerald: "text-emerald-400",
  violet: "text-violet-400",
  amber: "text-amber-400",
};

const strokeColors = {
  cyan: "#00d4ff",
  emerald: "#00e676",
  violet: "#a855f7",
  amber: "#ffb000",
};

export default function ScoreGauge({
  value,
  label,
  size = "sm",
  color = "cyan",
  delay = 0,
}: ScoreGaugeProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const progress = (displayValue / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      const start = performance.now();
      const duration = 1200;
      let rafId: number;

      const animate = (now: number) => {
        const elapsed = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        setDisplayValue(Math.round(value * eased));
        if (elapsed < 1) {
          rafId = requestAnimationFrame(animate);
        }
      };

      rafId = requestAnimationFrame(animate);
      return () => {
        clearTimeout(timer);
        cancelAnimationFrame(rafId);
      };
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`relative ${sizeClasses[size]} rounded-full`}>
        <svg
          className="h-full w-full -rotate-90"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="6"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={strokeColors[color]}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            className="transition-[stroke-dashoffset] duration-300"
            style={{
              filter: `drop-shadow(0 0 6px ${strokeColors[color]})`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-semibold ${colorClasses[color]}`}>
            {size === "lg" ? displayValue : displayValue}
          </span>
        </div>
      </div>
      <span className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
        {label}
      </span>
    </div>
  );
}
