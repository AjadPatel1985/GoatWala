import { useEffect, useMemo, useRef, useState } from "react";
import { BadgeCheck, Calendar, CreditCard, MapPin, Package, Search, Truck, X } from "lucide-react";
import { Link } from "react-router-dom";

import {
  getMyOrders,
  getOrderById,
  type OrderDetailDto,
  type OrderDto,
  type OrderLine,
  type OrdersPagination,
} from "../services/storefront/orderService";
import { createReview, updateReview } from "../services/storefront/reviewService";
import { createReturnRequest } from "../services/storefront/returnService";
import { Seo } from "../seo/Seo";

const PAGE_SIZE = 20;

const DEFAULT_PAGINATION: OrdersPagination = {
  totalRecords: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: PAGE_SIZE,
};

/** Page buttons for long lists (same windowing idea as admin Pagination). */
function getOrderListPageItems(currentPage: number, totalPages: number): (number | "ellipsis")[] {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  if (totalPages <= 7) return pages;
  if (currentPage <= 4) return [1, 2, 3, 4, 5, "ellipsis", totalPages];
  if (currentPage >= totalPages - 3) {
    return [1, "ellipsis", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "ellipsis", currentPage - 1, currentPage, currentPage + 1, "ellipsis", totalPages];
}

type StatusFilter = "all" | "active" | "delivered" | "cancelled";

function matchesStatusFilter(order: OrderDto, filter: StatusFilter): boolean {
  const s = String(order.orderStatus || "").trim().toLowerCase();
  if (filter === "all") return true;
  if (filter === "delivered") return s === "delivered";
  if (filter === "cancelled") return s === "cancelled";
  if (filter === "active") return s !== "delivered" && s !== "cancelled";
  return true;
}

function matchesOrderIdSearch(order: OrderDto, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const num = String(order.orderNumber || "").toLowerCase();
  const id = String(order._id || "").toLowerCase();
  return num.includes(q) || id.includes(q);
}

function formatDate(value?: string): string {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  /** en-IN: day/month/year familiar in India; hour12 for AM/PM. */
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function formatLinePrice(line: { lineTotal?: number; unitPrice?: number; qty: number }): string {
  if (typeof line.lineTotal === "number" && Number.isFinite(line.lineTotal)) return `Rs ${line.lineTotal}`;
  if (typeof line.unitPrice === "number" && Number.isFinite(line.unitPrice)) return `Rs ${line.unitPrice * line.qty}`;
  return "-";
}

function formatAddress(addr: OrderDetailDto["shippingAddress"]): string {
  if (!addr) return "-";
  const parts = [
    addr.fullName,
    addr.line1,
    addr.line2,
    [addr.landmark, addr.city, addr.state, addr.pincode].filter(Boolean).join(", "),
    addr.country,
    addr.phone ? `Phone: ${addr.phone}` : null,
  ].filter(Boolean);
  return parts.join("\n");
}

function formatPaymentMethodLabel(method?: string): string {
  const m = String(method || "").trim().toLowerCase();
  if (m === "stripe") return "Online payment (Stripe)";
  if (m === "cod") return "Cash on delivery";
  if (m === "online_pending") return "Online payment (pending)";
  if (!m) return "—";
  return String(method).replace(/_/g, " ");
}

function orderDetailStatusPillClass(status?: string): string {
  const s = String(status || "").trim().toLowerCase();
  if (s === "delivered") return "bg-brand-100 text-brand-900 ring-brand-200/80";
  if (s === "cancelled") return "bg-red-50 text-red-800 ring-red-200/70";
  if (s === "shipped" || s === "packed") return "bg-sky-50 text-sky-900 ring-sky-200/80";
  if (s === "confirmed") return "bg-violet-50 text-violet-900 ring-violet-200/70";
  return "bg-slate-100 text-slate-800 ring-slate-200/80";
}

function paymentDetailPillClass(status?: string): string {
  const s = String(status || "").trim().toLowerCase();
  if (s === "paid") return "bg-teal-100 text-teal-900 ring-teal-200/80";
  if (s === "failed") return "bg-rose-50 text-rose-800 ring-rose-200/70";
  if (s === "refunded") return "bg-gold-50 text-gold-900 ring-gold-200/70";
  if (s === "pending" || s === "unpaid") return "bg-sky-50 text-sky-900 ring-sky-200/80";
  return "bg-slate-100 text-slate-700 ring-slate-200/80";
}

function formatStatusLabel(status?: string): string {
  const raw = String(status || "").trim();
  if (!raw) return "—";
  return raw.replace(/_/g, " ");
}

function Stars({ value }: { value: number }) {
  const clamped = Math.max(1, Math.min(5, Math.round(value)));
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${clamped} star rating`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= clamped ? "text-gold-500" : "text-slate-300"}>
          ★
        </span>
      ))}
    </span>
  );
}

function EmptyStars() {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label="No rating yet">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="text-slate-300">
          ★
        </span>
      ))}
    </span>
  );
}

const STATUS_CHIPS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "In progress" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

/** Order card action buttons — primary / secondary / tertiary hierarchy */
const orderCardBtnPrimary =
  "inline-flex min-h-[2.25rem] items-center justify-center rounded-lg bg-gold-500 px-3.5 py-2 text-xs font-semibold shadow-sm shadow-brand-900/15 transition hover:bg-gold-600 text-brand-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.98] sm:min-h-[2.5rem] sm:text-sm";
const orderCardBtnSecondary =
  "inline-flex min-h-[2.25rem] items-center justify-center rounded-lg border border-brand-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand-900 shadow-sm shadow-brand-900/5 transition hover:border-brand-300 hover:bg-brand-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/35 focus-visible:ring-offset-2 active:scale-[0.98] sm:min-h-[2.5rem] sm:text-sm";
const orderCardBtnTertiary =
  "inline-flex min-h-[2.25rem] items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/35 focus-visible:ring-offset-2 active:scale-[0.98] sm:min-h-[2.5rem] sm:text-sm";

export function OrdersPage() {
  const skipScrollOnMount = useRef(true);
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [pagination, setPagination] = useState<OrdersPagination>(DEFAULT_PAGINATION);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [orderSearch, setOrderSearch] = useState("");

  const [detailOrderId, setDetailOrderId] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<OrderDetailDto | null>(null);

  const [reviewModal, setReviewModal] = useState<{
    orderId: string;
    productId: string;
    productName: string;
    reviewId?: string;
  } | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewPending, setReviewPending] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);

  const [returnModal, setReturnModal] = useState<{
    orderId: string;
    orderNumber: string;
    lines: OrderLine[];
  } | null>(null);
  const [returnProductId, setReturnProductId] = useState("");
  const [returnQty, setReturnQty] = useState(1);
  const [returnReason, setReturnReason] = useState("");
  const [returnPending, setReturnPending] = useState(false);
  const [returnError, setReturnError] = useState<string | null>(null);

  const filteredOrders = useMemo(
    () =>
      orders.filter(
        (o) => matchesStatusFilter(o, statusFilter) && matchesOrderIdSearch(o, orderSearch),
      ),
    [orders, statusFilter, orderSearch],
  );

  const headerOrderPreview = useMemo(
    () => (detailOrderId ? orders.find((o) => o._id === detailOrderId) ?? null : null),
    [detailOrderId, orders],
  );

  const closeReviewModal = () => {
    if (reviewPending) return;
    setReviewModal(null);
    setReviewRating(5);
    setReviewComment("");
    setReviewError(null);
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getMyOrders(page, PAGE_SIZE);
        if (!active) return;
        setOrders(res.orders || []);
        setPagination(res.pagination || DEFAULT_PAGINATION);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load orders.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [page]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  useEffect(() => {
    if (skipScrollOnMount.current) {
      skipScrollOnMount.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  useEffect(() => {
    if (!detailOrderId) {
      setDetailData(null);
      setDetailError(null);
      return;
    }
    let cancelled = false;
    setDetailData(null);
    setDetailLoading(true);
    setDetailError(null);
    void getOrderById(detailOrderId)
      .then((d) => {
        if (!cancelled) setDetailData(d);
      })
      .catch((err) => {
        if (!cancelled) setDetailError(err instanceof Error ? err.message : "Failed to load order.");
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [detailOrderId]);

  useEffect(() => {
    if (!returnModal) return;
    const first = returnModal.lines[0];
    setReturnProductId(first ? String(first.productId) : "");
    setReturnQty(first ? first.qty : 1);
    setReturnReason("");
    setReturnError(null);
  }, [returnModal]);

  const selectedReturnLine = useMemo(() => {
    if (!returnModal || !returnProductId) return null;
    return returnModal.lines.find((l) => String(l.productId) === returnProductId) || null;
  }, [returnModal, returnProductId]);

  return (
    <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
      <Seo
        title="My orders"
        description="View order history, track shipments, and manage returns on DeepaHerbal."
        noindex
      />
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold text-slate-900 sm:text-2xl">My Orders</h1>
          <p className="text-xs text-slate-600 sm:text-sm">Track your placed orders and statuses.</p>
        </div>
      </div>

      <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {STATUS_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setStatusFilter(chip.id)}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                statusFilter === chip.id
                  ? "border-brand-600 bg-brand-50 text-brand-900"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <div className="relative min-w-0 flex-1 basis-[10rem] sm:max-w-[200px] sm:flex-none sm:basis-auto">
          <label htmlFor="orders-search" className="sr-only">
            Search orders by order number or ID
          </label>
          <Search
            className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            id="orders-search"
            type="search"
            autoComplete="off"
            value={orderSearch}
            onChange={(e) => setOrderSearch(e.target.value)}
            placeholder="Order no. or ID"
            className="w-full min-w-0 rounded-md border border-slate-200 bg-white py-1.5 pl-7 pr-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30"
          />
        </div>
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      ) : null}

      {loading ? (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-8 text-sm text-slate-600">Loading orders...</div>
      ) : null}

      {!loading && orders.length === 0 ? (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-8 text-sm text-slate-600">No orders found yet.</div>
      ) : null}

      {!loading && orders.length > 0 && filteredOrders.length === 0 ? (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-8 text-sm text-slate-600">
          {orderSearch.trim()
            ? "No orders match your search and filters on this page. Try another page or clear the search."
            : "No orders match this filter on this page."}
        </div>
      ) : null}

      {!loading && filteredOrders.length > 0 ? (
        <div className="mt-4 space-y-4">
          {filteredOrders.map((order) => (
            <article key={order._id} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{order.orderNumber}</p>
                  <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 font-medium capitalize ring-1 ring-inset ${paymentDetailPillClass(order.paymentStatus)}`}
                  >
                    Payment: {formatStatusLabel(order.paymentStatus)}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 font-medium capitalize ring-1 ring-inset ${orderDetailStatusPillClass(order.orderStatus)}`}
                  >
                    Order: {formatStatusLabel(order.orderStatus)}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex min-w-0 flex-wrap gap-2">
                <button type="button" onClick={() => setDetailOrderId(order._id)} className={orderCardBtnPrimary}>
                  View details
                </button>
                <Link
                  to={`/contact?order=${encodeURIComponent(order.orderNumber)}`}
                  className={orderCardBtnSecondary}
                >
                  Help with order
                </Link>
                {String(order.orderStatus || "").trim().toLowerCase() === "delivered" &&
                (order.items?.length ?? 0) > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setReturnModal({
                        orderId: order._id,
                        orderNumber: order.orderNumber,
                        lines: order.items || [],
                      })
                    }
                    className={orderCardBtnTertiary}
                  >
                    Request return
                  </button>
                ) : null}
              </div>

              {Number(order.discountAmount) > 0 ? (
                <div className="mt-2 min-w-0">
                  <p className="inline-flex min-w-0 max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-900 ring-1 ring-brand-200/80">
                    <span className="shrink-0">Coupon</span>
                    <span className="truncate font-semibold" title={String(order.couponCode || "").trim() || undefined}>
                      {String(order.couponCode || "").trim() || "—"}
                    </span>
                    <span className="shrink-0 tabular-nums">· Saved Rs {Number(order.discountAmount)}</span>
                  </p>
                </div>
              ) : null}

              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Product</th>
                      <th className="px-3 py-2">Qty</th>
                      <th className="px-3 py-2">Price</th>
                      <th className="px-3 py-2 text-right">Review</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items?.map((line, idx) => (
                      <tr key={`${order._id}-${line.productId}-${idx}`} className="border-t border-slate-100">
                        <td className="px-3 py-2 text-slate-800">{line.name}</td>
                        <td className="px-3 py-2 text-slate-700">{line.qty}</td>
                        <td className="px-3 py-2 text-slate-700">{formatLinePrice(line)}</td>
                        <td className="px-3 py-2 text-right">
                          {String(order.orderStatus || "").trim().toLowerCase() === "delivered" ? (
                            line.myReview ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setReviewModal({
                                    orderId: order._id,
                                    productId: line.productId,
                                    productName: line.name,
                                    reviewId: line.myReview?._id,
                                  });
                                  setReviewRating(line.myReview?.rating || 5);
                                  setReviewComment(line.myReview?.comment || "");
                                  setReviewError(null);
                                  setReviewSuccess(null);
                                }}
                                className="inline-flex max-w-[220px] flex-col items-end gap-0.5 text-right"
                              >
                                <Stars value={line.myReview.rating} />
                                <span className="line-clamp-2 text-xs text-slate-600">
                                  {line.myReview.comment || "No comment"}
                                </span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setReviewModal({ orderId: order._id, productId: line.productId, productName: line.name });
                                  setReviewRating(5);
                                  setReviewComment("");
                                  setReviewError(null);
                                  setReviewSuccess(null);
                                }}
                                className="inline-flex max-w-[220px] flex-col items-end gap-0.5 text-right"
                              >
                                <EmptyStars />
                                <span className="text-xs text-slate-500">Rate & Review</span>
                              </button>
                            )
                          ) : (
                            <span className="text-xs text-slate-400">Available after delivery</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 flex items-center justify-end">
                <p className="text-sm font-semibold text-slate-900">Grand Total: Rs {order.grandTotal}</p>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {!loading && pagination.totalRecords > 0 ? (
        <div className="mt-6 flex min-w-0 flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="text-center text-sm text-slate-600 sm:text-left">
            Showing{" "}
            <span className="font-medium text-slate-900">{(page - 1) * (pagination.pageSize || PAGE_SIZE) + 1}</span>
            –
            <span className="font-medium text-slate-900">
              {Math.min(page * (pagination.pageSize || PAGE_SIZE), pagination.totalRecords)}
            </span>{" "}
            of <span className="font-medium text-slate-900">{pagination.totalRecords}</span> orders
            <span className="text-slate-500"> · {pagination.pageSize || PAGE_SIZE} per page</span>
          </p>

          {pagination.totalPages > 1 ? (
            <nav
              className="flex min-w-0 flex-wrap items-center justify-center gap-1 sm:justify-end"
              aria-label="Orders pagination"
            >
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                aria-label="Previous page"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
                  <path
                    fillRule="evenodd"
                    d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              <div className="flex flex-wrap items-center justify-center gap-1">
                {getOrderListPageItems(page, pagination.totalPages).map((item, idx) =>
                  item === "ellipsis" ? (
                    <span key={`e-${idx}`} className="px-2 text-sm text-slate-400">
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      className={`min-h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition-colors ${
                        page === item
                          ? "bg-brand-900 text-white"
                          : "border border-transparent text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {item}
                    </button>
                  ),
                )}
              </div>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={page >= pagination.totalPages}
                className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                aria-label="Next page"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
                  <path
                    fillRule="evenodd"
                    d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </nav>
          ) : (
            <p className="text-center text-xs text-slate-500 sm:text-right">Page 1 of 1</p>
          )}
        </div>
      ) : null}

      {detailOrderId ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4 md:p-6">
          <button
            type="button"
            aria-label="Close order details"
            onClick={() => setDetailOrderId(null)}
            className="absolute inset-0 bg-slate-900/55 backdrop-blur-[2px] transition-opacity"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-detail-title"
            className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/20 sm:max-h-[min(90vh,880px)] sm:rounded-2xl"
          >
            <div className="shrink-0 border-b border-brand-100/80 bg-gradient-to-br from-brand-50 via-white to-slate-50 px-4 py-5 sm:px-8 sm:py-6">
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 id="order-detail-title" className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                    Order details
                  </h2>
                  {detailData || headerOrderPreview ? (
                    <div className="mt-3 flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2">
                      <span className="inline-flex min-w-0 items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200/80">
                        <Package className="h-4 w-4 shrink-0 text-brand-700" aria-hidden />
                        <span className="truncate">
                          {detailData?.orderNumber ?? headerOrderPreview?.orderNumber ?? "—"}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                        <Calendar className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                        {formatDate(detailData?.createdAt ?? headerOrderPreview?.createdAt)}
                      </span>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">Loading your order…</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDetailOrderId(null)}
                  className="shrink-0 rounded-full p-2 text-slate-500 transition-colors hover:bg-white/80 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-7">
              {detailLoading ? (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-600">
                  <span className="h-9 w-9 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
                  <p className="text-sm">Loading order…</p>
                </div>
              ) : null}
              {detailError ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {detailError}
                </div>
              ) : null}
              {detailData && !detailLoading ? (
                <div className="space-y-6 sm:space-y-8">
                  <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
                    <section className="min-w-0 lg:col-span-7">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <MapPin className="h-4 w-4 text-brand-600" aria-hidden />
                        Ship to
                      </div>
                      <div className="mt-2 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:p-5">
                        <div className="space-y-1.5 text-sm leading-relaxed text-slate-800">
                          {formatAddress(detailData.shippingAddress)
                            .split("\n")
                            .filter((line) => line.trim())
                            .map((line, i) => (
                              <p key={i}>{line}</p>
                            ))}
                        </div>
                      </div>
                    </section>

                    <div className="grid min-w-0 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1 lg:gap-4">
                      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <CreditCard className="h-4 w-4 text-slate-400" aria-hidden />
                          Payment
                        </div>
                        <p className="mt-2 text-sm font-medium text-slate-900">
                          {formatPaymentMethodLabel(detailData.paymentMethod)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <BadgeCheck className="h-4 w-4 text-slate-400" aria-hidden />
                          Payment status
                        </div>
                        <p className="mt-2">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${paymentDetailPillClass(detailData.paymentStatus)}`}
                          >
                            {formatStatusLabel(detailData.paymentStatus)}
                          </span>
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <Truck className="h-4 w-4 text-slate-400" aria-hidden />
                          Order status
                        </div>
                        <p className="mt-2">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${orderDetailStatusPillClass(detailData.orderStatus)}`}
                          >
                            {formatStatusLabel(detailData.orderStatus)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {detailData.items && detailData.items.length > 0 ? (
                    <section className="min-w-0">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Items in this order</h3>
                      <div className="mt-2 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white">
                        <table className="w-full min-w-[280px] text-left text-sm">
                          <thead className="border-b border-slate-200 bg-slate-50/95 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                              <th className="min-w-0 px-4 py-3 sm:px-5">Product</th>
                              <th className="whitespace-nowrap px-4 py-3 text-center sm:px-5">Qty</th>
                              <th className="whitespace-nowrap px-4 py-3 text-right sm:px-5">Price</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {detailData.items.map((line, idx) => (
                              <tr key={`${detailData._id}-${line.productId}-${idx}`}>
                                <td className="min-w-0 px-4 py-3 font-medium text-slate-900 sm:px-5">
                                  <span className="block truncate" title={line.name}>
                                    {line.name}
                                  </span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-center tabular-nums text-slate-700 sm:px-5">
                                  {line.qty}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-slate-900 sm:px-5">
                                  {formatLinePrice(line)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  ) : null}

                  <section className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50/90 via-white to-slate-50/80 p-5 sm:p-6">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-900/80">Order total</h3>
                    <dl className="mt-4 space-y-2 text-sm">
                      <div className="flex justify-between gap-4 text-slate-600">
                        <dt>Subtotal</dt>
                        <dd className="font-medium tabular-nums text-slate-800">Rs {detailData.subtotal}</dd>
                      </div>
                      <div className="flex justify-between gap-4 text-slate-600">
                        <dt>Shipping</dt>
                        <dd className="font-medium tabular-nums text-slate-800">Rs {detailData.shippingFee}</dd>
                      </div>
                      {Number(detailData.discountAmount) > 0 ? (
                        <div className="flex justify-between gap-4 text-brand-800">
                          <dt className="min-w-0">
                            Discount
                            {String(detailData.couponCode || "").trim()
                              ? ` (${String(detailData.couponCode).trim()})`
                              : ""}
                          </dt>
                          <dd className="shrink-0 font-medium tabular-nums">−Rs {Number(detailData.discountAmount)}</dd>
                        </div>
                      ) : null}
                      <div className="border-t border-brand-200/60 pt-3">
                        <div className="flex justify-between gap-4 text-base font-semibold text-slate-900">
                          <dt>Grand total</dt>
                          <dd className="tabular-nums text-brand-900">Rs {detailData.grandTotal}</dd>
                        </div>
                      </div>
                    </dl>
                  </section>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {returnModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close return request"
            onClick={() => !returnPending && setReturnModal(null)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="relative z-10 w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">Request a return</h2>
            <p className="mt-1 text-sm text-slate-600">Order {returnModal.orderNumber}</p>

            {returnError ? (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{returnError}</div>
            ) : null}

            <form
              className="mt-4 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!returnModal || !returnProductId || !returnReason.trim()) {
                  setReturnError("Choose a product and describe the reason.");
                  return;
                }
                setReturnError(null);
                setReturnPending(true);
                try {
                  const maxQ = selectedReturnLine?.qty ?? 1;
                  await createReturnRequest({
                    orderId: returnModal.orderId,
                    productId: returnProductId,
                    qty: Math.min(Math.max(1, returnQty), maxQ),
                    reason: returnReason.trim(),
                  });
                  setReturnModal(null);
                } catch (err) {
                  setReturnError(err instanceof Error ? err.message : "Return request failed.");
                } finally {
                  setReturnPending(false);
                }
              }}
            >
              <div>
                <label className="block text-sm font-medium text-slate-700">Product</label>
                <select
                  value={returnProductId}
                  onChange={(e) => {
                    setReturnProductId(e.target.value);
                    const line = returnModal?.lines.find((l) => String(l.productId) === e.target.value);
                    setReturnQty(line ? line.qty : 1);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                >
                  {returnModal.lines.map((line) => (
                    <option key={String(line.productId)} value={String(line.productId)}>
                      {line.name} (qty {line.qty})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Quantity to return</label>
                <input
                  type="number"
                  min={1}
                  max={selectedReturnLine?.qty ?? 1}
                  value={returnQty}
                  onChange={(e) => setReturnQty(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Reason</label>
                <textarea
                  rows={4}
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  required
                  placeholder="Describe the issue (required)"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <div className="flex min-w-0 flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReturnModal(null)}
                  disabled={returnPending}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={returnPending}
                  className="rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold hover:bg-gold-600 text-brand-950 disabled:opacity-60"
                >
                  {returnPending ? "Submitting…" : "Submit request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {reviewModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close review modal"
            onClick={closeReviewModal}
            className="absolute inset-0 bg-black/40"
          />
          <div className="relative z-10 w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">Rate & Review</h2>
            <p className="mt-1 text-sm text-slate-600">{reviewModal.productName}</p>

            {reviewError ? (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {reviewError}
              </div>
            ) : null}
            {reviewSuccess ? (
              <div className="mt-3 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-800">
                {reviewSuccess}
              </div>
            ) : null}

            <form
              className="mt-4 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!reviewModal) return;
                setReviewError(null);
                setReviewSuccess(null);
                if (reviewRating < 1 || reviewRating > 5) {
                  setReviewError("Rating must be between 1 and 5.");
                  return;
                }
                setReviewPending(true);
                try {
                  if (reviewModal.reviewId) {
                    await updateReview(reviewModal.reviewId, {
                      rating: reviewRating,
                      comment: reviewComment.trim(),
                    });
                    setReviewSuccess("Review updated successfully.");
                  } else {
                    await createReview({
                      productId: reviewModal.productId,
                      orderId: reviewModal.orderId,
                      rating: reviewRating,
                      comment: reviewComment.trim(),
                    });
                    setReviewSuccess("Review submitted successfully.");
                  }
                  const res = await getMyOrders(page, PAGE_SIZE);
                  setOrders(res.orders || []);
                  setPagination(res.pagination || DEFAULT_PAGINATION);
                } catch (err) {
                  setReviewError(err instanceof Error ? err.message : "Failed to submit review.");
                } finally {
                  setReviewPending(false);
                }
              }}
            >
              <div>
                <label className="block text-sm font-medium text-slate-700">Rating</label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value={5}>5 - Excellent</option>
                  <option value={4}>4 - Very good</option>
                  <option value={3}>3 - Good</option>
                  <option value={2}>2 - Fair</option>
                  <option value={1}>1 - Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Comment</label>
                <textarea
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Write your review..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>

              <div className="flex min-w-0 flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={closeReviewModal}
                  disabled={reviewPending}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewPending}
                  className="rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold hover:bg-gold-600 text-brand-950 disabled:opacity-60"
                >
                  {reviewPending ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}
