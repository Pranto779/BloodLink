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

      {/* Single Red Funding Card */}
      <Card className="overflow-hidden border-0 bg-red-600 text-white shadow-md">
        <CardContent className="p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

            {/* Funding Statistics */}
            <div className="grid flex-1 grid-cols-2 gap-6">

              {/* Total Funding */}
              <div>
                <div className="flex items-center gap-2 text-red-100">
                  <HandCoins className="h-5 w-5" />

                  <p className="text-sm font-medium">
                    Total Funding
                  </p>
                </div>

                <p className="mt-2 text-2xl font-bold">
                  {formatCurrency(total)}
                </p>

                <p className="mt-1 text-xs text-red-100">
                  Total completed contributions
                </p>
              </div>

              {/* Contributors */}
              <div>
                <div className="flex items-center gap-2 text-red-100">
                  <HeartHandshake className="h-5 w-5" />

                  <p className="text-sm font-medium">
                    Contributors
                  </p>
                </div>

                <p className="mt-2 text-2xl font-bold">
                  {paidContributors}
                </p>

                <p className="mt-1 text-xs text-red-100">
                  Completed contributions
                </p>
              </div>

            </div>

            {/* Give Fund Button */}
            <div className="flex flex-col gap-2 sm:items-end">
              <p className="text-sm text-red-100">
                Support BloodLink
              </p>

              <Button
                onClick={() => setOpen(true)}
                className="bg-white text-red-600 hover:bg-red-50"
              >
                <Plus className="mr-2 h-4 w-4" />
                Give Fund
              </Button>
            </div>

          </div>
        </CardContent>
      </Card>

      {/* Contributors Table */}
      <Card className="border-gray-200/80 shadow-sm">

        <CardHeader className="flex flex-col gap-3 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <CardTitle className="text-base font-semibold text-gray-900">
              Contributors
            </CardTitle>

            <p className="mt-1 text-sm text-gray-500">
              Contributor funding records and dates.
            </p>
          </div>

          <Button
            onClick={() => setOpen(true)}
            className="bg-red-600 hover:bg-red-700"
          >
            <HandCoins className="mr-2 h-4 w-4" />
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
                  <Button
                    onClick={handleRetry}
                    className="bg-red-600 hover:bg-red-700"
                  >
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
                  <Button
                    onClick={() => setOpen(true)}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <HandCoins className="mr-2 h-4 w-4" />
                    Give Fund
                  </Button>
                }
                icon={<HandCoins className="h-7 w-7" />}
              />
            </div>

          ) : (

            <>
              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">

                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/70">

                      {/* Left */}
                      <th className="px-6 py-3.5 text-left font-semibold text-gray-600">
                        Contributor
                      </th>

                      {/* Middle */}
                      <th className="px-6 py-3.5 text-center font-semibold text-gray-600">
                        Funding
                      </th>

                      {/* Right */}
                      <th className="px-6 py-3.5 text-right font-semibold text-gray-600">
                        Funding Date
                      </th>

                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">

                    {paginatedFundings.map((f) => (
                      <tr
                        key={f._id}
                        className="hover:bg-gray-50/50"
                      >

                        {/* Contributor - Left */}
                        <td className="px-6 py-4 text-left">
                          <p className="font-medium text-gray-900">
                            {f.donorName || "Anonymous Contributor"}
                          </p>

                          <p className="mt-0.5 text-xs text-gray-500">
                            {f.donorEmail || "—"}
                          </p>
                        </td>

                        {/* Funding - Middle */}
                        <td className="px-6 py-4 text-center font-semibold text-gray-900">
                          {formatCurrency(f.amount)}
                        </td>

                        {/* Funding Date - Right */}
                        <td className="px-6 py-4 text-right text-gray-600">
                          <div className="flex items-center justify-end gap-2">
                            <CalendarDays className="h-4 w-4 shrink-0 text-gray-400" />

                            {formatDate(f.createdAt)}
                          </div>
                        </td>

                      </tr>
                    ))}

                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

                <p className="text-sm text-gray-500">
                  Showing{" "}

                  <span className="font-medium text-gray-700">
                    {startIndex + 1}
                  </span>

                  –

                  <span className="font-medium text-gray-700">
                    {Math.min(
                      startIndex + PAGE_SIZE,
                      fundings.length
                    )}
                  </span>

                  {" "}of{" "}

                  <span className="font-medium text-gray-700">
                    {fundings.length}
                  </span>

                  {" "}contributors
                </p>

                <div className="flex items-center gap-2">

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setPage((p) => Math.max(1, p - 1))
                    }
                    disabled={currentPage <= 1}
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Previous
                  </Button>

                  <span className="px-2 text-sm text-gray-600">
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
                  >
                    Next
                    <ChevronRight className="ml-1 h-4 w-4" />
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

            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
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
                <BadgeDollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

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
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                Quick select
              </p>

              <div className="grid grid-cols-4 gap-2">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      amount === String(preset)
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    ৳{preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Summary */}
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                  Payment method
                </span>

                <span className="flex items-center gap-2 font-medium text-gray-900">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  Secure Stripe Checkout
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3">
                <span className="text-sm font-medium text-gray-700">
                  Total
                </span>

                <span className="text-lg font-bold text-gray-900">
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
              className="bg-red-600 hover:bg-red-700"
            />

          </DialogFooter>

        </DialogContent>
      </Dialog>

    </div>
  );
}