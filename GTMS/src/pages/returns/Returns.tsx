import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Input, Pagination } from '@/components/ui'
import { listReturnsManage, updateReturnManage, type ReturnRequestDto, type ReturnStatus } from '@/services/returnService'

const PAGE_SIZE = 20
const STATUSES: ReturnStatus[] = ['requested', 'approved', 'rejected', 'picked', 'refunded', 'closed']

export function Returns() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<ReturnRequestDto[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [savingId, setSavingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listReturnsManage({ page, limit: PAGE_SIZE, search: search || undefined, status: status || undefined })
      setItems(res.returns)
      setTotalPages(res.pagination.totalPages)
    } catch {
      toast.error('Failed to load returns.')
    } finally {
      setLoading(false)
    }
  }, [page, search, status])
  useEffect(() => { void load() }, [load])
  useEffect(() => { const t = window.setTimeout(() => setSearch(searchInput.trim()), 300); return () => window.clearTimeout(t) }, [searchInput])
  useEffect(() => { setPage(1) }, [search, status])

  const updateStatus = async (id: string, next: ReturnStatus) => {
    setSavingId(id)
    try {
      await updateReturnManage(id, { status: next })
      toast.success('Return updated.')
      await load()
    } catch {
      toast.error('Failed to update return.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Returns & Refunds</h1>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search reason" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-lg border border-slate-200 px-3 text-sm sm:w-[180px]">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[980px] w-full text-sm">
          <thead><tr className="bg-slate-50"><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Order</th><th className="px-3 py-2 text-left">Requested By</th><th className="px-3 py-2 text-left">Reason</th><th className="px-3 py-2 text-left">Qty</th><th className="px-3 py-2 text-left">Refund</th><th className="px-3 py-2 text-left">Status</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="px-3 py-8 text-center text-slate-500">Loading…</td></tr> : null}
            {!loading && items.map((r) => (
              <tr key={r._id} className="border-t border-slate-100">
                <td className="px-3 py-2">{r.createdAt ? new Date(r.createdAt).toLocaleString() : '—'}</td>
                <td className="px-3 py-2">{r.order?.orderNumber || r.orderNumberSnapshot || '—'}</td>
                <td className="px-3 py-2">{r.requestedBy?.name || r.requestedBy?.email || '—'}</td>
                <td className="px-3 py-2">{r.reason}</td>
                <td className="px-3 py-2">{r.qty}</td>
                <td className="px-3 py-2">{r.refundAmount ?? 0}</td>
                <td className="px-3 py-2">
                  <select disabled={savingId === r._id} value={r.status} onChange={(e) => void updateStatus(r._id, e.target.value as ReturnStatus)} className="h-9 rounded-lg border border-slate-200 px-2 text-sm">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 ? <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /> : null}
    </div>
  )
}

