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
  yearlyPriceInr: number;
  description?: string;
  isActive: boolean;
}

export async function listPublicPlans() {
  const res = await api.get(ENDPOINTS.farms.plansPublic);
  const data = unwrap<{ plans?: SubscriptionPlanDto[] }>(res);
  return Array.isArray(data.plans) ? data.plans : [];
}
