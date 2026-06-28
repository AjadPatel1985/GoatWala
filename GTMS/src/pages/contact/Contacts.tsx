import { useCallback, useEffect, useState } from "react";
import { MessageSquareReply, Search, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Input, Modal, Pagination } from "@/components/ui";
import {
  deleteContactManage,
  listContactsManage,
  updateContactManage,
  type ContactDto,
  type ContactStatus,
} from "@/services/contactService";
import { cn } from "@/utils/cn";

const PAGE_SIZE = 20;

function fmtDate(v?: string) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

const STATUS_OPTIONS: ContactStatus[] = ["new", "read", "replied", "closed"];

export function Contacts() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<ContactDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ContactStatus | "">("");

  const [replyTarget, setReplyTarget] = useState<ContactDto | null>(null);
  const [replyNotes, setReplyNotes] = useState("");
  const [replying, setReplying] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ContactDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listContactsManage({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });
      setItems(res.contacts);
      setTotalPages(res.pagination.totalPages);
      setTotalRecords(res.pagination.totalRecords);
    } catch {
      toast.error("Failed to load contacts.");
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

  const onReplyOpen = (c: ContactDto) => {
    setReplyTarget(c);
    setReplyNotes(c.adminNotes ?? "");
  };

  const onReplySave = async () => {
    if (!replyTarget?._id) return;
    setReplying(true);
    try {
      const updated = await updateContactManage(replyTarget._id, {
        status: "closed",
        adminNotes: replyNotes,
      });
      toast.success("Reply saved and contact closed.");
      if (replyNotes.trim() && updated.replyEmailSent === false) {
        toast.warning(
          "Could not send email to the customer. Check SMTP settings and server logs.",
        );
      }
      setReplyTarget(null);
      await load();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Failed to update contact.");
    } finally {
      setReplying(false);
    }
  };

  const onDeleteConfirm = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await deleteContactManage(deleteTarget._id);
      toast.success("Contact deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Failed to delete contact.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Contact List</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage website contact submissions ({totalRecords} total).
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
        <form onSubmit={onSearchSubmit} className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md">
          <label htmlFor="contact-search" className="text-xs font-medium text-slate-600">
            Search
          </label>
          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="contact-search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Name, email, subject, message"
                className="pl-9"
              />
            </div>
          </div>
        </form>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:min-w-[200px]">
          <label htmlFor="contact-status" className="text-xs font-medium text-slate-600">
            Status
          </label>
          <select
            id="contact-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ContactStatus | "")}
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
        <table className="min-w-[920px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90">
              <th className="w-14 px-3 py-3 font-semibold text-slate-700">S.No</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Name</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Email</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Phone</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Subject</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Message</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Status</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Created</th>
              <th className="px-3 py-3 text-right font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                  No contacts found.
                </td>
              </tr>
            ) : (
              items.map((c, idx) => (
                <tr key={c._id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/80">
                  <td className="px-3 py-3 text-slate-600 tabular-nums">
                    {(page - 1) * PAGE_SIZE + idx + 1}
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-900">{c.name}</td>
                  <td className="px-3 py-3 text-slate-700">{c.email}</td>
                  <td className="px-3 py-3 text-slate-700">{c.phone || "—"}</td>
                  <td className="max-w-[160px] truncate px-3 py-3 text-slate-700">{c.subject || "—"}</td>
                  <td className="max-w-[260px] truncate px-3 py-3 text-slate-700">{c.message}</td>
                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                        c.status === "closed"
                          ? "bg-slate-200 text-slate-700"
                          : c.status === "replied"
                            ? "bg-agro-100 text-agro-800"
                            : c.status === "read"
                              ? "bg-gold-100 text-gold-800"
                              : "bg-sky-100 text-sky-800",
                      )}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{fmtDate(c.createdAt)}</td>
                  <td className="px-3 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onReplyOpen(c)}
                        className="inline-flex rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                        aria-label={`Reply to ${c.name}`}
                      >
                        <MessageSquareReply className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="inline-flex rounded-lg p-2 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${c.name}`}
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
        isOpen={Boolean(replyTarget)}
        onClose={() => {
          if (!replying) setReplyTarget(null);
        }}
        title={`Reply: ${replyTarget?.name ?? ""}`}
        size="lg"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={replying}
              onClick={() => setReplyTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={replying || !replyNotes.trim()}
              onClick={() => void onReplySave()}
            >
              {replying ? "Saving…" : "Save Reply"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
            <p className="font-medium text-slate-900">{replyTarget?.subject || "No subject"}</p>
            <p className="mt-1">{replyTarget?.message}</p>
          </div>

          <div>
            <p className="mb-1 text-sm font-medium text-slate-700">Status</p>
            <span className="inline-flex rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-800">
              closed
            </span>
            <p className="mt-1 text-xs text-slate-500">
              Saving will mark this contact closed and email your reply to the customer.
            </p>
          </div>

          <div>
            <label htmlFor="reply-notes" className="mb-1 block text-sm font-medium text-slate-700">
              Reply / Notes
            </label>
            <textarea
              id="reply-notes"
              value={replyNotes}
              onChange={(e) => setReplyNotes(e.target.value)}
              rows={6}
              placeholder="Write your reply or internal notes..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete contact?"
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
              onClick={() => void onDeleteConfirm()}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Delete contact from <strong>{deleteTarget?.name}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}

