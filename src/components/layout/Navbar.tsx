"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Practice", href: "/practice" },
  { label: "Progress", href: "/progress" },
  { label: "Tips", href: "/tips" },
];

function NavLink({
  href,
  children,
  active,
}: {
  href: string;
  children: React.ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative px-4 py-2 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 ${
        active
          ? "text-white drop-shadow-[0_0_12px_rgba(0,212,255,0.8)]"
          : "text-[var(--text-secondary)] hover:text-white"
      }`}
    >
      {children}
      <span
        className={`absolute bottom-0 left-1/2 h-[2px] -translate-x-1/2 rounded-full bg-cyan-400 transition-all duration-300 ${
          active ? "w-8 shadow-[0_0_10px_rgba(0,212,255,0.9)]" : "w-0 group-hover:w-4"
        }`}
      />
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <header className="glass glass-border-cyan relative z-20 mx-4 mt-4 flex items-center justify-between rounded-2xl px-5 py-3 sm:mx-6 sm:px-8">
      {/* Logo */}
      <Link
        href="/"
        className="flex items-center gap-3 group"
        aria-label="Communication AI home"
      >
        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 border border-cyan-400/30 shadow-[0_0_20px_rgba(0,212,255,0.25)] transition-transform duration-300 group-hover:scale-105">
          <svg
            className="h-5 w-5 text-cyan-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
            <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
            <line x1="12" x2="12" y1="18" y2="22" />
            <line x1="8" x2="16" y1="22" y2="22" />
          </svg>
        </div>
        <div className="hidden sm:block">
          <p className="text-base font-semibold leading-tight tracking-wide text-white">
            Communication <span className="text-cyan-300">AI</span>
          </p>
          <p className="text-[11px] font-medium tracking-[0.2em] text-[var(--text-muted)] uppercase">
            Speak Better
          </p>
        </div>
      </Link>

      {/* Navigation */}
      <nav
        aria-label="Primary navigation"
        className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full glass px-2 py-1 sm:flex"
      >
        {navItems.map((item) => (
          <NavLink key={item.href} href={item.href} active={pathname === item.href}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Profile + Settings */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setSettingsOpen(!settingsOpen)}
          aria-label={settingsOpen ? "Close settings" : "Open settings"}
          aria-expanded={settingsOpen}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[var(--text-secondary)] transition-all duration-300 hover:border-cyan-400/50 hover:text-cyan-300 hover:shadow-[0_0_15px_rgba(0,212,255,0.25)]"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>

        <Link
          href="/profile"
          className={`flex items-center gap-3 rounded-xl border px-3 py-2 transition-all duration-300 hover:-translate-y-0.5 ${
            pathname === "/profile"
              ? "border-cyan-400/40 bg-cyan-400/10 shadow-[0_0_20px_rgba(0,212,255,0.2)]"
              : "border-white/10 bg-white/5 hover:border-cyan-400/30"
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 text-sm font-semibold text-white shadow-[0_0_12px_rgba(0,212,255,0.4)]">
            P
          </div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-semibold leading-tight text-white">Prashanth</p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">Keep Growing</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
