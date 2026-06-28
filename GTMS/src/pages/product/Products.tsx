import { useCallback, useEffect, useState } from "react";
import { MessageSquareText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { Button, Pagination } from "@/components/ui";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { BASE_URL_IMAGE } from "@/constants/api";
import { listCategoriesManage, type CategoryDto } from "@/services/categoryService";
import {
  deleteProduct,
  listProductsManage,
  type ProductDto,
} from "@/services/productService";
import { ProductFormModal } from "./ProductFormModal";
import { cn } from "@/utils/cn";

const PAGE_SIZE = 10;

function categoryLabel(p: ProductDto): string {
  const c = p.category;
  if (c && typeof c === "object" && "name" in c) return c.name;
  return "—";
}

function thumbSrc(product: ProductDto): string | null {
  const first = product.images?.[0];
  if (!first?.trim()) return null;
  const s = first.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${BASE_URL_IMAGE}${s.replace(/^\//, "")}`;
}

export function Products() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState<"" | "true" | "false">("");
  const [categoryOptions, setCategoryOptions] = useState<CategoryDto[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editProduct, setEditProduct] = useState<ProductDto | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<ProductDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const res = await listCategoriesManage({ page: 1, limit: 200 });
        setCategoryOptions(res.categories);
      } catch {
        setCategoryOptions([]);
      }
    })();
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listProductsManage({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        category: categoryFilter || undefined,
        isActive: activeFilter || undefined,
      });
      setProducts(res.products);
      setTotalPages(res.pagination.totalPages);
      setTotalRecords(res.pagination.totalRecords);
    } catch {
      toast.error("Failed to load products.");
      setProducts([]);
      setTotalPages(1);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, activeFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, activeFilter]);

  const openCreate = () => {
    setFormMode("create");
    setEditProduct(null);
    setFormOpen(true);
  };

  const openEdit = (p: ProductDto) => {
    setFormMode("edit");
    setEditProduct(p);
    setFormOpen(true);
  };

  useEffect(() => {
    const t = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    const onlyRow = products.length === 1;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget._id);
      toast.success("Product deleted.");
      setDeleteTarget(null);
      if (onlyRow && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        await load();
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Could not delete product.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Products</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, update, and remove catalog products ({totalRecords} total).
          </p>
        </div>
        <Button type="button" onClick={openCreate} className="shrink-0 gap-2">
          <Plus className="h-4 w-4" aria-hidden />
          Add product
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md">
          <label htmlFor="prod-search" className="text-xs font-medium text-slate-600">
            Search
          </label>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="prod-search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Name, SKU, or slug"
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:min-w-[200px]">
          <label htmlFor="prod-cat" className="text-xs font-medium text-slate-600">
            Category
          </label>
          <select
            id="prod-cat"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-11 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">All</option>
            {categoryOptions.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto">
          <label htmlFor="prod-active" className="text-xs font-medium text-slate-600">
            Status
          </label>
          <select
            id="prod-active"
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value as "" | "true" | "false")}
            className="h-11 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm sm:min-w-[160px]"
          >
            <option value="">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-[960px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90">
              <th className="px-3 py-3 font-semibold text-slate-700">Image</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Name</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Category</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Price</th>
              <th className="px-3 py-3 font-semibold text-slate-700">MRP</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Stock</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Unit</th>
              <th className="px-3 py-3 font-semibold text-slate-700">Active</th>
              <th className="px-3 py-3 text-right font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const src = thumbSrc(p);
                return (
                  <tr
                    key={p._id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50/80"
                  >
                    <td className="px-3 py-2">
                      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                        {src ? (
                          <img
                            src={src}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span className="text-[10px] text-slate-400">—</span>
                        )}
                      </div>
                    </td>
                    <td className="max-w-[200px] px-3 py-3">
                      <div className="font-medium text-slate-900">{p.name}</div>
                      {p.sku ? (
                        <div className="truncate text-xs text-slate-500">SKU: {p.sku}</div>
                      ) : null}
                    </td>
                    <td className="max-w-[140px] truncate px-3 py-3 text-slate-700">
                      {categoryLabel(p)}
                    </td>
                    <td className="px-3 py-3 tabular-nums text-slate-800">{p.price}</td>
                    <td className="px-3 py-3 tabular-nums text-slate-600">
                      {p.mrp != null ? p.mrp : "—"}
                    </td>
                    <td className="px-3 py-3 tabular-nums text-slate-800">{p.stockQuantity}</td>
                    <td className="px-3 py-3 text-slate-700">{p.unit ?? "—"}</td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                          p.isActive === false
                            ? "bg-slate-200 text-slate-700"
                            : "bg-agro-100 text-agro-800",
                        )}
                      >
                        {p.isActive === false ? "No" : "Yes"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/product-reviews?productId=${encodeURIComponent(p._id)}`, {
                              state: { product: p },
                            })
                          }
                          className="inline-flex rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                          aria-label={`View reviews for ${p.name}`}
                        >
                          <MessageSquareText className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="inline-flex rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="inline-flex rounded-lg p-2 text-red-600 hover:bg-red-50"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-500">
            Page {page} of {totalPages} · {PAGE_SIZE} per page
          </p>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      <ProductFormModal
        open={formOpen}
        mode={formMode}
        product={editProduct}
        onClose={() => {
          setFormOpen(false);
          setEditProduct(null);
        }}
        onSaved={() => void load()}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete product?"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={deleting}
              onClick={() => void handleConfirmDelete()}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
