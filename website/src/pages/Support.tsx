import { useEffect, useMemo, useState } from "react";
import { FileText } from "lucide-react";
import {
  createSupportTicket,
  getSupportTicketById,
  getSupportTickets,
  replySupportTicket,
  type SupportPriority,
  type SupportReply,
  type SupportStatus,
  type SupportTicket,
  updateSupportStatus,
} from "../services/storefront/supportTicketService";
import { apiOrigin } from "../config/api";
import { Seo } from "../seo/Seo";

function parseSupportDate(v?: string): Date | null {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function fmtSupportDate(v?: string) {
  const d = parseSupportDate(v);
  if (!d) return "-";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function fmtSupportTime(v?: string) {
  const d = parseSupportDate(v);
  if (!d) return "-";
  return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
}

function fmtSupportDateTime(v?: string) {
  const d = parseSupportDate(v);
  if (!d) return "-";
  return `${fmtSupportDate(v)} · ${fmtSupportTime(v)}`;
}

function statusClasses(status: string) {
  const x = String(status || "").toLowerCase();
  if (x === "closed") return "bg-slate-100 text-slate-700";
  if (x.includes("progress")) return "bg-gold-100 text-gold-800";
  return "bg-brand-100 text-brand-800";
}

function priorityClasses(priority: string) {
  const x = String(priority || "").toLowerCase();
  if (x === "high") return "bg-rose-100 text-rose-700";
  if (x === "low") return "bg-sky-100 text-sky-700";
  return "bg-slate-100 text-slate-700";
}

function statusDotClasses(status: string) {
  const x = String(status || "").toLowerCase();
  if (x === "closed") return "bg-slate-500";
  if (x.includes("progress")) return "bg-gold-500";
  return "bg-brand-500";
}

function attachmentUrl(filename?: string) {
  const f = String(filename || "").trim();
  if (!f) return "";
  if (f.startsWith("http://") || f.startsWith("https://") || f.startsWith("data:")) return f;
  return `${apiOrigin()}/uploads/${f.replace(/^\/+/, "")}`;
}

function attachmentExt(filename?: string) {
  const f = String(filename || "").trim();
  const i = f.lastIndexOf(".");
  if (i < 0) return "";
  return f.slice(i + 1).toLowerCase();
}

function isImageAttachment(filename?: string) {
  return ["jpg", "jpeg", "png", "webp", "gif", "bmp"].includes(attachmentExt(filename));
}

function isVideoAttachment(filename?: string) {
  return ["mp4", "webm"].includes(attachmentExt(filename));
}

function attachmentLabel(filename?: string) {
  const f = String(filename || "").trim();
  if (!f) return "Attachment";
  const seg = f.split(/[/\\]/).pop() || f;
  return seg.length > 36 ? `${seg.slice(0, 33)}…` : seg;
}

function TicketAttachmentBlock(props: {
  attachment: string;
  variant: "card" | "modal";
}) {
  const { attachment, variant } = props;
  const url = attachmentUrl(attachment);
  if (!url) return null;

  const img = isImageAttachment(attachment);
  const vid = isVideoAttachment(attachment);
  const isCard = variant === "card";

  return (
    <div
      className={
        isCard
          ? "mt-3 flex min-w-0 flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-2"
          : "mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3"
      }
    >
      {!isCard ? <p className="mb-2 text-xs font-medium text-slate-600">Attachment</p> : null}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
        {img ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
          >
            <img
              src={url}
              alt={attachmentLabel(attachment)}
              className={isCard ? "h-14 w-14 object-cover" : "max-h-48 w-full max-w-md object-contain sm:h-auto sm:max-h-64"}
              loading="lazy"
            />
          </a>
        ) : vid && !isCard ? (
          <video src={url} className="max-h-48 w-full max-w-md rounded-lg border border-slate-200 bg-black" controls preload="metadata" />
        ) : (
          <div
            className={`flex shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 ${
              isCard ? "h-14 w-14" : "h-20 w-20"
            }`}
          >
            <FileText className={isCard ? "h-7 w-7" : "h-10 w-10"} aria-hidden />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-slate-600" title={attachment.split(/[/\\]/).pop() || attachment}>
            {attachmentLabel(attachment)}
          </p>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="mt-1.5 inline-flex items-center rounded-lg bg-gold-500 px-3 py-1.5 text-xs font-semibold hover:bg-gold-600 text-brand-950"
          >
            View
          </a>
        </div>
      </div>
    </div>
  );
}

export function SupportPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<SupportPriority>("Medium");
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
  const [items, setItems] = useState<SupportTicket[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<SupportTicket | null>(null);
  const [replies, setReplies] = useState<SupportReply[]>([]);
  const [replyMessage, setReplyMessage] = useState("");
  const [replyPending, setReplyPending] = useState(false);
  const [statusPending, setStatusPending] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  const [ticketTitleError, setTicketTitleError] = useState<string | null>(null);
  const [ticketMessageError, setTicketMessageError] = useState<string | null>(null);
  const [replyFieldError, setReplyFieldError] = useState<string | null>(null);

  const selectedStatus = useMemo<SupportStatus>(() => {
    if (!detail?.status) return "Open";
    return detail.status;
  }, [detail?.status]);

  const loadList = async (nextPage = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getSupportTickets(nextPage, 10);
      setItems(res.tickets || []);
      setTotalPages(Math.max(1, res.pagination?.totalPages || 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load support tickets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadList(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const loadDetail = async (ticketId: string) => {
    setError(null);
    try {
      const res = await getSupportTicketById(ticketId);
      setSelectedId(ticketId);
      setDetail(res.ticket);
      setReplies(res.replies || []);
      setDetailOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load ticket details.");
    }
  };

  return (
    <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <Seo
        title="Support"
        description="Create and manage support tickets for your DeepaHerbal orders and account."
        noindex
      />
      <div className="flex min-w-0 flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold text-slate-900">Support Tickets</h1>
          <p className="mt-1 text-sm text-slate-600">Create and track support requests.</p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="rounded-lg bg-gold-500 px-4 py-2.5 text-sm font-semibold hover:bg-gold-600 text-brand-950"
        >
          Create Ticket
        </button>
      </div>

      {error ? <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div> : null}

      <section className="mt-6">
        {loading ? <p className="text-sm text-slate-600">Loading tickets...</p> : null}
        {!loading && items.length === 0 ? <p className="text-sm text-slate-600">No tickets found.</p> : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((x) => (
            <article
              key={x._id}
              className={`overflow-hidden rounded-2xl border bg-white ${
                selectedId === x._id
                  ? "border-brand-400 ring-2 ring-brand-100"
                  : "border-slate-200 hover:border-brand-300 hover:shadow-md"
              }`}
            >
              <div className="bg-gradient-to-r from-brand-50 to-white px-4 py-3">
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <h3 className="line-clamp-2 min-w-0 text-base font-semibold text-slate-900">{x.title}</h3>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${priorityClasses(x.priority)}`}>
                    {x.priority}
                  </span>
                </div>
                <time
                  dateTime={x.createdAt || x.openDate || undefined}
                  className="mt-1 block text-xs text-slate-500"
                >
                  {fmtSupportDateTime(x.createdAt || x.openDate)}
                </time>
              </div>
              <div className="px-4 py-4">
                <p className="line-clamp-3 text-sm leading-6 text-slate-600">{x.message}</p>
                {x.attachment ? <TicketAttachmentBlock attachment={x.attachment} variant="card" /> : null}
                <div className="mt-4 flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${statusClasses(x.status)}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${statusDotClasses(x.status)}`} />
                    {x.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => void loadDetail(x._id)}
                    className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-brand-600 to-brand-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:from-brand-700 hover:to-brand-800 hover:shadow"
                  >
                    View Details
                    <span aria-hidden>&rarr;</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {totalPages > 1 ? (
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-xs text-slate-500">Page {page} of {totalPages}</span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        ) : null}
      </section>

      {detailOpen && detail ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close ticket details modal"
            onClick={() => {
              if (replyPending || statusPending) return;
              setDetailOpen(false);
            }}
            className="absolute inset-0 bg-black/40"
          />
          <section className="relative z-10 w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold text-slate-900">{detail.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{detail.message}</p>
                {detail.attachment ? <TicketAttachmentBlock attachment={detail.attachment} variant="modal" /> : null}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedStatus}
                  onChange={async (e) => {
                    const next = e.target.value as SupportStatus;
                    if (!selectedId) return;
                    setStatusPending(true);
                    setError(null);
                    try {
                      await updateSupportStatus(selectedId, next);
                      await loadDetail(selectedId);
                      await loadList(page);
                    } catch (err) {
                      setError(err instanceof Error ? err.message : "Failed to update status.");
                    } finally {
                      setStatusPending(false);
                    }
                  }}
                  disabled={statusPending}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 p-3">
              <p className="text-sm font-medium text-slate-800">Replies</p>
              <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                {replies.length === 0 ? <p className="text-sm text-slate-500">No replies yet.</p> : null}
                {replies.map((r, idx) => (
                  <div key={`${r._id || idx}`} className="rounded-md bg-slate-50 px-3 py-2">
                    <p className="text-sm text-slate-800">{r.message}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {r.repliedBy?.name || "User"} · {fmtSupportDateTime(r.replyDate)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <form
              className="mt-4 flex min-w-0 flex-wrap gap-2"
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                setReplyFieldError(null);
                if (!selectedId) return;
                const reply = replyMessage.trim();
                if (!reply) {
                  setReplyFieldError("Enter a reply.");
                  return;
                }
                setReplyPending(true);
                setError(null);
                try {
                  const res = await replySupportTicket(selectedId, reply);
                  setDetail(res.ticket);
                  setReplies(res.replies || []);
                  setReplyMessage("");
                  await loadList(page);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Failed to add reply.");
                } finally {
                  setReplyPending(false);
                }
              }}
            >
              <div className="min-w-0 flex-1">
                <input
                  id="support-reply-input"
                  value={replyMessage}
                  onChange={(e) => {
                    setReplyMessage(e.target.value);
                    setReplyFieldError(null);
                  }}
                  placeholder="Write reply..."
                  aria-invalid={replyFieldError ? true : undefined}
                  aria-describedby={replyFieldError ? "support-reply-error" : undefined}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                    replyFieldError
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-300 focus:border-brand-500 focus:ring-brand-500/20"
                  }`}
                />
                {replyFieldError ? (
                  <p id="support-reply-error" className="mt-1 text-xs text-red-600" role="alert">
                    {replyFieldError}
                  </p>
                ) : null}
              </div>
              <button
                type="submit"
                disabled={replyPending}
                className="rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold hover:bg-gold-600 text-brand-950 disabled:opacity-60"
              >
                {replyPending ? "Sending..." : "Reply"}
              </button>
            </form>
          </section>
        </div>
      ) : null}

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close create ticket modal"
            onClick={() => {
              if (pending) return;
              setTicketTitleError(null);
              setTicketMessageError(null);
              setCreateOpen(false);
            }}
            className="absolute inset-0 bg-black/40"
          />
          <section className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <h2 className="text-base font-semibold text-slate-900">Create Ticket</h2>
            <form
              className="mt-4 space-y-4"
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                setTicketTitleError(null);
                setTicketMessageError(null);
                let invalid = false;
                if (!title.trim()) {
                  setTicketTitleError("Enter a title.");
                  invalid = true;
                }
                if (!message.trim()) {
                  setTicketMessageError("Enter a message.");
                  invalid = true;
                }
                if (invalid) return;

                setPending(true);
                setError(null);
                try {
                  await createSupportTicket({
                    title: title.trim(),
                    message: message.trim(),
                    priority,
                    receiverRole: "admin",
                    attachment,
                  });
                  setTitle("");
                  setMessage("");
                  setPriority("Medium");
                  setAttachment(null);
                  setAttachmentPreview(null);
                  setCreateOpen(false);
                  await loadList(1);
                  setPage(1);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Failed to create ticket.");
                } finally {
                  setPending(false);
                }
              }}
            >
              <div>
                <label htmlFor="support-ticket-title" className="block text-sm font-medium text-slate-700">
                  Title
                </label>
                <input
                  id="support-ticket-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setTicketTitleError(null);
                  }}
                  aria-invalid={ticketTitleError ? true : undefined}
                  aria-describedby={ticketTitleError ? "support-ticket-title-error" : undefined}
                  className={`mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    ticketTitleError
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-300 focus:border-brand-500 focus:ring-brand-500/20"
                  }`}
                />
                {ticketTitleError ? (
                  <p id="support-ticket-title-error" className="mt-1 text-sm text-red-600" role="alert">
                    {ticketTitleError}
                  </p>
                ) : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Priority</label>
                <div className="mt-1 flex min-w-0 flex-wrap gap-2">
                  {(["High", "Medium", "Low"] as SupportPriority[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPriority(opt)}
                      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                        priority === opt
                          ? opt === "High"
                            ? "border-rose-300 bg-rose-50 text-rose-700"
                            : opt === "Medium"
                              ? "border-gold-300 bg-gold-50 text-gold-800"
                              : "border-sky-300 bg-sky-50 text-sky-700"
                          : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="support-ticket-message" className="block text-sm font-medium text-slate-700">
                  Message
                </label>
                <textarea
                  id="support-ticket-message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setTicketMessageError(null);
                  }}
                  aria-invalid={ticketMessageError ? true : undefined}
                  aria-describedby={ticketMessageError ? "support-ticket-message-error" : undefined}
                  className={`mt-1 w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    ticketMessageError
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-300 focus:border-brand-500 focus:ring-brand-500/20"
                  }`}
                />
                {ticketMessageError ? (
                  <p id="support-ticket-message-error" className="mt-1 text-sm text-red-600" role="alert">
                    {ticketMessageError}
                  </p>
                ) : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Attachment (optional)</label>
                <p className="mt-0.5 text-xs text-slate-500">Images, PDF, DOC/DOCX, ZIP, or MP4 (max 10 MB).</p>
                <input
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.zip,.mp4"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    setAttachment(f);
                    if (!f) {
                      setAttachmentPreview(null);
                      return;
                    }
                    if (f.type.startsWith("image/")) {
                      const reader = new FileReader();
                      reader.onload = () => setAttachmentPreview(String(reader.result || ""));
                      reader.readAsDataURL(f);
                    } else {
                      setAttachmentPreview(null);
                    }
                  }}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-700"
                />
                {attachmentPreview ? (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <img src={attachmentPreview} alt="Attachment preview" className="h-14 w-14 rounded object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setAttachment(null);
                        setAttachmentPreview(null);
                      }}
                      className="text-xs font-medium text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : attachment ? (
                  <div className="mt-2 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded border border-slate-200 bg-white text-slate-500">
                      <FileText className="h-7 w-7" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs text-slate-700" title={attachment.name}>
                        {attachment.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setAttachment(null);
                          setAttachmentPreview(null);
                        }}
                        className="mt-1 text-xs font-medium text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTicketTitleError(null);
                    setTicketMessageError(null);
                    setCreateOpen(false);
                  }}
                  disabled={pending}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-lg bg-gold-500 px-4 py-2.5 text-sm font-semibold hover:bg-gold-600 text-brand-950 disabled:opacity-60"
                >
                  {pending ? "Creating..." : "Create Ticket"}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </main>
  );
}

