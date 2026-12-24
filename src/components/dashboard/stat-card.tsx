import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  iconClassName?: string;
  trend?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  description,
  iconClassName,
  trend,
}: StatCardProps) {
  return (
    <Card className="border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_16px_36px_-30px_rgba(127,29,29,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:border-red-200 dark:hover:border-red-900">
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</p>
            <p className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">{value}</p>
            {description ? (
              <p className="text-xs leading-5 text-muted-foreground">{description}</p>
            ) : null}
            {trend ? (
              <p className="text-xs font-semibold text-[#16A34A]">{trend}</p>
            ) : null}
          </div>
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] ring-1 ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60",
              iconClassName,
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
