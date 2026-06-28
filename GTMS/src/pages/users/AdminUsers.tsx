import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { toast } from "react-toastify";
import { Input } from "@/components/ui/Input";
import { Button, Pagination } from "@/components/ui";
import { Modal } from "@/components/ui/Modal";
import {
  deleteUser,
  hasPermission,
  listAuthUsers,
  updateUserByAdmin,
  type AuthUserListItem,
} from "@/services/authService";
import { ALL_USER_ROLES, PERMISSIONS, ROLE_LABELS, type UserRole } from "@/constants/roles";
import { UserFormModal, type UserFormMode } from "@/pages/users/UserFormModal";
import { FarmStaffManageModal } from "@/pages/staff/FarmStaffManageModal";
import { cn } from "@/utils/cn";

const PAGE_SIZE = 20;

function formatDateOnly(iso?: string) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

function roleBadgeClass(role: string | undefined) {
  const r = String(role ?? "").toLowerCase();
  if (r === "admin") return "bg-violet-100 text-violet-800 ring-violet-200";
  if (r === "farm_owner") return "bg-brand-100 text-brand-800 ring-brand-200";
  if (r === "farm_staff") return "bg-gold-100 text-gold-800 ring-gold-200";
  if (r === "customer") return "bg-teal-100 text-teal-800 ring-teal-200";
  return "bg-slate-100 text-slate-700 ring-slate-200";
}

function getStoredAuthUserId(): string | null {
  try {
    const raw = localStorage.getItem("authUser");
    if (!raw) return null;
    const u = JSON.parse(raw) as { _id?: string };
    return typeof u._id === "string" ? u._id : null;
  } catch {
    return null;
  }
}

function planNameForUser(u: AuthUserListItem): string {
  if (u.activeRoleName !== "farm_owner") return "—";
  const p = u.farmProfile?.subscriptionPlanId;
  if (p && typeof p === "object" && "name" in p) return p.name;
  return "—";
}

