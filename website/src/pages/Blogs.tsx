import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Link } from "react-router-dom";

import { apiOrigin } from "../config/api";
import { getWebsiteBlogs, type WebsiteBlogPost } from "../services/storefront/blogService";
import { projectName } from "../constants/branding";
import { blogListPreviewText } from "../utils/blogPreview";
import { formatBlogTagsLine } from "../utils/blogTags";
import { formatBlogPublishedDate } from "../utils/formatBlogDate";
import { Seo } from "../seo/Seo";

const PAGE_SIZE = 10;

const FALLBACK_COVER_IMAGE =
  "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80";

function imageUrl(path?: string | null) {
  if (!path?.trim()) return FALLBACK_COVER_IMAGE;
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

export function BlogsPage() {
  const [posts, setPosts] = useState<WebsiteBlogPost[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const fetchGenRef = useRef(0);

  const hasMore = page < totalPages;

  const fetchBlogs = useCallback(async (pageNum: number, append: boolean, searchQuery: string) => {
    const gen = ++fetchGenRef.current;
    if (append) setLoadingMore(true);
    else {
      setLoading(true);
      setLoadError(null);
    }

    try {
      const res = await getWebsiteBlogs({ page: pageNum, limit: PAGE_SIZE, search: searchQuery });
      if (gen !== fetchGenRef.current) return;

      setTotalPages(res.pagination.totalPages);
      setPage(pageNum);
      setPosts((prev) => {
        if (!append) return res.posts;
        const seen = new Set(prev.map((p) => p._id));
        const next = res.posts.filter((p) => !seen.has(p._id));
        return [...prev, ...next];
      });
    } catch {
      if (gen !== fetchGenRef.current) return;
      if (!append) {
        setPosts([]);
        setTotalPages(1);
        setPage(1);
      }
      setLoadError(append ? "Could not load more posts." : "Failed to load blogs.");
    } finally {
      if (gen !== fetchGenRef.current) return;
      if (append) setLoadingMore(false);
      else setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPosts([]);
    setPage(1);
    setTotalPages(1);
    void fetchBlogs(1, false, search);
  }, [search, fetchBlogs]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    void fetchBlogs(page + 1, true, search);
  }, [loading, loadingMore, hasMore, page, search, fetchBlogs]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { root: null, rootMargin: "240px 0px", threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, hasMore, posts.length]);

  const showInitialEmpty = !loading && posts.length === 0;

  return (
    <div className="min-w-0 bg-[#faf9f6]">
      <Seo
        title="Blog"
        description={`Farm news, goat care tips, and updates from ${projectName}.`}
      />
      <section className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex min-w-0 flex-col gap-4 sm:mb-8 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Blog</h1>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600">
              Latest health and ayurvedic wellness insights.
            </p>
          </div>
          <div className="relative w-full min-w-0 sm:max-w-sm sm:flex-1 sm:basis-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search blogs..."
              className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/25"
            />
          </div>
        </div>

        {loadError && !loading ? (
          <p className="mb-4 text-center text-sm text-red-600" role="alert">
            {loadError}
          </p>
        ) : null}

        {loading && posts.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading blogs...</div>
        ) : showInitialEmpty ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <p className="text-base font-medium text-slate-800">
              {search.trim() ? "No posts match your search." : "No articles published yet."}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {search.trim()
                ? "Try different keywords or clear the search box."
                : "Check back soon for wellness tips and updates."}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
              {posts.map((post) => {
                const preview = blogListPreviewText(post);
                return (
                  <article
                    key={post._id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-shadow hover:border-brand-200/80 hover:shadow-md"
                  >
                    <Link
                      to={`/blogs/${encodeURIComponent(post.slug)}`}
                      className="flex min-h-0 flex-1 flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2"
                    >
                      <div className="aspect-[16/10] shrink-0 overflow-hidden bg-slate-100">
                        <img
                          src={imageUrl(post.coverImage)}
                          alt={(post.coverImageAlt ?? "").trim() || post.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-5">
                        <p className="flex min-w-0 flex-nowrap items-center gap-x-2 text-[11px] font-semibold uppercase tracking-wide text-brand-700">
                          <span className="min-w-0 truncate">{formatBlogTagsLine(post.tags)}</span>
                          <span className="shrink-0 font-normal text-slate-300" aria-hidden>
                            |
                          </span>
                          <time
                            className="shrink-0 font-medium normal-case tracking-normal text-slate-500"
                            dateTime={post.publishedAt}
                          >
                            {formatBlogPublishedDate(post.publishedAt)}
                          </time>
                        </p>
                        <h2 className="mt-2 line-clamp-2 text-lg font-semibold leading-snug text-slate-900">
                          {post.title}
                        </h2>
                        <p className="mt-2 min-h-[3.75rem] line-clamp-3 text-sm leading-relaxed text-slate-600">
                          {preview}
                        </p>
                        <span className="mt-4 inline-flex items-center gap-1.5 self-start rounded-full border border-agro-200 bg-agro-100 px-3 py-1.5 text-sm font-semibold text-agro-800 transition group-hover:border-agro-300 group-hover:bg-agro-200/90">
                          Continue reading
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        </span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>

            <div ref={loadMoreRef} className="mt-8 flex min-h-[3rem] items-center justify-center" aria-live="polite">
              {loadingMore ? (
                <p className="text-sm text-slate-500">Loading more articles…</p>
              ) : hasMore ? (
                <p className="text-xs text-slate-400">Scroll for more</p>
              ) : posts.length > PAGE_SIZE ? (
                <p className="text-xs text-slate-500">You&apos;ve seen all articles.</p>
              ) : null}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
