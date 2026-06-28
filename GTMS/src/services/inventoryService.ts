import api from '@/api/axios'
import { ENDPOINTS } from '@/constants/api'

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T
  return (body?.data ?? body) as T
}

export interface InventoryAdjustmentDto {
  _id: string
  type: 'increase' | 'decrease' | 'set'
  quantity: number
  previousStock: number
  nextStock: number
  reason?: string
  createdAt?: string
  product?: { _id?: string; name?: string; sku?: string }
  createdBy?: { _id?: string; name?: string; email?: string }
}

export async function listInventoryAdjustments(params: { page?: number; limit?: number; productId?: string } = {}) {
  const { page = 1, limit = 20, productId } = params
  const res = await api.get(ENDPOINTS.store.inventoryAdjustments, {
    params: { page, limit, ...(productId ? { productId } : {}) },
  })
  const data = unwrap<{ adjustments?: InventoryAdjustmentDto[]; pagination?: { totalRecords?: number; totalPages?: number; currentPage?: number; pageSize?: number } }>(res)
  const p = data.pagination ?? {}
  return {
    adjustments: Array.isArray(data.adjustments) ? data.adjustments : [],
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  }
}

export async function createInventoryAdjustment(payload: { productId: string; type: 'increase' | 'decrease' | 'set'; quantity: number; reason?: string }) {
  const res = await api.post(ENDPOINTS.store.inventoryAdjustments, payload)
  return unwrap<InventoryAdjustmentDto>(res)
}

