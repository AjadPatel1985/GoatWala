import { useId, useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import { cn } from "@/utils/cn";

const DEFAULT_ACCEPT = "image/jpeg,image/png,image/webp";

export type MultiImageUploadItem = {
  id: string;
  src: string;
  onRemove: () => void;
};

export type MultiImageUploadProps = {
  label?: string;
  hint?: string;
  accept?: string;
  maxFiles: number;
  currentCount: number;
  disabled?: boolean;
  items: MultiImageUploadItem[];
  onFilesSelected: (files: File[]) => void;
  className?: string;
};

export function MultiImageUpload({
  label = "Images",
  hint,
  accept = DEFAULT_ACCEPT,
  maxFiles,
  currentCount,
  disabled,
  items,
  onFilesSelected,
  className,
}: MultiImageUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const atLimit = currentCount >= maxFiles;

  const addFiles = (list: FileList | File[]) => {
    const files = Array.from(list);
    if (!files.length) return;
    onFilesSelected(files);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (list?.length) addFiles(list);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled || atLimit) return;
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  return (
    <div className={cn("min-w-0", className)}>
      {label ? (
        <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
      ) : null}
      {hint ? <p className="mb-2 text-xs text-slate-500">{hint}</p> : null}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple
        className="sr-only"
        disabled={disabled || atLimit}
        onChange={onInputChange}
        aria-label="Upload product images"
      />

      <div
        role="button"
        tabIndex={disabled || atLimit ? -1 : 0}
        aria-disabled={disabled || atLimit}
        onKeyDown={(e) => {
          if (disabled || atLimit) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onClick={() => {
          if (!disabled && !atLimit) inputRef.current?.click();
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          if (!disabled && !atLimit) setDragOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(false);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className={cn(
          "rounded-xl border-2 border-dashed transition-[border-color,background-color,box-shadow]",
          dragOver && !atLimit
            ? "border-primary bg-primary/5 shadow-sm"
            : "border-slate-200 bg-slate-50/80",
          !disabled && !atLimit && "cursor-pointer hover:border-primary/50 hover:bg-primary/[0.03]",
          (disabled || atLimit) && "cursor-not-allowed opacity-60",
        )}
      >
        <div className="flex flex-col items-center gap-3 px-4 py-8 text-center sm:py-10">
          <span
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-full",
              dragOver ? "bg-primary/15 text-primary" : "bg-white text-slate-600 shadow-sm ring-1 ring-slate-200/80",
            )}
            aria-hidden
          >
            {dragOver ? <Upload className="h-6 w-6" /> : <ImagePlus className="h-6 w-6" />}
          </span>
          <div>
            <p className="text-sm font-medium text-slate-800">
              {atLimit ? "Maximum images reached" : "Drop images here or browse"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {atLimit
                ? `Remove an image to add more (${currentCount}/${maxFiles})`
                : `JPEG, PNG, WebP · ${currentCount}/${maxFiles} selected`}
            </p>
          </div>
          {!atLimit ? (
            <span
              className={cn(
                "inline-flex min-h-[40px] items-center justify-center rounded-lg px-4 text-sm font-medium",
                "bg-primary text-white shadow-sm pointer-events-none",
                disabled && "opacity-70",
              )}
            >
              Choose files
            </span>
          ) : null}
        </div>
      </div>

      {items.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-3">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 shadow-sm"
            >
              <img src={item.src} alt="" className="h-full w-full object-cover" />
              {index === 0 ? (
                <span className="absolute bottom-0 left-0 right-0 bg-black/55 py-0.5 text-center text-[10px] font-medium text-white">
                  Thumbnail
                </span>
              ) : null}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  item.onRemove();
                }}
                className={cn(
                  "absolute right-0.5 top-0.5 flex h-6 w-6 items-center justify-center rounded-full",
                  "bg-black/60 text-white transition hover:bg-red-600",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50",
                )}
                aria-label="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

