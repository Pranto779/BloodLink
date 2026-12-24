"use client";

import Link from "next/link";
import { CalendarDays, HandCoins } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import type { FundingRecord } from "@/lib/types";

function formatCurrency(amount: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface FundingHistoryCardProps {
  fundings: FundingRecord[];
  title?: string;
  description?: string;
  limit?: number;
}

export function FundingHistoryCard({
  fundings,
  title = "My Funding Contributions",
  description = "Your recent contributions to BloodLink.",
  limit = 3,
}: FundingHistoryCardProps) {
  const recent = fundings.slice(0, limit);

  return (
    <Card className="border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
      <CardHeader className="flex flex-col gap-3 border-b border-border/80 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
            {title}
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>

        <div className="flex w-fit items-center gap-2">
          <Link
            href="/dashboard/funding"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-3.5 text-xs font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
          >
            <HandCoins className="h-4 w-4" />
            Give Fund
          </Link>
        </div>
      </CardHeader>

      <CardContent className="p-3 sm:p-4">
        {recent.length === 0 ? (
          <EmptyState
            icon={<HandCoins className="h-7 w-7" />}
            title="No contributions yet"
            description="Make a contribution to support BloodLink. Your funding records will appear here."
            action={
              <Link
                href="/dashboard/funding"
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-4 text-xs font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
              >
                <HandCoins className="h-4 w-4" />
                Give Fund
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-border/70">
            {recent.map((funding) => (
              <li
                key={funding._id}
                className="flex flex-col gap-2 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#DC2626] ring-1 ring-red-100 ring-inset dark:bg-red-950/35 dark:text-red-300 dark:ring-red-900/50">
                    <HandCoins className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">
                      {formatCurrency(funding.amount, funding.currency)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5 text-zinc-400" />
                      {formatDate(funding.createdAt)}
                    </p>
                  </div>
                </div>

                <StatusBadge status={funding.paymentStatus} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
