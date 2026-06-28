import { useMemo, useState } from "react";

import { PageHero } from "../components/goat/PageHero";
import { GALLERY_ITEMS, type GalleryItem } from "../data/farmContent";
import { projectName } from "../constants/branding";
import { Seo } from "../seo/Seo";

const CATEGORIES = ["All", "Farm", "Breeds", "Events", "Visits"] as const;

export function GalleryPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const filtered = useMemo(() => {
    if (category === "All") return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === category);
  }, [category]);

  return (
    <main className="flex-1">
      <Seo
        title="Gallery"
        description={`Photos from ${projectName}—farm life, breeds, exposure programmes, and visitor days.`}
      />
      <PageHero
        eyebrow="Visual tour"
        title="Farm gallery"
        description="A glimpse of paddocks, herds, programmes, and guided visits at our farm."
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] rounded-full px-4 py-2 text-sm font-medium transition ${
                category === cat
                  ? "bg-gold-700 text-white shadow-sm"
                  : "border border-stone-200 bg-white text-stone-700 hover:border-gold-300 hover:bg-gold-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item)}
              className={`group relative min-h-[200px] overflow-hidden rounded-2xl bg-stone-100 text-left focus-visible:outline focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 ${
                item.span === "wide" ? "sm:col-span-2" : ""
              } ${item.span === "tall" ? "sm:row-span-2 sm:min-h-[420px]" : "aspect-[4/3]"}`}
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <span className="text-xs font-semibold uppercase tracking-wide text-gold-200">{item.category}</span>
                <p className="mt-0.5 font-semibold text-white">{item.title}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {lightbox ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setLightbox(null);
          }}
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/20"
            onClick={() => setLightbox(null)}
          >
            Close
          </button>
          <figure
            className="max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={lightbox.image} alt={lightbox.title} className="max-h-[80vh] w-full object-contain" />
            <figcaption className="bg-stone-900 px-4 py-3 text-center text-sm text-white">
              {lightbox.title} · {lightbox.category}
            </figcaption>
          </figure>
        </div>
      ) : null}
    </main>
  );
}
