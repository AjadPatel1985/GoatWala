import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { GoatListingCard } from "../components/goat/GoatListingCard";
import { PageHero } from "../components/goat/PageHero";
import { BREEDS, GOAT_LISTINGS } from "../data/farmContent";
import { projectName } from "../constants/branding";
import { Seo } from "../seo/Seo";

export function GoatListingsPage() {
  const [search, setSearch] = useState("");
  const [breedFilter, setBreedFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "Available" | "Reserved">("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GOAT_LISTINGS.filter((g) => {
      if (breedFilter && g.breedSlug !== breedFilter) return false;
      if (statusFilter && g.status !== statusFilter) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.breedName.toLowerCase().includes(q) ||
        g.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [search, breedFilter, statusFilter]);

  return (
    <main className="flex-1">
      <Seo
        title="Goat listings"
        description={`Browse goats for sale at ${projectName}. Filter by breed and availability, then inquire online.`}
      />
      <PageHero
        eyebrow="For sale"
        title="Goat listings"
        description="Farm-raised goats with recorded breed, age, and health highlights. Prices are indicative—inquire for the latest availability."
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end sm:gap-4 sm:p-5">
          <div className="min-w-0 flex-1 sm:min-w-[200px]">
            <label htmlFor="listing-search" className="block text-xs font-semibold uppercase tracking-wide text-stone-500">
              Search
            </label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
              <input
                id="listing-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name or breed…"
                className="w-full min-w-0 rounded-xl border border-stone-200 py-2.5 pl-10 pr-3 text-sm text-stone-900 outline-none ring-gold-500/30 focus:ring-2"
              />
            </div>
          </div>
          <div className="min-w-0 flex-1 sm:max-w-[200px]">
            <label htmlFor="listing-breed" className="block text-xs font-semibold uppercase tracking-wide text-stone-500">
              Breed
            </label>
            <select
              id="listing-breed"
              value={breedFilter}
              onChange={(e) => setBreedFilter(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none ring-gold-500/30 focus:ring-2"
            >
              <option value="">All breeds</option>
              {BREEDS.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0 flex-1 sm:max-w-[180px]">
            <label htmlFor="listing-status" className="block text-xs font-semibold uppercase tracking-wide text-stone-500">
              Status
            </label>
            <select
              id="listing-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none ring-gold-500/30 focus:ring-2"
            >
              <option value="">All</option>
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="mt-10 text-center text-sm text-stone-600">No goats match your filters. Try clearing search or filters.</p>
        ) : (
          <p className="mt-6 text-sm text-stone-500">
            Showing {filtered.length} of {GOAT_LISTINGS.length} listings
          </p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((goat) => (
            <GoatListingCard key={goat.id} goat={goat} />
          ))}
        </div>
      </section>
    </main>
  );
}
