const features = [
  {
    number: "01",
    title: "Find Blood Donors",
    description:
      "Search for verified blood donors by blood group, district, and upazila whenever you need help.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5M10.5 7v7M7 10.5h7" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Emergency Requests",
    description:
      "Create blood donation requests and connect with potential donors to get help during emergencies.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
        <path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11Z" />
        <path d="M12 9v6m-3-3h6" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Become a Donor",
    description:
      "Join our donor community, create your profile, and become someone's hope by donating blood.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
        <circle cx="9" cy="8" r="3" />
        <path d="M3 21v-2a6 6 0 0 1 12 0v2m2-11 2 2 4-4" />
      </svg>
    ),
  },
  {
    number: "04",
    title: "Secure & Trusted",
    description:
      "Role-based access and account management help maintain a safer and more organized donation community.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    number: "05",
    title: "Donation Tracking",
    description:
      "Keep track of your donation requests and monitor their progress from pending to completed.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2m-9-2h2m10 0h2" />
      </svg>
    ),
  },
  {
    number: "06",
    title: "AI Blood Assistant",
    description:
      "Get helpful information about blood donation, donor eligibility, preparation, and aftercare.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
        <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" />
        <circle cx="12" cy="12" r="5" />
      </svg>
    ),
  },
];

export default function FeaturesSection() {
  return (
    <section className="relative overflow-hidden bg-white py-20 sm:py-24 dark:bg-[#18181B]">
      <div className="pointer-events-none absolute top-24 -left-40 h-96 w-96 rounded-full bg-red-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-rose-500/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mx-auto mb-14 max-w-2xl text-center sm:mb-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-red-50 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.18em] text-[#B91C1C] uppercase dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            What We Offer
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-4xl lg:text-[44px] dark:text-white">
            Everything You Need to{" "}
            <span className="text-[#DC2626]">Save Lives</span>
          </h2>

          <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
            BloodLink makes blood donation easier, faster, and more accessible.
            Discover the tools that bring donors and people in need together.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.number}
              className="group relative overflow-hidden rounded-2xl border border-border/90 bg-card p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl hover:shadow-red-950/[0.06] sm:p-7 dark:hover:border-red-900"
            >
              {/* Number */}
              <span className="absolute top-6 right-6 text-4xl font-black tracking-tight text-zinc-100 transition-colors group-hover:text-red-100 dark:text-zinc-800 dark:group-hover:text-red-950/60">
                {feature.number}
              </span>

              {/* Icon */}
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] transition-all duration-300 group-hover:bg-[#DC2626] group-hover:text-white group-hover:shadow-lg group-hover:shadow-red-600/20 dark:bg-red-950/40 dark:text-red-300">
                {feature.icon}
              </div>

              {/* Content */}
              <h3 className="mb-2.5 text-lg font-bold tracking-tight text-card-foreground transition-colors group-hover:text-[#B91C1C] dark:group-hover:text-red-300">
                {feature.title}
              </h3>

              <p className="text-sm leading-7 text-muted-foreground">
                {feature.description}
              </p>

              {/* Bottom Decoration */}
              <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-gradient-to-r from-[#DC2626] to-[#F87171] transition-all duration-500 group-hover:w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}