import { useCallback, useEffect, useState } from 'react'
import { Input, Pagination } from '@/components/ui'
import { listAuditLogsManage, type AuditLogDto } from '@/services/auditLogService'
import { toast } from 'react-toastify'

const PAGE_SIZE = 20

export function AuditLogs() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<AuditLogDto[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [moduleFilter, setModuleFilter] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listAuditLogsManage({ page, limit: PAGE_SIZE, module: moduleFilter || undefined })
      setItems(res.logs)
      setTotalPages(res.pagination.totalPages)
    } catch {
      toast.error('Failed to load audit logs.')
    } finally {
      setLoading(false)
    }
  }, [page, moduleFilter])

  useEffect(() => { void load() }, [load])
  useEffect(() => { setPage(1) }, [moduleFilter])

  return (
    <div className="min-w-0 space-y-6">
      <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Audit Logs</h1>
      <Input value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} placeholder="Filter by module (coupon, return, store-settings...)" />
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[980px] w-full text-sm">
          <thead><tr className="bg-slate-50"><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Module</th><th className="px-3 py-2 text-left">Action</th><th className="px-3 py-2 text-left">Actor</th><th className="px-3 py-2 text-left">Entity</th><th className="px-3 py-2 text-left">Message</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="px-3 py-8 text-center text-slate-500">Loading…</td></tr> : null}
            {!loading && items.map((l) => (
              <tr key={l._id} className="border-t border-slate-100">
                <td className="px-3 py-2">{l.createdAt ? new Date(l.createdAt).toLocaleString() : '—'}</td>
                <td className="px-3 py-2">{l.module}</td>
                <td className="px-3 py-2">{l.action}</td>
                <td className="px-3 py-2">{l.actor?.name || l.actor?.email || '—'}</td>
                <td className="px-3 py-2">{l.entityId || '—'}</td>
                <td className="px-3 py-2">{l.message || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 ? <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /> : null}
    </div>
  )
}

