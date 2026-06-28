import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Breed } from "../../data/farmContent";

type BreedCardProps = {
  breed: Breed;
  compact?: boolean;
};

export function BreedCard({ breed, compact }: BreedCardProps) {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-gold-200 hover:shadow-lg hover:shadow-brand-900/5">
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        <img
          src={breed.image}
          alt={breed.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-stone-800 shadow-sm backdrop-blur-sm">
          {breed.origin}
        </span>
      </div>
      <div className={`flex flex-1 flex-col ${compact ? "p-4" : "p-5 sm:p-6"}`}>
        <p className="text-xs font-medium uppercase tracking-wide text-gold-700">{breed.tagline}</p>
        <h3 className="mt-1 text-lg font-semibold text-stone-900 sm:text-xl">{breed.name}</h3>
        {!compact ? <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600">{breed.description}</p> : null}
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {breed.traits.slice(0, compact ? 2 : 3).map((t) => (
            <li
              key={t}
              className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700"
            >
              {t}
            </li>
          ))}
        </ul>
        <Link
          to={`/breeds/${breed.slug}`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 transition hover:text-brand-900"
        >
          Breed details
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
