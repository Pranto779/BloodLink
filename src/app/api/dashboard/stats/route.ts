import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";
import type {
  DashboardActivity,
  DashboardRecentRequest,
  DashboardUser,
  FundingRecord,
} from "@/lib/types";

type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

const statusLabels: Record<DonationStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Completed",
  canceled: "Canceled",
};

function normalizeStatus(value: unknown): DonationStatus {
  if (typeof value !== "string") return "pending";
  const normalized = value.toLowerCase().trim();
  if (normalized === "inprogress" || normalized === "in-progress" || normalized === "in_progress") {
    return "inprogress";
  }
  if (normalized === "done" || normalized === "completed") return "done";
  if (normalized === "canceled" || normalized === "cancelled") return "canceled";
  return "pending";
}

function toIso(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  const date = new Date(value as string);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function mapRequest(
  item: Record<string, unknown>,
  includeRequester: boolean,
): DashboardRecentRequest {
  return {
    _id: String(item._id),
    ...(includeRequester
      ? {
          requesterName: String(item.requesterName ?? ""),
          requesterEmail: String(item.requesterEmail ?? ""),
        }
      : {}),
    recipientName: String(item.recipientName ?? ""),
    recipientDistrict: String(item.recipientDistrict ?? ""),
    recipientUpazila: String(item.recipientUpazila ?? ""),
    hospitalName: String(item.hospitalName ?? ""),
    donationDate: String(item.donationDate ?? ""),
    donationTime: String(item.donationTime ?? ""),
    bloodGroup: String(item.bloodGroup ?? ""),
    status: normalizeStatus(item.status),
    donorName: item.donorName ? String(item.donorName) : null,
    donorEmail: item.donorEmail ? String(item.donorEmail) : null,
    createdAt: toIso(item.createdAt),
    updatedAt: toIso(item.updatedAt),
  };
}

function mapUser(item: Record<string, unknown>): DashboardUser {
  const role = String(item.role ?? "donor");

  return {
    id: String(item._id),
    name: String(item.name ?? ""),
    email: String(item.email ?? ""),
    image: item.image ? String(item.image) : null,
    role: role === "admin" || role === "volunteer" ? role : "donor",
    status: item.status === "blocked" ? "blocked" : "active",
    createdAt: toIso(item.createdAt) ?? undefined,
  };
}

function mapFunding(item: Record<string, unknown>): FundingRecord {
  const rawStatus = String(item.paymentStatus ?? "paid").toLowerCase();
  const paymentStatus: FundingRecord["paymentStatus"] =
    rawStatus === "pending" ||
    rawStatus === "failed" ||
    rawStatus === "canceled"
      ? rawStatus
      : "paid";

  return {
    _id: String(item._id),
    donorName: String(item.donorName ?? ""),
    donorEmail: String(item.donorEmail ?? ""),
    amount: Number(item.amount) || 0,
    currency: String(item.currency ?? "BDT"),
    paymentStatus,
    createdAt: toIso(item.createdAt) ?? "",
  };
}

function isPaidFunding(item: Record<string, unknown>): boolean {
  return String(item.paymentStatus ?? "paid").toLowerCase() === "paid";
}

function sortFundingNewestFirst(
  items: Record<string, unknown>[],
  limit = 10,
): FundingRecord[] {
  return items
    .map(mapFunding)
    .sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, limit);
}

function buildRequestActivities(items: Record<string, unknown>[]): DashboardActivity[] {
  const activities: DashboardActivity[] = [];

  for (const item of items) {
    const requestId = String(item._id);
    const recipient = String(item.recipientName || "a recipient");
    const bloodGroup = String(item.bloodGroup || "blood");
    const requester = String(item.requesterName || "A donor");
    const status = normalizeStatus(item.status);
    const createdAt = toIso(item.createdAt);
    const updatedAt = toIso(item.updatedAt);

    if (createdAt) {
      activities.push({
        id: `${requestId}:created`,
        type: "request_created",
        title: `New ${bloodGroup} donation request`,
        description: `${requester} requested blood for ${recipient}.`,
        timestamp: createdAt,
        status,
      });
    }

    if (status !== "pending" && updatedAt && updatedAt !== createdAt) {
      activities.push({
        id: `${requestId}:status:${status}`,
        type: "request_status",
        title: `Request ${statusLabels[status].toLowerCase()}`,
        description: `${recipient}'s ${bloodGroup} request is now ${statusLabels[status].toLowerCase()}.`,
        timestamp: updatedAt,
        status,
      });
    }
  }

  return activities;
}

function buildUserActivities(users: DashboardUser[]): DashboardActivity[] {
  return users.flatMap((user) => {
    if (!user.createdAt) return [];

    const roleTitle =
      user.role === "admin"
        ? "New administrator added"
        : user.role === "volunteer"
          ? "New volunteer joined"
          : "New donor joined";

    return [
      {
        id: `user:${user.id}`,
        type: "user_joined" as const,
        title: roleTitle,
        description: user.email
          ? `${user.name || "A new member"} (${user.email}) created an account.`
          : `${user.name || "A new member"} created an account.`,
        timestamp: user.createdAt,
      },
    ];
  });
}

function buildFundingActivities(
  items: Record<string, unknown>[],
  fallbackDonorName = "A supporter",
): DashboardActivity[] {
  const activities: DashboardActivity[] = [];

  for (const item of items) {
    const createdAt = toIso(item.createdAt);
    if (!createdAt) continue;

    const donorName = String(item.donorName || fallbackDonorName);
    const amount = Number(item.amount) || 0;

    activities.push({
      id: `funding:${String(item._id)}`,
      type: "funding_received",
      title: "Contribution received",
      description: `${donorName} contributed BDT ${amount.toLocaleString("en-BD")} to BloodLink.`,
      timestamp: createdAt,
    });
  }

  return activities;
}

