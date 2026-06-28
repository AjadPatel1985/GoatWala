import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Button, Input } from '@/components/ui'
import {
  getOrderManageById,
  updateOrderManage,
  type ManageOrderDto,
  type ManageOrderShipment,
  type OrderStatus,
  type PaymentStatus,
} from '@/services/orderService'
import { BASE_URL_IMAGE } from '@/constants/api'
import { cn } from '@/utils/cn'

const ORDER_STATUS_OPTIONS: OrderStatus[] = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']
const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = ['pending', 'paid', 'failed', 'refunded']

function fmtDate(v?: string) {
  if (!v) return '—'
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

function imageSrc(v?: string | null) {
  if (!v?.trim()) return null
  const s = v.trim()
  if (s.startsWith('http://') || s.startsWith('https://') || s.startsWith('data:')) return s
  return `${BASE_URL_IMAGE}${s.replace(/^\//, '')}`
}

function shippingLine(o: ManageOrderDto) {
  const a = o.shippingAddress
  if (!a) return '—'
  const parts = [a.fullName, a.phone, a.line1, a.line2, a.landmark, a.city, a.state, a.pincode, a.country]
    .map((x) => (x ? String(x).trim() : ''))
    .filter(Boolean)
  return parts.length ? parts.join(', ') : '—'
}

function shipmentDraftFromOrder(o: ManageOrderDto): ManageOrderShipment {
  const s = o.shipment
  return {
    carrier: s?.carrier ?? '',
    trackingNumber: s?.trackingNumber ?? '',
    trackingUrl: s?.trackingUrl ?? '',
    notes: s?.notes ?? '',
  }
}

const statusPillClass =
  'inline-flex w-fit max-w-full rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset'

function orderStatusBadgeClass(status: OrderStatus) {
  switch (status) {
    case 'delivered':
      return 'bg-agro-100 text-agro-800 ring-agro-200/80'
    case 'cancelled':
      return 'bg-red-50 text-red-800 ring-red-200/80'
    case 'shipped':
    case 'packed':
      return 'bg-sky-100 text-sky-900 ring-sky-200/80'
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-200/80'
  }
}

function paymentBadgeClass(status: PaymentStatus) {
  if (status === 'paid') return 'bg-agro-50 text-agro-800 ring-agro-100'
  if (status === 'failed' || status === 'refunded') return 'bg-gold-50 text-gold-900 ring-gold-100'
  return 'bg-slate-100 text-slate-600 ring-slate-200/80'
}

function paymentMethodBadgeClass(method: string) {
  const m = (method || '').toLowerCase().trim()
  if (m === 'stripe') return 'bg-violet-100 text-violet-900 ring-violet-200/80'
  if (m === 'cod') return 'bg-teal-100 text-teal-900 ring-teal-200/80'
  if (m === 'online_pending') return 'bg-gold-100 text-gold-900 ring-gold-200/80'
  return 'bg-indigo-50 text-indigo-900 ring-indigo-200/80'
}

function paymentMethodLabel(method: string) {
  const raw = (method || '').trim()
  if (!raw) return '—'
  return raw.replace(/_/g, ' ')
}

/** Whole currency amounts in summaries (matches typical order totals). */
function formatOrderMoney(n: number) {
  return Number(n).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

export function OrderDetails() {
  const navigate = useNavigate()
  const { orderId } = useParams()
  const [loading, setLoading] = useState(true)
  const [order, setOrder] = useState<ManageOrderDto | null>(null)
  const [draftOrderStatus, setDraftOrderStatus] = useState<OrderStatus>('placed')
  const [draftPaymentStatus, setDraftPaymentStatus] = useState<PaymentStatus>('pending')
  const [draftShipment, setDraftShipment] = useState<ManageOrderShipment>({
    carrier: '',
    trackingNumber: '',
    trackingUrl: '',
    notes: '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!orderId) return
    const run = async () => {
      setLoading(true)
      try {
        const res = await getOrderManageById(orderId)
        setOrder(res)
        setDraftOrderStatus(res.orderStatus)
        setDraftPaymentStatus(res.paymentStatus)
        setDraftShipment(shipmentDraftFromOrder(res))
      } catch (err: unknown) {
        const msg =
          err && typeof err === 'object' && 'response' in err
            ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
            : undefined
        toast.error(msg || 'Failed to load order details.')
        navigate('/orders', { replace: true })
      } finally {
        setLoading(false)
      }
    }
    void run()
  }, [orderId, navigate])

  const orderTimeline = useMemo(() => {
    const current = order?.orderStatus
    return ORDER_STATUS_OPTIONS.map((s) => ({
      value: s,
      active: s === current,
      done: current ? ORDER_STATUS_OPTIONS.indexOf(s) <= ORDER_STATUS_OPTIONS.indexOf(current) : false,
    }))
  }, [order?.orderStatus])

  const onSaveOrder = async () => {
    if (!order?._id) return
    setSaving(true)
    try {
      const updated = await updateOrderManage(order._id, {
        orderStatus: draftOrderStatus,
        paymentStatus: draftPaymentStatus,
        shipment: draftShipment,
      })
      setOrder(updated)
      setDraftOrderStatus(updated.orderStatus)
      setDraftPaymentStatus(updated.paymentStatus)
      setDraftShipment(shipmentDraftFromOrder(updated))
      toast.success('Order updated.')
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined
      toast.error(msg || 'Failed to update order.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Loading order details…</p>
  }

  if (!order) {
    return <p className="text-sm text-slate-500">Order not found.</p>
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Order Details</h1>
          <p className="mt-1 text-sm text-slate-600">{order.orderNumber}</p>
        </div>
        <Button type="button" variant="secondary" onClick={() => navigate('/orders')}>
          Back to Orders
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Order Summary</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <p>
              <span className="font-medium text-slate-700">Created:</span> {fmtDate(order.createdAt)}
            </p>
            <p>
              <span className="font-medium text-slate-700">Updated:</span> {fmtDate(order.updatedAt)}
            </p>
            <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
              <span className="font-medium text-slate-700">Payment Method</span>
              {order.paymentMethod?.trim() ? (
                <span
                  className={cn(statusPillClass, paymentMethodBadgeClass(order.paymentMethod))}
                  title={order.paymentMethod}
                >
                  {paymentMethodLabel(order.paymentMethod)}
                </span>
              ) : (
                <span className="text-slate-500">—</span>
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="font-medium text-slate-700">Payment Status</span>
              <span className={cn(statusPillClass, paymentBadgeClass(order.paymentStatus))}>
                {order.paymentStatus || '—'}
              </span>
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="font-medium text-slate-700">Order Status</span>
              <span className={cn(statusPillClass, orderStatusBadgeClass(order.orderStatus))}>
                {order.orderStatus || '—'}
              </span>
            </div>
            {Number(order.discountAmount) > 0 ? (
              <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
                <span className="font-medium text-slate-700">Coupon</span>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      statusPillClass,
                      'bg-teal-50 font-mono text-[11px] font-semibold uppercase tracking-wide text-teal-900 ring-teal-200/80',
                    )}
                    title="Applied coupon code"
                  >
                    {String(order.couponCode || '').trim() || '—'}
                  </span>
                  <span
                    className={cn(
                      statusPillClass,
                      'bg-agro-50 text-[11px] font-semibold tabular-nums text-agro-900 ring-agro-200/80',
                    )}
                    title="Discount on subtotal"
                  >
                    −{formatOrderMoney(Number(order.discountAmount))}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Customer</h2>
          <div className="mt-3 space-y-1 text-sm text-slate-700">
            <p>{order.user?.name || 'Guest'}</p>
            <p>{order.user?.email || order.guestEmail || '—'}</p>
            <p>{order.user?.mobileNo || order.guestPhone || '—'}</p>
          </div>
          <p className="mt-3 text-sm text-slate-700">
            <span className="font-medium">Shipping:</span> {shippingLine(order)}
          </p>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Update status &amp; shipment</h2>
        <p className="mt-1 text-xs text-slate-500">
          Saving carrier or tracking changes emails the customer when those values change.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="min-w-0">
            <label htmlFor="detail-order-status" className="text-xs font-medium text-slate-600">
              Order status
            </label>
            <select
              id="detail-order-status"
              value={draftOrderStatus}
              onChange={(e) => setDraftOrderStatus(e.target.value as OrderStatus)}
              className="mt-1 h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {ORDER_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="detail-pay-status" className="text-xs font-medium text-slate-600">
              Payment status
            </label>
            <select
              id="detail-pay-status"
              value={draftPaymentStatus}
              onChange={(e) => setDraftPaymentStatus(e.target.value as PaymentStatus)}
              className="mt-1 h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {PAYMENT_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0 md:col-span-2 lg:col-span-1 lg:flex lg:items-end">
            <Button
              type="button"
              disabled={saving}
              onClick={() => void onSaveOrder()}
              className="h-11 w-full bg-indigo-950 text-white hover:bg-indigo-900 lg:w-auto lg:min-w-[120px]"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="detail-carrier" className="text-xs font-medium text-slate-600">
              Carrier
            </label>
            <Input
              id="detail-carrier"
              value={draftShipment.carrier}
              onChange={(e) => setDraftShipment((s) => ({ ...s, carrier: e.target.value }))}
              placeholder="e.g. Blue Dart, Delhivery"
              className="mt-1"
            />
          </div>
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="detail-tracking" className="text-xs font-medium text-slate-600">
              Tracking number
            </label>
            <Input
              id="detail-tracking"
              value={draftShipment.trackingNumber}
              onChange={(e) => setDraftShipment((s) => ({ ...s, trackingNumber: e.target.value }))}
              placeholder="AWB / tracking ID"
              className="mt-1"
            />
          </div>
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="detail-track-url" className="text-xs font-medium text-slate-600">
              Tracking URL (https)
            </label>
            <Input
              id="detail-track-url"
              value={draftShipment.trackingUrl}
              onChange={(e) => setDraftShipment((s) => ({ ...s, trackingUrl: e.target.value }))}
              placeholder="https://..."
              className="mt-1"
            />
          </div>
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="detail-ship-notes" className="text-xs font-medium text-slate-600">
              Notes (optional)
            </label>
            <Input
              id="detail-ship-notes"
              value={draftShipment.notes}
              onChange={(e) => setDraftShipment((s) => ({ ...s, notes: e.target.value }))}
              placeholder="Shown in customer email"
              className="mt-1"
            />
          </div>
        </div>
        {order.shipment?.shippedAt ? (
          <p className="mt-3 text-xs text-slate-500">
            First shipment recorded: {fmtDate(order.shipment.shippedAt)}
          </p>
        ) : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Order Timeline</h2>
        <div className="mt-3 flex min-w-0 flex-wrap gap-2">
          {orderTimeline.map((step) => (
            <span
              key={step.value}
              className={
                `inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ` +
                (step.active
                  ? 'bg-indigo-100 text-indigo-800'
                  : step.done
                    ? 'bg-agro-100 text-agro-800'
                    : 'bg-slate-200 text-slate-700')
              }
            >
              {step.value}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Items</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-[720px] w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 font-semibold text-slate-700">Item</th>
                <th className="px-3 py-2 font-semibold text-slate-700">Qty</th>
                <th className="px-3 py-2 font-semibold text-slate-700">Unit Price</th>
                <th className="px-3 py-2 font-semibold text-slate-700">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((it, idx) => (
                <tr key={`${order._id}-${it.productId}-${idx}`} className="border-t border-slate-100">
                  <td className="px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="h-10 w-10 overflow-hidden rounded bg-slate-100">
                        {imageSrc(it.image) ? (
                          <img src={imageSrc(it.image) ?? ''} alt="" className="h-full w-full object-cover" />
                        ) : null}
                      </div>
                      <span className="truncate text-slate-800">{it.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-slate-700">{it.qty}</td>
                  <td className="px-3 py-2 text-slate-700">{it.unitPrice}</td>
                  <td className="px-3 py-2 text-slate-700">{it.lineTotal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-col items-end gap-1.5 text-sm">
          <p>
            <span className="font-medium text-slate-700">Subtotal:</span>{' '}
            <span className="tabular-nums text-slate-900">{formatOrderMoney(Number(order.subtotal))}</span>
          </p>
          {Number(order.discountAmount) > 0 ? (
            <p className="inline-flex flex-wrap items-center justify-end gap-1.5 text-agro-900">
              <span className="font-medium text-slate-700">Discount</span>
              {String(order.couponCode || '').trim() ? (
                <span
                  className={cn(
                    statusPillClass,
                    'bg-teal-50 font-mono text-[10px] font-semibold uppercase text-teal-900 ring-teal-200/80',
                  )}
                >
                  {String(order.couponCode).trim()}
                </span>
              ) : null}
              <span className="font-semibold tabular-nums">−{formatOrderMoney(Number(order.discountAmount))}</span>
            </p>
          ) : null}
          <p>
            <span className="font-medium text-slate-700">Shipping:</span>{' '}
            <span className="tabular-nums text-slate-900">{formatOrderMoney(Number(order.shippingFee))}</span>
          </p>
          <p className="border-t border-slate-200 pt-1.5 font-semibold text-slate-900">
            <span className="font-medium">Grand Total:</span>{' '}
            <span className="tabular-nums">{formatOrderMoney(Number(order.grandTotal))}</span>
          </p>
        </div>
      </section>
    </div>
  )
}

