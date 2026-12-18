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
    <section className="relative overflow-hidden bg-background py-24">
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-red-500/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6">

        {/* Heading */}
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" />
            What We Offer
          </span>

          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Everything You Need to{" "}
            <span className="text-red-600">Save Lives</span>
          </h2>

          <p className="mt-5 text-base leading-8 text-muted-foreground">
            BloodLink makes blood donation easier, faster, and more accessible.
            Discover the tools that bring donors and people in need together.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.number}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-7 transition-all duration-300 hover:-translate-y-2 hover:border-red-500/40 hover:shadow-xl hover:shadow-red-500/5"
            >
              {/* Number */}
              <span className="absolute right-6 top-6 text-4xl font-black text-muted/50 transition-colors group-hover:text-red-500/20">
                {feature.number}
              </span>

              {/* Icon */}
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 transition-all duration-300 group-hover:bg-red-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-red-600/20">
                {feature.icon}
              </div>

              {/* Content */}
              <h3 className="mb-3 text-xl font-bold text-card-foreground transition-colors group-hover:text-red-600">
                {feature.title}
              </h3>

              <p className="text-sm leading-7 text-muted-foreground">
                {feature.description}
              </p>

              {/* Bottom Decoration */}
              <div className="absolute bottom-0 left-0 h-1 w-0 bg-red-600 transition-all duration-500 group-hover:w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}