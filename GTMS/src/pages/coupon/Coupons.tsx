import { useCallback, useEffect, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { Button, Input, Modal, Pagination } from '@/components/ui'
import { createCoupon, deleteCoupon, listCouponsManage, updateCoupon, type CouponDto } from '@/services/couponService'

const PAGE_SIZE = 20

export function Coupons() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<CouponDto[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CouponDto | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CouponDto | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState({ code: '', title: '', discountType: 'flat', discountValue: '0', minCartAmount: '0', usageLimit: '0' })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listCouponsManage({ page, limit: PAGE_SIZE, search: search || undefined })
      setItems(res.coupons)
      setTotalPages(res.pagination.totalPages)
    } catch {
      toast.error('Failed to load coupons.')
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => { void load() }, [load])
  useEffect(() => { const t = window.setTimeout(() => setSearch(searchInput.trim()), 300); return () => window.clearTimeout(t) }, [searchInput])
  useEffect(() => { setPage(1) }, [search])

  const openCreate = () => {
    setEditing(null)
    setForm({ code: '', title: '', discountType: 'flat', discountValue: '0', minCartAmount: '0', usageLimit: '0' })
    setOpen(true)
  }
  const openEdit = (c: CouponDto) => {
    setEditing(c)
    setForm({
      code: c.code || '',
      title: c.title || '',
      discountType: c.discountType || 'flat',
      discountValue: String(c.discountValue ?? 0),
      minCartAmount: String(c.minCartAmount ?? 0),
      usageLimit: String(c.usageLimit ?? 0),
    })
    setOpen(true)
  }

  const save = async () => {
    try {
      const payload = {
        code: form.code,
        title: form.title,
        discountType: form.discountType as 'flat' | 'percent',
        discountValue: Number(form.discountValue),
        minCartAmount: Number(form.minCartAmount),
        usageLimit: Number(form.usageLimit),
      }
      if (editing?._id) await updateCoupon(editing._id, payload)
      else await createCoupon(payload)
      toast.success(editing ? 'Coupon updated.' : 'Coupon created.')
      setOpen(false)
      await load()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err ? (err as { response?: { data?: { message?: string } } }).response?.data?.message : undefined
      toast.error(msg || 'Could not save coupon.')
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return
    setDeleting(true)
    try {
      await deleteCoupon(deleteTarget._id)
      toast.success('Coupon deleted.')
      setDeleteTarget(null)
      await load()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err ? (err as { response?: { data?: { message?: string } } }).response?.data?.message : undefined
      toast.error(msg || 'Could not delete coupon.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div><h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Coupons</h1></div>
        <Button type="button" onClick={openCreate}>Add Coupon</Button>
      </div>
      <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search by code/title" />
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[760px] w-full text-sm">
          <thead><tr className="bg-slate-50"><th className="px-3 py-2 text-left">Code</th><th className="px-3 py-2 text-left">Title</th><th className="px-3 py-2 text-left">Discount</th><th className="px-3 py-2 text-left">Min Cart</th><th className="px-3 py-2 text-left">Used</th><th className="px-3 py-2 text-right">Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="px-3 py-8 text-center text-slate-500">Loading…</td></tr> : null}
            {!loading && items.map((c) => (
              <tr key={c._id} className="border-t border-slate-100">
                <td className="px-3 py-2">{c.code}</td><td className="px-3 py-2">{c.title}</td><td className="px-3 py-2">{c.discountType === 'percent' ? `${c.discountValue}%` : c.discountValue}</td><td className="px-3 py-2">{c.minCartAmount ?? 0}</td><td className="px-3 py-2">{c.usageCount ?? 0}/{c.usageLimit ?? 0}</td>
                <td className="px-3 py-2 text-right">
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="shrink-0"
                      onClick={() => openEdit(c)}
                      aria-label={`Edit coupon ${c.code}`}
                    >
                      <Pencil className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="shrink-0 text-red-700 hover:bg-red-50"
                      onClick={() => setDeleteTarget(c)}
                      aria-label={`Delete coupon ${c.code}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 ? <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /> : null}

      <Modal isOpen={open} onClose={() => setOpen(false)} title={editing ? 'Edit Coupon' : 'Add Coupon'} size="md" footer={<><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="button" onClick={() => void save()}>Save</Button></>}>
        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Coupon Code</label>
            <Input value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} placeholder="Code (e.g. SAVE10)" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Coupon Title</label>
            <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Title" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Discount Type</label>
            <select value={form.discountType} onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value }))} className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm"><option value="flat">Flat</option><option value="percent">Percent</option></select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Discount Value</label>
            <Input type="number" value={form.discountValue} onChange={(e) => setForm((p) => ({ ...p, discountValue: e.target.value }))} placeholder="Discount value" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Minimum Cart Amount</label>
            <Input type="number" value={form.minCartAmount} onChange={(e) => setForm((p) => ({ ...p, minCartAmount: e.target.value }))} placeholder="Min cart amount" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Usage Limit</label>
            <Input type="number" value={form.usageLimit} onChange={(e) => setForm((p) => ({ ...p, usageLimit: e.target.value }))} placeholder="Usage limit" />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null)
        }}
        title="Delete coupon?"
        size="sm"
        footer={
          <>
            <Button type="button" variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button type="button" disabled={deleting} onClick={() => void confirmDelete()} className="bg-red-600 text-white hover:bg-red-700">
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Delete coupon <strong>{deleteTarget?.code}</strong>? This action cannot be undone.
        </p>
      </Modal>
    </div>
  )
}

