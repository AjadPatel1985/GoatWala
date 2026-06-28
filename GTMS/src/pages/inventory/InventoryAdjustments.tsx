import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Button, Input, Pagination } from '@/components/ui'
import { listProductsManage, type ProductDto } from '@/services/productService'
import { createInventoryAdjustment, listInventoryAdjustments, type InventoryAdjustmentDto } from '@/services/inventoryService'

const PAGE_SIZE = 20

export function InventoryAdjustments() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<InventoryAdjustmentDto[]>([])
  const [products, setProducts] = useState<ProductDto[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [form, setForm] = useState({ productId: '', type: 'increase', quantity: '1', reason: '' })

  useEffect(() => {
    void (async () => {
      try {
        const res = await listProductsManage({ page: 1, limit: 200 })
        setProducts(res.products)
      } catch {
        setProducts([])
      }
    })()
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listInventoryAdjustments({ page, limit: PAGE_SIZE })
      setItems(res.adjustments)
      setTotalPages(res.pagination.totalPages)
    } catch {
      toast.error('Failed to load adjustments.')
    } finally {
      setLoading(false)
    }
  }, [page])
  useEffect(() => { void load() }, [load])

  const submit = async () => {
    try {
      await createInventoryAdjustment({
        productId: form.productId,
        type: form.type as 'increase' | 'decrease' | 'set',
        quantity: Number(form.quantity),
        reason: form.reason,
      })
      toast.success('Stock adjusted.')
      setForm((p) => ({ ...p, quantity: '1', reason: '' }))
      await load()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err ? (err as { response?: { data?: { message?: string } } }).response?.data?.message : undefined
      toast.error(msg || 'Could not adjust stock.')
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Inventory Adjustments</h1>
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <select value={form.productId} onChange={(e) => setForm((p) => ({ ...p, productId: e.target.value }))} className="h-11 rounded-lg border border-slate-200 px-3 text-sm md:col-span-2">
          <option value="">Select product</option>
          {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} className="h-11 rounded-lg border border-slate-200 px-3 text-sm">
          <option value="increase">Increase</option><option value="decrease">Decrease</option><option value="set">Set</option>
        </select>
        <Input type="number" value={form.quantity} onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))} placeholder="Quantity" />
        <Button type="button" onClick={() => void submit()}>Apply</Button>
        <Input value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} placeholder="Reason (optional)" className="md:col-span-5" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-base font-semibold text-slate-900">Current Product Stock</h2>
          <p className="mt-1 text-xs text-slate-500">All products with latest available quantity.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[760px] w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-3 py-2 text-left">Product</th>
                <th className="px-3 py-2 text-left">SKU</th>
                <th className="px-3 py-2 text-left">Category</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-slate-500">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={`stock-${p._id}`} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-medium text-slate-900">{p.name}</td>
                    <td className="px-3 py-2 text-slate-700">{p.sku || "—"}</td>
                    <td className="px-3 py-2 text-slate-700">
                      {p.category && typeof p.category === "object" && "name" in p.category ? p.category.name : "—"}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={
                          "inline-flex rounded-full px-2 py-0.5 text-xs font-medium " +
                          (p.isActive === false ? "bg-slate-200 text-slate-700" : "bg-agro-100 text-agro-800")
                        }
                      >
                        {p.isActive === false ? "Inactive" : "Active"}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-semibold text-slate-900">{Number(p.stockQuantity ?? 0)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[900px] w-full text-sm">
          <thead><tr className="bg-slate-50"><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Product</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Qty</th><th className="px-3 py-2 text-left">Prev</th><th className="px-3 py-2 text-left">Next</th><th className="px-3 py-2 text-left">By</th><th className="px-3 py-2 text-left">Reason</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={8} className="px-3 py-8 text-center text-slate-500">Loading…</td></tr> : null}
            {!loading && items.map((x) => (
              <tr key={x._id} className="border-t border-slate-100">
                <td className="px-3 py-2">{x.createdAt ? new Date(x.createdAt).toLocaleString() : '—'}</td>
                <td className="px-3 py-2">{x.product?.name || '—'}</td>
                <td className="px-3 py-2">{x.type}</td>
                <td className="px-3 py-2">{x.quantity}</td>
                <td className="px-3 py-2">{x.previousStock}</td>
                <td className="px-3 py-2">{x.nextStock}</td>
                <td className="px-3 py-2">{x.createdBy?.name || x.createdBy?.email || '—'}</td>
                <td className="px-3 py-2">{x.reason || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 ? <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /> : null}
    </div>
  )
}

