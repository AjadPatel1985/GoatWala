import api from '@/api/axios'
import { ENDPOINTS } from '@/constants/api'

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T
  return (body?.data ?? body) as T
}

export type OrderStatus = 'placed' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface ManageOrderUser {
  _id: string
  name?: string
  email?: string
  mobileNo?: string
}

export interface ManageOrderItem {
  productId: string
  name: string
  qty: number
  unitPrice: number
  lineTotal: number
  image?: string | null
}

export interface ManageOrderShipping {
  fullName?: string
  phone?: string
  line1?: string
  line2?: string
  landmark?: string
  city?: string
  state?: string
  pincode?: string
  country?: string
}

export interface ManageOrderShipment {
  carrier?: string
  trackingNumber?: string
  trackingUrl?: string
  notes?: string
  shippedAt?: string
}

export interface ManageOrderDto {
  _id: string
  orderNumber: string
  user?: ManageOrderUser | null
  guestSessionId?: string | null
  guestEmail?: string | null
  guestPhone?: string | null
  items: ManageOrderItem[]
  shippingAddress?: ManageOrderShipping | null
  shipment?: ManageOrderShipment | null
  subtotal: number
  shippingFee: number
  /** Coupon discount on subtotal (0 if none). */
  discountAmount?: number
  /** Applied coupon code when a discount was applied. */
  couponCode?: string
  grandTotal: number
  paymentMethod: string
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  createdAt?: string
  updatedAt?: string
}

export interface ListOrdersManageParams {
  page?: number
  limit?: number
  search?: string
  orderStatus?: OrderStatus | ''
  from?: string
  to?: string
}

export async function listOrdersManage(params: ListOrdersManageParams = {}) {
  const { page = 1, limit = 20, search, orderStatus, from, to } = params
  const res = await api.get(ENDPOINTS.store.ordersManage, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(orderStatus ? { orderStatus } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    },
  })

  const data = unwrap<{
    orders?: ManageOrderDto[]
    pagination?: {
      totalRecords?: number
      currentPage?: number
      totalPages?: number
      pageSize?: number
    }
  }>(res)

  const p = data.pagination ?? {}
  return {
    orders: Array.isArray(data.orders) ? data.orders : [],
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  }
}

export async function updateOrderManage(
  id: string,
  payload: {
    orderStatus?: OrderStatus
    paymentStatus?: PaymentStatus
    shipment?: Partial<ManageOrderShipment>
  },
) {
  const res = await api.patch(`${ENDPOINTS.store.orderManageById}/${encodeURIComponent(id)}`, payload)
  return unwrap<ManageOrderDto>(res)
}

export async function getOrderManageById(id: string) {
  const res = await api.get(`${ENDPOINTS.store.orderManageById}/${encodeURIComponent(id)}`)
  return unwrap<ManageOrderDto>(res)
}

