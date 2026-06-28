import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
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
}

export async function registerFarmPublic(payload: RegisterFarmPayload) {
  const form = new FormData();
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

  const res = await api.post(ENDPOINTS.farms.register, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return unwrap(res);
}
