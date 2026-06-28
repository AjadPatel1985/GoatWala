import { useCallback, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";

export function normalizeBlogTag(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

function dedupeNormalizedTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tags) {
    const n = normalizeBlogTag(t);
    if (!n || seen.has(n)) continue;
    seen.add(n);
    out.push(n);
  }
  return out;
}

export function tagsFromBlogField(tags: string[] | null | undefined): string[] {
  return dedupeNormalizedTags(tags ?? []);
}

type BlogTagInputProps = {
  id: string;
  label: string;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  disabled?: boolean;
};

/**
 * Tag chips + text field. Enter adds a tag; comma commits completed segments; Backspace on empty removes last tag.
 * Enter is always prevented so a wrapping form does not submit and break embedded editors (e.g. Quill).
 */
export function BlogTagInput({ id, label, tags, onTagsChange, disabled }: BlogTagInputProps) {
  const [draft, setDraft] = useState("");

  const removeAt = useCallback(
    (index: number) => {
      onTagsChange(tags.filter((_, i) => i !== index));
    },
    [tags, onTagsChange],
  );

  const commitEnter = useCallback(() => {
    const t = normalizeBlogTag(draft);
    setDraft("");
    if (!t) return;
    if (tags.includes(t)) return;
    onTagsChange([...tags, t]);
  }, [draft, tags, onTagsChange]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitEnter();
      return;
    }
    if (e.key === ",") {
      e.preventDefault();
      const segments = draft.split(",");
      const complete = segments.slice(0, -1).map((s) => normalizeBlogTag(s)).filter(Boolean);
      const rest = segments.length ? (segments[segments.length - 1] ?? "") : "";
      let next = [...tags];
      for (const c of complete) {
        if (!next.includes(c)) next = [...next, c];
      }
      onTagsChange(next);
      setDraft(rest);
      return;
    }
    if (e.key === "Backspace" && draft === "" && tags.length > 0) {
      e.preventDefault();
      onTagsChange(tags.slice(0, -1));
    }
  };

  const onBlurInput = () => {
    const t = normalizeBlogTag(draft);
    setDraft("");
    if (!t || tags.includes(t)) return;
    onTagsChange([...tags, t]);
  };

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-slate-600">
        {label}
      </label>
      <div
        className={cn(
          "flex min-h-[2.75rem] min-w-0 flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 shadow-sm transition-colors focus-within:border-agro-500 focus-within:ring-2 focus-within:ring-agro-500/20",
          disabled && "pointer-events-none opacity-60",
        )}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) (e.currentTarget.querySelector("input") as HTMLInputElement | null)?.focus();
        }}
      >
        {tags.map((t, i) => (
          <span
            key={`${t}-${i}`}
            className="inline-flex max-w-full items-center gap-0.5 rounded-full border border-agro-200/90 bg-agro-50 pl-2.5 pr-1 text-xs font-medium text-agro-900"
          >
            <span className="truncate py-0.5">{t}</span>
            <button
              type="button"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => removeAt(i)}
              className="shrink-0 rounded-full p-0.5 text-agro-700 transition hover:bg-agro-200/80 hover:text-agro-950 disabled:pointer-events-none"
              aria-label={`Remove tag ${t}`}
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          </span>
        ))}
        <input
          id={id}
          type="text"
          disabled={disabled}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={onBlurInput}
          placeholder={tags.length ? "Add another…" : "Type a tag, press Enter"}
          className="min-w-[min(100%,12rem)] flex-1 border-0 bg-transparent py-1 text-sm text-slate-900 outline-none ring-0 placeholder:text-slate-400 disabled:cursor-not-allowed"
          autoComplete="off"
        />
      </div>
    </div>
  );
}
