import Link from "next/link";
import {
  ArrowRight,
  Heart,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Users,
  Droplet,
} from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-red-100/70 bg-gradient-to-b from-[#FFF8F8] via-white to-[#FFF5F5] dark:border-red-950/50 dark:from-[#18181B] dark:via-[#1A1415] dark:to-[#1B1113]">
      {/* Background Decoration */}
      <div className="brand-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent)] dark:opacity-25" />
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-red-200/35 blur-3xl dark:bg-red-900/15" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-rose-200/35 blur-3xl dark:bg-rose-900/15" />

      {/* Mobile readability overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(255,248,248,0.86)_0%,rgba(255,255,255,0.6)_32%,rgba(255,246,246,0.58)_66%,rgba(255,241,241,0.84)_100%)] lg:hidden dark:bg-[linear-gradient(180deg,rgba(24,24,27,0.86)_0%,rgba(24,24,27,0.66)_35%,rgba(24,24,27,0.68)_65%,rgba(27,17,19,0.86)_100%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:py-28">
        {/* Left Content */}
        <div className="relative z-10 min-w-0 space-y-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#B91C1C] shadow-xs backdrop-blur dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-300">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FEE2E2] dark:bg-red-950/60">
              <Heart className="h-3 w-3 fill-current" />
            </span>
            Together, We Save Lives
          </div>

          <div className="space-y-5">
            <h1 className="text-4xl leading-[1.08] font-extrabold tracking-[-0.03em] text-zinc-900 sm:text-5xl lg:text-[60px] dark:text-white">
              Your Blood Can
              <span className="mt-1 block text-[#DC2626]">
                Save Someone&apos;s Life.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-[17px] sm:leading-8">
              Every drop matters. Connect with blood donors, find urgent
              donation requests, and become someone&apos;s reason to live.
              Together, we can make a difference.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/donation-requests"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-600/25"
            >
              Find Blood Now
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/search"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-6 py-3.5 text-sm font-bold text-[#B91C1C] shadow-xs transition-all hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 dark:border-red-900 dark:bg-zinc-900/60 dark:text-red-300 dark:hover:bg-red-950/25"
            >
              <HeartHandshake className="h-[18px] w-[18px]" />
              Become a Donor
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-red-100/90 pt-6 dark:border-red-950/60">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/30">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                Trusted Community
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-50 text-[#DC2626] dark:bg-red-950/35">
                <Heart className="h-4 w-4" />
              </div>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                Save Lives Together
              </span>
            </div>
          </div>
        </div>

        {/* Right Visual */}
        <div className="pointer-events-none absolute inset-0 z-0 mx-auto flex h-full w-full max-w-none items-center justify-center opacity-70 lg:pointer-events-auto lg:relative lg:z-auto lg:h-[500px] lg:w-full lg:max-w-[520px] lg:opacity-100">
          <div className="relative flex scale-[1.55] items-center justify-center blur-[2px] sm:scale-[1.95] sm:blur-[3px] lg:contents">
            {/* Decorative Circles */}
            <div className="absolute h-[290px] w-[290px] rounded-full border border-red-200/70 bg-white/40 dark:border-red-900/50 dark:bg-transparent sm:h-[380px] sm:w-[380px]" />
            <div className="absolute h-[240px] w-[240px] rounded-full border border-dashed border-red-200/90 dark:border-red-900/50 sm:h-[320px] sm:w-[320px]" />
            <div className="absolute h-[190px] w-[190px] rounded-full bg-red-100/50 blur-2xl dark:bg-red-900/20 sm:h-[260px] sm:w-[260px]" />

            {/* Main Circle */}
            <div className="relative flex h-56 w-56 items-center justify-center overflow-hidden rounded-[2.75rem] border border-white/20 bg-gradient-to-br from-[#DC2626] via-[#C81E1E] to-[#991B1B] shadow-2xl shadow-red-700/25 sm:h-72 sm:w-72 sm:rounded-[3.5rem]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,0.28),transparent_45%)]" />
              <div className="absolute inset-3 rounded-[2.25rem] border border-white/15 sm:inset-4 sm:rounded-[3rem]" />
              <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full border-[28px] border-white/5" />

              <Droplet
                className="relative h-28 w-28 fill-white/95 text-white drop-shadow-xl sm:h-36 sm:w-36"
                strokeWidth={1}
              />

              <div className="absolute bottom-6 text-center text-white sm:bottom-8">
                <p className="text-[10px] font-bold tracking-[0.28em] text-red-100 uppercase">
                  Give Blood
                </p>
                <p className="mt-0.5 text-lg font-extrabold tracking-tight sm:text-xl">
                  Save Lives
                </p>
              </div>
            </div>
          </div>

          {/* Floating Card 1 */}
          <div className="absolute top-3 left-3 flex items-center gap-2.5 rounded-2xl border border-red-100/80 bg-white/95 p-3 shadow-xl shadow-red-950/10 backdrop-blur sm:top-8 sm:left-4 sm:gap-3 sm:p-3.5 lg:left-0 lg:gap-3 lg:p-3.5 dark:border-red-900/60 dark:bg-zinc-900/95">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/50 sm:h-10 sm:w-10">
              <Heart className="h-5 w-5 fill-current" />
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-900 sm:text-sm dark:text-white">
                Be a Hero
              </p>
              <p className="text-[10px] text-zinc-500 sm:text-xs">
                Donate blood
              </p>
            </div>
          </div>

          {/* Floating Card 2 */}
          <div className="absolute right-3 bottom-3 flex items-center gap-2.5 rounded-2xl border border-red-100/80 bg-white/95 p-3 shadow-xl shadow-red-950/10 backdrop-blur sm:right-4 sm:bottom-8 sm:gap-3 sm:p-3.5 lg:right-0 lg:gap-3 lg:p-3.5 dark:border-red-900/60 dark:bg-zinc-900/95">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/30 sm:h-10 sm:w-10">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-900 sm:text-sm dark:text-white">
                Join Community
              </p>
              <p className="text-[10px] text-zinc-500 sm:text-xs">
                Make a difference
              </p>
            </div>
          </div>

          {/* Floating Location */}
          <div className="absolute top-2 right-2 hidden items-center gap-1.5 rounded-full border border-red-100/80 bg-white/95 px-3 py-2 shadow-lg shadow-red-950/5 backdrop-blur sm:flex sm:top-4 sm:right-4 lg:top-0 lg:right-0 dark:border-red-900/60 dark:bg-zinc-900/95">
            <MapPin className="h-3.5 w-3.5 text-[#DC2626]" />
            <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-200">
              Across Bangladesh
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
