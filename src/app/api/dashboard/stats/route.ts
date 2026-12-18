import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-session";
import { db } from "@/lib/mongodb";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const requestsCol = db.collection("donationRequests");
  const fundingsCol = db.collection("fundings");
  const usersCol = db.collection("user");

  if (user.role === "admin" || user.role === "volunteer") {
    const [totalUsers, totalRequests, fundings, pending, inprogress, done, canceled, recentRequests, recentUsers] =
      await Promise.all([
        usersCol.countDocuments({}),
        requestsCol.countDocuments({}),
        fundingsCol.find({}, { projection: { amount: 1 } }).toArray(),
        requestsCol.countDocuments({ status: "pending" }),
        requestsCol.countDocuments({ status: "inprogress" }),
        requestsCol.countDocuments({ status: "done" }),
        requestsCol.countDocuments({ status: "canceled" }),
        requestsCol.find({}).sort({ createdAt: -1 }).limit(5).toArray(),
        user.role === "admin"
          ? usersCol.find({}).sort({ createdAt: -1 }).limit(5).toArray()
          : Promise.resolve([]),
      ]);

    const totalFunding = fundings.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    return NextResponse.json({
      role: user.role,
      stats: {
        totalUsers,
        totalFunding,
        totalRequests,
        pending,
        inprogress,
        done,
        canceled,
      },
      recentRequests: recentRequests.map((item) => ({
        _id: String(item._id),
        recipientName: item.recipientName ?? "",
        recipientDistrict: item.recipientDistrict ?? "",
        recipientUpazila: item.recipientUpazila ?? "",
        donationDate: item.donationDate ?? "",
        donationTime: item.donationTime ?? "",
        bloodGroup: item.bloodGroup ?? "",
        status: item.status ?? "pending",
        requesterName: item.requesterName ?? "",
        createdAt: item.createdAt instanceof Date ? item.createdAt.toISOString() : (item.createdAt ?? null),
      })),
      recentUsers: recentUsers.map((u) => ({
        id: String(u._id),
        name: u.name ?? "",
        email: u.email ?? "",
        image: u.image ?? null,
        role: u.role ?? "donor",
        status: u.status ?? "active",
        createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : (u.createdAt ?? null),
      })),
    });
  }

  // Donor
  const [totalRequests, pending, done, recentRequests] = await Promise.all([
    requestsCol.countDocuments({ requesterId: user.id }),
    requestsCol.countDocuments({ requesterId: user.id, status: "pending" }),
    requestsCol.countDocuments({ requesterId: user.id, status: "done" }),
    requestsCol.find({ requesterId: user.id }).sort({ createdAt: -1 }).limit(3).toArray(),
  ]);

  return NextResponse.json({
    role: user.role,
    stats: {
      totalRequests,
      pending,
      done,
    },
    recentRequests: recentRequests.map((item) => ({
      _id: String(item._id),
      recipientName: item.recipientName ?? "",
      recipientDistrict: item.recipientDistrict ?? "",
      recipientUpazila: item.recipientUpazila ?? "",
      donationDate: item.donationDate ?? "",
      donationTime: item.donationTime ?? "",
      bloodGroup: item.bloodGroup ?? "",
      status: item.status ?? "pending",
      donorName: item.donorName ?? null,
      createdAt: item.createdAt instanceof Date ? item.createdAt.toISOString() : (item.createdAt ?? null),
    })),
    recentUsers: [],
  });
}
