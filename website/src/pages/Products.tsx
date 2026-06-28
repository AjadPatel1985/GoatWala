import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Star, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

import { apiOrigin } from "../config/api";
import { useCart } from "../contexts/CartContext";
import { getWebsiteCategories, type WebsiteCategoryItem } from "../services/storefront/categoryService";
import { getWebsiteProducts, type WebsiteProductItem } from "../services/storefront/productCatalogService";
import { ProductCardImage } from "../components/storefront/ProductCardImage";
import { PRODUCT_CARD_IMAGE_SIZE } from "../constants/productImage";
import { Seo } from "../seo/Seo";

const PAGE_SIZE = 10;

const DUMMY_PRODUCT_IMAGE = `https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=${PRODUCT_CARD_IMAGE_SIZE}&h=${PRODUCT_CARD_IMAGE_SIZE}&q=80`;

function imageUrl(path?: string) {
  if (!path?.trim()) return DUMMY_PRODUCT_IMAGE;
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

function sortByToApi(sortBy: string): string | undefined {
  switch (sortBy) {
    case "price-low-high":
      return "price_asc";
    case "price-high-low":
      return "price_desc";
    case "newest":
      return "newest";
    case "alphabetical-az":
      return "name";
    default:
      return undefined;
  }
}

function resolveCategorySlug(param: string, categories: WebsiteCategoryItem[]): string {
  if (!param.trim()) return "";
  const key = param.trim().toLowerCase();
  const match = categories.find(
    (c) => c.slug.toLowerCase() === key || c.name.trim().toLowerCase() === key,
  );
  return match?.slug ?? param.trim();
}

export function ProductsPage() {
  const { addToCart } = useCart();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState<WebsiteCategoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedTypeSlugs, setSelectedTypeSlugs] = useState<string[]>([]);
  const [appliedCategorySlugs, setAppliedCategorySlugs] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("best-selling");
  const [products, setProducts] = useState<WebsiteProductItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const fetchGenRef = useRef(0);

  const categoryParam = (searchParams.get("category") || "").trim();
  const categorySlugFromUrl = useMemo(
    () => resolveCategorySlug(categoryParam, categories),
    [categoryParam, categories],
  );

  useEffect(() => {
    void getWebsiteCategories({ limit: 50 })
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!categoryParam) {
      setAppliedCategorySlugs([]);
      return;
    }
    if (categorySlugFromUrl) {
      setAppliedCategorySlugs([categorySlugFromUrl]);
      setSelectedTypeSlugs([categorySlugFromUrl]);
    }
  }, [categoryParam, categorySlugFromUrl]);

  const effectiveCategorySlugs = appliedCategorySlugs;
  const hasMore = page < totalPages;

  const fetchProducts = useCallback(
    async (
      pageNum: number,
      append: boolean,
      sort: string,
      search: string,
      categorySlugs: string[],
    ) => {
      const gen = ++fetchGenRef.current;
      if (append) setLoadingMore(true);
      else {
        setLoading(true);
        setLoadError(null);
      }

      const slugParams =
        categorySlugs.length === 1
          ? { categorySlug: categorySlugs[0] }
          : categorySlugs.length > 1
            ? { categorySlugs }
            : {};

      try {
        const res = await getWebsiteProducts({
          page: pageNum,
          limit: PAGE_SIZE,
          sort: sortByToApi(sort),
          search: search || undefined,
          ...slugParams,
        });
        if (gen !== fetchGenRef.current) return;

        setTotalPages(res.pagination.totalPages);
        setPage(pageNum);
        setProducts((prev) => {
          if (!append) return res.products;
          const seen = new Set(prev.map((p) => p._id));
          const next = res.products.filter((p) => !seen.has(p._id));
          return [...prev, ...next];
        });
      } catch {
        if (gen !== fetchGenRef.current) return;
        if (!append) {
          setProducts([]);
          setTotalPages(1);
          setPage(1);
        }
        setLoadError(append ? "Could not load more products." : "Failed to load products.");
      } finally {
        if (gen !== fetchGenRef.current) return;
        if (append) setLoadingMore(false);
        else setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    setProducts([]);
    setPage(1);
    setTotalPages(1);
    void fetchProducts(1, false, sortBy, appliedSearch, effectiveCategorySlugs);
  }, [sortBy, appliedSearch, effectiveCategorySlugs, fetchProducts]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    void fetchProducts(page + 1, true, sortBy, appliedSearch, effectiveCategorySlugs);
  }, [loading, loadingMore, hasMore, page, sortBy, appliedSearch, effectiveCategorySlugs, fetchProducts]);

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
  }, [loadMore, hasMore, products.length]);

  const visibleProducts = useMemo(() => {
    const items = [...products];
    if (sortBy === "alphabetical-za") items.sort((a, b) => b.name.localeCompare(a.name));
    else if (sortBy === "best-selling") items.sort((a, b) => Number(b.reviewCount || 0) - Number(a.reviewCount || 0));
    return items;
  }, [products, sortBy]);

  const applyFilters = () => {
    setAppliedSearch(searchQuery.trim());
    setAppliedCategorySlugs([...selectedTypeSlugs]);
    setShowFilters(false);
  };

  const showInitialEmpty = !loading && visibleProducts.length === 0;

  return (
    <div className="min-w-0 bg-[#f7f7f7]">
      <Seo
        title="Products"
        description="Shop herbal and Ayurvedic wellness products on DeepaHerbal—authentic formulations, clear pricing, and home delivery."
      />
      <section className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-3">
          <button
            type="button"
            onClick={() => setShowFilters(true)}
            className="inline-flex items-center rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700"
          >
            Show filter
          </button>
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm">
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs text-slate-700 outline-none sm:text-sm"
            >
              <option value="best-selling">Best selling</option>
              <option value="alphabetical-az">Alphabetically, A-Z</option>
              <option value="alphabetical-za">Alphabetically, Z-A</option>
              <option value="price-low-high">Price, low to high</option>
              <option value="price-high-low">Price, high to low</option>
            </select>
          </div>
        </div>

        {loadError && !loading ? (
          <p className="mb-4 text-center text-sm text-red-600" role="alert">
            {loadError}
          </p>
        ) : null}

        {loading && products.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">Loading products…</div>
        ) : showInitialEmpty ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {appliedSearch || appliedCategorySlugs.length > 0
              ? "No products match your filters."
              : categoryParam
                ? "No products found for this category."
                : "No products available yet."}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {visibleProducts.map((p) => {
                const img = imageUrl(p.images?.[0]);
                const hasDiscount = p.mrp != null && Number(p.mrp) > Number(p.price);
                const discountValue = hasDiscount ? Math.max(0, Math.round(Number(p.mrp) - Number(p.price))) : 0;
                return (
                  <article
                    key={p._id}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-[#f4f5f6] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-brand-500/70 hover:bg-white hover:shadow-xl hover:shadow-brand-900/[0.08] focus-within:-translate-y-1 focus-within:border-brand-500/70 focus-within:bg-white focus-within:shadow-xl focus-within:shadow-brand-900/[0.08]"
                  >
                    <div className="relative">
                      {hasDiscount ? (
                        <span className="absolute left-2 top-2 z-10 rounded-full bg-[#d9f0d9] px-2 py-0.5 text-[10px] font-semibold text-[#2f7d32]">
                          Save Rs {discountValue}
                        </span>
                      ) : null}
                      <Link to={`/products/${encodeURIComponent(p._id)}`} className="block">
                        <ProductCardImage src={img || DUMMY_PRODUCT_IMAGE} alt={p.name} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          void addToCart({
                            id: p._id,
                            slug: p._id,
                            name: p.name,
                            image: img || DUMMY_PRODUCT_IMAGE,
                            price: Number(p.price ?? 0),
                            mrp: p.mrp ?? null,
                          });
                        }}
                        className="absolute bottom-3 left-3 right-3 rounded-md bg-[#f57a20] px-3 py-2 text-center text-sm font-semibold text-white opacity-0 shadow-sm transition duration-200 hover:bg-[#e96c11] group-hover:opacity-100 group-focus-within:opacity-100"
                      >
                        Add to cart
                      </button>
                    </div>
                    <Link
                      to={`/products/${encodeURIComponent(p._id)}`}
                      className="flex min-w-0 flex-1 flex-col items-center gap-1 bg-white px-3 pb-3 pt-2 text-center"
                    >
                      <h3 className="line-clamp-2 min-h-[2.6rem] text-xs font-semibold text-slate-900 sm:text-sm">{p.name}</h3>
                      <div className="flex flex-wrap items-center justify-center gap-1">
                        <span className="text-sm font-semibold text-slate-900">From Rs {p.price}</span>
                        {hasDiscount ? <span className="text-[11px] text-slate-400 line-through">Rs {p.mrp}</span> : null}
                      </div>
                      <div className="flex items-center justify-center gap-1 text-[11px] text-slate-600">
                        <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                        <span>{Number(p.ratingAverage ?? 0).toFixed(1)}</span>
                        <span className="text-slate-400">({p.reviewCount ?? 0})</span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>

            {hasMore ? (
              <div ref={loadMoreRef} className="mt-8 flex min-h-[3rem] items-center justify-center" aria-live="polite">
                {loadingMore ? (
                  <p className="text-sm text-slate-500">Loading more products…</p>
                ) : (
                  <p className="text-xs text-slate-400">Scroll for more</p>
                )}
              </div>
            ) : products.length > PAGE_SIZE ? (
              <p className="mt-8 text-center text-xs text-slate-500">You&apos;ve seen all products.</p>
            ) : null}
          </>
        )}
      </section>

      {showFilters ? (
        <div className="fixed inset-0 z-40">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setShowFilters(false)}
            className="absolute inset-0 bg-black/35"
          />
          <aside className="absolute left-0 top-0 h-full w-full max-w-xs border-r border-slate-200 bg-white shadow-xl sm:max-w-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-base font-semibold text-slate-900">Filter Products</h2>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="rounded-md p-1 text-slate-600 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="h-[calc(100%-57px)] overflow-y-auto p-4">
              <div className="min-w-0">
                <label className="mb-1 block text-sm font-medium text-slate-700">Search</label>
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search product..."
                  className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:ring"
                />
              </div>
              <div className="mt-5 min-w-0">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-700">Category</p>
                  <button
                    type="button"
                    onClick={() => setSelectedTypeSlugs([])}
                    className="text-xs text-slate-500 underline"
                  >
                    Reset
                  </button>
                </div>
                <div className="space-y-2">
                  {categories.length === 0 ? (
                    <p className="text-xs text-slate-500">Loading categories…</p>
                  ) : (
                    categories.map((cat) => {
                      const checked = selectedTypeSlugs.includes(cat.slug);
                      return (
                        <label key={cat._id} className="flex items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedTypeSlugs((prev) =>
                                prev.includes(cat.slug)
                                  ? prev.filter((x) => x !== cat.slug)
                                  : [...prev, cat.slug],
                              )
                            }
                            className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                          />
                          <span className="truncate">{cat.name}</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedTypeSlugs([]);
                    setAppliedSearch("");
                    setAppliedCategorySlugs([]);
                    setShowFilters(false);
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear filters
                </button>
                <button
                  type="button"
                  onClick={applyFilters}
                  className="rounded-lg bg-gold-500 px-3 py-2 text-xs font-medium hover:bg-gold-600 text-brand-950"
                >
                  Apply
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
