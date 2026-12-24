"use client";

import { useEffect, useState } from "react";
import {
  HandCoins,
  Plus,
  HeartHandshake,
  CreditCard,
  CalendarDays,
  BadgeDollarSign,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { EmptyState } from "@/components/dashboard/empty-state";
import { TableLoadingState } from "@/components/dashboard/loading-state";

import type { FundingRecord } from "@/lib/types";
import { getFunding } from "@/services/funding.service";
import { CheckoutButton } from "@/components/dashboard/checkout-button";

const PAGE_SIZE = 5;

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const d = new Date(value);

  if (Number.isNaN(d.getTime())) return value;

  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const PRESET_AMOUNTS = [100, 500, 1000, 2000];

export default function FundingClient() {
  const [fundings, setFundings] = useState<FundingRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [page, setPage] = useState(1);

  // Load Funding Data
  async function load() {
    try {
      const res = await getFunding();
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to load funding data");
      }

      setFundings(json.fundings ?? []);
      setTotal(Number(json.total) || 0);
      setError(null);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to load funding data"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    getFunding()
      .then(async (res) => {
        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.error || "Failed to load funding data");
        }

        return json as {
          fundings?: FundingRecord[];
          total?: number;
        };
      })
      .then((json) => {
        if (!active) return;

        setFundings(json.fundings ?? []);
        setTotal(Number(json.total) || 0);
        setError(null);
      })
      .catch((e) => {
        if (!active) return;

        setError(
          e instanceof Error ? e.message : "Failed to load funding data"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Retry
  const handleRetry = () => {
    setLoading(true);
    setError(null);
    void load();
  };

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(fundings.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const paginatedFundings = fundings.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  useEffect(() => {
    if (page > totalPages) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPage(totalPages);
    }
  }, [page, totalPages]);

  // Contributors Count
  const paidContributors = fundings.filter(
    (f) => f.paymentStatus === "paid"
  ).length;

  return (
    <div className="space-y-6">

      {/* Funding Summary Card */}
      <div className="relative overflow-hidden rounded-3xl border border-red-100 bg-gradient-to-br from-white via-white to-red-50/70 p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_22px_50px_-38px_rgba(127,29,29,0.42)] sm:p-7 dark:border-red-900/50 dark:from-card dark:via-card dark:to-red-950/20">
        <div className="brand-grid pointer-events-none absolute inset-0 opacity-50 dark:opacity-20" />
        <div className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full bg-red-200/35 blur-3xl dark:bg-red-900/20" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Funding Statistics */}
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
            {/* Total Funding */}
            <div className="rounded-2xl border border-border/80 bg-white/80 p-4 backdrop-blur-sm dark:bg-card/70">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                  <HandCoins className="h-4 w-4" />
                </div>
                <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Total Funding
                </p>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
                {formatCurrency(total)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Total completed contributions
              </p>
            </div>

            {/* Contributors */}
            <div className="rounded-2xl border border-border/80 bg-white/80 p-4 backdrop-blur-sm dark:bg-card/70">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/30 dark:text-emerald-300">
                  <HeartHandshake className="h-4 w-4" />
                </div>
                <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Contributors
                </p>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
                {paidContributors}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Completed contributions
              </p>
            </div>
          </div>

          {/* Give Fund CTA */}
          <div className="flex flex-col gap-2.5 sm:items-start lg:items-end">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Support BloodLink
            </p>
            <p className="max-w-[230px] text-sm leading-6 text-muted-foreground lg:text-right">
              Every contribution helps connect donors and save lives.
            </p>
            <Button
              onClick={() => setOpen(true)}
              className="mt-1 w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Give Fund
            </Button>
          </div>
        </div>
      </div>

      {/* Contributors Table */}
      <Card className="border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">

        <CardHeader className="flex flex-col gap-3 border-b border-border/80 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <CardTitle className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              Contributors
            </CardTitle>

            <p className="mt-1 text-sm text-muted-foreground">
              Contributor funding records and dates.
            </p>
          </div>

          <Button
            onClick={() => setOpen(true)}
          >
            <HandCoins className="h-4 w-4" />
            Give Fund
          </Button>

        </CardHeader>

        <CardContent className="p-0">

          {/* Loading */}
          {loading ? (
            <TableLoadingState rows={PAGE_SIZE} cols={3} />

          ) : error ? (

            /* Error */
            <div className="p-6">
              <EmptyState
                title="Could not load funding data"
                description={error}
                action={
                  <Button onClick={handleRetry}>
                    Try Again
                  </Button>
                }
              />
            </div>

          ) : fundings.length === 0 ? (

            /* Empty State */
            <div className="p-6">
              <EmptyState
                title="No contributors yet"
                description="Be the first to support BloodLink. Your contribution helps save lives."
                action={
                  <Button onClick={() => setOpen(true)}>
                    <HandCoins className="h-4 w-4" />
                    Give Fund
                  </Button>
                }
                icon={<HandCoins className="h-6 w-6" />}
              />
            </div>

          ) : (

            <>
              {/* Table */}
              <div className="overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[560px] text-sm">

                  <thead>
                    <tr className="border-b border-border/80 bg-muted/60">

                      {/* Left */}
                      <th className="px-5 py-3.5 text-left text-[11px] font-bold tracking-wide text-muted-foreground uppercase sm:px-6">
                        Contributor
                      </th>

                      {/* Middle */}
                      <th className="px-5 py-3.5 text-center text-[11px] font-bold tracking-wide text-muted-foreground uppercase sm:px-6">
                        Funding
                      </th>

                      {/* Right */}
                      <th className="px-5 py-3.5 text-right text-[11px] font-bold tracking-wide text-muted-foreground uppercase sm:px-6">
                        Funding Date
                      </th>

                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border/70">

                    {paginatedFundings.map((f) => (
                      <tr
                        key={f._id}
                        className="transition-colors hover:bg-red-50/30 dark:hover:bg-red-950/10"
                      >

                        {/* Contributor - Left */}
                        <td className="px-5 py-4 text-left sm:px-6">
                          <p className="font-bold text-zinc-900 dark:text-white">
                            {f.donorName || "Anonymous Contributor"}
                          </p>

                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {f.donorEmail || "—"}
                          </p>
                        </td>

                        {/* Funding - Middle */}
                        <td className="px-5 py-4 text-center font-bold text-[#DC2626] sm:px-6 dark:text-red-300">
                          {formatCurrency(f.amount)}
                        </td>

                        {/* Funding Date - Right */}
                        <td className="px-5 py-4 text-right text-zinc-600 sm:px-6 dark:text-zinc-300">
                          <div className="flex items-center justify-end gap-2">
                            <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" />

                            {formatDate(f.createdAt)}
                          </div>
                        </td>

                      </tr>
                    ))}

                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col gap-3 border-t border-border/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">

                <p className="text-xs text-muted-foreground sm:text-sm">
                  Showing{" "}

                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                    {startIndex + 1}
                  </span>

                  –

                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                    {Math.min(
                      startIndex + PAGE_SIZE,
                      fundings.length
                    )}
                  </span>

                  {" "}of{" "}

                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                    {fundings.length}
                  </span>

                  {" "}contributors
                </p>

                <div className="flex flex-wrap items-center gap-2">

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setPage((p) => Math.max(1, p - 1))
                    }
                    disabled={currentPage <= 1}
                    className="rounded-xl"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  <span className="px-2 text-xs font-medium text-muted-foreground sm:text-sm">
                    Page {currentPage} of {totalPages}
                  </span>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage >= totalPages}
                    className="rounded-xl"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>

                </div>
              </div>
            </>
          )}

        </CardContent>
      </Card>

      {/* Give Fund Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>

        <DialogContent className="sm:max-w-md">

          <DialogHeader>

            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] ring-1 ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
              <HeartHandshake className="h-6 w-6" />
            </div>

            <DialogTitle className="text-center">
              Support BloodLink
            </DialogTitle>

            <DialogDescription className="text-center">
              Make a contribution to support the BloodLink platform. You will
              be redirected to the secure Stripe checkout.
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-5">

            {/* Amount Input */}
            <div className="space-y-2">
              <Label htmlFor="amount">
                Amount (BDT)
              </Label>

              <div className="relative">
                <BadgeDollarSign className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="amount"
                  type="number"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="pl-9"
                />
              </div>
            </div>

            {/* Preset Amounts */}
            <div>
              <p className="mb-2 text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                Quick select
              </p>

              <div className="grid grid-cols-4 gap-2">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`rounded-xl border px-2 py-2.5 text-sm font-bold transition-all ${
                      amount === String(preset)
                        ? "border-[#DC2626] bg-[#FEE2E2] text-[#B91C1C] shadow-sm dark:bg-red-950/40 dark:text-red-200"
                        : "border-border bg-card text-zinc-700 hover:border-red-200 hover:bg-red-50 dark:text-zinc-200 dark:hover:bg-red-950/20"
                    }`}
                  >
                    ৳{preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Summary */}
            <div className="rounded-2xl border border-border bg-muted/40 p-4">

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">
                  Payment method
                </span>

                <span className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-white">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  Secure Stripe Checkout
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                  Total
                </span>

                <span className="text-lg font-extrabold text-[#DC2626] dark:text-red-300">
                  {amount && Number(amount) > 0
                    ? formatCurrency(Number(amount))
                    : "৳0"}
                </span>
              </div>

            </div>

          </div>

          {/* Dialog Footer */}
          <DialogFooter>

            <Button
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <CheckoutButton
              amount={Number(amount)}
              label="Confirm & Pay with Stripe"
              disabled={!amount || Number(amount) <= 0}
            />

          </DialogFooter>

        </DialogContent>
      </Dialog>

    </div>
  );
}