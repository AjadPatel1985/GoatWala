import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { BreedCard } from "../components/goat/BreedCard";
import { PageHero } from "../components/goat/PageHero";
import { BREEDS } from "../data/farmContent";
import { projectName } from "../constants/branding";
import { Seo } from "../seo/Seo";

export function BreedsPage() {
  return (
    <main className="flex-1">
      <Seo
        title="Breed information"
        description={`Learn about goat breeds at ${projectName}—traits, climate fit, milk and meat potential, and management tips.`}
      />
      <PageHero
        eyebrow="Education"
        title="Breed information"
        description="Understand the strengths of each breed before you buy or breed. Tap any card for full details."
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BREEDS.map((breed) => (
            <BreedCard key={breed.slug} breed={breed} />
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-gradient-to-r from-gold-700 to-gold-600 px-6 py-8 text-center sm:px-10 sm:py-10">
          <h2 className="text-xl font-semibold text-white sm:text-2xl">Not sure which breed fits you?</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-gold-100 sm:text-base">
            Tell us your climate, space, and goal (milk, meat, or both)—we will recommend a line.
          </p>
          <Link
            to="/contact?subject=Breed%20selection%20advice"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-gold-900 hover:bg-gold-50"
          >
            Get breed advice
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
    </main>
  );
}
