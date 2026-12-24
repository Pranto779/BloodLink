import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  type LucideIcon,
} from "lucide-react";

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

interface LegalPageProps {
  badge: string;
  title: string;
  description: string;
  updated: string;
  icon: LucideIcon;
  sections: LegalSection[];
}

export function LegalPage({
  badge,
  title,
  description,
  updated,
  icon: Icon,
  sections,
}: LegalPageProps) {
  return (
    <main className="relative min-h-[calc(100vh-72px)] flex-1 overflow-hidden bg-[#FFF8F8] px-4 py-10 sm:px-6 lg:px-8 dark:bg-[#18181B]">
      <div
        className="brand-grid pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)] dark:opacity-20"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#27272A] via-[#1F1F23] to-[#4C171B] p-7 text-white shadow-xl shadow-zinc-950/15 sm:p-10">
          <div
            className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full border-[35px] border-white/[0.06]"
            aria-hidden="true"
          />

          <div
            className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full border-[40px] border-red-500/10"
            aria-hidden="true"
          />

          <div
            className="pointer-events-none absolute top-0 right-0 h-40 w-1 bg-gradient-to-b from-[#DC2626] to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-red-200 uppercase">
              <Icon size={14} />
              {badge}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">
              {title}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-300 sm:text-base">
              {description}
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-zinc-300">
              <CalendarDays size={14} className="text-red-300" />
              Last updated: {updated}
            </div>
          </div>
        </section>

        {/* Sections */}
        <div className="mt-8 space-y-5">
          {sections.map((section, index) => (
            <section
              key={section.title}
              className="rounded-2xl border border-border/90 bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_18px_40px_-36px_rgba(127,29,29,0.35)] sm:p-6 dark:bg-card"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-xs font-extrabold text-[#B91C1C] ring-1 ring-red-200/70 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-900/50">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
                    {section.title}
                  </h2>

                  {section.paragraphs?.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="mt-3 text-sm leading-7 text-muted-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-3 space-y-2.5">
                      {section.bullets.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200/70 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-red-900/50 dark:bg-card">
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Need more information?
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Our team is happy to help with any questions about this page.
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-600/25"
          >
            Contact Us
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </main>
  );
}
