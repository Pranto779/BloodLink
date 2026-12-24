import Link from "next/link";

import { RequestCard } from "@/components/request-card";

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

export default function RecentDonationRequests() {
  return (
    <section className="border-y border-red-100/60 bg-[#FFF8F8] px-5 py-20 sm:px-6 sm:py-24 lg:px-8 dark:border-red-950/40 dark:bg-[#1B1415]">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#B91C1C] uppercase shadow-xs dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
              Urgent Blood Requests
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-4xl dark:text-white">
              Recent Donation{" "}
              <span className="text-[#DC2626]">Requests</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              Someone needs your help today. Explore recent blood donation
              requests and become a reason for someone&apos;s smile.
            </p>
          </div>

          <Link
            href="/donation-requests"
            className="hidden shrink-0 items-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-bold text-[#B91C1C] shadow-xs transition-all hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 sm:inline-flex dark:border-red-900 dark:bg-zinc-900 dark:text-red-300 dark:hover:bg-red-950/25"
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
            <RequestCard
              key={request.id}
              requestCode={request.id}
              recipientName={request.recipientName}
              bloodGroup={request.bloodGroup}
              location={`${request.upazila}, ${request.district}`}
              hospital={request.hospital}
              date={request.date}
              time={request.time}
              status={request.status}
              href={`/donation-requests/${request.id}`}
            />
          ))}
        </div>

        {/* Mobile View All Button */}
        <div className="mt-10 text-center sm:hidden">
          <Link
            href="/donation-requests"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-6 text-sm font-bold text-white shadow-md shadow-red-600/20 transition hover:opacity-95"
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