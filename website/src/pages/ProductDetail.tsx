import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Leaf, Package, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { ProductCardImage } from "../components/storefront/ProductCardImage";
import { PRODUCT_CARD_IMAGE_SIZE } from "../constants/productImage";
import { useCart } from "../contexts/CartContext";
import {
  getWebsiteProductById,
  getWebsiteProductBySlug,
  getWebsiteProductReviews,
  type WebsiteProductDetail,
  type WebsiteReviewItem,
} from "../services/storefront/productCatalogService";
import { JsonLd } from "../seo/JsonLd";
import { Seo } from "../seo/Seo";
import { absoluteUrl } from "../seo/siteUrl";
import { resolveProductImageUrl } from "../utils/resolveProductImageUrl";

const REVIEWS_PER_PAGE = 10;

function imageUrl(path?: string): string {
  return resolveProductImageUrl(path);
}

function formatDate(value?: string) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString();
}

function stripScriptTags(html: string): string {
  return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
}

function htmlToPlainSummary(html: string): string {
  return stripScriptTags(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function ProductDescriptionBlock({ text }: { text: string }) {
  const raw = text?.trim() ?? "";
  if (!raw) {
    return (
      <p className="mt-1 text-sm italic text-slate-500">No additional description available for this product.</p>
    );
  }
  const looksLikeHtml = /<[a-z][\s\S]*>/i.test(raw);
  if (looksLikeHtml) {
    return (
      <div
        className="product-description-html mt-1 min-w-0 max-w-full overflow-x-auto text-sm leading-relaxed text-slate-700 sm:text-[15px] sm:leading-7 [&_h1]:mb-2 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-semibold [&_p]:mb-3 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:my-0.5 [&_blockquote]:border-l-4 [&_blockquote]:border-brand-200 [&_blockquote]:pl-3 [&_blockquote]:italic [&_a]:font-medium [&_a]:text-brand-700 [&_a]:underline [&_a]:decoration-brand-300 [&_img]:max-w-full"
        dangerouslySetInnerHTML={{ __html: stripScriptTags(raw) }}
      />
    );
  }
  return <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{raw}</p>;
}

export function ProductDetailPage() {
  const navigate = useNavigate();
  const { addToCart, replaceCartWithItem } = useCart();
  const { productId = "" } = useParams();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<WebsiteProductDetail | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviews, setReviews] = useState<WebsiteReviewItem[]>([]);
  const [reviewsTotal, setReviewsTotal] = useState(0);
  const [reviewsTotalPages, setReviewsTotalPages] = useState(1);
  const [reviewsPage, setReviewsPage] = useState(1);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setReviewsPage(1);
  }, [productId]);

  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
  }, [product?._id]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setLoading(true);
      try {
        const productRes = await getWebsiteProductById(productId);
        if (!active) return;
        setProduct(productRes?._id ? productRes : null);
      } catch {
        try {
          const productRes = await getWebsiteProductBySlug(productId);
          if (!active) return;
          setProduct(productRes?._id ? productRes : null);
        } catch {
          if (!active) return;
          setProduct(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [productId]);

  /** Paginated reviews from `/reviews/product/:id` (10 per page). */
  useEffect(() => {
    const pid = product?._id;
    if (!pid) {
      setReviews([]);
      setReviewsTotal(0);
      setReviewsTotalPages(1);
      return;
    }

    let cancelled = false;
    setReviewsLoading(true);

    void (async () => {
      try {
        const reviewsRes = await getWebsiteProductReviews(pid, {
          page: reviewsPage,
          limit: REVIEWS_PER_PAGE,
        });
        if (cancelled) return;
        setReviews(reviewsRes.reviews);
        const total = reviewsRes.pagination?.totalRecords ?? reviewsRes.reviews.length;
        setReviewsTotal(total);
        setReviewsTotalPages(Math.max(1, reviewsRes.pagination?.totalPages ?? 1));
      } catch {
        if (!cancelled) {
          setReviews([]);
          setReviewsTotal(product?.reviewCount ?? 0);
          setReviewsTotalPages(1);
        }
      } finally {
        if (!cancelled) setReviewsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [product?._id, reviewsPage]);

  const gallery = useMemo(() => {
    const arr = (product?.images ?? []).filter((x) => String(x || "").trim());
    return arr.length > 0 ? arr : [""];
  }, [product?.images]);

  const activeImageSrc = imageUrl(gallery[Math.min(selectedImage, gallery.length - 1)]);
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const currentCategoryId = product.category?._id ? String(product.category._id) : "";
    const list = (product.relatedProducts || []).filter((item) => {
      const itemCategoryId = item.category?._id ? String(item.category._id) : "";
      if (currentCategoryId && itemCategoryId) return itemCategoryId === currentCategoryId;
      const itemCategoryName = (item.category?.name || "").trim().toLowerCase();
      const currentCategoryName = (product.category?.name || "").trim().toLowerCase();
      if (currentCategoryName && itemCategoryName) return itemCategoryName === currentCategoryName;
      return true;
    });
    return list.slice(0, 5);
  }, [product?.category?._id, product?.category?.name, product?.relatedProducts]);
  const hasDiscount =
    product != null && product.mrp != null && Number(product.mrp) > Number(product.price ?? 0);
  const discountPct =
    hasDiscount && product != null && product.mrp
      ? Math.max(0, Math.round((1 - Number(product.price ?? 0) / Number(product.mrp)) * 100))
      : 0;
  /** Prefer API aggregate; only derive from page-1 reviews when aggregate missing (pagination would skew average). */
  const ratingFromFirstPageOnly =
    reviewsPage === 1 && reviews.length > 0
      ? reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / reviews.length
      : 0;
  const ratingAverage = Number(product?.ratingAverage ?? ratingFromFirstPageOnly ?? 0);
  const reviewCount = Number(product?.reviewCount ?? reviewsTotal ?? 0);
  /** Hide star summary when there are no reviews (no dummy data). */
  const showRatingSummary = reviews.length > 0 || reviewCount > 0;

  const showReviewsSection =
    product != null &&
    (reviewCount > 0 || reviewsTotal > 0 || reviews.length > 0 || reviewsLoading);

  const metaDescription = useMemo(() => {
    if (!product) return "";
    const s = product.shortDescription?.trim();
    if (s) return s;
    const plain = htmlToPlainSummary(product.description || "");
    return plain || product.name;
  }, [product]);

  const primaryOgImage = useMemo(() => {
    const u = imageUrl(gallery[0]);
    if (u.startsWith("http") && !u.startsWith("data:")) return u;
    return undefined;
  }, [gallery]);

  const productJsonLd = useMemo(() => {
    if (!product) return null;
    const images = gallery
      .map((img) => imageUrl(img))
      .filter((u) => u.startsWith("http") && !u.startsWith("data:"));
    const availability =
      Number(product.stockQuantity ?? 0) > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock";
    const row: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: metaDescription,
      image: images.length ? images : undefined,
      offers: {
        "@type": "Offer",
        price: String(product.price),
        priceCurrency: "INR",
        availability,
        url: absoluteUrl(`/products/${encodeURIComponent(productId)}`),
      },
    };
    if (reviewCount > 0 && ratingAverage > 0) {
      row.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: String(Math.min(5, Math.max(0, ratingAverage))),
        reviewCount: String(reviewCount),
      };
    }
    return row;
  }, [product, gallery, metaDescription, ratingAverage, reviewCount, productId]);

  if (loading) {
    return (
      <>
        <Seo
          title="Product"
          description="Loading product details on DeepaHerbal."
          noindex
        />
        <div className="min-w-0 bg-gradient-to-b from-brand-50/40 via-cream to-cream">
          <div className="mx-auto flex min-h-[50vh] w-full max-w-7xl flex-col items-center justify-center gap-6 px-4 py-16 sm:px-6 lg:px-8">
            <div
              className="h-12 w-12 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600"
              aria-hidden
            />
            <p className="text-sm font-medium tracking-wide text-slate-600">Loading product…</p>
          </div>
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Seo
          title="Product not found"
          description="This DeepaHerbal product could not be found. Browse our catalog for similar items."
          noindex
        />
        <main className="min-w-0 bg-gradient-to-b from-brand-50/50 to-cream px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-md flex-col items-center text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-lg shadow-brand-900/10 ring-1 ring-brand-100">
              <Package className="h-8 w-8 text-brand-600" aria-hidden />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">Product not found</h1>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-slate-600">
              This product may have been removed or the link is incorrect. Browse our catalog for something similar.
            </p>
            <Link
              to="/products"
              className="mt-8 inline-flex items-center justify-center rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold shadow-md shadow-brand-900/20 transition hover:bg-gold-600 text-brand-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Browse all products
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Seo
        title={product.name}
        description={metaDescription}
        ogType="product"
        ogImage={primaryOgImage}
      />
      {productJsonLd ? <JsonLd data={productJsonLd} /> : null}
    <div className="min-w-0 bg-gradient-to-b from-brand-50/35 via-cream to-cream">
      <section className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-12 pt-5 sm:px-6 sm:pb-14 sm:pt-6 lg:px-8">
        <nav className="mb-6 flex min-w-0 flex-wrap items-center gap-1 text-xs text-slate-500 sm:text-sm" aria-label="Breadcrumb">
          <Link to="/products" className="font-medium text-brand-800 transition hover:text-brand-600">
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
          <span className="min-w-0 truncate font-medium text-slate-700">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch lg:gap-10 xl:gap-12">
          {/* Gallery */}
          <div className="flex min-w-0 flex-col">
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-b from-white to-slate-50 p-4 shadow-xl shadow-brand-900/[0.06] ring-1 ring-slate-200/60 sm:p-6 lg:min-h-full">
              {hasDiscount && discountPct > 0 ? (
                <span className="absolute right-4 top-4 z-10 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-md">
                  {discountPct}% off
                </span>
              ) : null}
              <div className="relative aspect-square min-h-0 w-full overflow-hidden rounded-xl bg-[#f4f6f5] lg:aspect-auto lg:min-h-[280px] lg:flex-1">
                <img
                  src={activeImageSrc}
                  alt={product.name}
                  width={PRODUCT_CARD_IMAGE_SIZE}
                  height={PRODUCT_CARD_IMAGE_SIZE}
                  className="h-full w-full object-cover object-center transition duration-300 ease-out hover:scale-[1.02]"
                />
              </div>
              {gallery.length > 1 ? (
                <div className="mt-4 flex min-w-0 shrink-0 flex-wrap gap-2 sm:mt-5 sm:gap-2.5">
                  {gallery.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      aria-pressed={idx === selectedImage}
                      aria-label={`Show image ${idx + 1}`}
                      className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-white p-0.5 shadow-sm transition sm:h-[4.5rem] sm:w-[4.5rem] ${
                        idx === selectedImage
                          ? "border-brand-500 ring-2 ring-brand-400/40"
                          : "border-slate-200/80 hover:border-brand-300 hover:ring-1 hover:ring-brand-200/50"
                      }`}
                    >
                      <img
                        src={imageUrl(img)}
                        alt={`${product.name} — view ${idx + 1}`}
                        className="h-full w-full rounded-[10px] object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {/* Buy box */}
          <div className="flex min-w-0 flex-col">
            <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-brand-900/[0.04] ring-1 ring-brand-900/[0.03] sm:p-7 lg:min-h-full">
              <div className="flex flex-wrap items-start justify-between gap-3">
                {product.category?.name ? (
                  <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-800 ring-1 ring-brand-100">
                    {product.category.name}
                  </span>
                ) : null}
                {Number(product.stockQuantity ?? 0) > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-100">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" aria-hidden />
                    In stock
                  </span>
                ) : (
                  <span className="inline-flex rounded-full bg-gold-50 px-2.5 py-1 text-[11px] font-semibold text-gold-900 ring-1 ring-gold-100">
                    Out of stock
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-[1.75rem] lg:leading-snug">
                {product.name}
              </h1>

              {product.shortDescription?.trim() ? (
                <p className="mt-3 text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
                  {product.shortDescription}
                </p>
              ) : null}

              {showRatingSummary ? (
                <div className="mt-4 flex min-w-0 flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-2 rounded-xl bg-gold-50/90 px-3 py-2 ring-1 ring-gold-100/80">
                    <Star className="h-5 w-5 fill-gold-400 text-gold-500" aria-hidden />
                    <span className="text-lg font-bold tabular-nums text-gold-950">{ratingAverage.toFixed(1)}</span>
                    <span className="text-xs font-medium text-gold-900/80">
                      {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
                    </span>
                  </div>
                </div>
              ) : null}

              <div className="mt-6 rounded-2xl bg-gradient-to-br from-slate-50 to-brand-50/40 p-4 ring-1 ring-slate-200/60 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Price (incl. taxes)</p>
                <div className="mt-2 flex min-w-0 flex-wrap items-baseline gap-2 gap-y-1">
                  <span className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">₹{product.price}</span>
                  {hasDiscount ? (
                    <span className="text-lg text-slate-400 line-through">₹{product.mrp}</span>
                  ) : null}
                </div>
                {product.unit?.trim() ? (
                  <p className="mt-2 text-xs text-slate-500">Per {product.unit.trim()}</p>
                ) : null}
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Quantity</p>
                <div className="mt-2 inline-flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50/80 shadow-inner">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-4 py-2.5 text-lg font-medium text-slate-600 transition hover:bg-white hover:text-brand-700"
                  >
                    −
                  </button>
                  <span className="min-w-[2.75rem] border-x border-slate-200 bg-white px-2 py-2.5 text-center text-sm font-semibold tabular-nums text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => {
                        const max = Number(product.stockQuantity ?? 0);
                        if (max > 0) return Math.min(max, q + 1);
                        return q + 1;
                      })
                    }
                    className="px-4 py-2.5 text-lg font-medium text-slate-600 transition hover:bg-white hover:text-brand-700"
                  >
                    +
                  </button>
                </div>
                {Number(product.stockQuantity ?? 0) > 0 ? (
                  <p className="mt-2 text-xs text-slate-500">{product.stockQuantity} units available</p>
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-gold-800">
                    Currently unavailable — contact support for alternatives.
                  </p>
                )}
              </div>

              <div className="mt-6 flex min-w-0 flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={Number(product.stockQuantity ?? 0) <= 0}
                  onClick={() => {
                    void addToCart(
                      {
                        id: product._id,
                        slug: product._id,
                        name: product.name,
                        image: activeImageSrc,
                        price: Number(product.price ?? 0),
                        mrp: product.mrp ?? null,
                      },
                      quantity,
                    );
                  }}
                  className="min-h-[48px] flex-1 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-brand-900/25 transition hover:from-brand-500 hover:to-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
                >
                  Add to cart
                </button>
                <button
                  type="button"
                  disabled={Number(product.stockQuantity ?? 0) <= 0}
                  onClick={async () => {
                    await replaceCartWithItem(
                      {
                        id: product._id,
                        slug: product._id,
                        name: product.name,
                        image: activeImageSrc,
                        price: Number(product.price ?? 0),
                        mrp: product.mrp ?? null,
                      },
                      quantity,
                    );
                    navigate("/buy-now");
                  }}
                  className="min-h-[48px] flex-1 rounded-xl border-2 border-brand-600/80 bg-white px-4 py-3 text-sm font-semibold text-brand-800 shadow-sm transition hover:border-brand-500 hover:bg-brand-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Buy now
                </button>
              </div>

              <div className="mt-auto grid grid-cols-1 gap-2 pt-6 sm:grid-cols-3 sm:gap-3">
                <div className="flex items-center gap-2 rounded-xl bg-slate-50/90 px-3 py-2.5 text-xs text-slate-600 ring-1 ring-slate-100">
                  <Truck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                  <span className="leading-snug">
                    {Number(product.stockQuantity ?? 0) > 0 ? "Fast dispatch" : "Notify when back"}
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-slate-50/90 px-3 py-2.5 text-xs text-slate-600 ring-1 ring-slate-100">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                  <span className="leading-snug">Secure checkout</span>
                </div>
                {product.productType?.trim() ? (
                  <div className="flex items-center gap-2 rounded-xl bg-slate-50/90 px-3 py-2.5 text-xs text-slate-600 ring-1 ring-slate-100">
                    <Leaf className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                    <span className="min-w-0 truncate leading-snug">{product.productType}</span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <article className="mt-10 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md shadow-brand-900/[0.03] ring-1 ring-slate-100 sm:mt-12">
          <div className="flex items-center gap-2 border-b border-brand-100/80 bg-gradient-to-r from-brand-50/90 to-teal-50/50 px-5 py-4 sm:px-6">
            <Sparkles className="h-5 w-5 text-brand-600" aria-hidden />
            <h2 className="text-base font-semibold tracking-tight text-brand-950 sm:text-lg">Product details</h2>
          </div>
          <div className="px-5 py-5 sm:px-6 sm:py-6">
            <ProductDescriptionBlock text={product.description || ""} />
          </div>
        </article>

        {showReviewsSection ? (
          <article className="mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md shadow-brand-900/[0.03] sm:mt-10">
            <div className="flex min-w-0 flex-wrap items-end justify-between gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6">
              <h2 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">Customer reviews</h2>
              {reviewsTotal > 0 ? (
                <p className="text-xs font-medium text-slate-500">
                  Showing {(reviewsPage - 1) * REVIEWS_PER_PAGE + 1}–
                  {Math.min(reviewsPage * REVIEWS_PER_PAGE, reviewsTotal)} of {reviewsTotal}
                </p>
              ) : null}
            </div>
            <div className="px-5 py-5 sm:px-6 sm:py-6">
              {reviewsLoading ? (
                <p className="text-sm text-slate-600">Loading reviews…</p>
              ) : reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No reviews on this page.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                  {reviews.map((review) => (
                    <div
                      key={review._id}
                      className="min-w-0 rounded-xl border border-slate-100 bg-gradient-to-b from-white to-slate-50/80 p-4 shadow-sm ring-1 ring-slate-100/80"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800"
                          aria-hidden
                        >
                          {(review.user?.name || "C").slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900">{review.user?.name || "Customer"}</p>
                            <span className="text-xs text-slate-400">{formatDate(review.createdAt)}</span>
                          </div>
                          <div className="mt-1.5 flex items-center gap-0.5 text-gold-400">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${idx < Math.round(Number(review.rating || 0)) ? "fill-current" : "text-slate-200"}`}
                              />
                            ))}
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-slate-700">{review.comment || "—"}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {reviewsTotalPages > 1 ? (
                <div className="mt-6 flex min-w-0 flex-col items-stretch gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    disabled={reviewsPage <= 1 || reviewsLoading}
                    onClick={() => setReviewsPage((p) => Math.max(1, p - 1))}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-brand-200 hover:bg-brand-50/50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-center text-xs font-medium text-slate-500">
                    Page {reviewsPage} of {reviewsTotalPages}
                  </span>
                  <button
                    type="button"
                    disabled={reviewsPage >= reviewsTotalPages || reviewsLoading}
                    onClick={() => setReviewsPage((p) => Math.min(reviewsTotalPages, p + 1))}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-brand-200 hover:bg-brand-50/50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              ) : null}
            </div>
          </article>
        ) : null}

        <article className="mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md shadow-brand-900/[0.03] sm:mt-10">
          <div className="border-b border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">You may also like</h2>
            <p className="mt-0.5 text-xs text-slate-500">Similar picks from our catalog</p>
          </div>
          {relatedProducts.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500 sm:px-6">No related products found.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:p-5">
              {relatedProducts.map((item) => {
                const relImg = imageUrl(item.images?.[0]);
                const relDiscount =
                  item.mrp != null && Number(item.mrp) > Number(item.price ?? 0)
                    ? Math.round(Number(item.mrp) - Number(item.price))
                    : 0;
                return (
                  <Link
                    key={item._id}
                    to={`/products/${encodeURIComponent(item._id)}`}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-transparent transition hover:-translate-y-0.5 hover:border-brand-200/80 hover:shadow-lg hover:shadow-brand-900/[0.06] hover:ring-brand-100/80"
                  >
                    <div className="relative">
                      {relDiscount > 0 ? (
                        <span className="absolute left-2 top-2 z-10 rounded-md bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          Save ₹{relDiscount}
                        </span>
                      ) : null}
                      <ProductCardImage src={relImg} alt={item.name} />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1 border-t border-slate-100 p-3 text-left">
                      <p className="line-clamp-2 text-sm font-medium leading-snug text-slate-900 group-hover:text-brand-900">
                        {item.name}
                      </p>
                      <p className="mt-auto flex flex-wrap items-baseline gap-1.5 text-sm">
                        <span className="font-bold text-slate-900">₹{item.price}</span>
                        {item.mrp != null && Number(item.mrp) > Number(item.price) ? (
                          <span className="text-xs text-slate-400 line-through">₹{item.mrp}</span>
                        ) : null}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </article>
      </section>
    </div>
    </>
  );
}

