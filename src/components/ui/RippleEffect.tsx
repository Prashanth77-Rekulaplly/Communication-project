"use client";

import { useState, useCallback, type MouseEvent, type TouchEvent } from "react";

interface RippleEffectProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  onTouchStart?: () => void;
  ariaLabel?: string;
}

interface RipplePoint {
  id: number;
  x: number;
  y: number;
}

export default function RippleEffect({
  children,
  className = "",
  onClick,
  onTouchStart,
  ariaLabel,
}: RippleEffectProps) {
  const [ripples, setRipples] = useState<RipplePoint[]>([]);

  const createRipple = useCallback(
    (clientX: number, clientY: number, rect: DOMRect) => {
      const id = Date.now() + Math.random();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      setRipples((current) => [...current, { id, x, y }]);
      setTimeout(() => {
        setRipples((current) => current.filter((ripple) => ripple.id !== id));
      }, 800);
    },
    [],
  );

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    createRipple(event.clientX, event.clientY, rect);
    onClick?.();
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    const rect = event.currentTarget.getBoundingClientRect();
    createRipple(touch.clientX, touch.clientY, rect);
    onTouchStart?.();
  };

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          const rect = event.currentTarget.getBoundingClientRect();
          createRipple(rect.left + rect.width / 2, rect.top + rect.height / 2, rect);
          onClick?.();
        }
      }}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="pointer-events-none absolute h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/20 blur-md animate-ripple"
          style={{ left: ripple.x, top: ripple.y }}
        />
      ))}
      {children}
    </div>
  );
}
