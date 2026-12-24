import { Sparkles } from "lucide-react";
import { AIChatbot } from "@/components/ai/AIChatbot";

export const metadata = {
  title: "AI Assistant | BloodLink",
  description:
    "Ask BloodLink AI Assistant about blood donation, eligibility, donation requests, and more.",
};

export default function AIAssistantPage() {
  return (
    <main className="relative min-h-screen flex-1 overflow-hidden bg-background">
      <div className="pointer-events-none absolute top-0 -right-32 h-96 w-96 rounded-full bg-red-300/20 blur-3xl dark:bg-red-900/15" />
      <div className="pointer-events-none absolute bottom-0 -left-32 h-96 w-96 rounded-full bg-red-100/50 blur-3xl dark:bg-red-950/20" />

      <div className="relative mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-red-200/70 bg-[#FEE2E2] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/35 dark:text-red-300">
            <Sparkles className="h-3.5 w-3.5 text-[#DC2626] dark:text-red-300" />
            Powered by Gemini
          </p>

          <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-3xl dark:text-white">
            BloodLink AI Assistant
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Get instant answers about blood donation eligibility, preparation,
            recovery, and how to use BloodLink. For emergencies, contact a
            doctor or emergency services immediately.
          </p>
        </div>

        <AIChatbot />
      </div>
    </main>
  );
}
