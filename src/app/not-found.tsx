import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Droplet,
  HandCoins,
  Heart,
  HeartPulse,
  Home,
  LifeBuoy,
  Search,
} from "lucide-react";

export const metadata: Metadata = {
  title: "404 - Page Not Found | BloodLink",
  description:
    "The page you are looking for could not be found. Explore BloodLink donation requests, donors, and support options instead.",
};

const quickLinks = [
  {
    icon: Search,
    title: "Search Donors",
    description: "Find active donors near you",
    href: "/search",
  },
  {
    icon: Droplet,
    title: "Donation Requests",
    description: "See who needs blood today",
    href: "/donation-requests",
  },
  {
    icon: HandCoins,
    title: "Funding",
    description: "Support the BloodLink community",
    href: "/dashboard/funding",
  },
  {
    icon: LifeBuoy,
    title: "Contact Support",
    description: "We are here to help you",
    href: "/contact",
  },
];

export default function NotFound() {
  return (
    <main className="relative flex min-h-[calc(100vh-72px)] flex-1 items-center justify-center overflow-hidden bg-[#FFF8F8] px-4 py-12 sm:px-6 lg:px-8 dark:bg-[#18181B]">
      <div
        className="brand-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] dark:opacity-25"
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-red-200/40 blur-3xl dark:bg-red-900/15"
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-rose-200/40 blur-3xl dark:bg-rose-900/15"
        aria-hidden="true"
      />

      <section className="relative mx-auto my-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-border/90 bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03),0_30px_70px_-45px_rgba(127,29,29,0.45)] dark:bg-card">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left visual panel */}
          <div className="relative flex min-h-[270px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#27272A] via-[#1F1F23] to-[#4C171B] p-7 text-white sm:p-9">
            <div
              className="brand-grid pointer-events-none absolute inset-0 opacity-30"
              aria-hidden="true"
            />

            <div
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full border-[38px] border-white/[0.06]"
              aria-hidden="true"
            />

            <div
              className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full border-[42px] border-red-500/10"
              aria-hidden="true"
            />

            <div
              className="pointer-events-none absolute top-0 right-0 h-36 w-1 bg-gradient-to-b from-[#DC2626] to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase">
                <Droplet size={14} className="text-red-400" fill="currentColor" />
                BloodLink
              </span>

              <span className="rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-red-200 uppercase">
                Error 404
              </span>
            </div>

            <div className="relative z-10 py-8 lg:py-10">
              <p className="text-[92px] leading-none font-black tracking-[-0.07em] sm:text-[116px]">
                4<span className="text-[#EF4444]">0</span>4
              </p>

              <div className="mt-3 h-1 w-20 rounded-full bg-gradient-to-r from-[#DC2626] to-red-400" />

              <p className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-red-200 uppercase">
                <HeartPulse size={15} />
                Lost in transit
              </p>
            </div>

            <p className="relative z-10 max-w-xs text-sm leading-6 text-zinc-300">
              The page you are looking for may have been moved, removed, or
              never existed.
            </p>
          </div>

          {/* Right content panel */}
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] ring-1 ring-red-200/70 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-900/50">
              <LifeBuoy size={22} />
            </span>

            <h1 className="mt-5 text-2xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-3xl dark:text-white">
              We couldn&apos;t find that page
            </h1>

            <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
              Don&apos;t worry, you&apos;re not lost for long. Check the link
              again or use one of the shortcuts below to get back on track.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-600/25"
              >
                <Home size={17} />
                Back to Home
              </Link>

              <Link
                href="/donation-requests"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-red-200/80 bg-white px-5 text-sm font-bold text-[#B91C1C] shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#DC2626] hover:bg-red-50 dark:border-red-900/70 dark:bg-zinc-900/60 dark:text-red-300 dark:hover:bg-red-950/25"
              >
                <Droplet size={17} />
                View Requests
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>

            <div className="my-7 border-t border-border/80" />

            <div className="flex items-center gap-2">
              <Heart size={14} className="fill-[#DC2626] text-[#DC2626]" />
              <p className="text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Popular destinations
              </p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {quickLinks.map((link) => {
                const Icon = link.icon;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex items-start gap-3 rounded-2xl border border-border/90 bg-[#FFF8F8]/70 p-3.5 transition-all hover:-translate-y-0.5 hover:border-red-200 hover:bg-white hover:shadow-md hover:shadow-red-950/[0.05] dark:bg-muted/30 dark:hover:border-red-900/60 dark:hover:bg-red-950/15"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626] ring-1 ring-red-200/70 transition-transform duration-300 group-hover:scale-105 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-900/50">
                      <Icon size={16} />
                    </span>

                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-bold text-zinc-900 dark:text-white">
                        {link.title}
                        <ArrowRight
                          size={13}
                          className="text-[#DC2626] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-red-300"
                        />
                      </span>

                      <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                        {link.description}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
