import { useCallback, useEffect, useState } from "react";
import { ImageIcon, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { BASE_URL_IMAGE } from "@/constants/api";
import { deleteHeroSlide, listHeroSlidesManage, type HeroSlideDto } from "@/services/heroSlideService";
import { cn } from "@/utils/cn";
import { HeroSlideFormModal } from "./HeroSlideFormModal";

function thumbUrl(image: string): string {
  if (!image?.trim()) return "";
  const s = image.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  if (s.startsWith("/images/")) return s;
  return `${BASE_URL_IMAGE}${s.replace(/^\//, "")}`;
}

export function HeroSlides() {
  const [loading, setLoading] = useState(true);
  const [slides, setSlides] = useState<HeroSlideDto[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editing, setEditing] = useState<HeroSlideDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HeroSlideDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listHeroSlidesManage();
      setSlides(rows);
    } catch {
      toast.error("Failed to load hero slides.");
      setSlides([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setModalMode("create");
    setModalOpen(true);
  };

  const openEdit = (row: HeroSlideDto) => {
    setEditing(row);
    setModalMode("edit");
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await deleteHeroSlide(deleteTarget._id);
      toast.success("Slide removed.");
      setDeleteTarget(null);
      await load();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Could not delete slide.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-primary sm:text-2xl">Hero banners</h1>
          <p className="mt-1 max-w-2xl text-sm text-text-secondary">
            Upload homepage carousel images and set where the button goes (e.g. <code className="rounded bg-rectangle px-1">/products</code> or an
            external URL). Only active slides appear on the site.
          </p>
        </div>
        <Button type="button" className="shrink-0 gap-2" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden />
          Add slide
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-sm">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-rectangle/80">
              <th className="px-4 py-3 font-semibold text-primary">Banner</th>
              <th className="px-4 py-3 font-semibold text-primary">Button</th>
              <th className="px-4 py-3 font-semibold text-primary">Link</th>
              <th className="px-4 py-3 font-semibold text-primary">Order</th>
              <th className="px-4 py-3 font-semibold text-primary">Active</th>
              <th className="px-4 py-3 text-right font-semibold text-primary">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-text-secondary">
                  Loading…
                </td>
              </tr>
            ) : slides.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-text-secondary">
                  <div className="mx-auto flex max-w-md flex-col items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <ImageIcon className="h-6 w-6" aria-hidden />
                    </span>
                    <p>No slides yet. Add one to show banners on the storefront home page.</p>
                    <Button type="button" variant="secondary" onClick={openCreate}>
                      Add first slide
                    </Button>
                  </div>
                </td>
              </tr>
            ) : (
              slides.map((row) => (
                <tr key={row._id} className="border-b border-border/80 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-rectangle">
                        <img
                          src={thumbUrl(row.image)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="line-clamp-2 max-w-[180px] text-xs text-text-secondary">{row.image}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-primary">{row.ctaLabel || "—"}</td>
                  <td className="max-w-[200px] px-4 py-3">
                    <span className="line-clamp-2 break-all text-xs text-text-secondary">{row.ctaHref}</span>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-text-secondary">{row.sortOrder ?? 0}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        row.isActive !== false ? "bg-agro-100 text-agro-800" : "bg-slate-100 text-slate-600",
                      )}
                    >
                      {row.isActive !== false ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        className="shrink-0"
                        onClick={() => openEdit(row)}
                        aria-label={`Edit slide${row.ctaLabel ? `: ${row.ctaLabel}` : ""}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden />
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        className="shrink-0 text-red-700 hover:bg-red-50"
                        onClick={() => setDeleteTarget(row)}
                        aria-label={`Delete slide${row.ctaLabel ? `: ${row.ctaLabel}` : ""}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <HeroSlideFormModal
        open={modalOpen}
        mode={modalMode}
        slide={editing}
        onClose={() => setModalOpen(false)}
        onSaved={() => void load()}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete hero slide?"
        size="sm"
        footer={
          <>
            <Button type="button" variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button type="button" className="bg-red-600 hover:bg-red-700" disabled={deleting} onClick={handleDelete}>
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-secondary">
          This removes the slide from the homepage carousel. You can add a new slide later.
        </p>
      </Modal>
    </div>
  );
}
