import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search, Star, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Pagination } from "@/components/ui";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { BASE_URL_IMAGE } from "@/constants/api";
import { deleteReview, listReviewsByProduct, type ReviewDto } from "@/services/reviewService";
import type { ProductDto } from "@/services/productService";

const PAGE_SIZE = 20;

function profileImageUrl(path?: string | null): string | null {
  if (!path?.trim()) return null;
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  if (s.startsWith("/uploads/")) return `${BASE_URL_IMAGE}${s.replace("/uploads/", "")}`;
  return `${BASE_URL_IMAGE}${s.replace(/^\//, "")}`;
}

function formatDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString();
}

export function ProductReviewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const stateProduct = (location.state as { product?: ProductDto } | null)?.product ?? null;
  const productId = params.get("productId")?.trim() ?? "";

  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<ReviewDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReviewDto | null>(null);

  const load = useCallback(async () => {
    if (!productId) {
      setLoading(false);
      setReviews([]);
      setTotalPages(1);
      setTotalRecords(0);
      return;
    }
    setLoading(true);
    try {
      const res = await listReviewsByProduct(productId, { page, limit: PAGE_SIZE });
      setReviews(res.reviews);
      setTotalPages(res.pagination.totalPages);
      setTotalRecords(res.pagination.totalRecords);
    } catch {
      toast.error("Failed to load reviews.");
      setReviews([]);
      setTotalPages(1);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [page, productId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter((r) => {
      const name = r.user?.name?.toLowerCase() ?? "";
      const comment = r.comment?.toLowerCase() ?? "";
      return name.includes(q) || comment.includes(q);
    });
  }, [reviews, search]);

  const stars = useMemo(() => [1, 2, 3, 4, 5], []);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteReview(id);
      toast.success("Review deleted.");
      if (reviews.length === 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        await load();
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Could not delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => navigate("/products")}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          aria-label="Back to products"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Product Reviews</h1>
          <p className="mt-1 text-sm text-slate-600">
            Product: <span className="font-medium">{stateProduct?.name || productId || "Unknown"}</span>
          </p>
          {productId ? (
            <p className="text-xs text-slate-500">Total reviews: {totalRecords}</p>
          ) : null}
        </div>
      </div>

      {!productId ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Product id is missing. Open this page from product list using the View Reviews button.
        </div>
      ) : (
        <>
          <form onSubmit={handleSearchSubmit} className="flex min-w-0 flex-col gap-2 sm:max-w-md">
            <label htmlFor="review-search" className="text-xs font-medium text-slate-600">
              Search reviews
            </label>
            <div className="flex flex-wrap gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="review-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Reviewer name or comment"
                  className="pl-9"
                />
              </div>
              <Button type="submit">Search</Button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-[820px] w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90">
                  <th className="px-4 py-3 font-semibold text-slate-700">User</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Rating</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Comment</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Created</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                      Loading…
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                      No reviews found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => {
                    const avatar = profileImageUrl(r.user?.profileImage);
                    const rating = Math.max(1, Math.min(5, Number(r.rating) || 0));
                    return (
                      <tr
                        key={r._id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-slate-100">
                              {avatar ? (
                                <img src={avatar} alt="" className="h-full w-full object-cover" loading="lazy" />
                              ) : null}
                            </div>
                            <span className="truncate font-medium text-slate-900">
                              {r.user?.name || "Anonymous"}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 text-gold-500">
                            {stars.map((s) => (
                              <Star key={s} className={`h-4 w-4 ${s <= rating ? "fill-current" : ""}`} />
                            ))}
                          </div>
                        </td>
                        <td className="max-w-[360px] truncate px-4 py-3 text-slate-700">
                          {r.comment || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">{formatDate(r.createdAt)}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(r)}
                            disabled={deletingId === r._id}
                            className="inline-flex rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                            aria-label="Delete review"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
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
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </>
      )}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deletingId) setDeleteTarget(null);
        }}
        title="Delete review?"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={Boolean(deletingId)}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={Boolean(deletingId)}
              onClick={() => {
                if (!deleteTarget?._id) return;
                void handleDelete(deleteTarget._id).then(() => setDeleteTarget(null));
              }}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deletingId ? "Deleting…" : "Delete"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Delete this review by <strong>{deleteTarget?.user?.name || "Anonymous"}</strong>?
        </p>
      </Modal>
    </div>
  );
}

