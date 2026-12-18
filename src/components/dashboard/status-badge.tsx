import { cn } from "@/lib/utils";

type Status = "pending" | "inprogress" | "done" | "canceled" | "active" | "blocked" | "paid" | "failed";

const statusStyles: Record<Status, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  inprogress: "bg-blue-50 text-blue-700 ring-blue-200",
  done: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  canceled: "bg-rose-50 text-rose-700 ring-rose-200",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  blocked: "bg-rose-50 text-rose-700 ring-rose-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200",
};

const statusLabels: Record<Status, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
  active: "Active",
  blocked: "Blocked",
  paid: "Paid",
  failed: "Failed",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status.toLowerCase() as Status;
  const style = statusStyles[key] ?? "bg-gray-50 text-gray-700 ring-gray-200";
  const label = statusLabels[key] ?? status;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        style,
        className,
      )}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
}
