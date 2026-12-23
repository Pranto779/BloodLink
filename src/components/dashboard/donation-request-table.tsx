"use client";

import {
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  MapPin,
  CalendarDays,
  Clock,
  UserRound,
  Building2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { DonationRequest } from "@/lib/types";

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
    <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-sm">
          {/* Table Header */}
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/80 text-left">
              <th className="sticky top-0 px-4 py-3.5 font-semibold text-gray-600">
                Recipient
              </th>

              {showRequester && (
                <th className="sticky top-0 px-4 py-3.5 font-semibold text-gray-600">
                  Requester
                </th>
              )}

              <th className="sticky top-0 px-4 py-3.5 font-semibold text-gray-600">
                Location
              </th>

              <th className="sticky top-0 px-4 py-3.5 font-semibold text-gray-600">
                Date
              </th>

              <th className="sticky top-0 px-4 py-3.5 font-semibold text-gray-600">
                Time
              </th>

              <th className="sticky top-0 px-4 py-3.5 font-semibold text-gray-600">
                Blood Group
              </th>

              <th className="sticky top-0 px-4 py-3.5 font-semibold text-gray-600">
                Status
              </th>

              <th className="sticky top-0 px-4 py-3.5 font-semibold text-gray-600">
                Donor Information
              </th>

              <th className="sticky top-0 px-4 py-3.5 text-right font-semibold text-gray-600">
                Actions
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-gray-100">
            {requests.map((req) => (
              <tr
                key={req._id}
                className="group transition-colors duration-150 hover:bg-red-50/30"
              >
                {/* Recipient */}
                <td className="px-4 py-3.5">
                  <div className="flex min-w-[150px] items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                      <UserRound className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-800">
                        {req.recipientName || "—"}
                      </p>

                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-gray-400">
                        <Building2 className="h-3 w-3 shrink-0" />
                        {req.hospitalName || "Hospital not provided"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Requester */}
                {showRequester && (
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-gray-800">
                      {req.requesterName || "—"}
                    </p>

                    <p className="mt-0.5 text-xs text-gray-400">
                      {req.requesterEmail || "—"}
                    </p>
                  </td>
                )}

                {/* Location */}
                <td className="px-4 py-3.5">
                  <div className="flex min-w-[120px] items-center gap-1.5 text-gray-600">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-red-400" />

                    <span className="truncate text-xs">
                      {[
                        req.recipientUpazila,
                        req.recipientDistrict,
                      ]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </span>
                  </div>
                </td>

                {/* Date */}
                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <CalendarDays className="h-3.5 w-3.5 text-gray-400" />

                    <span className="text-xs">
                      {formatDate(req.donationDate)}
                    </span>
                  </div>
                </td>

                {/* Time */}
                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <Clock className="h-3.5 w-3.5 text-gray-400" />

                    <span className="text-xs">
                      {req.donationTime || "—"}
                    </span>
                  </div>
                </td>

                {/* Blood Group */}
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center justify-center rounded-md bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600 ring-1 ring-inset ring-red-100">
                    {req.bloodGroup || "—"}
                  </span>
                </td>

                {/* Status */}
                <td className="px-4 py-3.5">
                  <StatusBadge status={req.status} />
                </td>

                {/* Donor Information */}
                <td className="px-4 py-3.5">
                  {req.status === "inprogress" ? (
                    <div className="min-w-[140px]">
                      <p className="font-medium text-gray-800">
                        {req.donorName || "Not assigned"}
                      </p>

                      <p className="mt-0.5 truncate text-xs text-gray-400">
                        {req.donorEmail || "—"}
                      </p>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">
                      Not assigned
                    </span>
                  )}
                </td>

                {/* Actions */}
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 rounded-lg border-gray-200 px-2.5 text-xs text-gray-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                      onClick={() => onView(req)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>

                    {canEdit && onEdit && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 rounded-lg border-gray-200 px-2.5 text-xs text-gray-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-600"
                        onClick={() => onEdit(req)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                    )}

                    {canDelete && onDelete && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 rounded-lg border-red-100 px-2.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => onDelete(req)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    )}

                    {canUpdateStatus &&
                      req.status === "inprogress" &&
                      onMarkDone && (
                        <Button
                          size="sm"
                          className="h-8 gap-1.5 rounded-lg bg-emerald-600 px-2.5 text-xs text-white hover:bg-emerald-700"
                          onClick={() => onMarkDone(req)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Done
                        </Button>
                      )}

                    {canUpdateStatus &&
                      req.status === "inprogress" &&
                      onMarkCanceled && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 gap-1.5 rounded-lg border-amber-200 px-2.5 text-xs text-amber-700 hover:bg-amber-50"
                          onClick={() => onMarkCanceled(req)}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      )}
                  </div>
                </td>
              </tr>
            ))}

            {/* Empty State */}
            {requests.length === 0 && (
              <tr>
                <td
                  colSpan={showRequester ? 9 : 8}
                  className="px-4 py-12 text-center"
                >
                  <div className="flex flex-col items-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-50">
                      <Eye className="h-5 w-5 text-gray-400" />
                    </div>

                    <p className="font-semibold text-gray-700">
                      No donation requests found
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Donation requests will appear here.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}