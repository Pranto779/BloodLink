export type PaymentStatus = "pending" | "paid" | "failed" | "canceled";

export interface PaymentRecord {
  _id: string;
  donorId: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  stripeSessionId: string;
  paymentIntentId?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateCheckoutSessionPayload {
  amount: number;
}

export interface CreateCheckoutSessionResponse {
  url: string;
  sessionId: string;
}

export interface PaymentListResponse {
  payments: PaymentRecord[];
  total: number;
}
