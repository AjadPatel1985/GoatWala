import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  FlaskConical,
  Leaf,
  ShieldCheck,
  Users,
} from "lucide-react";

import { projectName } from "../constants/branding";
import { Seo } from "../seo/Seo";

const QUALITY_PILLARS = [
  {
    title: "Shuddhi you can verify",
    text: "Herbs and finished goods are screened for identity, purity, and safety—so what supports your agni and ojas is clean, consistent, and fit for daily use.",
    Icon: FlaskConical,
  },
  {
    title: "From soil to churna",
    text: "We favour traceable botanicals—many rooted in India’s classical growing regions—handled with care from drying and milling through to balanced formulations.",
    Icon: Leaf,
  },
  {
    title: "Wellness for real households",
    text: "Ayurveda is a living practice: teas, oils, and rasayanas meant for busy mornings, seasonal shifts, and the rhythms of family life—not one-size “miracle” promises.",
    Icon: Users,
  },
  {
    title: "Samhita-informed discipline",
    text: "Classical ideas—dosha, dhatu, rasa, and virya—guide how we think about blends, then modern checks keep batches honest. Tradition first, hype never.",
    Icon: BookOpen,
  },
] as const;

const LEADERS = [
  {
    name: "Shrawan Daga",
    role: "Founder & CEO",
    text: "Champions Ayurveda that is clear to read on the label and simple to fold into dinacharya—authentic, approachable, and built for the long term.",
  },
  {
    name: "Krishna Daga",
    role: "Co-Founder",
    text: "Oversees fair, transparent sourcing of botanicals and oils so every herb’s journey from field to bottle respects both farmer and customer.",
  },
  {
    name: "Nikhil Daga",
    role: "Co-Founder",
    text: "Works with formulation logic drawn from classical texts—balancing gunas and prabhava—so products feel purposeful, not generic.",
  },
  {
    name: "Gaurav Daga",
    role: "Co-Founder",
    text: "Guards operational rigour from dispatch to documentation, because Ayurveda only earns trust when quality never slips at the shelf.",
  },
] as const;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function AboutPage() {
  return (
    <main className="flex-1">
      <Seo
        title="About us"
        description={`Discover how ${projectName} honours classical Ayurveda—dosha-aware herbs, shuddhi-tested batches, and honest sourcing—for balanced daily wellness.`}
      />
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-brand-100 bg-gradient-to-b from-brand-50 via-white to-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          aria-hidden
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23059669' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-800">Ayurveda &amp; botanicals</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Living Ayurveda for balance in body and mind
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Ayurveda sees health as harmony between doshas, strong agni, and resilient ojas. At {projectName} we
              translate that lens into teas, churnas, oils, and rasayanas you can trust—roots, resins, and leaves chosen
              with classical insight, then checked with modern rigour so your daily ritual stays pure and true.
            </p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                to="/blogs"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-brand-950 shadow-sm transition hover:bg-gold-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/30 focus-visible:ring-offset-2"
              >
                Read our blog
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-full border border-brand-200 bg-white px-6 py-3 text-sm font-semibold text-brand-900 shadow-sm transition hover:border-brand-300 hover:bg-brand-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full min-w-0 max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        {/* Vision / mission */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="absolute right-4 top-4 opacity-[0.07]" aria-hidden>
              <Leaf className="h-24 w-24 text-brand-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">Our vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              To help every household rediscover svasthya—steady vitality—through Ayurveda that is readable, reachable,
              and respectful of the old texts. We want prakriti-aware choices, seasonal wisdom, and gentle routines to
              feel natural again, not intimidating.
            </p>
          </article>
          <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="absolute right-4 top-4 opacity-[0.07]" aria-hidden>
              <ShieldCheck className="h-24 w-24 text-brand-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">What we stand for</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Formulations guided by rasa, virya, and vipaka—not marketing fads—paired with disciplined testing and
              transparent sourcing. Ayurveda is a path of alignment; our work is to keep that path clear, kind, and
              worthy of your grandmother’s kitchen and your own.
            </p>
          </article>
        </section>

        {/* Quality promise */}
        <section className="mt-12 md:mt-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Our Ayurvedic promise</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Four commitments anchor how we think about herbs, blends, and care—so what supports your dosha balance is
              as honest as the label on the jar.
            </p>
          </div>
          <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-6">
            {QUALITY_PILLARS.map(({ title, text, Icon }) => (
              <li
                key={title}
                className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-800 ring-1 ring-brand-100">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Ayurveda roots */}
        <section className="mt-12 rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50/90 to-white px-6 py-8 sm:mt-16 sm:px-10 sm:py-10">
          <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Why Ayurveda guides us</h2>
          <blockquote className="mt-4 border-l-4 border-brand-600 pl-5 text-sm italic leading-relaxed text-slate-700 sm:text-base">
            {projectName} began with a wish to protect what is precious in our tradition: slow-formulated botanicals,
            respectful sourcing, and guidance that honours vaidya wisdom—without diluting it for passing fads.
          </blockquote>
          <p className="mt-6 text-sm leading-relaxed text-slate-600 sm:text-base">
            Rooted in Jodhpur, we still begin with the plant—its harvest window, its native character, and its energetics—before it ever
            becomes a churna or taila in your home. Whether you are easing into triphala or deepening a lifelong
            sadhana with herbs, we want Ayurveda to feel like continuity: ancient insight, cared for with today’s
            discipline.
          </p>
        </section>

        {/* Leadership */}
        <section className="mt-12 sm:mt-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Leadership</h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              A family-led team stewarding Ayurvedic integrity—from classical formulation thinking to the care that
              reaches your doorstep.
            </p>
          </div>
          <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
            {LEADERS.map((person) => (
              <li
                key={person.name}
                className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm"
              >
                <div
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-700 to-brand-900 text-lg font-semibold text-white shadow-inner ring-4 ring-brand-50"
                  aria-hidden
                >
                  {initials(person.name)}
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{person.name}</h3>
                <p className="mt-1 text-sm font-medium text-brand-800">{person.role}</p>
                <p className="mt-3 text-left text-sm leading-relaxed text-slate-600">{person.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Bottom CTA */}
        <section className="mt-12 sm:mt-16">
          <div className="rounded-2xl bg-brand-900 px-6 py-10 text-center sm:px-10 sm:py-12">
            <h2 className="text-xl font-semibold text-white sm:text-2xl">Begin or deepen your Ayurvedic path</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-brand-100 sm:text-base">
              Explore herbs, oils, and blends chosen to nourish agni, steady the mind, and support the seasons—always
              with the transparency this science of life deserves.
            </p>
            <Link
              to="/contact"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-900 shadow-sm transition hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-900"
            >
              Get in touch
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
