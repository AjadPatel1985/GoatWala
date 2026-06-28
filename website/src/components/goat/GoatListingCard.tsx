import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import type { GoatListing } from "../../data/farmContent";

type GoatListingCardProps = {
  goat: GoatListing;
};

export function GoatListingCard({ goat }: GoatListingCardProps) {
  const inquiryHref = `/contact?subject=Inquiry%3A%20${encodeURIComponent(goat.name)}%20(${encodeURIComponent(goat.breedName)})&message=${encodeURIComponent(`I am interested in ${goat.name} (${goat.breedName}, ${goat.age}, ${goat.gender}).\n\nPlease share availability and next steps.\n`)}`;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[5/4] overflow-hidden bg-stone-100 sm:aspect-[4/3]">
        <img src={goat.image} alt={goat.name} className="h-full w-full object-cover" loading="lazy" />
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
            goat.status === "Available"
              ? "bg-agro-600 text-white"
              : "bg-stone-800/90 text-white"
          }`}
        >
          {goat.status}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-stone-900">{goat.name}</h3>
            <p className="text-sm text-brand-800">{goat.breedName}</p>
          </div>
          <p className="shrink-0 text-lg font-bold text-stone-900">{goat.price}</p>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:text-sm">
          <div>
            <dt className="text-stone-500">Age</dt>
            <dd className="font-medium text-stone-800">{goat.age}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Gender</dt>
            <dd className="font-medium text-stone-800">{goat.gender}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Weight</dt>
            <dd className="font-medium text-stone-800">{goat.weight}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Breed</dt>
            <dd className="truncate font-medium text-stone-800">{goat.breedName}</dd>
          </div>
        </dl>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {goat.highlights.map((h) => (
            <li key={h} className="rounded-md bg-agro-100 px-2 py-0.5 text-xs font-medium text-agro-800">
              {h}
            </li>
          ))}
        </ul>
        <Link
          to={inquiryHref}
          className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-semibold text-brand-950 transition hover:bg-gold-600 disabled:pointer-events-none disabled:opacity-50"
          aria-disabled={goat.status === "Reserved"}
          onClick={(e) => {
            if (goat.status === "Reserved") e.preventDefault();
          }}
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          {goat.status === "Available" ? "Inquire now" : "Reserved"}
        </Link>
      </div>
    </article>
  );
}
