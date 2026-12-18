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
    <Card className="border-gray-200/80 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-3xl font-bold tracking-tight text-gray-900">{value}</p>
            {description ? (
              <p className="text-xs text-gray-500">{description}</p>
            ) : null}
            {trend ? (
              <p className="text-xs font-medium text-emerald-600">{trend}</p>
            ) : null}
          </div>
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-100",
              iconClassName,
            )}
          >
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
