"use client";

import { useEffect, useState } from "react";
import { HandCoins, Plus, HeartHandshake, CreditCard, CalendarDays, BadgeDollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { TableLoadingState } from "@/components/dashboard/loading-state";
import type { FundingRecord } from "@/lib/types";
import { getFunding } from "@/services/funding.service";
import { CheckoutButton } from "@/components/payment/checkout-button";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(amount);
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const PRESET_AMOUNTS = [100, 500, 1000, 2000];

export default function FundingClient() {
  const [fundings, setFundings] = useState<FundingRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");

  async function load() {
    try {
      const res = await getFunding();
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load funding data");
      setFundings(json.fundings ?? []);
      setTotal(Number(json.total) || 0);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load funding data");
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

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    void load();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Funding"
          value={formatCurrency(total)}
          icon={HandCoins}
          description="Total contributions received"
          iconClassName="bg-emerald-50 text-emerald-600 ring-emerald-100"
        />
        <StatCard
          title="Total Contributions"
          value={fundings.length}
          icon={HeartHandshake}
          description="Number of funding records"
        />
        <Card className="border-gray-200/80 shadow-sm">
          <CardContent className="flex h-full items-center justify-between gap-4 p-6">
            <div>
              <p className="text-sm font-medium text-gray-500">Support BloodLink</p>
              <p className="mt-2 text-sm text-gray-600">Your contribution helps keep the platform running and supports life-saving work.</p>
            </div>
            <Button onClick={() => setOpen(true)} className="shrink-0 bg-red-600 hover:bg-red-700">
              <Plus className="mr-2 h-4 w-4" />
              Give Fund
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-gray-200/80 shadow-sm">
        <CardHeader className="flex flex-col gap-3 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-gray-900">Funding History</CardTitle>
            <p className="mt-1 text-sm text-gray-500">A record of contributions made through BloodLink.</p>
          </div>
          <Button onClick={() => setOpen(true)} className="bg-red-600 hover:bg-red-700">
            <HandCoins className="mr-2 h-4 w-4" />
            Give Fund
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <TableLoadingState rows={5} cols={4} />
          ) : error ? (
            <div className="p-6">
              <EmptyState title="Could not load funding data" description={error} action={<Button onClick={handleRetry} className="bg-red-600 hover:bg-red-700">Try Again</Button>} />
            </div>
          ) : fundings.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No funding records yet"
                description="Be the first to support BloodLink. Your contribution helps save lives."
                action={<Button onClick={() => setOpen(true)} className="bg-red-600 hover:bg-red-700"><HandCoins className="mr-2 h-4 w-4" />Give Fund</Button>}
                icon={<HandCoins className="h-7 w-7" />}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/70 text-left">
                    <th className="px-6 py-3.5 font-semibold text-gray-600">Donor Name</th>
                    <th className="px-6 py-3.5 font-semibold text-gray-600">Amount</th>
                    <th className="px-6 py-3.5 font-semibold text-gray-600">Funding Date</th>
                    <th className="px-6 py-3.5 font-semibold text-gray-600">Payment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {fundings.map((f) => (
                    <tr key={f._id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{f.donorName}</p>
                        <p className="mt-0.5 text-xs text-gray-500">{f.donorEmail}</p>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900">{formatCurrency(f.amount)}</td>
                      <td className="px-6 py-4 text-gray-600">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="h-4 w-4 text-gray-400" />
                          {formatDate(f.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4"><StatusBadge status={f.paymentStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <DialogTitle className="text-center">Support BloodLink</DialogTitle>
            <DialogDescription className="text-center">
              Make a contribution to support the BloodLink platform. You will be redirected to the secure Stripe checkout.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (BDT)</Label>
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

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Quick select</p>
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

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Payment method</span>
                <span className="flex items-center gap-2 font-medium text-gray-900">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  Secure Stripe Checkout
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3">
                <span className="text-sm font-medium text-gray-700">Total</span>
                <span className="text-lg font-bold text-gray-900">
                  {amount && Number(amount) > 0 ? formatCurrency(Number(amount)) : "৳0"}
                </span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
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
