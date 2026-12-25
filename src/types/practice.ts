/** Practice mode definitions and prompts for Phase 5. */

export type PracticeMode =
  | "general"
  | "grammar"
  | "fluency"
  | "vocabulary"
  | "interview";

export interface PracticePrompt {
  mode: PracticeMode;
  title: string;
  description: string;
  prompt: string;
  icon: "mic" | "target" | "presentation" | "book" | "message";
}

export const PRACTICE_MODES: readonly PracticePrompt[] = [
  {
    mode: "general",
    title: "GENERAL COMMUNICATION",
    description: "Practice natural, confident everyday communication.",
    prompt: "Tell me about yourself and what you are currently learning.",
    icon: "message" as const,
  },
  {
    mode: "grammar",
    title: "GRAMMAR PRACTICE",
    description: "Focus on grammatical correctness and sentence structure.",
    prompt: "Describe what you did yesterday.",
    icon: "book" as const,
  },
  {
    mode: "fluency",
    title: "FLUENCY PRACTICE",
    description: "Speak continuously and maintain a steady flow.",
    prompt:
      "Speak continuously about your favorite technology for 30 seconds.",
    icon: "target" as const,
  },
  {
    mode: "vocabulary",
    title: "VOCABULARY PRACTICE",
    description: "Use precise and varied vocabulary to express ideas.",
    prompt: "Explain a technology you find interesting and try to use precise vocabulary.",
    icon: "presentation" as const,
  },
  {
    mode: "interview",
    title: "INTERVIEW PRACTICE",
    description: "Prepare for common interview questions with confidence.",
    prompt: "Tell me why you are interested in this position.",
    icon: "mic" as const,
  },
] as const;
