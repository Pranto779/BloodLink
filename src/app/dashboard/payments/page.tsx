"use client";

import { useCallback, useEffect, useState } from "react";
import { BadgeDollarSign, HandCoins, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatCard } from "@/components/dashboard/stat-card";
import { CheckoutButton } from "@/components/payment/checkout-button";
import { PaymentTable } from "@/components/payment/payment-table";
import { getPayments } from "@/services/payments.service";
import type { PaymentRecord } from "@/types/payment";

const PRESET_AMOUNTS = [100, 500, 1000, 2000];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await getPayments();
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load payments");
      setPayments(json.payments ?? []);
      setTotal(Number(json.total) || 0);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getPayments()
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Failed to load payments");
        }
        return json as {
          payments?: PaymentRecord[];
          total?: number;
        };
      })
      .then((json) => {
        if (!active) return;
        setPayments(json.payments ?? []);
        setTotal(Number(json.total) || 0);
        setError(null);
      })
      .catch((e) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : "Failed to load payments");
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

  const paidCount = payments.filter((p) => p.paymentStatus === "paid").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Paid"
          value={formatCurrency(total)}
          icon={HandCoins}
          description="Completed Stripe contributions"
          iconClassName="bg-emerald-50 text-emerald-600 ring-emerald-100"
        />
        <StatCard
          title="Completed Payments"
          value={paidCount}
          icon={Receipt}
          description="Successful transactions"
        />
        <Card className="border-gray-200/80 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-gray-900">
              Make a Payment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="payment-amount" className="text-gray-700">
                Amount (BDT)
              </Label>
              <div className="relative">
                <BadgeDollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="payment-amount"
                  type="number"
                  min="60"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className={`rounded-lg border px-2 py-1.5 text-sm font-medium transition-colors ${
                    amount === String(preset)
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  ৳{preset}
                </button>
              ))}
            </div>

            <CheckoutButton
              amount={Number(amount)}
              label="Continue to Stripe"
              disabled={!amount || Number(amount) <= 0}
              className="w-full bg-red-600 hover:bg-red-700"
            />
          </CardContent>
        </Card>
      </div>

      <PaymentTable
        payments={payments}
        loading={loading}
        error={error}
        onRetry={handleRetry}
      />
    </div>
  );
}
