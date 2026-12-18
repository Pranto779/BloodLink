import Link from "next/link";

const donationRequests = [
  {
    id: "BL-1001",
    recipientName: "Abdur Rahman",
    bloodGroup: "A+",
    district: "Dhaka",
    upazila: "Dhanmondi",
    hospital: "Dhaka Medical College Hospital",
    date: "2026-12-20",
    time: "10:30 AM",
    status: "Pending",
  },
  {
    id: "BL-1002",
    recipientName: "Nusrat Jahan",
    bloodGroup: "O+",
    district: "Chittagong",
    upazila: "Panchlaish",
    hospital: "Chittagong Medical College Hospital",
    date: "2026-12-21",
    time: "09:00 AM",
    status: "Pending",
  },
  {
    id: "BL-1003",
    recipientName: "Mohammad Hasan",
    bloodGroup: "B+",
    district: "Rajshahi",
    upazila: "Boalia",
    hospital: "Rajshahi Medical College Hospital",
    date: "2026-12-22",
    time: "11:00 AM",
    status: "Pending",
  },
  {
    id: "BL-1004",
    recipientName: "Fatema Akter",
    bloodGroup: "AB+",
    district: "Sylhet",
    upazila: "Sylhet Sadar",
    hospital: "Sylhet MAG Osmani Medical College",
    date: "2026-12-23",
    time: "08:30 AM",
    status: "Pending",
  },
  {
    id: "BL-1005",
    recipientName: "Rakib Hossain",
    bloodGroup: "B-",
    district: "Khulna",
    upazila: "Sonadanga",
    hospital: "Khulna Medical College Hospital",
    date: "2026-12-24",
    time: "02:00 PM",
    status: "Pending",
  },
  {
    id: "BL-1006",
    recipientName: "Sumaiya Islam",
    bloodGroup: "O-",
    district: "Rangpur",
    upazila: "Rangpur Sadar",
    hospital: "Rangpur Medical College Hospital",
    date: "2026-12-25",
    time: "12:00 PM",
    status: "Pending",
  },
];

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
    >
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function HospitalIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
    >
      <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M12 8v5M9.5 10.5h5" />
    </svg>
  );
}

export default function RecentDonationRequests() {
  return (
    <section className="bg-muted/30 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
              Urgent Blood Requests
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Recent Donation{" "}
              <span className="text-red-600 dark:text-red-500">
                Requests
              </span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              Someone needs your help today. Explore recent blood donation
              requests and become a reason for someone&apos;s smile.
            </p>
          </div>

          <Link
            href="/donation-requests"
            className="hidden shrink-0 items-center gap-2 rounded-xl border border-border bg-background px-5 py-3 text-sm font-bold text-foreground transition hover:border-red-500 hover:text-red-600 sm:inline-flex"
          >
            View All Requests
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Donation Request Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {donationRequests.map((request) => (
            <div
              key={request.id}
              className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-red-500/40 hover:shadow-xl hover:shadow-red-500/5"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {request.id}
                  </span>

                  <h3 className="mt-2 text-lg font-bold text-foreground">
                    {request.recipientName}
                  </h3>
                </div>

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-xl font-extrabold text-red-600 dark:text-red-400">
                  {request.bloodGroup}
                </div>
              </div>

              {/* Status */}
              <div className="mt-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-yellow-500/10 px-3 py-1.5 text-xs font-semibold text-yellow-600 dark:text-yellow-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-yellow-500" />
                  {request.status}
                </span>
              </div>

              {/* Details */}
              <div className="mt-6 space-y-4 border-t border-border pt-5">
                <div className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 text-red-500">
                    <LocationIcon />
                  </span>
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="mt-1 font-medium text-foreground">
                      {request.upazila}, {request.district}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 text-red-500">
                    <HospitalIcon />
                  </span>
                  <div>
                    <p className="text-xs text-muted-foreground">Hospital</p>
                    <p className="mt-1 font-medium text-foreground">
                      {request.hospital}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 text-red-500">
                      <CalendarIcon />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="mt-1 font-medium text-foreground">
                        {new Date(request.date + "T00:00:00").toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 text-red-500">
                      <ClockIcon />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground">Time</p>
                      <p className="mt-1 font-medium text-foreground">
                        {request.time}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* View Details */}
              <Link
                href={`/donation-requests/${request.id}`}
                className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 text-sm font-bold text-red-600 transition hover:bg-red-600 hover:text-white dark:text-red-400 dark:hover:text-white"
              >
                View Details
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          ))}
        </div>

        {/* Mobile View All Button */}
        <div className="mt-10 text-center sm:hidden">
          <Link
            href="/donation-requests"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 text-sm font-bold text-white transition hover:bg-red-700"
          >
            View All Requests
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}