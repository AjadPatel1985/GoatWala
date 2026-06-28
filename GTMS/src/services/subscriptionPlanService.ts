import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export interface SubscriptionPlanDto {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  yearlyPriceInr: number;
  months: number;
  features?: string[];
  maxGoats?: number | null;
  isActive: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlanFormPayload {
  name: string;
  slug?: string;
  description?: string;
  yearlyPriceInr: number;
  months: number;
  features?: string[] | string;
  maxGoats?: number | null;
  isActive?: boolean;
  sortOrder?: number;
}

export async function listPublicPlans() {
  const res = await api.get(ENDPOINTS.farms.plansPublic);
  const data = unwrap<{ plans?: SubscriptionPlanDto[] }>(res);
  return Array.isArray(data.plans) ? data.plans : [];
}

export async function listPlansManage(params: { page?: number; limit?: number; isActive?: string } = {}) {
  const res = await api.get(ENDPOINTS.farms.plansManage, { params });
  const data = unwrap<{
    plans?: SubscriptionPlanDto[];
    pagination?: { totalRecords?: number; currentPage?: number; totalPages?: number };
  }>(res);
  return {
    plans: Array.isArray(data.plans) ? data.plans : [],
    pagination: data.pagination ?? {},
  };
}

export async function createPlanManage(payload: PlanFormPayload) {
  const res = await api.post(ENDPOINTS.farms.plansManage, payload);
  return unwrap<SubscriptionPlanDto>(res);
}

export async function updatePlanManage(id: string, payload: Partial<PlanFormPayload>) {
  const res = await api.patch(`${ENDPOINTS.farms.plansManage}/${encodeURIComponent(id)}`, payload);
  return unwrap<SubscriptionPlanDto>(res);
}

export async function deletePlanManage(id: string) {
  await api.delete(`${ENDPOINTS.farms.plansManage}/${encodeURIComponent(id)}`);
}
