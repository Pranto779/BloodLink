import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Hospital,
  MapPin,
} from "lucide-react";

interface RequestCardProps {
  requestCode: string;
  recipientName: string;
  bloodGroup: string;
  location: string;
  hospital?: string | null;
  date: string;
  time: string;
  status?: string;
  href: string;
}

const statusStyles: Record<
  string,
  { label: string; badge: string; dot: string }
> = {
  pending: {
    label: "Pending",
    badge:
      "bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-950/25 dark:text-amber-300 dark:ring-amber-900/50",
    dot: "bg-amber-500",
  },
  inprogress: {
    label: "In Progress",
    badge:
      "bg-blue-50 text-blue-700 ring-blue-200/70 dark:bg-blue-950/25 dark:text-blue-300 dark:ring-blue-900/50",
    dot: "bg-blue-500",
  },
  done: {
    label: "Done",
    badge:
      "bg-emerald-50 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-950/25 dark:text-emerald-300 dark:ring-emerald-900/50",
    dot: "bg-emerald-500",
  },
  canceled: {
    label: "Canceled",
    badge:
      "bg-red-50 text-red-700 ring-red-200/70 dark:bg-red-950/25 dark:text-red-300 dark:ring-red-900/50",
    dot: "bg-red-500",
  },
};

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value
  );

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusMeta(status?: string) {
  const key = (status || "pending").toLowerCase().replace(/[\s_-]/g, "");
  return statusStyles[key] ?? statusStyles.pending;
}

export function RequestCard({
  requestCode,
  recipientName,
  bloodGroup,
  location,
  hospital,
  date,
  time,
  status,
  href,
}: RequestCardProps) {
  const statusMeta = getStatusMeta(status);

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border/90 bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_18px_40px_-34px_rgba(127,29,29,0.38)] transition-all duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl hover:shadow-red-950/[0.07] sm:p-6 dark:bg-card dark:hover:border-red-500/35">
      {/* Card Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
            {requestCode}
          </p>

          <h2 className="mt-1.5 break-words text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {recipientName}
          </h2>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-lg font-extrabold text-[#B91C1C] ring-1 ring-red-200/70 transition-transform duration-300 group-hover:scale-105 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-900/60">
          {bloodGroup}
        </div>
      </div>

      {/* Status */}
      <div className="mt-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${statusMeta.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
          {statusMeta.label}
        </span>
      </div>

      {/* Divider */}
      <div className="my-5 border-t border-border/80" />

      {/* Request Information */}
      <div className="flex flex-1 flex-col gap-3.5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626] dark:bg-red-500/10 dark:text-red-400">
            <MapPin size={15} strokeWidth={1.9} />
          </span>

          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground">
              Location
            </p>

            <p className="mt-0.5 break-words text-sm font-semibold text-zinc-800 dark:text-zinc-100">
              {location || "Location not specified"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626] dark:bg-red-500/10 dark:text-red-400">
            <Hospital size={15} strokeWidth={1.9} />
          </span>

          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground">
              Hospital
            </p>

            <p className="mt-0.5 break-words text-sm font-semibold text-zinc-800 dark:text-zinc-100">
              {hospital || "Hospital not specified"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="flex items-start gap-2">
            <CalendarDays
              size={16}
              strokeWidth={1.9}
              className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-400"
            />

            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Date
              </p>

              <p className="mt-0.5 text-[13px] font-semibold text-zinc-800 dark:text-zinc-100">
                {formatDate(date)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Clock
              size={16}
              strokeWidth={1.9}
              className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-400"
            />

            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Time
              </p>

              <p className="mt-0.5 text-[13px] font-semibold text-zinc-800 dark:text-zinc-100">
                {time || "—"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* View Details */}
      <Link
        href={href}
        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200/80 bg-red-50/50 text-sm font-bold text-[#B91C1C] transition-all hover:border-[#DC2626] hover:bg-[#DC2626] hover:text-white hover:shadow-md hover:shadow-red-600/20 dark:border-red-500/25 dark:bg-red-500/[0.06] dark:text-red-300 dark:hover:border-[#DC2626] dark:hover:bg-[#DC2626] dark:hover:text-white"
      >
        View Details
        <ArrowRight
          size={16}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </Link>
    </article>
  );
}