function amountForUser(u: AuthUserListItem): string {
  if (u.activeRoleName !== "farm_owner") return "—";
  const amount = u.farmProfile?.yearlyFee?.amountInr;
  if (amount == null || Number.isNaN(Number(amount))) return "—";
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function expiryDateForUser(u: AuthUserListItem): string {
  if (u.activeRoleName !== "farm_owner") return "—";
  return formatDateOnly(u.farmProfile?.yearlyFee?.dueDate);
}

export function AdminUsers() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<AuthUserListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserRole | "">("");

  const [deleteTarget, setDeleteTarget] = useState<AuthUserListItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [formMode, setFormMode] = useState<UserFormMode>("edit");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AuthUserListItem | null>(null);
  const [staffFarmOwner, setStaffFarmOwner] = useState<AuthUserListItem | null>(null);

  const canManageFarms = hasPermission(PERMISSIONS.FARMS_MANAGE);

  const currentUserId = useMemo(() => getStoredAuthUserId(), []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listAuthUsers({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        role: role || undefined,
      });
      setUsers(res.users);
      setTotalPages(res.pagination.totalPages);
      setTotalRecords(res.pagination.totalRecords);
    } catch {
      toast.error("Failed to load users.");
      setUsers([]);
      setTotalPages(1);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, role]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, role]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    const onlyRowOnPage = users.length === 1;
    setDeleting(true);
    try {
      await deleteUser(deleteTarget._id);
      toast.success("User deleted.");
      setDeleteTarget(null);
      if (onlyRowOnPage && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        await load();
      }
    } catch {
      toast.error("Could not delete user.");
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleActive = async (u: AuthUserListItem) => {
    setTogglingId(u._id);
    try {
      await updateUserByAdmin(u._id, { isActive: u.isActive === false });
      toast.success("User status updated.");
      await load();
    } catch {
      toast.error("Could not update user status.");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Users</h1>
          <p className="mt-1 text-sm text-slate-600">
            Customers and panel users registered on the site ({totalRecords} total
            {search || role ? " (filtered)" : ""}).
          </p>
        </div>
        {canManageFarms && (
          <Button
            type="button"
            className="shrink-0"
            onClick={() => {
              setFormMode("create-farm");
              setEditTarget(null);
              setFormOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Register farm
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md">
          <label htmlFor="user-search" className="text-xs font-medium text-slate-600">
            Search
          </label>
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <Input
              id="user-search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Name or email"
              className="min-w-0 pl-9"
              autoComplete="off"
            />
          </div>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto">
          <label htmlFor="user-role" className="text-xs font-medium text-slate-600">
            Role
          </label>
          <select
            id="user-role"
            value={role}
            onChange={(e) =>
              setRole(e.target.value as UserRole | "")
            }
            className="h-11 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 sm:min-w-[160px]"
          >
            <option value="">All roles</option>
            {ALL_USER_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-[1200px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90">
              <th className="w-14 px-3 py-3 font-semibold text-slate-700">S.No</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Name</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Email</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Role</th>
              <th className="hidden px-4 py-3 font-semibold text-slate-700 md:table-cell">Farm</th>
              <th className="hidden px-4 py-3 font-semibold text-slate-700 lg:table-cell">Plan</th>
              <th className="hidden px-4 py-3 font-semibold text-slate-700 lg:table-cell">Amount</th>
              <th className="hidden px-4 py-3 font-semibold text-slate-700 lg:table-cell">Expiry date</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Active</th>
              <th className="hidden px-4 py-3 font-semibold text-slate-700 sm:table-cell">Joined</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={11} className="px-4 py-10 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-4 py-10 text-center text-slate-500">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u, idx) => {
                const isSelf = Boolean(currentUserId && u._id === currentUserId);
                return (
                <tr
                  key={u._id}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50/80"
                >
                  <td className="px-3 py-3 text-slate-600 tabular-nums">
                    {(page - 1) * PAGE_SIZE + idx + 1}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name ?? "—"}</td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-slate-700">
                    {u.email ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset",
                        roleBadgeClass(u.activeRoleName),
                      )}
                    >
                      {ROLE_LABELS[u.activeRoleName as UserRole] ?? u.activeRoleName ?? "—"}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 lg:table-cell">
                    {u.activeRoleName === "farm_owner" ? (
                      <div>
                        <div className="font-medium text-slate-800">
                          {u.farmProfile?.farmName ?? "—"}
                        </div>
                        {u.farmProfile?.approvalStatus && (
                          <span
                            className={cn(
                              "mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                              u.farmProfile.approvalStatus === "approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : u.farmProfile.approvalStatus === "rejected"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-amber-100 text-amber-800",
                            )}
                          >
                            {u.farmProfile.approvalStatus}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-slate-700 lg:table-cell">
                    {planNameForUser(u)}
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3 font-medium text-slate-800 lg:table-cell">
                    {amountForUser(u)}
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-slate-600 lg:table-cell">
                    {expiryDateForUser(u)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={u.isActive !== false}
                      aria-busy={togglingId === u._id}
                      aria-label={`Toggle account status (${u.name ?? u.email ?? "user"})`}
                      title={
                        isSelf
                          ? "You cannot change your own account status"
                          : "Toggle account status"
                      }
                      disabled={isSelf || togglingId === u._id}
                      onClick={() => void handleToggleActive(u)}
                      className={cn(
                        "inline-flex shrink-0 items-center justify-center rounded-full p-0.5 transition",
                        "focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/50 focus-visible:ring-offset-2",
                        isSelf || togglingId === u._id
                          ? "cursor-not-allowed opacity-55"
                          : "cursor-pointer hover:opacity-95 active:scale-[0.98]",
                      )}
                    >
                      <span
                        className={cn(
                          "relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors duration-200",
                          u.isActive === false ? "bg-slate-300" : "bg-agro-500 shadow-inner",
                          togglingId === u._id && "opacity-70",
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-md ring-1 ring-black/5 transition-transform duration-200 ease-out",
                            u.isActive === false ? "translate-x-0" : "translate-x-5",
                          )}
                          aria-hidden
                        />
                      </span>
                    </button>
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-slate-600 sm:table-cell">
                    {formatDateOnly(u.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      {canManageFarms &&
                        u.activeRoleName === "farm_owner" &&
                        u.farmProfile?.approvalStatus === "approved" && (
                          <button
                            type="button"
                            onClick={() => setStaffFarmOwner(u)}
                            title="Manage staff"
                            className="inline-flex items-center justify-center rounded-lg p-2 text-gold-800 transition hover:bg-gold-50 focus:outline-none focus:ring-2 focus:ring-gold-500/30"
                            aria-label={`Manage staff for ${u.farmProfile?.farmName ?? u.name}`}
                          >
                            <Users className="h-4 w-4" aria-hidden />
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={() => {
                          setFormMode("edit");
                          setEditTarget(u);
                          setFormOpen(true);
                        }}
                        title="Edit user"
                        className="inline-flex items-center justify-center rounded-lg p-2 text-brand-700 transition hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                        aria-label={`Edit ${u.name ?? u.email}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(u)}
                        disabled={isSelf}
                        title={isSelf ? "You cannot delete your own account" : "Delete user"}
                        className={cn(
                          "inline-flex items-center justify-center rounded-lg p-2 text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500/30 disabled:cursor-not-allowed disabled:opacity-40",
                        )}
                        aria-label={isSelf ? "Cannot delete your own account" : `Delete ${u.name ?? u.email}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-500">
            Page {page} of {totalPages} · {PAGE_SIZE} per page
          </p>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      {!loading && totalPages <= 1 && totalRecords > 0 && (
        <p className="text-center text-xs text-slate-500">
          Showing all {totalRecords} user{totalRecords === 1 ? "" : "s"}.
        </p>
      )}

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete user?"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={deleting}
              onClick={() => void handleConfirmDelete()}
              className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/30"
            >
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          This will permanently remove{" "}
          <strong className="text-slate-900">{deleteTarget?.name ?? "this user"}</strong>
          {deleteTarget?.email ? (
            <>
              {" "}
              (<span className="break-all">{deleteTarget.email}</span>)
            </>
          ) : null}{" "}
          from the system. This cannot be undone.
        </p>
      </Modal>

      <UserFormModal
        isOpen={formOpen}
        mode={formMode}
        user={editTarget}
        onClose={() => setFormOpen(false)}
        onSaved={() => void load()}
      />

      <FarmStaffManageModal
        farmOwner={staffFarmOwner}
        onClose={() => setStaffFarmOwner(null)}
      />
    </div>
  );
}
