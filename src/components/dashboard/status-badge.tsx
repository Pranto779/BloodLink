import { cn } from "@/lib/utils";

type Status = "pending" | "inprogress" | "done" | "canceled" | "active" | "blocked" | "paid" | "failed";

const statusStyles: Record<Status, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-950/25 dark:text-amber-300 dark:ring-amber-900/50",
  inprogress: "bg-blue-50 text-blue-700 ring-blue-200/80 dark:bg-blue-950/25 dark:text-blue-300 dark:ring-blue-900/50",
  done: "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/25 dark:text-emerald-300 dark:ring-emerald-900/50",
  canceled: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/25 dark:text-rose-300 dark:ring-rose-900/50",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/25 dark:text-emerald-300 dark:ring-emerald-900/50",
  blocked: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/25 dark:text-rose-300 dark:ring-rose-900/50",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/25 dark:text-emerald-300 dark:ring-emerald-900/50",
  failed: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/25 dark:text-rose-300 dark:ring-rose-900/50",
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
  const style = statusStyles[key] ?? "bg-muted text-muted-foreground ring-border";
  const label = statusLabels[key] ?? status;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ring-1 ring-inset",
        style,
        className,
      )}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
}
