import { useCallback, useEffect, useState } from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Input, Modal, Pagination } from "@/components/ui";
import {
  deleteSubscriptionManage,
  listSubscriptionsManage,
  updateSubscriptionManage,
  type SubscriptionDto,
  type SubscriptionStatus,
} from "@/services/subscriptionService";
import { cn } from "@/utils/cn";

const PAGE_SIZE = 20;
const STATUS_OPTIONS: SubscriptionStatus[] = ["active", "unsubscribed"];

function fmtDate(v?: string) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

export function Subscriptions() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<SubscriptionDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SubscriptionStatus | "">("");

  const [editTarget, setEditTarget] = useState<SubscriptionDto | null>(null);
  const [editEmail, setEditEmail] = useState("");
  const [editStatus, setEditStatus] = useState<SubscriptionStatus>("active");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SubscriptionDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listSubscriptionsManage({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });
      setItems(res.subscriptions);
      setTotalPages(res.pagination.totalPages);
      setTotalRecords(res.pagination.totalRecords);
    } catch {
      toast.error("Failed to load subscriptions.");
      setItems([]);
      setTotalPages(1);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const onEditOpen = (item: SubscriptionDto) => {
    setEditTarget(item);
    setEditEmail(item.email);
    setEditStatus(item.status);
  };

  const onEditSave = async () => {
    if (!editTarget?._id) return;
    setSaving(true);
    try {
      await updateSubscriptionManage(editTarget._id, {
        email: editEmail.trim(),
        status: editStatus,
      });
      toast.success("Subscription updated.");
      setEditTarget(null);
      await load();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Failed to update subscription.");
    } finally {
      setSaving(false);
    }
  };

  const onDeleteConfirm = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await deleteSubscriptionManage(deleteTarget._id);
      toast.success("Subscription deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Failed to delete subscription.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Subscribers</h1>
        <p className="mt-1 text-sm text-slate-600">Manage newsletter subscribers ({totalRecords} total).</p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
        <form onSubmit={onSearchSubmit} className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md">
          <label htmlFor="subscription-search" className="text-xs font-medium text-slate-600">
            Search
          </label>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="subscription-search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by email"
              className="pl-9"
            />
          </div>
        </form>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:min-w-[200px]">
          <label htmlFor="subscription-status" className="text-xs font-medium text-slate-600">
            Status
          </label>
          <select
            id="subscription-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as SubscriptionStatus | "")}
            className="h-11 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">All</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-[760px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90">
              <th className="px-3 py-3 font-semibold text-slate-700">Email</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Source</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Status</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Created</th>
              <th className="px-3 py-3 text-right font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  No subscriptions found.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/80">
                  <td className="px-3 py-3 text-slate-900">{item.email}</td>
                  <td className="px-3 py-3 text-slate-700">{item.source || "—"}</td>
                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                        item.status === "active"
                          ? "bg-agro-100 text-agro-800"
                          : "bg-slate-200 text-slate-700",
                      )}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{fmtDate(item.createdAt)}</td>
                  <td className="px-3 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEditOpen(item)}
                        className="inline-flex rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                        aria-label={`Edit ${item.email}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex rounded-lg p-2 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${item.email}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-500">
            Page {page} of {totalPages} · {PAGE_SIZE} per page
          </p>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => {
          if (!saving) setEditTarget(null);
        }}
        title="Edit subscriber"
        size="sm"
        footer={
          <>
            <Button type="button" variant="secondary" disabled={saving} onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="button" disabled={saving} onClick={() => void onEditSave()}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="edit-subscription-email" className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>
            <Input
              id="edit-subscription-email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              placeholder="subscriber@example.com"
            />
          </div>
          <div>
            <label htmlFor="edit-subscription-status" className="mb-1 block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id="edit-subscription-status"
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as SubscriptionStatus)}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete subscriber?"
        size="sm"
        footer={
          <>
            <Button type="button" variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={deleting}
              onClick={() => void onDeleteConfirm()}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Delete subscription for <strong>{deleteTarget?.email}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
