import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";
import type { FarmOwnerDto, YearlyFeeStatus } from "@/services/farmService";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export interface ListYearlyFeesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: YearlyFeeStatus | "";
  /** Only farms whose fee due date falls within the next N days (from today). */
  dueWithinDays?: number;
}

export async function listYearlyFeesManage(params: ListYearlyFeesParams = {}) {
  const { page = 1, limit = 20, search, status, dueWithinDays } = params;
  const res = await api.get(ENDPOINTS.farms.yearlyFeesManage, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(status ? { status } : {}),
      ...(dueWithinDays != null && dueWithinDays > 0 ? { dueWithinDays } : {}),
    },
  });
  const data = unwrap<{
    farms?: FarmOwnerDto[];
    pagination?: { totalRecords?: number; currentPage?: number; totalPages?: number; pageSize?: number };
  }>(res);
  const p = data.pagination ?? {};
  return {
    farms: Array.isArray(data.farms) ? data.farms : [],
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

export async function updateYearlyFeeManage(
  userId: string,
  payload: {
    subscriptionPlanId?: string;
    amountInr?: number;
    dueDate?: string;
    status?: YearlyFeeStatus;
    notes?: string;
    markPaid?: boolean;
  },
) {
  const res = await api.patch(
    `${ENDPOINTS.farms.yearlyFeesManage}/${encodeURIComponent(userId)}`,
    payload,
  );
  return unwrap<FarmOwnerDto>(res);
}
