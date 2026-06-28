import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { GoatListingCard } from "../components/goat/GoatListingCard";
import { BREEDS, GOAT_LISTINGS, getBreedBySlug } from "../data/farmContent";
import { projectName } from "../constants/branding";
import { Seo } from "../seo/Seo";

export function BreedDetailPage() {
  const { slug = "" } = useParams();
  const breed = getBreedBySlug(slug);
  const listings = GOAT_LISTINGS.filter((g) => g.breedSlug === slug);

  if (!breed) {
    return (
      <main className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
        <Seo title="Breed not found" description="This breed page could not be found." noindex />
        <h1 className="text-2xl font-semibold text-stone-900">Breed not found</h1>
        <Link to="/breeds" className="mt-6 text-sm font-semibold text-gold-800 hover:text-gold-900">
          ← All breeds
        </Link>
      </main>
    );
  }

  return (
    <main className="flex-1">
      <Seo title={breed.name} description={breed.description} />

      <section className="relative overflow-hidden border-b border-stone-200 bg-stone-900">
        <img src={breed.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/80 to-stone-900/60" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Link
            to="/breeds"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-200 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All breeds
          </Link>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">{breed.origin}</p>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">{breed.name}</h1>
          <p className="mt-2 text-lg text-gold-100">{breed.tagline}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
          <div className="lg:col-span-2">
            <h2 className="text-lg font-semibold text-stone-900">Overview</h2>
            <p className="mt-3 text-base leading-relaxed text-stone-700">{breed.description}</p>

            <h2 className="mt-8 text-lg font-semibold text-stone-900">Key traits</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {breed.traits.map((t) => (
                <li
                  key={t}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gold-50 px-3 py-1.5 text-sm font-medium text-gold-900"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-600" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>

            <h2 className="mt-8 text-lg font-semibold text-stone-900">Best for</h2>
            <ul className="mt-3 space-y-2">
              {breed.bestFor.map((item) => (
                <li key={item} className="flex items-start gap-2 text-stone-700">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-agro-600" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wide text-stone-500">Quick facts</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-stone-500">Adult weight</dt>
                  <dd className="font-semibold text-stone-900">{breed.weight}</dd>
                </div>
                {breed.milkYield ? (
                  <div>
                    <dt className="text-stone-500">Milk yield</dt>
                    <dd className="font-semibold text-stone-900">{breed.milkYield}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-stone-500">Temperament</dt>
                  <dd className="font-semibold text-stone-900">{breed.temperament}</dd>
                </div>
                <div>
                  <dt className="text-stone-500">Origin</dt>
                  <dd className="font-semibold text-stone-900">{breed.origin}</dd>
                </div>
              </dl>
            </div>
            <Link
              to={`/goat-listings`}
              className="flex min-h-[44px] items-center justify-center rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-semibold text-brand-950 hover:bg-gold-600"
            >
              View {breed.name} listings
            </Link>
            <Link
              to="/contact"
              className="flex min-h-[44px] items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-50"
            >
              Ask about {breed.name}
            </Link>
          </aside>
        </div>

        {listings.length > 0 ? (
          <div className="mt-14 border-t border-stone-200 pt-12">
            <h2 className="text-xl font-semibold text-stone-900">
              {breed.name} listings at {projectName}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((goat) => (
                <GoatListingCard key={goat.id} goat={goat} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-12">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Other breeds</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {BREEDS.filter((b) => b.slug !== slug).map((b) => (
              <Link
                key={b.slug}
                to={`/breeds/${b.slug}`}
                className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:border-gold-300 hover:bg-gold-50"
              >
                {b.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
