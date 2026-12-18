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
    <section className="relative overflow-hidden bg-gradient-to-br from-red-50 via-white to-rose-100 dark:from-[#170b0d] dark:via-[#1c1013] dark:to-[#2b1016]">
      {/* Background Decoration */}
      <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-red-200/30 blur-3xl dark:bg-red-600/10" />
      <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-rose-200/40 blur-3xl dark:bg-rose-600/10" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">
        {/* Left Content */}
        <div className="space-y-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-4 py-2 text-sm font-semibold text-red-600 shadow-sm dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
            <Heart className="h-4 w-4 fill-current" />
            Together, We Save Lives
          </div>

          <div className="space-y-5">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-950 sm:text-5xl lg:text-6xl dark:text-white">
              Your Blood Can
              <span className="block text-red-600">
                Save Someone&apos;s
              </span>
              <span className="text-red-600">Life.</span>
            </h1>

            <p className="max-w-xl text-base leading-8 text-gray-600 sm:text-lg dark:text-gray-300">
              Every drop matters. Connect with blood donors, find urgent
              donation requests, and become someone&apos;s reason to live.
              Together, we can make a difference.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              href="/donation-requests"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-7 py-4 font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-1 hover:bg-red-700"
            >
              Find Blood Now
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/search"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-7 py-4 font-bold text-red-600 transition-all hover:-translate-y-1 hover:border-red-600 dark:border-red-900 dark:bg-transparent dark:text-red-400"
            >
              <HeartHandshake className="h-5 w-5" />
              Become a Donor
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap gap-6 border-t border-red-100 pt-7 dark:border-red-950">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Trusted Community
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-600" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Save Lives Together
              </span>
            </div>
          </div>
        </div>

        {/* Right Visual */}
        <div className="relative mx-auto flex w-full max-w-lg items-center justify-center py-10">
          {/* Decorative Circles */}
          <div className="absolute h-80 w-80 rounded-full border border-red-200 dark:border-red-900/60 sm:h-96 sm:w-96" />
          <div className="absolute h-64 w-64 rounded-full border border-dashed border-red-300 dark:border-red-800 sm:h-80 sm:w-80" />

          {/* Main Circle */}
          <div className="relative flex h-64 w-64 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-red-700 shadow-2xl shadow-red-600/30 sm:h-80 sm:w-80">
            <div className="absolute inset-4 rounded-full border border-white/20" />

            <div className="animate-bounce">
              <Droplet
                className="h-36 w-36 fill-white text-white drop-shadow-2xl sm:h-48 sm:w-48"
                strokeWidth={1}
              />
            </div>

            <div className="absolute bottom-10 text-center text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-100">
                Give Blood
              </p>
              <p className="text-xl font-extrabold sm:text-2xl">
                Save Lives
              </p>
            </div>
          </div>

          {/* Floating Card 1 */}
          <div className="absolute left-0 top-8 flex items-center gap-3 rounded-2xl border border-red-100 bg-white p-4 shadow-xl dark:border-red-900 dark:bg-[#29171b]">
            <div className="rounded-xl bg-red-100 p-3 text-red-600 dark:bg-red-950">
              <Heart className="h-6 w-6 fill-current" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                Be a Hero
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Donate blood
              </p>
            </div>
          </div>

          {/* Floating Card 2 */}
          <div className="absolute bottom-8 right-0 flex items-center gap-3 rounded-2xl border border-red-100 bg-white p-4 shadow-xl dark:border-red-900 dark:bg-[#29171b]">
            <div className="rounded-xl bg-green-100 p-3 text-green-600 dark:bg-green-950">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                Join Community
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Make a difference
              </p>
            </div>
          </div>

          {/* Floating Location */}
          <div className="absolute right-0 top-0 flex items-center gap-2 rounded-full border border-red-100 bg-white px-4 py-3 shadow-lg dark:border-red-900 dark:bg-[#29171b]">
            <MapPin className="h-4 w-4 text-red-600" />
            <span className="text-xs font-bold text-gray-700 dark:text-gray-200">
              Across Bangladesh
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}