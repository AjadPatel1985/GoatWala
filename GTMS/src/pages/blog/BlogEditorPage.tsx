import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { EditorImageAltModal, parseEditorImageDimensionPx } from "@/components/blog/EditorImageAltModal";
import { BlogTagInput, tagsFromBlogField } from "@/components/blog/BlogTagInput";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { BASE_URL_IMAGE } from "@/constants/api";
import {
  createBlog,
  getBlogManageById,
  updateBlog,
  type BlogPayload,
} from "@/services/blogService";

function storedImageUrl(image: string | null | undefined): string | null {
  if (!image?.trim()) return null;
  const s = image.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${BASE_URL_IMAGE}${s.replace(/^\//, "")}`;
}

export function BlogEditorPage() {
  const baseId = useId();
  const navigate = useNavigate();
  const { blogId } = useParams();
  const isEdit = Boolean(blogId);
  const quillRef = useRef<ReactQuill | null>(null);
  const persistedBlogSortOrderRef = useRef(0);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverImageAlt, setCoverImageAlt] = useState("");
  const [editorImagePendingUrl, setEditorImagePendingUrl] = useState<string | null>(null);
  const [editorImageAltDraft, setEditorImageAltDraft] = useState("");
  const [editorImageWidthDraft, setEditorImageWidthDraft] = useState("");
  const [editorImageHeightDraft, setEditorImageHeightDraft] = useState("");
  const [tagsList, setTagsList] = useState<string[]>([]);
  const [isPublished, setIsPublished] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");

  useEffect(() => {
    if (!coverImageFile) return;
    const url = URL.createObjectURL(coverImageFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverImageFile]);

  useEffect(() => {
    if (!isEdit || !blogId) return;
    const run = async () => {
      setLoading(true);
      try {
        const blog = await getBlogManageById(blogId);
        setTitle(blog.title ?? "");
        setSlug(blog.slug ?? "");
        setContentHtml(blog.content ?? "");
        setCoverImage(blog.coverImage ?? null);
        setCoverImageFile(null);
        setCoverPreview(blog.coverImage ? storedImageUrl(blog.coverImage) : null);
        setCoverImageAlt(blog.coverImageAlt ?? "");
        setTagsList(tagsFromBlogField(blog.tags));
        setIsPublished(blog.isPublished === true);
        setIsFeatured(blog.isFeatured === true);
        const so = Number(blog.sortOrder);
        persistedBlogSortOrderRef.current = Number.isFinite(so) ? so : 0;
        setMetaTitle(blog.metaTitle ?? "");
        setMetaDescription(blog.metaDescription ?? "");
      } catch (err: unknown) {
        const msg =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
            : undefined;
        toast.error(msg || "Failed to load blog.");
        navigate("/blogs", { replace: true });
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [blogId, isEdit, navigate]);

  const onPickCoverImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) {
      setCoverImageFile(null);
      setCoverPreview(coverImage ? storedImageUrl(coverImage) : null);
      return;
    }
    if (!f.type.startsWith("image/")) {
      toast.warning("Please choose an image file.");
      e.target.value = "";
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.warning("Image too large. Max 10 MB.");
      e.target.value = "";
      return;
    }
    setCoverImageFile(f);
  };

  const clearSelectedImage = () => {
    setCoverImageFile(null);
    setCoverPreview(coverImage ? storedImageUrl(coverImage) : null);
  };

  const insertEditorImage = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp,image/gif";
    input.click();
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        toast.warning("Please choose an image file.");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.warning("Image too large. Max 10 MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result || "");
        if (!url) return;
        setEditorImageAltDraft("");
        setEditorImageWidthDraft("");
        setEditorImageHeightDraft("");
        setEditorImagePendingUrl(url);
      };
      reader.readAsDataURL(file);
    };
  }, []);

  const cancelEditorInsertImage = useCallback(() => {
    setEditorImagePendingUrl(null);
    setEditorImageAltDraft("");
    setEditorImageWidthDraft("");
    setEditorImageHeightDraft("");
  }, []);

  const confirmEditorInsertImage = useCallback(() => {
    const url = editorImagePendingUrl;
    if (!url) return;
    const quill = quillRef.current?.getEditor();
    if (!quill) {
      cancelEditorInsertImage();
      return;
    }
    const alt = editorImageAltDraft.trim().slice(0, 450);
    const w = parseEditorImageDimensionPx(editorImageWidthDraft);
    const h = parseEditorImageDimensionPx(editorImageHeightDraft);
    const range = quill.getSelection(true);
    const index = range?.index ?? quill.getLength();
    quill.insertEmbed(index, "image", url, "user");
    quill.setSelection(index + 1, 0);
    window.setTimeout(() => {
      const imgs = quill.root.querySelectorAll<HTMLImageElement>("img");
      for (let i = imgs.length - 1; i >= 0; i -= 1) {
        const el = imgs[i];
        if (el.getAttribute("src") === url) {
          el.setAttribute("alt", alt);
          if (w != null) el.setAttribute("width", String(w));
          else el.removeAttribute("width");
          if (h != null) el.setAttribute("height", String(h));
          else el.removeAttribute("height");
          break;
        }
      }
      setContentHtml(quill.root.innerHTML);
    }, 0);
    cancelEditorInsertImage();
  }, [
    editorImagePendingUrl,
    editorImageAltDraft,
    editorImageWidthDraft,
    editorImageHeightDraft,
    cancelEditorInsertImage,
  ]);

  const quillModules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [2, 3, false] }],
          ["bold", "italic", "underline", "strike"],
          ["code"],
          [{ list: "ordered" }, { list: "bullet" }],
          [{ indent: "-1" }, { indent: "+1" }],
          [{ align: [] }],
          ["blockquote", "code-block"],
          ["link", "image"],
          ["clean"],
        ],
        handlers: {
          image: insertEditorImage,
        },
      },
    }),
    [insertEditorImage],
  );

  const quillFormats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "code",
    "indent",
    "list",
    "bullet",
    "align",
    "blockquote",
    "code-block",
    "link",
    "image",
  ];

  const buildPayload = (): BlogPayload | null => {
    const titleTrim = title.trim();
    if (!titleTrim) {
      toast.error("Title is required.");
      return null;
    }
    const plainText = contentHtml.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (isPublished && !plainText) {
      toast.error("Published post requires content.");
      return null;
    }
    return {
      title: titleTrim,
      slug: slug.trim() || undefined,
      excerpt: "",
      content: contentHtml,
      coverImage: coverImage ?? null,
      coverImageAlt: coverImageAlt.trim(),
      coverImageFile,
      tags: tagsList,
      isPublished,
      isFeatured,
      sortOrder: isEdit ? persistedBlogSortOrderRef.current : 0,
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (!payload) return;
    setSaving(true);
    try {
      if (isEdit && blogId) {
        await updateBlog(blogId, payload);
        toast.success("Blog updated.");
      } else {
        await createBlog(payload);
        toast.success("Blog created.");
      }
      navigate("/blogs");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Could not save blog.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-slate-500">Loading blog…</div>;
  }

  return (
    <>
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{isEdit ? "Edit blog" : "Add blog"}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {isEdit ? "Update blog post content and metadata." : "Create a new blog post with rich content."}
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={() => navigate("/blogs")} disabled={saving}>
          Back to blogs
        </Button>
      </div>

      <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Title <span className="text-red-600">*</span>
            </label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="min-w-0">
            <label className="mb-1 block text-xs font-medium text-slate-600">Slug (optional)</label>
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
          </div>
          <div className="min-w-0 md:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/90 p-4 shadow-sm sm:p-5">
              <h3 className="text-sm font-semibold text-slate-800">Cover image</h3>
              <div className="mt-3 grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-[1fr_minmax(0,20rem)]">
                <div className="min-w-0 space-y-3">
                  <label htmlFor={`${baseId}-cover`} className="sr-only">
                    Choose cover image file
                  </label>
                  <input
                    id={`${baseId}-cover`}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={onPickCoverImage}
                    className="block w-full min-w-0 cursor-pointer text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-agro-700 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white file:shadow-sm file:transition hover:file:bg-agro-800"
                  />
                  {coverPreview ? (
                    <div className="flex flex-wrap items-start gap-4 rounded-xl border border-slate-200/80 bg-white p-3">
                      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 shadow-inner sm:h-32 sm:w-32">
                        <img src={coverPreview} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
                        {coverImageFile ? (
                          <>
                            <p className="truncate text-xs font-medium text-slate-700" title={coverImageFile.name}>
                              {coverImageFile.name}
                            </p>
                            <button
                              type="button"
                              onClick={clearSelectedImage}
                              className="self-start rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                            >
                              Remove file
                            </button>
                          </>
                        ) : (
                          <p className="text-xs text-slate-500">Current cover (replace by choosing a new file above).</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">JPEG or PNG · max 10 MB</p>
                  )}
                </div>
                <div className="flex min-w-0 flex-col border-t border-slate-200 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                  <label htmlFor={`${baseId}-cover-alt`} className="text-xs font-medium text-slate-600">
                    Alt text for cover image
                  </label>
                  <Input
                    id={`${baseId}-cover-alt`}
                    value={coverImageAlt}
                    onChange={(e) => setCoverImageAlt(e.target.value)}
                    placeholder="e.g. Woman holding herbal tea cup in morning light"
                    maxLength={500}
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">Content</label>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <ReactQuill
                ref={quillRef}
                theme="snow"
                value={contentHtml}
                onChange={setContentHtml}
                modules={quillModules}
                formats={quillFormats}
                placeholder="Write blog content here..."
                className="min-h-[260px] [&_.ql-editor]:min-h-[210px]"
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Inline code, code blocks, alignment, and images. Each image upload opens a short dialog for alt text (saved
              in the HTML in the database).
            </p>
          </div>
          <div className="min-w-0 md:col-span-2">
            <BlogTagInput
              id={`${baseId}-tags`}
              label="Tags"
              tags={tagsList}
              onTagsChange={setTagsList}
              disabled={saving}
            />
          </div>
          <div className="flex min-w-0 flex-wrap items-end gap-4 md:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Published
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Featured
            </label>
          </div>
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">Meta title</label>
            <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
          </div>
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">Meta description</label>
            <Textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} rows={2} />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate("/blogs")} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save" : "Create"}
          </Button>
        </div>
      </form>
    </div>
    <EditorImageAltModal
      isOpen={editorImagePendingUrl != null}
      imageDataUrl={editorImagePendingUrl}
      altText={editorImageAltDraft}
      altFieldId={`${baseId}-editor-img-alt`}
      widthPx={editorImageWidthDraft}
      heightPx={editorImageHeightDraft}
      widthFieldId={`${baseId}-editor-img-w`}
      heightFieldId={`${baseId}-editor-img-h`}
      onAltTextChange={setEditorImageAltDraft}
      onWidthPxChange={setEditorImageWidthDraft}
      onHeightPxChange={setEditorImageHeightDraft}
      onCancel={cancelEditorInsertImage}
      onInsert={confirmEditorInsertImage}
    />
    </>
  );
}

