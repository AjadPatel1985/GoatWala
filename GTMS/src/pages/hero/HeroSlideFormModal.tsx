import { useEffect, useId, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { BASE_URL_IMAGE } from "@/constants/api";
import {
  createHeroSlide,
  updateHeroSlide,
  type HeroSlideDto,
  type HeroSlidePayload,
} from "@/services/heroSlideService";

type Mode = "create" | "edit";

function storedImageUrl(image: string | null | undefined): string | null {
  if (!image?.trim()) return null;
  const s = image.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  if (s.startsWith("/images/")) return s;
  return `${BASE_URL_IMAGE}${s.replace(/^\//, "")}`;
}

interface HeroSlideFormModalProps {
  open: boolean;
  mode: Mode;
  slide: HeroSlideDto | null;
  onClose: () => void;
  onSaved: () => void;
}

export function HeroSlideFormModal({ open, mode, slide, onClose, onSaved }: HeroSlideFormModalProps) {
  const baseId = useId();
  const formId = `${baseId}-hero-slide-form`;
  const fileInputId = `${baseId}-banner`;

  const [saving, setSaving] = useState(false);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [ctaHref, setCtaHref] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Order now");
  const [imageAlt, setImageAlt] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && slide) {
      setBannerFile(null);
      setPreviewUrl(storedImageUrl(slide.image));
      setCtaHref(slide.ctaHref ?? "");
      setCtaLabel(slide.ctaLabel?.trim() || "Order now");
      setImageAlt(slide.imageAlt ?? "");
      setSortOrder(Number.isFinite(Number(slide.sortOrder)) ? Number(slide.sortOrder) : 0);
      setIsActive(slide.isActive !== false);
    } else {
      setBannerFile(null);
      setPreviewUrl(null);
      setCtaHref("/products");
      setCtaLabel("Order now");
      setImageAlt("");
      setSortOrder(0);
      setIsActive(true);
    }
  }, [open, mode, slide]);

  useEffect(() => {
    if (!bannerFile) return;
    const url = URL.createObjectURL(bannerFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [bannerFile]);

  const onPickFile = (file: File | null) => {
    setBannerFile(file);
    if (!file && mode === "edit" && slide?.image) {
      setPreviewUrl(storedImageUrl(slide.image));
    }
    if (!file && mode === "create") {
      setPreviewUrl(null);
    }
  };

  const clearFile = () => {
    setBannerFile(null);
    if (mode === "edit" && slide?.image) {
      setPreviewUrl(storedImageUrl(slide.image));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const href = ctaHref.trim();
    if (!href) {
      toast.error("Button link (URL) is required.");
      return;
    }
    if (mode === "create" && !bannerFile) {
      toast.error("Upload a banner image.");
      return;
    }

    const payload: HeroSlidePayload = {
      ctaHref: href,
      ctaLabel: ctaLabel.trim() || "Order now",
      imageAlt: imageAlt.trim(),
      sortOrder,
      isActive,
      bannerImageFile: bannerFile ?? undefined,
    };

    setSaving(true);
    try {
      if (mode === "create") {
        await createHeroSlide(payload);
        toast.success("Hero slide created.");
      } else if (slide?._id) {
        await updateHeroSlide(slide._id, payload);
        toast.success("Hero slide updated.");
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Could not save hero slide.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={open}
      onClose={() => !saving && onClose()}
      title={mode === "create" ? "Add hero slide" : "Edit hero slide"}
      size="lg"
      bodyClassName="max-h-[min(85vh,640px)] overflow-y-auto"
      footer={
        <>
          <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <form id={formId} className="space-y-5" onSubmit={handleSubmit}>
        <ImageUpload
          id={fileInputId}
          label="Banner image"
          previewUrl={previewUrl}
          hasFile={Boolean(bannerFile)}
          onFileChange={onPickFile}
          onClear={clearFile}
          disabled={saving}
          previewAlt="Banner preview"
        />

        <div>
          <label htmlFor={`${baseId}-cta-href`} className="mb-1.5 block text-sm font-medium text-primary">
            Button link (URL) <span className="text-red-600">*</span>
          </label>
          <Input
            id={`${baseId}-cta-href`}
            value={ctaHref}
            onChange={(e) => setCtaHref(e.target.value)}
            disabled={saving}
            placeholder="/products or https://example.com"
            required
          />
        </div>

        <div>
          <label htmlFor={`${baseId}-cta-label`} className="mb-1.5 block text-sm font-medium text-primary">
            Button label
          </label>
          <Input
            id={`${baseId}-cta-label`}
            value={ctaLabel}
            onChange={(e) => setCtaLabel(e.target.value)}
            disabled={saving}
            placeholder="Order now"
          />
        </div>

        <div>
          <label htmlFor={`${baseId}-image-alt`} className="mb-1.5 block text-sm font-medium text-primary">
            Image alt text
          </label>
          <Input
            id={`${baseId}-image-alt`}
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
            disabled={saving}
            placeholder="Describe the banner for accessibility"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${baseId}-sort`} className="mb-1.5 block text-sm font-medium text-primary">
              Sort order
            </label>
            <Input
              id={`${baseId}-sort`}
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              disabled={saving}
            />
          </div>
          <div className="flex items-end pb-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-primary">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                disabled={saving}
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
              />
              Active
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
}
