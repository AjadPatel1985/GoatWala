import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Save } from 'lucide-react'
import { toast } from 'react-toastify'
import { Button, Input, Pagination } from '@/components/ui'
import { Modal } from '@/components/ui/Modal'
import {
  listOrdersManage,
  updateOrderManage,
  type ManageOrderDto,
  type ManageOrderShipment,
  type OrderStatus,
  type PaymentStatus,
} from '@/services/orderService'
import { cn } from '@/utils/cn'

const PAGE_SIZE = 10
const ORDER_STATUS_OPTIONS: OrderStatus[] = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']
const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = ['pending', 'paid', 'failed', 'refunded']

function fmtDate(v?: string) {
  if (!v) return '—'
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString()
}

function shippingLine(o: ManageOrderDto) {
  const a = o.shippingAddress
  if (!a) return '—'
  const parts = [a.fullName, a.phone, a.line1, a.line2, a.landmark, a.city, a.state, a.pincode, a.country]
    .map((x) => (x ? String(x).trim() : ''))
    .filter(Boolean)
  return parts.length ? parts.join(', ') : '—'
}

function truncate(s: string, max: number) {
  const t = s.trim()
  if (t.length <= max) return t
  return `${t.slice(0, max - 1)}…`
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

export function Orders() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<ManageOrderDto[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalRecords, setTotalRecords] = useState(0)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | ''>('')

  const [draftStatus, setDraftStatus] = useState<Record<string, OrderStatus>>({})
  const [draftPayment, setDraftPayment] = useState<Record<string, PaymentStatus>>({})
  const [draftShipment, setDraftShipment] = useState<Record<string, ManageOrderShipment>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  /** When saving a transition to `shipped`, collect carrier / tracking first. */
  const [pendingShipOrder, setPendingShipOrder] = useState<ManageOrderDto | null>(null)
  const [shipModalDraft, setShipModalDraft] = useState<ManageOrderShipment>({
    carrier: '',
    trackingNumber: '',
    trackingUrl: '',
    notes: '',
  })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listOrdersManage({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        orderStatus: orderStatusFilter || undefined,
      })
      setItems(res.orders)
      setTotalPages(res.pagination.totalPages)
      setTotalRecords(res.pagination.totalRecords)
      setDraftStatus(Object.fromEntries(res.orders.map((x) => [x._id, x.orderStatus])))
      setDraftPayment(Object.fromEntries(res.orders.map((x) => [x._id, x.paymentStatus])))
      setDraftShipment(Object.fromEntries(res.orders.map((x) => [x._id, shipmentDraftFromOrder(x)])))
    } catch {
      toast.error('Failed to load orders.')
      setItems([])
      setTotalPages(1)
      setTotalRecords(0)
    } finally {
      setLoading(false)
    }
  }, [page, search, orderStatusFilter])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const t = window.setTimeout(() => {
      const next = searchInput.trim()
      setPage(1)
      setSearch(next)
    }, 350)
    return () => window.clearTimeout(t)
  }, [searchInput])

  const persistOrder = async (order: ManageOrderDto, shipment: ManageOrderShipment): Promise<boolean> => {
    const nextOrderStatus = draftStatus[order._id]
    const nextPaymentStatus = draftPayment[order._id]
    setSavingId(order._id)
    try {
      await updateOrderManage(order._id, {
        orderStatus: nextOrderStatus,
        paymentStatus: nextPaymentStatus,
        shipment,
      })
      toast.success(`Order ${order.orderNumber} updated.`)
      await load()
      return true
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined
      toast.error(msg || 'Failed to update order.')
      return false
    } finally {
      setSavingId(null)
    }
  }

  const onSave = async (order: ManageOrderDto) => {
    const nextOrderStatus = draftStatus[order._id]
    if (nextOrderStatus === 'shipped' && order.orderStatus !== 'shipped') {
      setPendingShipOrder(order)
      setShipModalDraft(draftShipment[order._id] ?? shipmentDraftFromOrder(order))
      return
    }
    await persistOrder(order, draftShipment[order._id] ?? shipmentDraftFromOrder(order))
  }

  const closeShipModal = () => {
    if (pendingShipOrder) {
      setDraftStatus((prev) => ({
        ...prev,
        [pendingShipOrder._id]: pendingShipOrder.orderStatus,
      }))
    }
    setPendingShipOrder(null)
  }

  const confirmShipModal = async () => {
    if (!pendingShipOrder) return
    const ok = await persistOrder(pendingShipOrder, shipModalDraft)
    if (ok) {
      setDraftShipment((prev) => ({
        ...prev,
        [pendingShipOrder._id]: shipModalDraft,
      }))
      setPendingShipOrder(null)
    }
  }

  const rangeStart = totalRecords === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(page * PAGE_SIZE, totalRecords)

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Orders</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage order status and fulfillment ({totalRecords} total
          {search || orderStatusFilter ? ' · filtered' : ''}).
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md">
          <label htmlFor="orders-search" className="text-xs font-medium text-slate-600">
            Search
          </label>
          <Input
            id="orders-search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Order no, name, email"
            className="min-w-0"
          />
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:min-w-[200px]">
          <label htmlFor="orders-status" className="text-xs font-medium text-slate-600">
            Order status
          </label>
          <select
            id="orders-status"
            value={orderStatusFilter}
            onChange={(e) => {
              setOrderStatusFilter(e.target.value as OrderStatus | '')
              setPage(1)
            }}
            className="h-11 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All</option>
            {ORDER_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-[1240px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/95">
                <th className="w-12 whitespace-nowrap px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  #
                </th>
                <th className="min-w-[140px] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Order
                </th>
                <th className="min-w-[160px] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Customer
                </th>
                <th className="min-w-[200px] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Ship to
                </th>
                <th className="w-20 whitespace-nowrap px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Items
                </th>
                <th className="min-w-[128px] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Status
                </th>
                <th className="min-w-[120px] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Payment
                </th>
                <th className="min-w-[120px] max-w-[180px] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Coupon
                </th>
                <th className="w-24 whitespace-nowrap px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Total
                </th>
                <th className="min-w-[140px] px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-slate-500">
                    Loading orders…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-slate-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                items.map((o, idx) => {
                  const shipFull = shippingLine(o)
                  const st = draftStatus[o._id] ?? o.orderStatus
                  const pay = draftPayment[o._id] ?? o.paymentStatus
                  const itemCount = o.items?.length ?? 0
                  return (
                    <tr
                      key={o._id}
                      className="border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-500">
                        {(page - 1) * PAGE_SIZE + idx + 1}
                      </td>
                      <td className="min-w-0 px-3 py-3">
                        <p className="font-semibold text-slate-900">{o.orderNumber}</p>
                        <p className="text-xs text-slate-500">{fmtDate(o.createdAt)}</p>
                      </td>
                      <td className="min-w-0 px-3 py-3">
                        <p className="truncate font-medium text-slate-900" title={o.user?.name || 'Guest'}>
                          {o.user?.name || 'Guest'}
                        </p>
                        <p className="truncate text-xs text-slate-600" title={o.user?.email || o.guestEmail || ''}>
                          {o.user?.email || o.guestEmail || '—'}
                        </p>
                        <p className="truncate text-xs text-slate-500">{o.user?.mobileNo || o.guestPhone || '—'}</p>
                      </td>
                      <td className="min-w-0 max-w-[280px] px-3 py-3">
                        <p className="line-clamp-2 text-xs leading-relaxed text-slate-600" title={shipFull}>
                          {truncate(shipFull, 120)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">{itemCount}</td>
                      <td className="min-w-0 px-3 py-3">
                        <div className="flex flex-col gap-1.5">
                          <span
                            className={cn(
                              'inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset',
                              orderStatusBadgeClass(st),
                            )}
                          >
                            {st}
                          </span>
                          <select
                            value={st}
                            onChange={(e) =>
                              setDraftStatus((prev) => ({
                                ...prev,
                                [o._id]: e.target.value as OrderStatus,
                              }))
                            }
                            className="h-9 min-w-0 max-w-[140px] rounded-lg border border-slate-200 bg-white px-2 text-xs shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            aria-label={`Order status for ${o.orderNumber}`}
                          >
                            {ORDER_STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="min-w-0 px-3 py-3">
                        <div className="flex flex-col gap-1.5">
                          <span
                            className={cn(
                              'inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset',
                              paymentBadgeClass(pay),
                            )}
                          >
                            {pay}
                          </span>
                          <select
                            value={pay}
                            onChange={(e) =>
                              setDraftPayment((prev) => ({
                                ...prev,
                                [o._id]: e.target.value as PaymentStatus,
                              }))
                            }
                            className="h-9 min-w-0 max-w-[120px] rounded-lg border border-slate-200 bg-white px-2 text-xs shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            aria-label={`Payment status for ${o.orderNumber}`}
                          >
                            {PAYMENT_STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="min-w-0 max-w-[180px] px-3 py-3">
                        {Number(o.discountAmount) > 0 ? (
                          <div className="flex min-w-0 flex-col gap-0.5 text-xs">
                            <p
                              className="truncate font-mono font-semibold text-slate-900"
                              title={String(o.couponCode || '').trim() || undefined}
                            >
                              {String(o.couponCode || '').trim() || '—'}
                            </p>
                            <p className="tabular-nums text-agro-800">−{Number(o.discountAmount)}</p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-semibold tabular-nums text-slate-900">
                        {o.grandTotal}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            className="h-9 shrink-0 gap-1.5 px-3 text-xs"
                            onClick={() => navigate(`/orders/${encodeURIComponent(o._id)}`)}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden />
                            View
                          </Button>
                          <Button
                            type="button"
                            disabled={savingId === o._id}
                            onClick={() => void onSave(o)}
                            className="h-9 shrink-0 gap-1.5 bg-indigo-950 px-3 text-xs text-white hover:bg-indigo-900"
                          >
                            <Save className="h-3.5 w-3.5" aria-hidden />
                            {savingId === o._id ? '…' : 'Save'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!loading && totalRecords > 0 ? (
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            Showing <span className="font-medium text-slate-900">{rangeStart}</span>–
            <span className="font-medium text-slate-900">{rangeEnd}</span> of{' '}
            <span className="font-medium text-slate-900">{totalRecords}</span>
            <span className="text-slate-500"> · {PAGE_SIZE} per page</span>
          </p>
          {totalPages > 1 ? (
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} className="justify-end" />
          ) : (
            <p className="text-xs text-slate-500">Page 1 of 1</p>
          )}
        </div>
      ) : null}

      <Modal
        isOpen={!!pendingShipOrder}
        onClose={closeShipModal}
        title={pendingShipOrder ? `Mark shipped — ${pendingShipOrder.orderNumber}` : 'Shipment'}
        size="lg"
        footer={
          <>
            <Button type="button" variant="secondary" onClick={closeShipModal}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={savingId === pendingShipOrder?._id}
              onClick={() => void confirmShipModal()}
              className="bg-indigo-950 text-white hover:bg-indigo-900"
            >
              {savingId === pendingShipOrder?._id ? 'Saving…' : 'Save & mark shipped'}
            </Button>
          </>
        }
      >
        {pendingShipOrder ? (
          <div className="space-y-4 text-sm">
            <p className="text-slate-600">
              Add carrier and tracking so the customer can be notified. You can leave fields blank only if you will
              add them later from order details.
            </p>
            <div className="min-w-0">
              <label htmlFor="orders-modal-carrier" className="text-xs font-medium text-slate-600">
                Carrier
              </label>
              <Input
                id="orders-modal-carrier"
                value={shipModalDraft.carrier}
                onChange={(e) => setShipModalDraft((s) => ({ ...s, carrier: e.target.value }))}
                placeholder="e.g. Blue Dart, Delhivery"
                className="mt-1"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="orders-modal-tracking" className="text-xs font-medium text-slate-600">
                Tracking number
              </label>
              <Input
                id="orders-modal-tracking"
                value={shipModalDraft.trackingNumber}
                onChange={(e) => setShipModalDraft((s) => ({ ...s, trackingNumber: e.target.value }))}
                placeholder="AWB / tracking ID"
                className="mt-1"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="orders-modal-url" className="text-xs font-medium text-slate-600">
                Tracking URL (https)
              </label>
              <Input
                id="orders-modal-url"
                value={shipModalDraft.trackingUrl}
                onChange={(e) => setShipModalDraft((s) => ({ ...s, trackingUrl: e.target.value }))}
                placeholder="https://..."
                className="mt-1"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="orders-modal-notes" className="text-xs font-medium text-slate-600">
                Notes (optional)
              </label>
              <Input
                id="orders-modal-notes"
                value={shipModalDraft.notes}
                onChange={(e) => setShipModalDraft((s) => ({ ...s, notes: e.target.value }))}
                placeholder="Shown in customer email"
                className="mt-1"
              />
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
