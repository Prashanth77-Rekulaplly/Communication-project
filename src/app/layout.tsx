import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CommunicationProvider } from "@/context/CommunicationContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Communication AI — Your Personal AI Communication Coach",
  description:
    "Speak. Get Feedback. Improve. Be Confident. A real-time AI communication coach.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-navy)] text-[var(--text-primary)]">
        <CommunicationProvider>{children}</CommunicationProvider>
      </body>
    </html>
  );
}
