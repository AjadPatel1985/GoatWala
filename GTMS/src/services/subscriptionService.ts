import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export type SubscriptionStatus = "active" | "unsubscribed";

export interface SubscriptionDto {
  _id: string;
  email: string;
  status: SubscriptionStatus;
  source?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ListSubscriptionsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: SubscriptionStatus | "";
}

export async function listSubscriptionsManage(params: ListSubscriptionsParams = {}) {
  const { page = 1, limit = 20, search, status } = params;
  const res = await api.get(ENDPOINTS.store.subscriptionsManage, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(status ? { status } : {}),
    },
  });
  const data = unwrap<{
    subscriptions?: SubscriptionDto[];
    pagination?: {
      totalRecords?: number;
      currentPage?: number;
      totalPages?: number;
      pageSize?: number;
    };
  }>(res);
  const p = data.pagination ?? {};
  return {
    subscriptions: Array.isArray(data.subscriptions) ? data.subscriptions : [],
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

export async function updateSubscriptionManage(
  id: string,
  payload: { email?: string; status?: SubscriptionStatus },
) {
  const res = await api.patch(
    `${ENDPOINTS.store.subscriptionsManage}/${encodeURIComponent(id)}`,
    payload,
  );
  return unwrap<SubscriptionDto>(res);
}

export async function deleteSubscriptionManage(id: string): Promise<void> {
  await api.delete(`${ENDPOINTS.store.subscriptionsManage}/${encodeURIComponent(id)}`);
}
