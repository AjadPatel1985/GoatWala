import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Pagination } from "@/components/ui";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import {
  deleteBlog,
  listBlogCommentsManage,
  listBlogsManage,
  updateBlogCommentStatus,
  type BlogCommentManageDto,
  type BlogDto,
} from "@/services/blogService";
import { cn } from "@/utils/cn";

const PAGE_SIZE = 10;
const COMMENTS_PAGE_SIZE = 8;

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

export function Blogs() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<BlogDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [publishFilter, setPublishFilter] = useState<"" | "true" | "false">("");

  const [deleteTarget, setDeleteTarget] = useState<BlogDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [commentsBlog, setCommentsBlog] = useState<BlogDto | null>(null);
  const [comments, setComments] = useState<BlogCommentManageDto[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentStatusId, setCommentStatusId] = useState<string | null>(null);
  const [commentsSearchInput, setCommentsSearchInput] = useState("");
  const [commentsSearch, setCommentsSearch] = useState("");
  const [commentsPage, setCommentsPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listBlogsManage({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        isPublished: publishFilter || undefined,
      });
      setPosts(res.posts);
      setTotalPages(res.pagination.totalPages);
      setTotalRecords(res.pagination.totalRecords);
    } catch {
      toast.error("Failed to load blog posts.");
      setPosts([]);
      setTotalPages(1);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, publishFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, publishFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCommentsSearch(commentsSearchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [commentsSearchInput]);

  useEffect(() => {
    setCommentsPage(1);
  }, [commentsSearch]);

  const filteredComments = useMemo(() => {
    const q = commentsSearch.toLowerCase();
    if (!q) return comments;
    return comments.filter((c) => {
      const name = (c.authorNameSnapshot || c.user?.name || "").toLowerCase();
      const email = (c.user?.email || "").toLowerCase();
      const body = (c.body || "").toLowerCase();
      const status = (c.status || "").toLowerCase();
      return (
        body.includes(q) || name.includes(q) || email.includes(q) || status.includes(q)
      );
    });
  }, [comments, commentsSearch]);

  const commentsTotalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredComments.length / COMMENTS_PAGE_SIZE)),
    [filteredComments.length],
  );

  const pagedComments = useMemo(() => {
    const start = (commentsPage - 1) * COMMENTS_PAGE_SIZE;
    return filteredComments.slice(start, start + COMMENTS_PAGE_SIZE);
  }, [filteredComments, commentsPage]);

  useEffect(() => {
    setCommentsPage((p) => (p > commentsTotalPages ? commentsTotalPages : p));
  }, [commentsTotalPages]);

  const openComments = (blog: BlogDto) => {
    setCommentsBlog(blog);
    setCommentStatusId(null);
    setCommentsSearchInput("");
    setCommentsSearch("");
    setCommentsPage(1);
    setComments([]);
    setCommentsLoading(true);
    void listBlogCommentsManage(blog._id)
      .then((rows) => setComments(rows))
      .catch(() => {
        toast.error("Failed to load comments.");
        setComments([]);
      })
      .finally(() => setCommentsLoading(false));
  };

  const closeComments = () => {
    setCommentsBlog(null);
    setComments([]);
    setCommentStatusId(null);
    setCommentsSearchInput("");
    setCommentsSearch("");
    setCommentsPage(1);
  };

  const toggleCommentSiteVisibility = async (row: BlogCommentManageDto) => {
    if (!commentsBlog?._id) return;
    if (row.status !== "approved" && row.status !== "hidden") return;
    const next = row.status === "approved" ? "hidden" : "approved";
    setCommentStatusId(row._id);
    try {
      const updated = await updateBlogCommentStatus(commentsBlog._id, row._id, next);
      setComments((prev) =>
        prev.map((c) => (c._id === updated._id ? { ...c, ...updated, user: c.user } : c)),
      );
      toast.success(next === "hidden" ? "Comment hidden from site." : "Comment visible on site.");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Could not update comment.");
    } finally {
      setCommentStatusId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    const onlyRow = posts.length === 1;
    setDeleting(true);
    try {
      await deleteBlog(deleteTarget._id);
      toast.success("Blog post deleted.");
      setDeleteTarget(null);
      if (onlyRow && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        await load();
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Could not delete blog post.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Blogs</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage blog posts ({totalRecords} total).
          </p>
        </div>
        <Button
          type="button"
          onClick={() => navigate("/blogs/new")}
          className="shrink-0 gap-2"
        >
          <Plus className="h-4 w-4" />
          Add blog
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md">
          <label htmlFor="blog-search" className="text-xs font-medium text-slate-600">
            Search
          </label>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="blog-search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Title or slug"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto">
          <label htmlFor="blog-published" className="text-xs font-medium text-slate-600">
            Published
          </label>
          <select
            id="blog-published"
            value={publishFilter}
            onChange={(e) => setPublishFilter(e.target.value as "" | "true" | "false")}
            className="h-11 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm sm:min-w-[160px]"
          >
            <option value="">All</option>
            <option value="true">Published</option>
            <option value="false">Draft</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-[980px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90">
              <th className="px-4 py-3 font-semibold text-slate-700">Title</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Slug</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Author</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Published</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Date</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            ) : posts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  No blog posts found.
                </td>
              </tr>
            ) : (
              posts.map((p) => (
                <tr key={p._id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/80">
                  <td className="max-w-[280px] truncate px-4 py-3 font-medium text-slate-900">{p.title}</td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-slate-600">{p.slug}</td>
                  <td className="max-w-[160px] truncate px-4 py-3 text-slate-700">{p.authorName || "Editorial"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                        p.isPublished ? "bg-agro-100 text-agro-800" : "bg-slate-200 text-slate-700",
                      )}
                    >
                      {p.isPublished ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(p.publishedAt || p.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-wrap justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openComments(p)}
                        className="inline-flex rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                        aria-label={`Comments for ${p.title}`}
                      >
                        <MessageSquare className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/blogs/${p._id}/edit`)}
                        className="inline-flex rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                        aria-label={`Edit ${p.title}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="inline-flex rounded-lg p-2 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${p.title}`}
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
        isOpen={Boolean(commentsBlog)}
        onClose={closeComments}
        title={commentsBlog ? `Comments — ${commentsBlog.title}` : "Comments"}
        size="2xl"
        bodyClassName="min-w-0"
      >
        {commentsLoading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading comments…</p>
        ) : comments.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No comments on this post yet.</p>
        ) : (
          <div className="min-w-0 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
              <div className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-xs">
                <label htmlFor="comments-modal-search" className="text-xs font-medium text-slate-600">
                  Search comments
                </label>
                <div className="relative min-w-0">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="comments-modal-search"
                    value={commentsSearchInput}
                    onChange={(e) => setCommentsSearchInput(e.target.value)}
                    placeholder="Author, email, text, or status"
                    className="pl-9"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 sm:shrink-0">
                {filteredComments.length === 0 ? (
                  <>0 matching · {comments.length} total</>
                ) : (
                  <>
                    Showing {(commentsPage - 1) * COMMENTS_PAGE_SIZE + 1}–
                    {Math.min(commentsPage * COMMENTS_PAGE_SIZE, filteredComments.length)} of{" "}
                    {filteredComments.length}
                    {commentsSearch ? ` matching (${comments.length} total)` : ""}
                  </>
                )}
              </p>
            </div>

            {filteredComments.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">No comments match your search.</p>
            ) : (
              <>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="min-w-[700px] w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/90">
                        <th className="w-14 whitespace-nowrap px-2 py-2 text-center font-semibold text-slate-700">
                          S. No.
                        </th>
                        <th className="px-3 py-2 font-semibold text-slate-700">Author</th>
                        <th className="px-3 py-2 font-semibold text-slate-700">Comment</th>
                        <th className="whitespace-nowrap px-3 py-2 font-semibold text-slate-700">Date</th>
                        <th className="px-3 py-2 font-semibold text-slate-700">Status</th>
                        <th className="whitespace-nowrap px-3 py-2 text-right font-semibold text-slate-700">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedComments.map((c, rowIdx) => {
                        const serialNo = (commentsPage - 1) * COMMENTS_PAGE_SIZE + rowIdx + 1;
                        const email = c.user?.email?.trim() || "—";
                        const name =
                          c.authorNameSnapshot?.trim() || c.user?.name?.trim() || "Member";
                        const busy = commentStatusId === c._id;
                        const canToggle = c.status === "approved" || c.status === "hidden";
                        return (
                          <tr key={c._id} className="border-b border-slate-100 last:border-0">
                            <td className="whitespace-nowrap px-2 py-2 text-center tabular-nums text-slate-600">
                              {serialNo}
                            </td>
                            <td className="max-w-[180px] px-3 py-2 align-top text-slate-800">
                              <div className="font-medium">{name}</div>
                              <div className="truncate text-xs text-slate-500" title={email}>
                                {email}
                              </div>
                            </td>
                            <td className="min-w-0 max-w-md px-3 py-2 align-top text-slate-700">
                              <p className="whitespace-pre-wrap break-words">{c.body}</p>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2 align-top text-slate-600">
                              {formatDate(c.createdAt)}
                            </td>
                            <td className="px-3 py-2 align-top">
                              <span
                                className={cn(
                                  "inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                                  c.status === "approved" && "bg-agro-100 text-agro-800",
                                  c.status === "hidden" && "bg-slate-200 text-slate-700",
                                  c.status === "pending" && "bg-gold-100 text-gold-900",
                                  c.status === "rejected" && "bg-red-100 text-red-800",
                                  !["approved", "hidden", "pending", "rejected"].includes(c.status) &&
                                    "bg-slate-100 text-slate-700",
                                )}
                              >
                                {c.status}
                              </span>
                            </td>
                            <td className="px-3 py-2 align-top text-right">
                              {canToggle ? (
                                <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:justify-end sm:gap-2">
                                  <button
                                    type="button"
                                    role="switch"
                                    aria-checked={c.status === "approved"}
                                    aria-busy={busy}
                                    disabled={busy}
                                    aria-label={
                                      c.status === "approved"
                                        ? "Comment visible on site. Switch off to hide."
                                        : "Comment hidden from site. Switch on to show."
                                    }
                                    onClick={() => void toggleCommentSiteVisibility(c)}
                                    className={cn(
                                      "relative h-7 w-12 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-agro-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                                      c.status === "approved" ? "bg-agro-500" : "bg-slate-300",
                                      busy && "cursor-wait opacity-60",
                                    )}
                                  >
                                    <span
                                      aria-hidden
                                      className={cn(
                                        "absolute top-0.5 left-0.5 flex h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ease-out",
                                        c.status === "approved" ? "translate-x-5" : "translate-x-0",
                                      )}
                                    />
                                  </button>
                                  <span
                                    className={cn(
                                      "text-[10px] font-medium uppercase tracking-wide sm:text-xs",
                                      c.status === "approved"
                                        ? "text-agro-700"
                                        : "text-red-600",
                                    )}
                                  >
                                    {c.status === "approved" ? "Active" : "Inactive"}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {commentsTotalPages > 1 && (
                  <div className="flex flex-col items-center gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-between">
                    <p className="text-xs text-slate-500">
                      Page {commentsPage} of {commentsTotalPages} · {COMMENTS_PAGE_SIZE} per page
                    </p>
                    <Pagination
                      currentPage={commentsPage}
                      totalPages={commentsTotalPages}
                      onPageChange={setCommentsPage}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete blog?"
        size="sm"
        footer={
          <>
            <Button type="button" variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={deleting}
              onClick={() => void handleDelete()}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Delete <strong>{deleteTarget?.title}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}

