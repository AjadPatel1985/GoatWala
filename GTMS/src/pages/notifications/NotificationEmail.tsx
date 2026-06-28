import { useCallback, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Input, Modal, Pagination, Textarea } from "@/components/ui";
import { listAuthUsers, type AuthUserListItem } from "@/services/authService";
import { listSubscriptionsManage } from "@/services/subscriptionService";
import {
  sendNotificationEmail,
  type NotificationAudience,
} from "@/services/notificationService";
import { cn } from "@/utils/cn";

const USER_PAGE_SIZE = 15;

const AUDIENCES: { value: NotificationAudience; label: string; title: string }[] = [
  { value: "all_users", label: "All users", title: "Active registered accounts" },
  { value: "selected_users", label: "Selected", title: "Pick users from the list" },
  { value: "subscribers", label: "Subscribers", title: "Active newsletter list" },
];

export function NotificationEmail() {
  const [audience, setAudience] = useState<NotificationAudience>("all_users");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [audienceCount, setAudienceCount] = useState<number | null>(null);
  const [countLoading, setCountLoading] = useState(false);

  const [users, setUsers] = useState<AuthUserListItem[]>([]);
  const [userPage, setUserPage] = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearchInput, setUserSearchInput] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setUserSearch(userSearchInput.trim()), 350);
    return () => window.clearTimeout(t);
  }, [userSearchInput]);

  useEffect(() => {
    setUserPage(1);
  }, [userSearch]);

  const loadAudienceCount = useCallback(async () => {
    setCountLoading(true);
    try {
      if (audience === "all_users") {
        const r = await listAuthUsers({ page: 1, limit: 1, isActive: true });
        setAudienceCount(r.pagination.totalRecords);
      } else if (audience === "subscribers") {
        const r = await listSubscriptionsManage({ page: 1, limit: 1, status: "active" });
        setAudienceCount(r.pagination.totalRecords);
      } else {
        setAudienceCount(null);
      }
    } catch {
      setAudienceCount(null);
    } finally {
      setCountLoading(false);
    }
  }, [audience]);

  useEffect(() => {
    void loadAudienceCount();
  }, [loadAudienceCount]);

  const loadUsers = useCallback(async () => {
    if (audience !== "selected_users") return;
    setUsersLoading(true);
    try {
      const r = await listAuthUsers({
        page: userPage,
        limit: USER_PAGE_SIZE,
        search: userSearch || undefined,
        isActive: true,
      });
      setUsers(r.users);
      setUserTotalPages(r.pagination.totalPages);
    } catch {
      toast.error("Failed to load users.");
      setUsers([]);
      setUserTotalPages(1);
    } finally {
      setUsersLoading(false);
    }
  }, [audience, userPage, userSearch]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const selectedCount = selectedIds.size;

  const toggleUser = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePageSelection = () => {
    const allSelected = users.length > 0 && users.every((u) => selectedIds.has(u._id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) users.forEach((u) => next.delete(u._id));
      else users.forEach((u) => next.add(u._id));
      return next;
    });
  };

  const recipientSummary = useMemo(() => {
    if (countLoading && (audience === "all_users" || audience === "subscribers")) {
      return "Counting recipients…";
    }
    if (audience === "all_users") {
      return audienceCount != null
        ? `Up to ${audienceCount} active user${audienceCount === 1 ? "" : "s"}`
        : "All active users";
    }
    if (audience === "subscribers") {
      return audienceCount != null
        ? `Up to ${audienceCount} active subscriber${audienceCount === 1 ? "" : "s"}`
        : "All active subscribers";
    }
    return selectedCount === 0
      ? "Select at least one user below"
      : `${selectedCount} selected`;
  }, [audience, audienceCount, countLoading, selectedCount]);

  const openSendConfirm = () => {
    const sub = subject.trim();
    const msg = message.trim();
    if (sub.length < 3) {
      toast.error("Subject must be at least 3 characters.");
      return;
    }
    if (!msg) {
      toast.error("Please enter a message.");
      return;
    }
    if (audience === "selected_users" && selectedIds.size === 0) {
      toast.error("Select at least one user.");
      return;
    }
    setConfirmOpen(true);
  };

  const onSend = async () => {
    setSending(true);
    try {
      const result = await sendNotificationEmail({
        audience,
        userIds: audience === "selected_users" ? Array.from(selectedIds) : undefined,
        subject: subject.trim(),
        message: message.trim(),
      });
      const parts = [`Sent ${result.sent} of ${result.attempted}.`];
      if (result.failedCount > 0) parts.push(`${result.failedCount} failed.`);
      if (result.skippedInactive && result.skippedInactive > 0) {
        parts.push(`${result.skippedInactive} skipped (inactive or missing).`);
      }
      toast.success(parts.join(" "));
      if (result.failedCount > 0 && result.failed.length > 0) {
        toast.warning(
          result.failed
            .slice(0, 3)
            .map((f) => `${f.email}: ${f.error}`)
            .join("; "),
        );
      }
      setConfirmOpen(false);
    } catch (e: unknown) {
      let msg = "Send failed.";
      if (typeof e === "object" && e !== null && "response" in e) {
        const data = (e as { response?: { data?: { message?: string } } }).response?.data;
        if (data?.message) msg = data.message;
      } else if (e instanceof Error && e.message) {
        msg = e.message;
      }
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <h1 className="text-xl font-semibold text-primary tracking-tight sm:text-2xl">Notifications</h1>
        <p className="mt-1 max-w-xl text-sm text-text-secondary">
          Plain-text email; line breaks are kept. Large sends run one message at a time.
        </p>
      </header>

      <section className="space-y-5 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-6">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-text-secondary">Audience</p>
          <div
            className="flex flex-col gap-2 rounded-xl border border-border bg-rectangle p-1 sm:flex-row"
            role="radiogroup"
            aria-label="Audience"
          >
            {AUDIENCES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={audience === opt.value}
                title={opt.title}
                onClick={() => setAudience(opt.value)}
                className={cn(
                  "min-h-[44px] flex-1 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                  audience === opt.value
                    ? "bg-primary text-white shadow-sm"
                    : "text-primary hover:bg-white/80",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-text-secondary">{recipientSummary}</p>
        </div>

        {audience === "selected_users" && (
          <div className="space-y-3 min-w-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
              <form
                className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md sm:flex-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  setUserSearch(userSearchInput.trim());
                }}
              >
                <div className="relative min-w-0 flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                    aria-hidden
                  />
                  <Input
                    value={userSearchInput}
                    onChange={(e) => setUserSearchInput(e.target.value)}
                    placeholder="Search name or email"
                    className="pl-9"
                    aria-label="Search users"
                  />
                </div>
                <Button type="submit" variant="secondary" className="shrink-0">
                  Search
                </Button>
              </form>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={togglePageSelection}>
                  {users.length > 0 && users.every((u) => selectedIds.has(u._id)) ? "Deselect page" : "Select page"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedIds(new Set())}
                  disabled={selectedCount === 0}
                >
                  Clear ({selectedCount})
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-rectangle text-text-secondary">
                  <tr>
                    <th className="w-10 px-3 py-2 font-medium" />
                    <th className="px-3 py-2 font-medium">Name</th>
                    <th className="px-3 py-2 font-medium">Email</th>
                    <th className="px-3 py-2 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {usersLoading ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-8 text-center text-text-secondary">
                        Loading…
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-8 text-center text-text-secondary">
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u._id} className="border-t border-border hover:bg-rectangle/50">
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                            checked={selectedIds.has(u._id)}
                            onChange={() => toggleUser(u._id)}
                            aria-label={`Select ${u.name}`}
                          />
                        </td>
                        <td className="px-3 py-2 font-medium text-primary">{u.name}</td>
                        <td className="px-3 py-2 break-all text-text-secondary">{u.email}</td>
                        <td className="px-3 py-2 capitalize text-text-secondary">{u.activeRoleName ?? "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <Pagination currentPage={userPage} totalPages={userTotalPages} onPageChange={setUserPage} />
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="notif-subject" className="mb-1.5 block text-sm font-medium text-primary">
              Subject
            </label>
            <Input
              id="notif-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
              placeholder="Holiday shipping update"
            />
          </div>
          <div>
            <label htmlFor="notif-message" className="mb-1.5 block text-sm font-medium text-primary">
              Message
            </label>
            <Textarea
              id="notif-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={8}
              className="min-h-[160px]"
              placeholder="Your message"
            />
            {message.length > 0 ? (
              <p className="mt-1 text-xs text-text-secondary tabular-nums">{message.length.toLocaleString()} / 50,000</p>
            ) : null}
          </div>
        </div>

        <Button type="button" onClick={openSendConfirm} disabled={sending}>
          Send email
        </Button>
      </section>

      <Modal isOpen={confirmOpen} onClose={() => !sending && setConfirmOpen(false)} title="Send email?" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">{recipientSummary}</p>
          <p className="text-sm text-primary">
            <span className="text-text-secondary">Subject:</span> {subject.trim() || "—"}
          </p>
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => setConfirmOpen(false)} disabled={sending}>
              Cancel
            </Button>
            <Button type="button" onClick={() => void onSend()} disabled={sending}>
              {sending ? "Sending…" : "Send"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
