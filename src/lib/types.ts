export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export interface DonationRequest {
  _id: string;
  requesterName: string;
  requesterEmail: string;
  requesterId: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationStatus;
  donorName?: string | null;
  donorEmail?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FundingRecord {
  _id: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  paymentStatus: "paid" | "pending" | "failed";
  createdAt: string;
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "donor" | "volunteer" | "admin";
  status: "active" | "blocked";
  bloodGroup?: string | null;
  district?: string | null;
  upazila?: string | null;
  createdAt?: string;
}
