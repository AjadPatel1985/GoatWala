import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export type ApprovalStatus = "pending" | "approved" | "rejected";
export type YearlyFeeStatus = "pending" | "paid" | "overdue";

export interface FarmAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
}

export interface SubscriptionPlanRef {
  _id: string;
  name: string;
  slug?: string;
  yearlyPriceInr?: number;
  months?: number;
}

export interface FarmProfile {
  farmName?: string;
  ownerName?: string;
  mobileNo?: string;
  address?: FarmAddress;
  gstNumber?: string;
  documents?: string[];
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  reviewedAt?: string;
  subscriptionPlanId?: SubscriptionPlanRef | string;
  preferredPlanId?: SubscriptionPlanRef | string;
  yearlyFee?: {
    amountInr?: number;
    currency?: string;
    dueDate?: string;
    paidAt?: string;
    status?: YearlyFeeStatus;
    notes?: string;
  };
}

export interface FarmOwnerDto {
  _id: string;
  name: string;
  email: string;
  mobileNo?: string;
  profileImage?: string | null;
  activeRoleName: string;
  isActive?: boolean;
  farmProfile?: FarmProfile;
  createdAt?: string;
  updatedAt?: string;
}

export interface RegisterFarmPayload {
  name: string;
  email: string;
  password: string;
  mobileNo?: string;
  farmName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
  gstNumber?: string;
  planId?: string;
  profileImage?: File;
  documents?: File[];
}

export interface ListFarmsParams {
  page?: number;
  limit?: number;
  search?: string;
  approvalStatus?: ApprovalStatus | "";
  planId?: string;
}

function appendFarmFormFields(form: FormData, payload: RegisterFarmPayload) {
  form.append("name", payload.name);
  form.append("email", payload.email);
  form.append("password", payload.password);
  form.append("farmName", payload.farmName);
  form.append("line1", payload.line1);
  if (payload.line2) form.append("line2", payload.line2);
  form.append("city", payload.city);
  form.append("state", payload.state);
  form.append("pincode", payload.pincode);
  if (payload.country) form.append("country", payload.country);
  if (payload.mobileNo) form.append("mobileNo", payload.mobileNo);
  if (payload.gstNumber) form.append("gstNumber", payload.gstNumber);
  if (payload.planId) form.append("planId", payload.planId);
  if (payload.profileImage) form.append("profileImage", payload.profileImage);
  payload.documents?.forEach((doc) => form.append("documents", doc));
}

export async function registerFarmPublic(payload: RegisterFarmPayload) {
  const form = new FormData();
  appendFarmFormFields(form, payload);

  const res = await api.post(ENDPOINTS.farms.register, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return unwrap<FarmOwnerDto>(res);
}

export async function listFarmsManage(params: ListFarmsParams = {}) {
  const { page = 1, limit = 20, search, approvalStatus, planId } = params;
  const res = await api.get(ENDPOINTS.farms.manage, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(approvalStatus ? { approvalStatus } : {}),
      ...(planId ? { planId } : {}),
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

export async function getFarmManage(id: string) {
  const res = await api.get(`${ENDPOINTS.farms.manage}/${encodeURIComponent(id)}`);
  return unwrap<FarmOwnerDto>(res);
}

export async function approveFarmManage(
  id: string,
  payload: { subscriptionPlanId: string; dueDate?: string; amountInr?: number },
) {
  const res = await api.patch(`${ENDPOINTS.farms.manage}/${encodeURIComponent(id)}/approve`, payload);
  return unwrap<FarmOwnerDto>(res);
}

export async function rejectFarmManage(id: string, rejectionReason: string) {
  const res = await api.patch(`${ENDPOINTS.farms.manage}/${encodeURIComponent(id)}/reject`, {
    rejectionReason,
  });
  return unwrap<FarmOwnerDto>(res);
}

export async function createFarmManage(
  payload: RegisterFarmPayload & {
    autoApprove?: boolean;
    subscriptionPlanId?: string;
  },
) {
  const form = new FormData();
  appendFarmFormFields(form, payload);
  if (payload.autoApprove) form.append("autoApprove", "true");
  if (payload.subscriptionPlanId) form.append("subscriptionPlanId", payload.subscriptionPlanId);

  const res = await api.post(ENDPOINTS.farms.manage, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return unwrap<FarmOwnerDto>(res);
}

export interface UpdateFarmManagePayload {
  name?: string;
  email?: string;
  password?: string;
  mobileNo?: string;
  farmName?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  gstNumber?: string;
  isActive?: boolean;
}

export async function updateFarmManage(id: string, payload: UpdateFarmManagePayload) {
  const res = await api.patch(`${ENDPOINTS.farms.manage}/${encodeURIComponent(id)}`, payload);
  return unwrap<FarmOwnerDto>(res);
}
