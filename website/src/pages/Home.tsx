import { ArrowRight, ChevronRight, Eye, GraduationCap, MapPin, Sparkles } from "lucide-react";

import { Link } from "react-router-dom";



import { BreedCard } from "../components/goat/BreedCard";

import { SectionHeading } from "../components/goat/SectionHeading";

import { projectName } from "../constants/branding";

import { HeroBanner, HERO } from "../components/goat/HeroBanner";

import { BREEDS, HOME_SECTIONS, VISION_MISSION } from "../data/farmContent";

import { Seo } from "../seo/Seo";



const sectionIcons = {

  "farm-gallery": Eye,

  "exposure-programme": GraduationCap,

  "farm-visit": MapPin,

  "breed-info": Sparkles,

} as const;



export function HomePage() {

  const featuredBreeds = BREEDS.slice(0, 4);



  return (

    <main className="flex-1">

      <Seo

        title="Home"

        description={`${projectName} — premium goat farm with breed information, goat listings, farm visits, and exposure programmes.`}

      />



      {/* Banner */}

      <section className="relative min-h-[min(88vh,720px)] overflow-hidden">

        <HeroBanner />

        <div className="relative z-10 mx-auto flex min-h-[min(88vh,720px)] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8 lg:py-20">

          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-300">{HERO.eyebrow}</p>

          <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl xl:text-6xl">

            {HERO.title}

          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-200 sm:text-lg">{HERO.description}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">

            <Link

              to={HERO.primaryCta.href}

              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3 text-sm font-semibold text-brand-950 shadow-lg shadow-gold-500/25 transition hover:bg-gold-600"

            >

              {HERO.primaryCta.label}

              <ArrowRight className="h-4 w-4" aria-hidden />

            </Link>

            <Link

              to={HERO.secondaryCta.href}

              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-brand-700/60 bg-brand-950/20 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-brand-900/40"

            >

              {HERO.secondaryCta.label}

            </Link>

          </div>

        </div>

      </section>



      {/* Four sections */}

      <section className="border-b border-stone-200/80 bg-white py-14 sm:py-16 lg:py-20">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <SectionHeading

            eyebrow="What we offer"

            title="Farm experiences & knowledge"

            description="Gallery, programmes, visits, and breed guides—everything you need before you invest in goats."

            align="center"

          />

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8 xl:grid-cols-4">

            {HOME_SECTIONS.map((section) => {

              const Icon = sectionIcons[section.id as keyof typeof sectionIcons] ?? Sparkles;

              return (

                <article

                  key={section.id}

                  className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-stone-50/50 shadow-sm transition hover:border-gold-200 hover:shadow-lg"

                >

                  <div className="relative aspect-[16/10] overflow-hidden">

                    <img

                      src={section.image}

                      alt=""

                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"

                      loading="lazy"

                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-brand-950/70 to-transparent" />

                    <span className="absolute left-3 top-3 inline-flex rounded-lg bg-white/95 p-2 text-gold-800 shadow-sm">

                      <Icon className="h-5 w-5" aria-hidden />

                    </span>

                  </div>

                  <div className="flex flex-1 flex-col p-5">

                    <p className="text-xs font-semibold uppercase tracking-wide text-gold-700">{section.subtitle}</p>

                    <h3 className="mt-1 text-lg font-semibold text-stone-900">{section.title}</h3>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{section.description}</p>

                    <Link

                      to={section.href}

                      className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-800 hover:text-brand-900"

                    >

                      {section.cta}

                      <ChevronRight className="h-4 w-4" aria-hidden />

                    </Link>

                  </div>

                </article>

              );

            })}

          </div>

        </div>

      </section>



      {/* Vision & Mission */}

      <section className="bg-gradient-to-b from-gold-50/80 to-cream py-14 sm:py-16 lg:py-20">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <SectionHeading eyebrow="Our purpose" title="Vision & mission" align="center" />

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">

            <article className="relative overflow-hidden rounded-2xl border border-gold-200/60 bg-white p-6 shadow-sm sm:p-8">

              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gold-100/80" aria-hidden />

              <h3 className="relative text-sm font-bold uppercase tracking-wider text-gold-800">Vision</h3>

              <p className="relative mt-4 text-base leading-relaxed text-stone-700 sm:text-lg">{VISION_MISSION.vision}</p>

            </article>

            <article className="relative overflow-hidden rounded-2xl border border-agro-200/60 bg-white p-6 shadow-sm sm:p-8">

              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-agro-100/80" aria-hidden />

              <h3 className="relative text-sm font-bold uppercase tracking-wider text-agro-800">Mission</h3>

              <p className="relative mt-4 text-base leading-relaxed text-stone-700 sm:text-lg">{VISION_MISSION.mission}</p>

            </article>

          </div>

          <div className="mt-8 text-center">

            <Link

              to="/about-us"

              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-brand-700 bg-white px-5 py-2.5 text-sm font-semibold text-brand-800 transition hover:bg-brand-50"

            >

              More about us

              <ArrowRight className="h-4 w-4" aria-hidden />

            </Link>

          </div>

        </div>

      </section>



      {/* Breeds preview */}

      <section className="border-t border-stone-200/80 bg-white py-14 sm:py-16 lg:py-20">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <SectionHeading

              eyebrow="Breeds"

              title="Indian & improved lines we work with"

              description="Compare traits, climate fit, and purpose before you choose your herd."

            />

            <Link

              to="/breeds"

              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-800 hover:text-brand-900 sm:mb-1"

            >

              View all breeds

              <ArrowRight className="h-4 w-4" aria-hidden />

            </Link>

          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {featuredBreeds.map((breed) => (

              <BreedCard key={breed.slug} breed={breed} compact />

            ))}

          </div>

        </div>

      </section>



      {/* CTA */}

      <section className="bg-brand-900 py-14 sm:py-16">

        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">

          <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready to visit the farm?</h2>

          <p className="mx-auto mt-3 max-w-lg text-brand-100">

            Book a guided visit or ask about goats available for sale. We respond within one business day.

          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap">

            <Link

              to="/contact"

              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-gold-500 px-6 py-3 text-sm font-semibold text-brand-950 hover:bg-gold-600"

            >

              Contact us

            </Link>

            <Link

              to="/goat-listings"

              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-800"

            >

              See listings

            </Link>

          </div>

        </div>

      </section>

    </main>

  );

}


