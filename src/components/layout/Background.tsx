"use client";

export default function Background() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#060913] via-[#0a0e27] to-[#060913]" />

      {/* Large blurred blue atmospheric glow */}
      <div className="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(0,102,255,0.18)_0%,transparent_70%)] blur-3xl animate-drift" />

      {/* Purple/violet blurred glow */}
      <div className="absolute top-1/4 -right-48 h-[700px] w-[700px] rounded-full bg-[radial-gradient(circle,rgba(123,47,255,0.16)_0%,transparent_70%)] blur-3xl animate-drift" />

      {/* Secondary magenta glow */}
      <div className="absolute -bottom-52 left-1/3 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(255,46,151,0.10)_0%,transparent_70%)] blur-3xl animate-drift" />

      {/* Cyan glow near center */}
      <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,212,255,0.10)_0%,transparent_70%)] blur-2xl animate-breathe" />

      {/* Radial gradient behind main interaction area */}
      <div className="absolute left-1/2 top-[42%] h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(123,47,255,0.12)_0%,transparent_70%)] blur-2xl" />

      {/* Floating particles */}
      <div className="particle-field">
        {Array.from({ length: 24 }).map((_, index) => (
          <span
            key={index}
            className="particle"
            style={{
              left: `${(index * 37) % 100}%`,
              top: `${(index * 53) % 100}%`,
              animationDelay: `${(index % 8) * 1.2}s`,
              animationDuration: `${12 + (index % 6) * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Subtle noise/grain overlay */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      }} />
    </div>
  );
}
