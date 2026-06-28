import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export type ContactStatus = "new" | "read" | "replied" | "closed";

export interface ContactDto {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  adminNotes?: string;
  status: ContactStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface ListContactsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ContactStatus | "";
}

export async function listContactsManage(params: ListContactsParams = {}) {
  const { page = 1, limit = 20, search, status } = params;
  const res = await api.get(ENDPOINTS.store.contactsManage, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(status ? { status } : {}),
    },
  });
  const data = unwrap<{
    contacts?: ContactDto[];
    pagination?: {
      totalRecords?: number;
      currentPage?: number;
      totalPages?: number;
      pageSize?: number;
    };
  }>(res);
  const p = data.pagination ?? {};
  return {
    contacts: Array.isArray(data.contacts) ? data.contacts : [],
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

export async function updateContactManage(
  id: string,
  payload: { status?: ContactStatus; adminNotes?: string },
) {
  const res = await api.patch(`${ENDPOINTS.store.contactsManage}/${encodeURIComponent(id)}`, payload);
  return unwrap<ContactDto & { replyEmailSent?: boolean }>(res);
}

export async function deleteContactManage(id: string): Promise<void> {
  await api.delete(`${ENDPOINTS.store.contactsManage}/${encodeURIComponent(id)}`);
}

