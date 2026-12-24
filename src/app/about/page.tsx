import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Droplet,
  Heart,
  HeartHandshake,
  HandCoins,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | BloodLink",
  description:
    "Learn how BloodLink connects blood donors, recipients, and volunteers to save lives across Bangladesh.",
};

const features = [
  {
    icon: Droplet,
    title: "Donation Requests",
    description:
      "Create and discover blood donation requests with clear details about blood group, hospital, date, and location.",
  },
  {
    icon: Search,
    title: "Search Donors",
    description:
      "Find active donors by blood group, district, and upazila so help can reach the right place faster.",
  },
  {
    icon: HandCoins,
    title: "Community Funding",
    description:
      "Support the platform through secure contributions and see how funding helps keep BloodLink running.",
  },
  {
    icon: Sparkles,
    title: "AI Assistant",
    description:
      "Get quick guidance about using BloodLink, finding requests, and navigating the platform.",
  },
];

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create your account",
    description:
      "Register as a donor or volunteer and add your blood group and location.",
  },
  {
    icon: Search,
    step: "02",
    title: "Find or post a request",
    description:
      "Search for matching donors or create a donation request when blood is needed.",
  },
  {
    icon: HeartHandshake,
    step: "03",
    title: "Connect and save a life",
    description:
      "Coordinate with your community and turn a request into a life-saving donation.",
  },
];

const values = [
  {
    icon: ShieldCheck,
    title: "Trust & Safety",
    description:
      "We encourage accurate profiles and responsible coordination between donors and recipients.",
  },
  {
    icon: Users,
    title: "Community First",
    description:
      "BloodLink is built around people helping people, from donors and volunteers to supporters.",
  },
  {
    icon: Heart,
    title: "Every Drop Counts",
    description:
      "Small acts of kindness can create a lasting impact for patients and their families.",
  },
];

export default function AboutPage() {
  return (
    <main className="relative min-h-[calc(100vh-72px)] flex-1 overflow-hidden bg-[#FFF8F8] dark:bg-[#18181B]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-red-100/70 bg-gradient-to-b from-[#FFF8F8] via-white to-[#FFF5F5] px-5 py-16 sm:px-6 sm:py-20 lg:px-8 dark:border-red-950/50 dark:from-[#18181B] dark:via-[#1A1415] dark:to-[#1B1113]">
        <div
          className="brand-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent)] dark:opacity-25"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-red-200/35 blur-3xl dark:bg-red-900/15"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-rose-200/35 blur-3xl dark:bg-rose-900/15"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#B91C1C] uppercase shadow-xs backdrop-blur dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            About BloodLink
          </span>

          <h1 className="mt-5 text-4xl leading-[1.1] font-extrabold tracking-[-0.03em] text-zinc-900 sm:text-5xl dark:text-white">
            Connecting Hearts,{" "}
            <span className="block text-[#DC2626] sm:inline">
              Saving Lives
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
            BloodLink is a community-driven blood donation platform built to
            connect donors, recipients, and volunteers across Bangladesh.
            Every request shared and every donor found can become someone&apos;s
            reason to keep going.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/donation-requests"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-600/25"
            >
              <Droplet size={17} fill="currentColor" />
              View Donation Requests
            </Link>

            <Link
              href="/search"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-6 py-3.5 text-sm font-bold text-[#B91C1C] shadow-xs transition-all hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 dark:border-red-900 dark:bg-zinc-900/60 dark:text-red-300 dark:hover:bg-red-950/25"
            >
              <HeartHandshake size={17} />
              Search Donors
            </Link>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
          <div className="rounded-3xl border border-border/90 bg-white p-7 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_20px_45px_-35px_rgba(127,29,29,0.35)] sm:p-9 dark:bg-card">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FEE2E2] px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#B91C1C] uppercase dark:bg-red-950/40 dark:text-red-300">
              Our Mission
            </span>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Make blood donation faster, clearer, and more connected.
            </h2>

            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              When someone needs blood, time matters. BloodLink brings
              essential information together in one place so donors can see
              who needs help, recipients can reach the community, and
              volunteers can coordinate requests with confidence.
            </p>

            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              We do not replace doctors, hospitals, or blood banks. Instead,
              we help people find each other and make the process of asking
              for and offering help more accessible.
            </p>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-red-100 bg-[#FFF8F8] p-4 dark:border-red-950/60 dark:bg-red-950/20">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/50 dark:text-red-300">
                <MapPin size={19} />
              </span>

              <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                Built for communities across all districts and upazilas of
                Bangladesh.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <div
                  key={value.title}
                  className="flex items-start gap-4 rounded-2xl border border-border/90 bg-white p-5 shadow-sm transition-all hover:border-red-200 hover:shadow-md dark:bg-card dark:hover:border-red-900/60"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-500/10 dark:text-red-300">
                    <Icon size={20} />
                  </span>

                  <div>
                    <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                      {value.title}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {value.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-red-100/60 bg-white/70 px-5 py-16 sm:px-6 sm:py-20 lg:px-8 dark:border-red-950/40 dark:bg-[#1B1415]/60">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#B91C1C] uppercase shadow-xs dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
              What We Offer
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-4xl dark:text-white">
              Tools built for{" "}
              <span className="text-[#DC2626]">real community needs</span>
            </h2>

            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Everything on BloodLink is designed to make finding help and
              offering help simpler.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-border/90 bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_18px_40px_-34px_rgba(127,29,29,0.35)] transition-all duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl hover:shadow-red-950/[0.07] dark:bg-card dark:hover:border-red-500/35"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626] ring-1 ring-red-200/70 transition-transform duration-300 group-hover:scale-105 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-900/50">
                    <Icon size={21} />
                  </span>

                  <h3 className="mt-5 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#B91C1C] uppercase shadow-xs dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            How It Works
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-4xl dark:text-white">
            Three steps to make a difference
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.step}
                className="relative overflow-hidden rounded-2xl border border-border/90 bg-white p-6 shadow-sm dark:bg-card"
              >
                <span className="absolute top-4 right-5 text-4xl font-extrabold tracking-tight text-red-100 dark:text-red-950/60">
                  {step.step}
                </span>

                <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626] ring-1 ring-red-200/70 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-900/50">
                  <Icon size={21} />
                </span>

                <h3 className="relative mt-5 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  {step.title}
                </h3>

                <p className="relative mt-2 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="relative mt-12 overflow-hidden rounded-3xl bg-gradient-to-br from-[#27272A] via-[#1F1F23] to-[#4C171B] p-7 text-white shadow-xl shadow-zinc-950/15 sm:p-10">
          <div
            className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full border-[35px] border-white/[0.06]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Ready to make a difference?
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-300">
                Join BloodLink today and help someone in your community find
                the support they need.
              </p>
            </div>

            <Link
              href="/register"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition-all hover:-translate-y-0.5 hover:shadow-xl"
            >
              Join as Donor
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
