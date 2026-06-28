import api from '@/api/axios'
import { ENDPOINTS } from '@/constants/api'

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T
  return (body?.data ?? body) as T
}

export interface AuditLogDto {
  _id: string
  module: string
  action: string
  message?: string
  entityId?: string
  createdAt?: string
  actor?: { _id?: string; name?: string; email?: string }
}

export async function listAuditLogsManage(params: { page?: number; limit?: number; module?: string; action?: string } = {}) {
  const { page = 1, limit = 20, module, action } = params
  const res = await api.get(ENDPOINTS.store.auditLogsManage, {
    params: { page, limit, ...(module ? { module } : {}), ...(action ? { action } : {}) },
  })
  const data = unwrap<{ logs?: AuditLogDto[]; pagination?: { totalRecords?: number; totalPages?: number; currentPage?: number; pageSize?: number } }>(res)
  const p = data.pagination ?? {}
  return {
    logs: Array.isArray(data.logs) ? data.logs : [],
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  }
}

