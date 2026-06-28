import { forwardRef } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { cn } from "@/utils/cn";

export type ImageUploadProps = {
  id: string;
  label: string;
  previewUrl: string | null;
  onFileChange: (file: File | null) => void;
  onClear: () => void;
  className?: string;
  accept?: string;
  previewAlt?: string;
  disabled?: boolean;
  /**
   * Set when a file is selected but you do not pass a `previewUrl` yet — still shows remove.
   */
  hasFile?: boolean;
  /** Called when the preview image fails to load (e.g. missing server file). */
  onPreviewError?: () => void;
};

export const ImageUpload = forwardRef<HTMLInputElement, ImageUploadProps>(
  function ImageUpload(
    {
      id,
      label,
      previewUrl,
      onFileChange,
      onClear,
      className,
      accept = "image/*",
      previewAlt = "Photo preview",
      disabled,
      hasFile = false,
      onPreviewError,
    },
    ref,
  ) {
    const hasPreview = Boolean(previewUrl && String(previewUrl).trim());
    const showRemove = hasPreview || hasFile;

    return (
      <div className={cn("w-full min-w-0", className)}>
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-primary"
        >
          {label}
        </label>

        <div
          className={cn(
            "overflow-hidden rounded-xl border-2 border-dashed border-border bg-rectangle/90 shadow-sm",
            "transition-[border-color,box-shadow]",
            !disabled && "hover:border-primary/40 hover:shadow-md",
            disabled && "opacity-60",
          )}
        >
          <div
            className={cn(
              "flex min-w-0 flex-col gap-3 p-3 md:flex-row md:items-stretch md:gap-0 md:p-4",
              showRemove && "md:gap-4",
            )}
          >
            {/* Left: instructions + file input */}
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <div className="flex min-w-0 items-start gap-2">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary shadow-inner"
                  aria-hidden
                >
                  <ImagePlus className="h-5 w-5" strokeWidth={2} />
                </span>
                <div className="min-w-0 pt-px">
                  <p className="text-xs font-semibold leading-tight text-primary sm:text-[13px]">
                    Choose or drop an image
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-text-secondary sm:text-xs">
                    Use the file button to browse.
                  </p>
                </div>
              </div>

              <div className="w-full min-w-0 md:max-w-md">
                <input
                  ref={ref}
                  id={id}
                  type="file"
                  accept={accept}
                  disabled={disabled}
                  className={cn(
                    "block w-full min-w-0 cursor-pointer text-xs text-text-secondary sm:text-sm",
                    "file:mr-2 file:inline-flex file:h-9 file:cursor-pointer file:items-center file:justify-center file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-white file:shadow-sm file:transition-colors sm:file:text-sm",
                    "hover:file:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                    "disabled:cursor-not-allowed file:disabled:opacity-70",
                  )}
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    onFileChange(file);
                  }}
                />
              </div>
            </div>

            {/* Right: compact preview + remove (desktop); below upload on mobile */}
            {showRemove ? (
              <div
                className={cn(
                  "flex min-w-0 shrink-0 flex-col items-center border-t border-border/70 pt-3",
                  "md:mt-0 md:w-[112px] md:border-l md:border-t-0 md:pl-4 md:pt-0 lg:w-[120px]",
                )}
              >
                <div className="relative w-full max-w-[5.5rem] sm:max-w-24">
                  {hasPreview ? (
                    <figure className="overflow-hidden rounded-lg border border-border bg-white shadow-sm ring-1 ring-black/[0.06]">
                      <img
                        src={previewUrl!}
                        alt={previewAlt}
                        className="aspect-square w-full object-cover"
                        onError={onPreviewError ? () => onPreviewError() : undefined}
                      />
                      <figcaption className="sr-only">{previewAlt}</figcaption>
                    </figure>
                  ) : (
                    <div
                      className="flex aspect-square w-full items-center justify-center rounded-lg border border-dashed border-border bg-rectangle px-0.5 text-center text-[10px] leading-tight text-text-secondary"
                      aria-hidden
                    >
                      Loading…
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onClear}
                    disabled={disabled}
                    className={cn(
                      "absolute -right-1 -top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-red-200 bg-white text-red-600 shadow-sm transition",
                      "hover:border-red-300 hover:bg-red-50 hover:text-red-700",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 focus-visible:ring-offset-1",
                      "disabled:cursor-not-allowed disabled:opacity-50",
                    )}
                    aria-label="Remove photo"
                  >
                    <Trash2
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={2.25}
                      aria-hidden
                    />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  },
);

ImageUpload.displayName = "ImageUpload";
