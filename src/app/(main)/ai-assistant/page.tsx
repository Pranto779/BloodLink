import { HeartPulse, Sparkles } from "lucide-react";
import { AIChatbot } from "@/components/ai/AIChatbot";

export const metadata = {
  title: "AI Assistant | BloodLink",
  description:
    "Ask BloodLink AI Assistant about blood donation, eligibility, donation requests, and more.",
};

export default function AIAssistantPage() {
  return (
    <main className="relative min-h-[calc(100vh-72px)] flex-1 overflow-hidden bg-[#FFF8F8] dark:bg-[#18181B]">
      <div
        className="brand-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_75%)] dark:opacity-25"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute top-0 -right-32 h-96 w-96 rounded-full bg-red-300/20 blur-3xl dark:bg-red-900/15" />
      <div className="pointer-events-none absolute bottom-0 -left-32 h-96 w-96 rounded-full bg-red-100/50 blur-3xl dark:bg-red-950/20" />

      <div className="relative mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="relative mb-6 overflow-hidden rounded-3xl border border-red-100/80 bg-gradient-to-br from-white via-white to-red-50/70 p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_22px_50px_-38px_rgba(127,29,29,0.42)] sm:p-6 dark:border-red-900/50 dark:from-card dark:via-card dark:to-red-950/20">
          <div className="brand-grid pointer-events-none absolute inset-0 opacity-50 dark:opacity-20" />
          <div className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full bg-red-200/35 blur-3xl dark:bg-red-900/20" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white/85 px-3 py-1.5 text-[11px] font-bold tracking-[0.12em] text-[#B91C1C] uppercase shadow-xs dark:border-red-900/60 dark:bg-red-950/35 dark:text-red-300">
                <Sparkles className="h-3.5 w-3.5 text-[#DC2626] dark:text-red-300" />
                Powered by Gemini
              </p>

              <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-3xl dark:text-white">
                BloodLink AI Assistant
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Get instant answers about blood donation eligibility,
                preparation, recovery, and how to use BloodLink. For
                emergencies, contact a doctor or emergency services immediately.
              </p>
            </div>

            <div className="hidden shrink-0 items-center gap-2.5 rounded-2xl border border-red-100/80 bg-white/85 px-3.5 py-3 shadow-xs backdrop-blur lg:flex dark:border-red-900/50 dark:bg-card/70">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] ring-1 ring-red-200/70 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-900/50">
                <HeartPulse size={17} />
              </span>

              <div>
                <p className="text-xs font-extrabold text-zinc-900 dark:text-white">
                  Helpful &amp; friendly
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                  Donation guidance in seconds
                </p>
              </div>
            </div>
          </div>
        </div>

        <AIChatbot />
      </div>
    </main>
  );
}
