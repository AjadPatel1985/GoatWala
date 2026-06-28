import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Pagination } from "@/components/ui";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { BASE_URL_IMAGE } from "@/constants/api";
import {
  deleteCategory,
  listCategoriesManage,
  type CategoryDto,
} from "@/services/categoryService";
import { CategoryFormModal } from "./CategoryFormModal";
import { cn } from "@/utils/cn";

const PAGE_SIZE = 20;

function categoryImageUrl(image: string | null | undefined): string | null {
  if (!image?.trim()) return null;
  const s = image.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${BASE_URL_IMAGE}${s.replace(/^\//, "")}`;
}

export function Categories() {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"" | "true" | "false">("");

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editCategory, setEditCategory] = useState<CategoryDto | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<CategoryDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listCategoriesManage({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        isActive: activeFilter || undefined,
      });
      setCategories(res.categories);
      setTotalPages(res.pagination.totalPages);
      setTotalRecords(res.pagination.totalRecords);
    } catch {
      toast.error("Failed to load categories.");
      setCategories([]);
      setTotalPages(1);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, activeFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, activeFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const openCreate = () => {
    setFormMode("create");
    setEditCategory(null);
    setFormOpen(true);
  };

  const openEdit = (c: CategoryDto) => {
    setFormMode("edit");
    setEditCategory(c);
    setFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    const onlyRow = categories.length === 1;
    setDeleting(true);
    try {
      await deleteCategory(deleteTarget._id);
      toast.success("Category deleted.");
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
      toast.error(msg || "Could not delete category.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Categories</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage product categories for the storefront ({totalRecords} total).
          </p>
        </div>
        <Button type="button" onClick={openCreate} className="shrink-0 gap-2">
          <Plus className="h-4 w-4" aria-hidden />
          Add category
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md">
          <label htmlFor="cat-search" className="text-xs font-medium text-slate-600">
            Search
          </label>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="cat-search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Name or slug"
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto">
          <label htmlFor="cat-active" className="text-xs font-medium text-slate-600">
            Status
          </label>
          <select
            id="cat-active"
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
        <table className="min-w-[820px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90">
              <th className="px-4 py-3 font-semibold text-slate-700">Image</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Name</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Slug</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Parent</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Active</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  No categories found.
                </td>
              </tr>
            ) : (
              categories.map((c) => {
                const parentName =
                  c.parent && typeof c.parent === "object" ? c.parent.name : "—";
                const imageSrc = categoryImageUrl(c.image);
                return (
                  <tr
                    key={c._id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3">
                      <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        {imageSrc ? (
                          <img src={imageSrc} alt="" className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <span className="text-[10px] text-slate-400">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                    <td className="max-w-[180px] truncate px-4 py-3 text-slate-600">{c.slug}</td>
                    <td className="max-w-[160px] truncate px-4 py-3 text-slate-700">
                      {parentName}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                          c.isActive === false
                            ? "bg-slate-200 text-slate-700"
                            : "bg-agro-100 text-agro-800",
                        )}
                      >
                        {c.isActive === false ? "No" : "Yes"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="inline-flex rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                          aria-label={`Edit ${c.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
                          className="inline-flex rounded-lg p-2 text-red-600 hover:bg-red-50"
                          aria-label={`Delete ${c.name}`}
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

      <CategoryFormModal
        open={formOpen}
        mode={formMode}
        category={editCategory}
        onClose={() => {
          setFormOpen(false);
          setEditCategory(null);
        }}
        onSaved={() => void load()}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete category?"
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
          Delete <strong>{deleteTarget?.name}</strong>? Subcategories must be removed first.
        </p>
      </Modal>
    </div>
  );
}
