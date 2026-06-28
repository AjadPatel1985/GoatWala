import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export interface FarmStaffMember {
  _id: string;
  name: string;
  email: string;
  mobileNo?: string;
  isActive?: boolean;
  activeRoleName?: string;
  createdAt?: string;
  lastLoginAt?: string;
  staffProfile?: {
    farmId?: string;
    /** @deprecated use farmId */
    farmOwnerId?: string;
    jobTitle?: string;
  };
}

export interface StaffListResult {
  farmId?: string;
  farmName?: string;
  staff: FarmStaffMember[];
  limit: number | null;
  count: number;
}

/** Matches other farm admin APIs: /api/v1/farms/manage/:farmId/... */
function staffBase(farmId: string) {
  return `${ENDPOINTS.farms.manage}/${encodeURIComponent(farmId)}/staff`;
}

export async function listFarmStaff(farmId: string): Promise<StaffListResult> {
  const res = await api.get(staffBase(farmId));
  const data = unwrap<StaffListResult>(res);
  return {
    farmId: data.farmId ?? farmId,
    farmName: data.farmName,
    staff: Array.isArray(data.staff) ? data.staff : [],
    limit: data.limit ?? null,
    count: Number(data.count ?? 0),
  };
}

export interface CreateStaffPayload {
  name: string;
  email: string;
  password: string;
  mobileNo?: string;
  jobTitle?: string;
  isActive?: boolean;
}

export async function createFarmStaff(farmId: string, payload: CreateStaffPayload) {
  const res = await api.post(staffBase(farmId), payload);
  return unwrap<FarmStaffMember>(res);
}

export interface UpdateStaffPayload {
  name?: string;
  email?: string;
  password?: string;
  mobileNo?: string;
  jobTitle?: string;
  isActive?: boolean;
}

export async function updateFarmStaff(farmId: string, staffId: string, payload: UpdateStaffPayload) {
  const res = await api.patch(`${staffBase(farmId)}/${encodeURIComponent(staffId)}`, payload);
  return unwrap<FarmStaffMember>(res);
}

export async function resetFarmStaffPassword(farmId: string, staffId: string, password?: string) {
  const res = await api.post(`${staffBase(farmId)}/${encodeURIComponent(staffId)}/reset-password`, {
    ...(password ? { password } : {}),
  });
  return unwrap<{ farmId: string; staffId: string; temporaryPassword: string }>(res);
}
