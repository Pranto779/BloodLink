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
  paymentStatus: "paid" | "pending" | "failed" | "canceled";
  createdAt: string;
}

export type DashboardRole = "donor" | "volunteer" | "admin";

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: DashboardRole;
  status: "active" | "blocked";
  bloodGroup?: string | null;
  district?: string | null;
  upazila?: string | null;
  createdAt?: string;
}

export interface DashboardStats {
  totalUsers?: number;
  activeUsers?: number;
  blockedUsers?: number;
  totalDonors?: number;
  totalVolunteers?: number;
  totalAdmins?: number;
  totalFunding?: number;
  totalContributions?: number;
  totalRequests: number;
  pending: number;
  inprogress: number;
  done: number;
  canceled: number;
}

export interface DashboardRecentRequest {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  donationDate: string;
  donationTime: string;
  bloodGroup: string;
  status: DonationStatus;
  requesterName?: string;
  requesterEmail?: string;
  donorName?: string | null;
  donorEmail?: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export type DashboardActivityType =
  | "request_created"
  | "request_status"
  | "user_joined"
  | "funding_received";

export interface DashboardActivity {
  id: string;
  type: DashboardActivityType;
  title: string;
  description: string;
  timestamp: string;
  status?: DonationStatus;
}

export interface DashboardStatsResponse {
  role: DashboardRole;
  stats: DashboardStats;
  recentRequests: DashboardRecentRequest[];
  recentUsers: DashboardUser[];
  recentFundings?: FundingRecord[];
  activities: DashboardActivity[];
}
