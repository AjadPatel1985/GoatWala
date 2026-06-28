import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Pill,
  LayoutGrid,
  ShoppingBag,
  MessageCircle,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip } from "recharts";
import {
  fetchLowStockProducts,
  fetchMonthRevenueInr,
  fetchOrderStatusCounts,
  fetchPharmaOverviewCounts,
  fetchRecentOrders,
  type OrderListItem,
  type OrderStatus,
  type ProductManageItem,
} from "@/services/pharmaDashboardService";
import { cn } from "@/utils/cn";

const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const PIE_COLORS = [
  "#0d9488",
  "#14b8a6",
  "#5eead4",
  "#0e7490",
  "#115e59",
  "#94a3b8",
];

function formatInr(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

function orderCustomerLabel(o: OrderListItem) {
  if (o.user?.name) return o.user.name;
  if (o.user?.email) return o.user.email;
  if (o.guestEmail) return o.guestEmail;
  return "Guest";
}

export function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [counts, setCounts] = useState<Awaited<
    ReturnType<typeof fetchPharmaOverviewCounts>
  > | null>(null);
  const [statusCounts, setStatusCounts] = useState<Record<OrderStatus, number> | null>(
    null,
  );
  const [revenue, setRevenue] = useState<{ sum: number; capHint: boolean } | null>(
    null,
  );
  const [recent, setRecent] = useState<OrderListItem[]>([]);
  const [lowStock, setLowStock] = useState<ProductManageItem[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [c, rev, sc, rec, low] = await Promise.all([
          fetchPharmaOverviewCounts(),
          fetchMonthRevenueInr(),
          fetchOrderStatusCounts(),
          fetchRecentOrders(8),
          fetchLowStockProducts(6),
        ]);
        if (cancelled) return;
        setCounts(c);
        setRevenue(rev);
        setStatusCounts(sc);
        setRecent(rec);
        setLowStock(low);
      } catch {
        if (!cancelled) {
          setError("Could not load dashboard data. Check that you are logged in as admin.");
          setCounts(null);
          setRevenue(null);
          setStatusCounts(null);
          setRecent([]);
          setLowStock([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const pieData = useMemo(() => {
    if (!statusCounts) return [];
    return (Object.keys(STATUS_LABEL) as OrderStatus[])
      .map((key) => ({
        name: STATUS_LABEL[key],
        value: statusCounts[key] ?? 0,
        key,
      }))
      .filter((d) => d.value > 0);
  }, [statusCounts]);

  const pieTotal = useMemo(
    () => pieData.reduce((s, d) => s + d.value, 0),
    [pieData],
  );

  const statCards = [
    {
      label: "Total orders",
      value: counts ? String(counts.totalOrders) : "—",
      icon: ShoppingBag,
      hint: "All-time",
      to: "/orders",
    },
    {
      label: "Customers",
      value: counts ? String(counts.totalCustomers) : "—",
      icon: Users,
      hint: "Registered shoppers",
      to: "/users",
    },
    {
      label: "Products",
      value: counts ? String(counts.totalProducts) : "—",
      icon: Pill,
      hint: "SKU count",
      to: "/products",
    },
    {
      label: "Categories",
      value: counts ? String(counts.totalCategories) : "—",
      icon: LayoutGrid,
      hint: "Catalog groups",
      to: "/categories",
    },
  ];

  return (
    <div className="min-w-0 w-full max-w-full space-y-6 sm:space-y-8 pb-8">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
          Pharma store overview
        </h1>
        <p className="text-sm text-slate-600 sm:text-base">
          Track orders, inventory, and customer activity for your online pharmacy.
        </p>
      </div>

      {error && (
        <div
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* KPI row */}
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, hint, to }) => (
          <button
            type="button"
            key={label}
            onClick={() => navigate(to)}
            className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 sm:p-5"
            aria-label={`Go to ${label}`}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Icon className="h-6 w-6" aria-hidden />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {label}
              </p>
              <p className="truncate text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">
                {loading ? "…" : value}
              </p>
              <p className="text-xs text-slate-500">{hint}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Revenue + month + inquiries */}
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3 lg:gap-6">
        <div className="md:col-span-2 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-teal-50/90 to-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                Revenue (this month)
              </p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900 sm:text-4xl">
                {loading || !revenue ? "…" : formatInr(revenue.sum)}
              </p>
              {revenue?.capHint && (
                <p className="mt-2 text-xs text-slate-600">
                  Sum from the latest batch of orders this month; totals may be higher if you have
                  many orders.
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-sm text-slate-700 shadow-sm ring-1 ring-teal-100">
              <TrendingUp className="h-4 w-4 text-teal-600" aria-hidden />
              <span>
                <span className="font-semibold tabular-nums">
                  {loading || !counts ? "…" : counts.ordersThisMonth}
                </span>{" "}
                orders this month
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-50 text-gold-700">
              <MessageCircle className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                New inquiries
              </p>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {loading || !counts ? "…" : counts.newContacts}
              </p>
              <p className="text-xs text-slate-500">Contact form — status “new”</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        {/* Order pipeline */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Order pipeline
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            How orders are distributed across fulfillment stages.
          </p>
          {loading || !statusCounts ? (
            <p className="mt-8 text-sm text-slate-500">Loading chart…</p>
          ) : pieTotal === 0 ? (
            <p className="mt-8 text-sm text-slate-500">No orders yet.</p>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              <div className="shrink-0">
                <PieChart width={220} height={220}>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={2}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={pieData[i].key} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [v, "Orders"]} />
                </PieChart>
              </div>
              <ul className="w-full min-w-0 space-y-2 text-sm sm:flex-1">
                {pieData.map((d, i) => (
                  <li
                    key={d.key}
                    className="flex items-center justify-between gap-2 border-b border-slate-100 py-1.5 last:border-0"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      <span className="truncate text-slate-700">{d.name}</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums text-slate-900">
                      {d.value}{" "}
                      <span className="text-slate-500">
                        ({Math.round((d.value / pieTotal) * 100)}%)
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Low stock */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-gold-600" aria-hidden />
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              Low stock (≤10 units)
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            SKUs that may need replenishment soon.
          </p>
          <ul className="mt-4 space-y-3">
            {loading ? (
              <li className="text-sm text-slate-500">Loading…</li>
            ) : lowStock.length === 0 ? (
              <li className="text-sm text-slate-500">No low-stock items on the first catalog page.</li>
            ) : (
              lowStock.map((p) => (
                <li
                  key={p._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{p.name}</p>
                    {p.sku && (
                      <p className="text-xs text-slate-500">SKU {p.sku}</p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-900">
                    {Number(p.stockQuantity ?? 0)} left
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        {/* Recent orders */}
        <div>
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Recent orders
          </h2>
          <p className="mt-1 text-sm text-slate-600">Latest activity across guest and logged-in checkout.</p>
          <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-slate-100">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2.5">Order</th>
                  <th className="px-3 py-2.5">Customer</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-slate-500">
                      Loading…
                    </td>
                  </tr>
                ) : recent.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-slate-500">
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  recent.map((o) => (
                    <tr key={o._id} className="border-b border-slate-100 last:border-0">
                      <td className="px-3 py-3">
                        <span className="font-medium text-slate-900">{o.orderNumber}</span>
                        <div className="text-xs text-slate-500">{formatDate(o.createdAt)}</div>
                      </td>
                      <td className="max-w-[140px] truncate px-3 py-3 text-slate-700">
                        {orderCustomerLabel(o)}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                            o.orderStatus === "delivered" && "bg-agro-100 text-agro-800",
                            o.orderStatus === "cancelled" && "bg-slate-200 text-slate-700",
                            o.orderStatus !== "delivered" &&
                              o.orderStatus !== "cancelled" &&
                              "bg-teal-100 text-teal-800",
                          )}
                        >
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-900">
                        {formatInr(Number(o.grandTotal ?? 0))}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
}
