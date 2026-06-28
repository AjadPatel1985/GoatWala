import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

/** Positive pixel dimension for HTML width/height attributes (1–8192). */
export function parseEditorImageDimensionPx(raw: string): number | null {
  const n = Number.parseInt(String(raw).trim(), 10);
  if (!Number.isFinite(n) || n < 1 || n > 8192) return null;
  return n;
}

type EditorImageAltModalProps = {
  isOpen: boolean;
  imageDataUrl: string | null;
  altText: string;
  altFieldId: string;
  widthPx: string;
  heightPx: string;
  widthFieldId: string;
  heightFieldId: string;
  onAltTextChange: (value: string) => void;
  onWidthPxChange: (value: string) => void;
  onHeightPxChange: (value: string) => void;
  onCancel: () => void;
  onInsert: () => void;
};

/**
 * Shown after picking an image for the rich text editor — collects alt text and optional display dimensions before inserting into Quill HTML.
 */
export function EditorImageAltModal({
  isOpen,
  imageDataUrl,
  altText,
  altFieldId,
  widthPx,
  heightPx,
  widthFieldId,
  heightFieldId,
  onAltTextChange,
  onWidthPxChange,
  onHeightPxChange,
  onCancel,
  onInsert,
}: EditorImageAltModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Insert image"
      size="md"
      zIndexClass="z-[200]"
      bodyClassName="space-y-5"
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" onClick={onInsert}>
            Insert
          </Button>
        </>
      }
    >
      {imageDataUrl ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50 to-white shadow-sm ring-1 ring-slate-900/[0.04]">
          <img
            src={imageDataUrl}
            alt=""
            className="mx-auto max-h-48 w-auto max-w-full object-contain"
          />
        </div>
      ) : null}

      <div className="min-w-0 space-y-4">
        <div className="min-w-0">
          <label htmlFor={altFieldId} className="mb-1.5 block text-xs font-medium text-slate-600">
            Alt text
          </label>
          <Input
            id={altFieldId}
            type="text"
            value={altText}
            onChange={(e) => onAltTextChange(e.target.value)}
            placeholder="What the image shows (for accessibility)"
            maxLength={450}
            className="w-full min-w-0"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Size (px)</p>
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div className="min-w-0">
              <label htmlFor={widthFieldId} className="mb-1.5 block text-xs font-medium text-slate-600">
                Width
              </label>
              <Input
                id={widthFieldId}
                type="number"
                inputMode="numeric"
                min={1}
                max={8192}
                value={widthPx}
                onChange={(e) => onWidthPxChange(e.target.value)}
                placeholder="Auto"
                className="min-w-0"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor={heightFieldId} className="mb-1.5 block text-xs font-medium text-slate-600">
                Height
              </label>
              <Input
                id={heightFieldId}
                type="number"
                inputMode="numeric"
                min={1}
                max={8192}
                value={heightPx}
                onChange={(e) => onHeightPxChange(e.target.value)}
                placeholder="Auto"
                className="min-w-0"
              />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
