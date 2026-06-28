import api from '@/api/axios'
import { ENDPOINTS } from '@/constants/api'

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T
  return (body?.data ?? body) as T
}

export interface CouponDto {
  _id: string
  code: string
  title: string
  description?: string
  discountType: 'flat' | 'percent'
  discountValue: number
  minCartAmount?: number
  maxDiscountAmount?: number | null
  usageLimit?: number
  usageCount?: number
  startsAt?: string | null
  expiresAt?: string | null
  isActive?: boolean
}

export async function listCouponsManage(params: { page?: number; limit?: number; search?: string; isActive?: '' | 'true' | 'false' } = {}) {
  const { page = 1, limit = 20, search, isActive } = params
  const res = await api.get(ENDPOINTS.store.couponsManage, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(isActive ? { isActive } : {}),
    },
  })
  const data = unwrap<{ coupons?: CouponDto[]; pagination?: { totalRecords?: number; totalPages?: number; currentPage?: number; pageSize?: number } }>(res)
  const p = data.pagination ?? {}
  return {
    coupons: Array.isArray(data.coupons) ? data.coupons : [],
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  }
}

export async function createCoupon(payload: Partial<CouponDto>) {
  const res = await api.post(ENDPOINTS.store.couponsRoot, payload)
  return unwrap<CouponDto>(res)
}

export async function updateCoupon(id: string, payload: Partial<CouponDto>) {
  const res = await api.patch(`${ENDPOINTS.store.couponsRoot}/${encodeURIComponent(id)}`, payload)
  return unwrap<CouponDto>(res)
}

export async function deleteCoupon(id: string) {
  await api.delete(`${ENDPOINTS.store.couponsRoot}/${encodeURIComponent(id)}`)
}

