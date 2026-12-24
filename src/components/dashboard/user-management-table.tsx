"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { MoreHorizontal, Shield, ShieldCheck, UserX, UserCheck, Filter, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { TableLoadingState } from "@/components/dashboard/loading-state";
import type { DashboardUser } from "@/lib/types";
import { getInternalUsers, updateInternalUser } from "@/services/users.service";

type StatusFilter = "all" | "active" | "blocked";

interface ActionState {
  user: DashboardUser;
  action: "block" | "unblock" | "make_volunteer" | "make_admin";
}

function actionCopy(action: ActionState["action"], name: string) {
  switch (action) {
    case "block":
      return { title: "Block this user?", description: `This will block ${name}. They will not be able to create donation requests or use protected actions.`, confirm: "Block User", destructive: true };
    case "unblock":
      return { title: "Unblock this user?", description: `This will restore ${name}'s account to active status.`, confirm: "Unblock User", destructive: false };
    case "make_volunteer":
      return { title: "Make this user a volunteer?", description: `${name} will be able to view all donation requests and update donation statuses.`, confirm: "Make Volunteer", destructive: false };
    case "make_admin":
      return { title: "Make this user an admin?", description: `${name} will receive full administrative access, including user management.`, confirm: "Make Admin", destructive: false };
  }
}

export function UserManagementTable({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<DashboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [actionState, setActionState] = useState<ActionState | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  async function load() {
    try {
      setLoading(true);
      setError(null);
      const res = await getInternalUsers();
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load users");
      setUsers(json.users ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesStatus = statusFilter === "all" ? true : u.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [users, statusFilter, query]);

  const handleAction = async () => {
    if (!actionState) return;
    try {
      setActionLoading(true);
      const payload =
        actionState.action === "block" ? { status: "blocked" }
        : actionState.action === "unblock" ? { status: "active" }
        : actionState.action === "make_volunteer" ? { role: "volunteer" }
        : { role: "admin" };

      const res = await updateInternalUser(actionState.user.id, payload);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update user");
      toast.success("User updated successfully");
      setActionState(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update user");
    } finally {
      setActionLoading(false);
    }
  };

  const copy = actionState ? actionCopy(actionState.action, actionState.user.name) : null;

  return (
    <Card className="border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
      <CardHeader className="border-b border-border/80">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <CardTitle className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">User Management</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Manage user roles and account status across BloodLink.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or email"
                className="pl-9"
              />
            </div>
            <div className="w-full sm:w-44">
              <Select value={statusFilter} onValueChange={(v) => { if (v) setStatusFilter(v as StatusFilter); }}>
                <SelectTrigger className="w-full">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Filter status" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <TableLoadingState rows={6} cols={5} />
        ) : error ? (
          <div className="p-6">
            <EmptyState title="Could not load users" description={error} action={<Button onClick={load}>Try Again</Button>} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No users found"
              description={query || statusFilter !== "all" ? "No users match your current filters." : "Users will appear here once they register."}
              action={query || statusFilter !== "all" ? <Button variant="outline" onClick={() => { setQuery(""); setStatusFilter("all"); }}>Clear Filters</Button> : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-border/80 bg-muted/60 text-left">
                  <th className="px-5 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase sm:px-6">User</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase sm:px-6">Email</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase sm:px-6">Role</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase sm:px-6">Status</th>
                  <th className="px-5 py-3.5 text-right text-[11px] font-bold tracking-wide text-muted-foreground uppercase sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {filtered.map((u) => {
                  const initial = u.name?.trim().charAt(0).toUpperCase() || "U";
                  const isSelf = u.id === currentUserId;
                  return (
                    <tr key={u.id} className="transition-colors hover:bg-red-50/30 dark:hover:bg-red-950/10">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border border-border">
                            <AvatarImage src={u.image ?? undefined} alt={u.name} />
                            <AvatarFallback className="bg-[#FEE2E2] text-sm font-bold text-[#B91C1C] dark:bg-red-950/45 dark:text-red-300">{initial}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-bold text-zinc-900 dark:text-white">{u.name}</p>
                            <p className="text-xs text-muted-foreground">{isSelf ? "Your account" : u.bloodGroup ? `Blood group: ${u.bloodGroup}` : "BloodLink member"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-zinc-600 sm:px-6 dark:text-zinc-300">{u.email}</td>
                      <td className="px-5 py-4 sm:px-6">
                        <span className="inline-flex rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-zinc-700 capitalize ring-1 ring-border ring-inset dark:text-zinc-200">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-4 sm:px-6"><StatusBadge status={u.status} /></td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="outline" size="icon" className="h-9 w-9 rounded-xl" aria-label={`Actions for ${u.name}`} />}>
                            <MoreHorizontal className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>Manage User</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {u.status !== "blocked" ? (
                              <DropdownMenuItem
                                onClick={() => setActionState({ user: u, action: "block" })}
                                disabled={isSelf}
                                className="text-red-600 focus:text-red-700"
                              >
                                <UserX className="mr-2 h-4 w-4" />
                                Block User
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => setActionState({ user: u, action: "unblock" })}>
                                <UserCheck className="mr-2 h-4 w-4" />
                                Unblock User
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => setActionState({ user: u, action: "make_volunteer" })}
                              disabled={u.role === "volunteer" || isSelf}
                            >
                              <Shield className="mr-2 h-4 w-4" />
                              Make Volunteer
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setActionState({ user: u, action: "make_admin" })}
                              disabled={u.role === "admin" || isSelf}
                            >
                              <ShieldCheck className="mr-2 h-4 w-4" />
                              Make Admin
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={!!actionState}
        onOpenChange={(open) => !open && setActionState(null)}
        title={copy?.title ?? "Confirm action"}
        description={copy?.description ?? "Are you sure you want to continue?"}
        confirmLabel={copy?.confirm ?? "Confirm"}
        destructive={copy?.destructive}
        loading={actionLoading}
        onConfirm={handleAction}
      />
    </Card>
  );
}

