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
    <div className="w-full overflow-hidden rounded-2xl border border-border/90 bg-card shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
      <div className="overflow-x-auto overscroll-x-contain">
        <table className="w-full min-w-[1100px] text-sm">
          {/* Table Header */}
          <thead>
            <tr className="border-b border-border/80 bg-muted/60 text-left">
              <th className="sticky top-0 px-4 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                Recipient
              </th>

              {showRequester && (
                <th className="sticky top-0 px-4 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Requester
                </th>
              )}

              <th className="sticky top-0 px-4 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                Location
              </th>

              <th className="sticky top-0 px-4 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                Date
              </th>

              <th className="sticky top-0 px-4 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                Time
              </th>

              <th className="sticky top-0 px-4 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                Blood Group
              </th>

              <th className="sticky top-0 px-4 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                Status
              </th>

              <th className="sticky top-0 px-4 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                Donor Information
              </th>

              <th className="sticky top-0 px-4 py-3.5 text-right text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                Actions
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-border/70">
            {requests.map((req) => (
              <tr
                key={req._id}
                className="group transition-colors duration-150 hover:bg-red-50/30 dark:hover:bg-red-950/10"
              >
                {/* Recipient */}
                <td className="px-4 py-3.5">
                  <div className="flex min-w-[150px] items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                      <UserRound className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-bold text-zinc-800 dark:text-white">
                        {req.recipientName || "—"}
                      </p>

                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                        <Building2 className="h-3 w-3 shrink-0" />
                        {req.hospitalName || "Hospital not provided"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Requester */}
                {showRequester && (
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-zinc-800 dark:text-zinc-100">
                      {req.requesterName || "—"}
                    </p>

                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {req.requesterEmail || "—"}
                    </p>
                  </td>
                )}

                {/* Location */}
                <td className="px-4 py-3.5">
                  <div className="flex min-w-[120px] items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#DC2626] dark:text-red-300" />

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
                  <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                    <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />

                    <span className="text-xs">
                      {formatDate(req.donationDate)}
                    </span>
                  </div>
                </td>

                {/* Time */}
                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />

                    <span className="text-xs">
                      {req.donationTime || "—"}
                    </span>
                  </div>
                </td>

                {/* Blood Group */}
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center justify-center rounded-lg bg-[#FEE2E2] px-2.5 py-1 text-xs font-extrabold text-[#B91C1C] ring-1 ring-red-200/70 ring-inset dark:bg-red-950/45 dark:text-red-300 dark:ring-red-900/60">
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
                      <p className="font-semibold text-zinc-800 dark:text-zinc-100">
                        {req.donorName || "Not assigned"}
                      </p>

                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {req.donorEmail || "—"}
                      </p>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">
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
                      className="h-8 gap-1.5 rounded-xl border-border px-2.5 text-xs text-zinc-600 hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-red-950/25"
                      onClick={() => onView(req)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>

                    {canEdit && onEdit && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 rounded-xl border-border px-2.5 text-xs text-zinc-600 hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-red-950/25"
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
                        className="h-8 gap-1.5 rounded-xl border-red-200/80 px-2.5 text-xs text-[#DC2626] hover:bg-red-50 hover:text-[#B91C1C] dark:border-red-900/60 dark:hover:bg-red-950/25"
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
                          className="h-8 gap-1.5 rounded-xl bg-[#16A34A] px-2.5 text-xs text-white hover:bg-green-700"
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
                          className="h-8 gap-1.5 rounded-xl border-amber-200 px-2.5 text-xs text-amber-700 hover:bg-amber-50 dark:border-amber-900/60 dark:text-amber-300 dark:hover:bg-amber-950/25"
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
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                      <Eye className="h-5 w-5" />
                    </div>

                    <p className="font-bold text-zinc-800 dark:text-zinc-100">
                      No donation requests found
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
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