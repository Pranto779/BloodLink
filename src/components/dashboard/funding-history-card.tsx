"use client";

import Link from "next/link";
import { CalendarDays, HandCoins, Receipt } from "lucide-react";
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
    <Card className="border-gray-200/80 shadow-sm">
      <CardHeader className="flex flex-col gap-3 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base font-semibold text-gray-900">
            {title}
          </CardTitle>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>

        <div className="flex w-fit items-center gap-2">
          <Link
            href="/dashboard/payments"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900"
          >
            <Receipt className="h-4 w-4" />
            Payments
          </Link>

          <Link
            href="/dashboard/funding"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3 text-sm font-medium text-white transition hover:bg-red-700"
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
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700"
              >
                <HandCoins className="h-4 w-4" />
                Give Fund
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-gray-100">
            {recent.map((funding) => (
              <li
                key={funding._id}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100">
                    <HandCoins className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {formatCurrency(funding.amount, funding.currency)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                      <CalendarDays className="h-3.5 w-3.5 text-gray-400" />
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