function latest<T extends { timestamp?: string | null }>(items: T[], limit = 8) {
  return items
    .sort((a, b) => {
      const aTime = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const bTime = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, limit);
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const requestsCol = db.collection("createDonation");
  const fundingsCol = db.collection("fundings");
  const usersCol = db.collection("user");

  if (user.role === "admin" || user.role === "volunteer") {
    const isAdmin = user.role === "admin";
    const ownFundingFilter = {
      $or: [{ donorId: user.id }, { donorEmail: user.email }],
    };
    const fundingFilter = isAdmin ? {} : ownFundingFilter;
    const fundingProjection = {
      amount: 1,
      donorId: 1,
      donorName: 1,
      donorEmail: 1,
      currency: 1,
      paymentStatus: 1,
      createdAt: 1,
    };

    const [
      totalUsers,
      blockedUsers,
      totalDonors,
      totalVolunteers,
      totalAdmins,
      totalRequests,
      pending,
      inprogress,
      done,
      canceled,
      fundings,
      recentRequests,
      recentUsers,
    ] = await Promise.all([
      usersCol.countDocuments({}),
      usersCol.countDocuments({ status: "blocked" }),
      usersCol.countDocuments({ role: "donor" }),
      usersCol.countDocuments({ role: "volunteer" }),
      usersCol.countDocuments({ role: "admin" }),
      requestsCol.countDocuments({}),
      requestsCol.countDocuments({ status: "pending" }),
      requestsCol.countDocuments({ status: "inprogress" }),
      requestsCol.countDocuments({ status: "done" }),
      requestsCol.countDocuments({ status: "canceled" }),
      fundingsCol
        .find(fundingFilter, { projection: fundingProjection })
        .sort({ createdAt: -1 })
        .toArray(),
      requestsCol.find({}).sort({ createdAt: -1 }).limit(8).toArray(),
      isAdmin
        ? usersCol.find({}).sort({ createdAt: -1 }).limit(5).toArray()
        : Promise.resolve([]),
    ]);

    const fundingRecords = fundings as Record<string, unknown>[];
    const paidFundings = fundingRecords.filter(isPaidFunding);
    const totalFunding = paidFundings.reduce(
      (sum, item) => sum + (Number(item.amount) || 0),
      0,
    );
    const activeUsers = Math.max(totalUsers - blockedUsers, 0);
    const mappedRecentUsers = recentUsers.map((item) =>
      mapUser(item as Record<string, unknown>),
    );
    const requestActivities = buildRequestActivities(
      recentRequests as Record<string, unknown>[],
    );
    const recentActivities = isAdmin
      ? latest([
          ...requestActivities,
          ...buildUserActivities(mappedRecentUsers),
          ...buildFundingActivities(fundingRecords),
        ])
      : latest([
          ...requestActivities,
          ...buildFundingActivities(fundingRecords),
        ]);

    return NextResponse.json(
      {
        role: user.role,
        stats: {
          totalUsers,
          activeUsers,
          blockedUsers,
          totalDonors,
          totalVolunteers,
          totalAdmins,
          totalFunding,
          totalContributions: paidFundings.length,
          totalRequests,
          pending,
          inprogress,
          done,
          canceled,
        },
        recentRequests: (recentRequests as Record<string, unknown>[]).map((item) =>
          mapRequest(item, true),
        ),
        recentUsers: mappedRecentUsers,
        recentFundings: sortFundingNewestFirst(fundingRecords),
        activities: recentActivities,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  // Donor dashboard: only data belonging to the authenticated donor is queried.
  // Donation requests are created through the backend API in the
  // `createDonation` collection and linked to the donor by requester email.
  const donorRequestsCol = db.collection("createDonation");
  const donorFundingFilter = {
    $or: [{ donorId: user.id }, { donorEmail: user.email }],
  };
  const donorRequestFilter = { requesterEmail: user.email };

  const [totalRequests, pending, inprogress, done, canceled, recentRequests, fundings] =
    await Promise.all([
      donorRequestsCol.countDocuments(donorRequestFilter),
      donorRequestsCol.countDocuments({ ...donorRequestFilter, status: "pending" }),
      donorRequestsCol.countDocuments({ ...donorRequestFilter, status: "inprogress" }),
      donorRequestsCol.countDocuments({ ...donorRequestFilter, status: "done" }),
      donorRequestsCol.countDocuments({ ...donorRequestFilter, status: "canceled" }),
      donorRequestsCol.find(donorRequestFilter).sort({ createdAt: -1 }).limit(3).toArray(),
      fundingsCol
        .find(donorFundingFilter, {
          projection: {
            amount: 1,
            donorId: 1,
            donorName: 1,
            donorEmail: 1,
            currency: 1,
            paymentStatus: 1,
            createdAt: 1,
          },
        })
        .sort({ createdAt: -1 })
        .toArray(),
    ]);

  const fundingRecords = fundings as Record<string, unknown>[];
  const paidFundings = fundingRecords.filter(isPaidFunding);
  const totalFunding = paidFundings.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  );
  const recentActivities = latest([
    ...buildRequestActivities(recentRequests as Record<string, unknown>[]),
    ...buildFundingActivities(fundingRecords),
  ]);

  return NextResponse.json(
    {
      role: user.role,
      stats: {
        totalRequests,
        pending,
        inprogress,
        done,
        canceled,
        totalFunding,
        totalContributions: paidFundings.length,
      },
      recentRequests: (recentRequests as Record<string, unknown>[]).map((item) =>
        mapRequest(item, false),
      ),
      recentUsers: [],
      recentFundings: sortFundingNewestFirst(fundingRecords),
      activities: recentActivities,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
