import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

/** Backend wraps payloads as `{ status, message, data }` from `sendResponse`. */
function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

const ORDER_STATUSES = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderListItem {
  _id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus?: string;
  grandTotal: number;
  createdAt: string;
  guestEmail?: string | null;
  user?: { name?: string; email?: string } | null;
}

export interface ProductManageItem {
  _id: string;
  name: string;
  stockQuantity?: number;
  price?: number;
  sku?: string;
  images?: string[];
}

export interface FeaturedProduct {
  _id: string;
  name: string;
  price?: number;
  shortDescription?: string;
  images?: string[];
}

async function paginationTotal(
  url: string,
  params: Record<string, string | number | undefined>,
): Promise<number> {
  const res = await api.get(url, { params: { ...params, page: 1, limit: 1 } });
  const data = unwrap<{ pagination?: { totalRecords?: number } }>(res);
  return Number(data?.pagination?.totalRecords ?? 0);
}

/** Parallel KPI counts for the admin overview. */
export async function fetchPharmaOverviewCounts(): Promise<{
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  totalCategories: number;
  newContacts: number;
  ordersThisMonth: number;
}> {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  const from = start.toISOString();
  const to = new Date().toISOString();

  const [
    totalOrders,
    totalCustomers,
    totalProducts,
    totalCategories,
    newContacts,
    ordersThisMonth,
  ] = await Promise.all([
    paginationTotal(ENDPOINTS.store.ordersManage, {}),
    paginationTotal(ENDPOINTS.auth.users, { role: "customer" }),
    paginationTotal(ENDPOINTS.store.productsManage, {}),
    paginationTotal(ENDPOINTS.categories.manage, {}),
    paginationTotal(ENDPOINTS.store.contactsManage, { status: "new" }),
    paginationTotal(ENDPOINTS.store.ordersManage, { from, to }),
  ]);

  return {
    totalOrders,
    totalCustomers,
    totalProducts,
    totalCategories,
    newContacts,
    ordersThisMonth,
  };
}

/** Count orders per fulfillment status (for pie / summary). */
export async function fetchOrderStatusCounts(): Promise<Record<OrderStatus, number>> {
  const entries = await Promise.all(
    ORDER_STATUSES.map(async (status) => {
      const n = await paginationTotal(ENDPOINTS.store.ordersManage, { orderStatus: status });
      return [status, n] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<OrderStatus, number>;
}

/**
 * Sum `grandTotal` for orders in the current calendar month (first page, up to 100 rows).
 * If more orders exist, `capHint` is true — total revenue may be higher.
 */
export async function fetchMonthRevenueInr(): Promise<{ sum: number; capHint: boolean }> {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  const from = start.toISOString();
  const to = new Date().toISOString();

  const res = await api.get(ENDPOINTS.store.ordersManage, {
    params: { page: 1, limit: 100, from, to },
  });
  const data = unwrap<{
    orders?: OrderListItem[];
    pagination?: { totalRecords?: number };
  }>(res);
  const orders = Array.isArray(data?.orders) ? data.orders : [];
  const totalRecords = Number(data?.pagination?.totalRecords ?? orders.length);
  let sum = 0;
  for (const o of orders) {
    sum += Number(o.grandTotal ?? 0);
  }
  const capHint = totalRecords > orders.length;
  return { sum, capHint };
}

export async function fetchRecentOrders(limit = 8): Promise<OrderListItem[]> {
  const res = await api.get(ENDPOINTS.store.ordersManage, {
    params: { page: 1, limit },
  });
  const data = unwrap<{ orders?: OrderListItem[] }>(res);
  return Array.isArray(data?.orders) ? data.orders : [];
}

export async function fetchLowStockProducts(maxItems = 6): Promise<ProductManageItem[]> {
  const res = await api.get(ENDPOINTS.store.productsManage, {
    params: { page: 1, limit: 80, isActive: "true" },
  });
  const data = unwrap<{ products?: ProductManageItem[] }>(res);
  const products = Array.isArray(data?.products) ? data.products : [];
  const low = products.filter((p) => Number(p.stockQuantity ?? 0) <= 10);
  low.sort((a, b) => Number(a.stockQuantity ?? 0) - Number(b.stockQuantity ?? 0));
  return low.slice(0, maxItems);
}

export async function fetchFeaturedProducts(limit = 6): Promise<FeaturedProduct[]> {
  const res = await api.get(ENDPOINTS.store.productsFeatured, {
    params: { limit },
  });
  const data = unwrap<{ products?: FeaturedProduct[] }>(res);
  return Array.isArray(data?.products) ? data.products : [];
}
