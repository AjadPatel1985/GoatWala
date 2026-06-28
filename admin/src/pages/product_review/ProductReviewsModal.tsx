import { useCallback, useEffect, useMemo, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Pagination } from "@/components/ui";
import { Modal } from "@/components/ui/Modal";
import { BASE_URL_IMAGE } from "@/constants/api";
import { deleteReview, listReviewsByProduct, type ReviewDto } from "@/services/reviewService";
import type { ProductDto } from "@/services/productService";

interface ProductReviewsModalProps {
  open: boolean;
  product: ProductDto | null;
  onClose: () => void;
}

const PAGE_SIZE = 10;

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

export function ProductReviewsModal({ open, product, onClose }: ProductReviewsModalProps) {
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState<ReviewDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const productId = product?._id ?? "";
  const productName = product?.name ?? "Product";

  useEffect(() => {
    if (!open) return;
    setPage(1);
  }, [open, productId]);

  const load = useCallback(async () => {
    if (!open || !productId) return;
    setLoading(true);
    try {
      const res = await listReviewsByProduct(productId, { page, limit: PAGE_SIZE });
      setReviews(res.reviews);
      setTotalPages(res.pagination.totalPages);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Failed to load reviews.");
      setReviews([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [open, page, productId]);

  useEffect(() => {
    void load();
  }, [load]);

  const stars = useMemo(() => [1, 2, 3, 4, 5], []);

  const handleDelete = async (reviewId: string) => {
    setDeletingId(reviewId);
    try {
      await deleteReview(reviewId);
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
    <Modal
      isOpen={open}
      onClose={() => {
        if (!deletingId) onClose();
      }}
      title={`Reviews: ${productName}`}
      size="lg"
      bodyClassName="max-h-[min(80vh,720px)] overflow-y-auto"
      footer={
        <Button type="button" variant="secondary" disabled={Boolean(deletingId)} onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-4">
        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">Loading reviews…</div>
        ) : reviews.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">No reviews found.</div>
        ) : (
          reviews.map((r) => {
            const avatar = profileImageUrl(r.user?.profileImage);
            const rating = Math.max(1, Math.min(5, Number(r.rating) || 0));
            return (
              <div key={r._id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-100">
                      {avatar ? (
                        <img src={avatar} alt="" className="h-full w-full object-cover" loading="lazy" />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {r.user?.name || "Anonymous"}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1 text-gold-500">
                        {stars.map((s) => (
                          <Star key={s} className={`h-4 w-4 ${s <= rating ? "fill-current" : ""}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">{formatDate(r.createdAt)}</span>
                    <button
                      type="button"
                      onClick={() => void handleDelete(r._id)}
                      disabled={deletingId === r._id}
                      className="inline-flex rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                      aria-label="Delete review"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{r.comment || "—"}</p>
              </div>
            );
          })
        )}
        {totalPages > 1 && (
          <div className="pt-1">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </Modal>
  );
}

