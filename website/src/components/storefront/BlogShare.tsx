import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Link2, Share2, X } from "lucide-react";
import { toast } from "react-toastify";

type BlogShareProps = {
  title: string;
  shareUrl: string;
};

const SOCIAL = [
  {
    id: "facebook",
    label: "Facebook",
    href: (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    className: "border-slate-200 bg-white hover:border-[#1877f2]/40 hover:bg-[#1877f2]/5 hover:text-[#1877f2]",
  },
  {
    id: "x",
    label: "X",
    href: (url: string, title: string) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    className: "border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    href: (url: string, title: string) =>
      `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    className: "border-slate-200 bg-white hover:border-[#25d366]/40 hover:bg-[#25d366]/5 hover:text-[#128c7e]",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: (url: string) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    className: "border-slate-200 bg-white hover:border-[#0a66c2]/40 hover:bg-[#0a66c2]/5 hover:text-[#0a66c2]",
  },
] as const;

export function BlogShare({ title, shareUrl }: BlogShareProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const canNativeShare = typeof navigator !== "undefined" && Boolean(navigator.share);

  const close = useCallback(() => {
    setOpen(false);
    setCopied(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link. Try selecting the URL from your browser bar.");
    }
  };

  const nativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ title, url: shareUrl });
      close();
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      toast.error("Sharing was cancelled or is not available.");
    }
  };

  const modal = open ? (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close share dialog"
        onClick={close}
        className="absolute inset-0 bg-slate-900/55 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="blog-share-title"
        className="relative z-10 flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/20 sm:max-h-[min(90vh,640px)] sm:rounded-2xl"
      >
        <div className="shrink-0 border-b border-brand-100/80 bg-gradient-to-br from-brand-50 via-white to-slate-50 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="blog-share-title" className="text-lg font-semibold text-slate-900 sm:text-xl">
                Share this article
              </h2>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600">{title}</p>
            </div>
            <button
              type="button"
              onClick={close}
              className="inline-flex shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-white/80 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
              aria-label="Close"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {canNativeShare ? (
            <button
              type="button"
              onClick={() => void nativeShare()}
              className="mb-4 flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800 transition hover:border-brand-300 hover:bg-brand-100/90"
            >
              <Share2 className="h-4 w-4 shrink-0" aria-hidden />
              Share on this device
            </button>
          ) : null}

          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Share on social media</p>
          <ul className="grid grid-cols-2 gap-2 sm:gap-3">
            {SOCIAL.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href(shareUrl, title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={close}
                  className={`flex min-h-[48px] items-center justify-center rounded-xl border px-3 py-3 text-center text-sm font-semibold text-slate-700 transition ${item.className}`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:p-4">
            <p className="text-sm font-medium text-slate-800">Copy link</p>
            <p className="mt-1 text-xs text-slate-500">Anyone with this link can open the article.</p>
            <div className="mt-3 flex min-w-0 flex-col gap-2 sm:flex-row sm:items-stretch">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <Link2 className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                <span className="min-w-0 truncate text-sm text-slate-600" title={shareUrl}>
                  {shareUrl}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void copyLink()}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-gold-500 px-4 py-2.5 text-sm font-semibold text-brand-950 hover:bg-gold-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40 sm:min-w-[7rem]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden />
                    Copy link
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={close}
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-800 transition hover:border-brand-300 hover:bg-brand-100/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2"
      >
        <Share2 className="h-4 w-4 shrink-0" aria-hidden />
        Share article
      </button>
      {typeof document !== "undefined" ? createPortal(modal, document.body) : null}
    </>
  );
}
