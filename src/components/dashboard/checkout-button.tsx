"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createCheckoutSession } from "@/services/payments.service";
import type { CreateCheckoutSessionResponse } from "@/types/payment";

interface CheckoutButtonProps {
  amount: number;
  label?: string;
  className?: string;
  disabled?: boolean;
}

export function CheckoutButton({
  amount,
  label = "Pay with Stripe",
  className,
  disabled,
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    try {
      setLoading(true);
      const res = await createCheckoutSession({ amount });
      const json = (await res.json().catch(() => null)) as
        | (Partial<CreateCheckoutSessionResponse> & { error?: string })
        | null;

      if (!res.ok || !json?.url) {
        throw new Error(json?.error || "Failed to start checkout");
      }

      toast.success("Redirecting to secure Stripe checkout...");
      window.location.href = json.url;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to start checkout"
      );
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={handleCheckout}
      disabled={disabled || loading}
      className={className}
    >
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <CreditCard className="mr-2 h-4 w-4" />
      )}
      {loading ? "Redirecting..." : label}
    </Button>
  );
}
