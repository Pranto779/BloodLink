"use client";

import { Eye, Pencil, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { DonationRequest } from "@/lib/types";

function formatDate(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

interface DonationRequestTableProps {
  requests: DonationRequest[];
  showRequester?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canUpdateStatus?: boolean;
  onView: (request: DonationRequest) => void;
  onEdit?: (request: DonationRequest) => void;
  onDelete?: (request: DonationRequest) => void;
  onMarkDone?: (request: DonationRequest) => void;
  onMarkCanceled?: (request: DonationRequest) => void;
}

export function DonationRequestTable({
  requests,
  showRequester = false,
  canEdit = false,
  canDelete = false,
  canUpdateStatus = false,
  onView,
  onEdit,
  onDelete,
  onMarkDone,
  onMarkCanceled,
}: DonationRequestTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-50/70 text-left">
            <th className="px-5 py-3.5 font-semibold text-gray-600">Recipient</th>
            {showRequester && <th className="px-5 py-3.5 font-semibold text-gray-600">Requester</th>}
            <th className="px-5 py-3.5 font-semibold text-gray-600">Location</th>
            <th className="px-5 py-3.5 font-semibold text-gray-600">Date</th>
            <th className="px-5 py-3.5 font-semibold text-gray-600">Time</th>
            <th className="px-5 py-3.5 font-semibold text-gray-600">Blood Group</th>
            <th className="px-5 py-3.5 font-semibold text-gray-600">Status</th>
            <th className="px-5 py-3.5 font-semibold text-gray-600">Donor Information</th>
            <th className="px-5 py-3.5 font-semibold text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {requests.map((req) => (
            <tr key={req._id} className="hover:bg-gray-50/50">
              <td className="px-5 py-4">
                <p className="font-medium text-gray-900">{req.recipientName}</p>
                <p className="mt-0.5 text-xs text-gray-500">{req.hospitalName}</p>
              </td>
              {showRequester && (
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{req.requesterName}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{req.requesterEmail}</p>
                </td>
              )}
              <td className="px-5 py-4 text-gray-600">
                {[req.recipientUpazila, req.recipientDistrict].filter(Boolean).join(", ")}
              </td>
              <td className="px-5 py-4 text-gray-600">{formatDate(req.donationDate)}</td>
              <td className="px-5 py-4 text-gray-600">{req.donationTime || "—"}</td>
              <td className="px-5 py-4">
                <span className="inline-flex rounded-md bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-100">
                  {req.bloodGroup}
                </span>
              </td>
              <td className="px-5 py-4"><StatusBadge status={req.status} /></td>
              <td className="px-5 py-4 text-gray-600">
                {req.status === "inprogress" ? (
                  <div>
                    <p className="font-medium text-gray-900">{req.donorName || "Not assigned"}</p>
                    <p className="text-xs text-gray-500">{req.donorEmail || "—"}</p>
                  </div>
                ) : (
                  <span className="text-xs text-gray-400">Available when in progress</span>
                )}
              </td>
              <td className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => onView(req)}>
                    <Eye className="mr-1.5 h-3.5 w-3.5" />View
                  </Button>
                  {canEdit && onEdit && (
                    <Button variant="outline" size="sm" onClick={() => onEdit(req)}>
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />Edit
                    </Button>
                  )}
                  {canDelete && onDelete && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => onDelete(req)}
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" />Delete
                    </Button>
                  )}
                  {canUpdateStatus && req.status === "inprogress" && onMarkDone && (
                    <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => onMarkDone(req)}>
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />Done
                    </Button>
                  )}
                  {canUpdateStatus && req.status === "inprogress" && onMarkCanceled && (
                    <Button size="sm" variant="outline" className="border-amber-200 text-amber-700 hover:bg-amber-50" onClick={() => onMarkCanceled(req)}>
                      <XCircle className="mr-1.5 h-3.5 w-3.5" />Cancel
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
