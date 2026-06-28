import api from '@/api/axios'
import { ENDPOINTS } from '@/constants/api'

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T
  return (body?.data ?? body) as T
}

export type ReturnStatus = 'requested' | 'approved' | 'rejected' | 'picked' | 'refunded' | 'closed'

export interface ReturnRequestDto {
  _id: string
  order?: { _id?: string; orderNumber?: string; grandTotal?: number }
  orderNumberSnapshot?: string
  productId: string
  qty: number
  reason: string
  status: ReturnStatus
  refundAmount?: number
  refundNote?: string
  adminNote?: string
  createdAt?: string
  requestedBy?: { _id?: string; name?: string; email?: string }
}

export async function listReturnsManage(params: { page?: number; limit?: number; status?: string; search?: string } = {}) {
  const { page = 1, limit = 20, status, search } = params
  const res = await api.get(ENDPOINTS.store.returnsManage, {
    params: { page, limit, ...(status ? { status } : {}), ...(search?.trim() ? { search: search.trim() } : {}) },
  })
  const data = unwrap<{ returns?: ReturnRequestDto[]; pagination?: { totalRecords?: number; totalPages?: number; currentPage?: number; pageSize?: number } }>(res)
  const p = data.pagination ?? {}
  return {
    returns: Array.isArray(data.returns) ? data.returns : [],
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  }
}

export async function updateReturnManage(id: string, payload: Partial<Pick<ReturnRequestDto, 'status' | 'refundAmount' | 'refundNote' | 'adminNote'>>) {
  const res = await api.patch(`${ENDPOINTS.store.returnsManage}/${encodeURIComponent(id)}`, payload)
  return unwrap<ReturnRequestDto>(res)
}

