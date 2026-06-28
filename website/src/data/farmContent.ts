export type FarmSection = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  href: string;
  cta: string;
};

export type Breed = {
  slug: string;
  name: string;
  origin: string;
  tagline: string;
  image: string;
  traits: string[];
  weight: string;
  milkYield?: string;
  temperament: string;
  bestFor: string[];
  description: string;
};

export type GoatListing = {
  id: string;
  name: string;
  breedSlug: string;
  breedName: string;
  age: string;
  gender: "Male" | "Female";
  weight: string;
  price: string;
  status: "Available" | "Reserved";
  image: string;
  highlights: string[];
};

export type GalleryItem = {
  id: string;
  title: string;
  category: "Farm" | "Breeds" | "Events" | "Visits";
  image: string;
  span?: "wide" | "tall";
};

const unsplash = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export type HeroBannerSlide = {
  src: string;
  alt: string;
};

const HERO_GOAT_IMG = (file: string) => `/images/hero/goats/${file}`;

/** Home hero slider — farm goat photos in public/images/hero/goats/ */
export const HERO_BANNER_SLIDES: HeroBannerSlide[] = [
  {
    src: HERO_GOAT_IMG("goat-slide-1.png"),
    alt: "White Saanen goat in a green meadow",
  },
  {
    src: HERO_GOAT_IMG("goat-slide-2.png"),
    alt: "Spotted goat standing in the pasture",
  },
  {
    src: HERO_GOAT_IMG("goat-slide-3.png"),
    alt: "Boer goat on the farm",
  },
  {
    src: HERO_GOAT_IMG("goat-slide-4.png"),
    alt: "Multi-colour goat in the field",
  },
];

export const HERO = {
  eyebrow: "Premium goat farm & breeding",
  title: "Healthy goats. Trusted genetics. Guided farm visits.",
  description:
    "GoatWala Agro is a modern farm focused on ethical breeding, breed education, and hands-on exposure programmes for farmers, students, and families.",
  primaryCta: { label: "View goat listings", href: "/goat-listings" },
  secondaryCta: { label: "Plan a farm visit", href: "/contact?subject=Farm%20visit%20inquiry" },
};

export const HOME_SECTIONS: FarmSection[] = [
  {
    id: "farm-gallery",
    title: "Farm Gallery",
    subtitle: "Life on the farm",
    description:
      "Walk through paddocks, kidding pens, and feeding yards. See how we maintain hygiene, shade, and nutrition for every herd.",
    image: unsplash("photo-1560493676-04071c5f467d", 900),
    href: "/gallery",
    cta: "Browse gallery",
  },
  {
    id: "exposure-programme",
    title: "Farm Exposure Programme",
    subtitle: "Learn by doing",
    description:
      "Structured sessions on feeding, health checks, record keeping, and breed selection—ideal for aspiring goat entrepreneurs.",
    image: unsplash("photo-1500595046743-cd271d694d30", 900),
    href: "/contact?subject=Farm%20Exposure%20Programme",
    cta: "Enquire now",
  },
  {
    id: "farm-visit",
    title: "Farm Visit & Guidance",
    subtitle: "Book your visit",
    description:
      "Schedule a guided tour with our team. Get practical advice on housing, vaccination schedules, and choosing the right breed.",
    image: unsplash("photo-1546445317-29d4ada84cf0", 900),
    href: "/contact?subject=Farm%20visit%20%26%20guidance",
    cta: "Book a visit",
  },
  {
    id: "breed-info",
    title: "Breed Information",
    subtitle: "Know your breeds",
    description:
      "Compare Indian and improved breeds—milk lines, meat potential, climate adaptability, and management needs in one place.",
    image: unsplash("photo-1527153812851-23efabd80ed8", 900),
    href: "/breeds",
    cta: "Explore breeds",
  },
];

export const VISION_MISSION = {
  vision:
    "To be the most trusted goat farm in the region—known for transparent breeding, animal welfare, and practical knowledge shared with every visitor.",
  mission:
    "We raise healthy goats with scientific feeding and veterinary care, run exposure programmes for the next generation of farmers, and help buyers choose breeds that fit their climate and goals.",
};

export const BREEDS: Breed[] = [
  {
    slug: "jamunapari",
    name: "Jamunapari",
    origin: "Uttar Pradesh",
    tagline: "Tall, elegant dairy breed",
    image: unsplash("photo-1578662996442-48f60103fc96", 800),
    traits: ["Long ears", "Roman nose", "High milk potential"],
    weight: "65–90 kg (adult)",
    milkYield: "2–3 L/day (peak lactation)",
    temperament: "Calm, herd-oriented",
    bestFor: ["Dairy farms", "Crossbreeding programmes"],
    description:
      "Jamunapari goats are prized for milk production and distinctive appearance. They thrive with good nutrition and clean housing—ideal for serious dairy operations.",
  },
  {
    slug: "sirohi",
    name: "Sirohi",
    origin: "Rajasthan",
    tagline: "Hardy dual-purpose breed",
    image: unsplash("photo-1516253593875-bd7ba052b5e3", 800),
    traits: ["Heat tolerant", "Compact frame", "Good weight gain"],
    weight: "45–65 kg (adult)",
    milkYield: "1–1.5 L/day",
    temperament: "Active, grazing-friendly",
    bestFor: ["Arid regions", "Meat + moderate milk"],
    description:
      "Sirohi goats adapt well to hot, dry climates. They are a practical choice for farmers who want resilience without sacrificing reasonable growth rates.",
  },
  {
    slug: "barbari",
    name: "Barbari",
    origin: "Haryana & UP",
    tagline: "Compact and prolific",
    image: unsplash("photo-1560493676-04071c5f467d", 800),
    traits: ["Short coat", "Early maturity", "Good kidding rate"],
    weight: "35–45 kg (adult)",
    milkYield: "1–2 L/day",
    temperament: "Alert, manageable in small herds",
    bestFor: ["Backyard farms", "Urban peri-urban units"],
    description:
      "Barbari goats suit smaller setups where space is limited. They mature early and are popular for consistent kidding and manageable size.",
  },
  {
    slug: "beetal",
    name: "Beetal",
    origin: "Punjab",
    tagline: "Large frame, strong growth",
    image: unsplash("photo-1500595046743-cd271d694d30", 800),
    traits: ["Large body", "Fast growth", "Good meat conformation"],
    weight: "70–100 kg (adult)",
    temperament: "Docile with proper handling",
    bestFor: ["Meat production", "Show & breeding stock"],
    description:
      "Beetal goats are among the larger Indian breeds, valued for meat and impressive stature. They need quality feed to reach their genetic potential.",
  },
  {
    slug: "osmanabadi",
    name: "Osmanabadi",
    origin: "Maharashtra",
    tagline: "Resilient black-coat breed",
    image: unsplash("photo-1546445317-29d4ada84cf0", 800),
    traits: ["Disease resilient", "Good grazers", "Dual purpose"],
    weight: "45–60 kg (adult)",
    milkYield: "1.5–2 L/day",
    temperament: "Hardy, outdoor-suited",
    bestFor: ["Semi-intensive systems", "Southern climates"],
    description:
      "Osmanabadi goats are known for adaptability and steady performance in varied management systems—popular across the Deccan plateau.",
  },
  {
    slug: "boer-cross",
    name: "Boer Cross",
    origin: "Improved meat line",
    tagline: "Rapid weight gain",
    image: unsplash("photo-1527153812851-23efabd80ed8", 800),
    traits: ["Muscular build", "Fast finishing", "White/red markings"],
    weight: "55–85 kg (adult)",
    temperament: "Calm when socialised early",
    bestFor: ["Meat-focused farms", "Crossbreeding"],
    description:
      "Boer cross lines are selected for meat yield and growth speed. Pair with sound feeding and parasite control for best results.",
  },
];

export const GOAT_LISTINGS: GoatListing[] = [
  {
    id: "g1",
    name: "Lakshmi",
    breedSlug: "jamunapari",
    breedName: "Jamunapari",
    age: "18 months",
    gender: "Female",
    weight: "52 kg",
    price: "₹45,000",
    status: "Available",
    image: unsplash("photo-1578662996442-48f60103fc96", 600),
    highlights: ["Vaccinated", "First lactation ready", "Pedigree recorded"],
  },
  {
    id: "g2",
    name: "Raja",
    breedSlug: "sirohi",
    breedName: "Sirohi",
    age: "14 months",
    gender: "Male",
    weight: "48 kg",
    price: "₹28,000",
    status: "Available",
    image: unsplash("photo-1516253593875-bd7ba052b5e3", 600),
    highlights: ["Breeding quality", "Dewormed", "Heat-adapted line"],
  },
  {
    id: "g3",
    name: "Gauri",
    breedSlug: "barbari",
    breedName: "Barbari",
    age: "12 months",
    gender: "Female",
    weight: "32 kg",
    price: "₹18,500",
    status: "Reserved",
    image: unsplash("photo-1560493676-04071c5f467d", 600),
    highlights: ["Twin kidding history", "Compact build", "Farm raised"],
  },
  {
    id: "g4",
    name: "Shera",
    breedSlug: "beetal",
    breedName: "Beetal",
    age: "20 months",
    gender: "Male",
    weight: "72 kg",
    price: "₹55,000",
    status: "Available",
    image: unsplash("photo-1500595046743-cd271d694d30", 600),
    highlights: ["Show potential", "High growth", "Health certificate"],
  },
  {
    id: "g5",
    name: "Kaveri",
    breedSlug: "osmanabadi",
    breedName: "Osmanabadi",
    age: "16 months",
    gender: "Female",
    weight: "44 kg",
    price: "₹32,000",
    status: "Available",
    image: unsplash("photo-1546445317-29d4ada84cf0", 600),
    highlights: ["Resilient line", "Good milker", "Docile temperament"],
  },
  {
    id: "g6",
    name: "Bolt",
    breedSlug: "boer-cross",
    breedName: "Boer Cross",
    age: "10 months",
    gender: "Male",
    weight: "46 kg",
    price: "₹38,000",
    status: "Available",
    image: unsplash("photo-1527153812851-23efabd80ed8", 600),
    highlights: ["Rapid gain", "Meat line", "Ready for finishing"],
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  { id: "1", title: "Morning paddock", category: "Farm", image: unsplash("photo-1516253593875-bd7ba052b5e3", 800), span: "wide" },
  { id: "2", title: "Jamunapari herd", category: "Breeds", image: unsplash("photo-1578662996442-48f60103fc96", 600) },
  { id: "3", title: "Feeding time", category: "Farm", image: unsplash("photo-1560493676-04071c5f467d", 600), span: "tall" },
  { id: "4", title: "Exposure session", category: "Events", image: unsplash("photo-1500595046743-cd271d694d30", 600) },
  { id: "5", title: "Kidding pen care", category: "Farm", image: unsplash("photo-1546445317-29d4ada84cf0", 600) },
  { id: "6", title: "Farm visit group", category: "Visits", image: unsplash("photo-1527153812851-23efabd80ed8", 800), span: "wide" },
  { id: "7", title: "Sirohi bucks", category: "Breeds", image: unsplash("photo-1516253593875-bd7ba052b5e3", 600) },
  { id: "8", title: "Health check day", category: "Events", image: unsplash("photo-1560493676-04071c5f467d", 600) },
  { id: "9", title: "Shade structures", category: "Farm", image: unsplash("photo-1500595046743-cd271d694d30", 600) },
];

export function getBreedBySlug(slug: string): Breed | undefined {
  return BREEDS.find((b) => b.slug === slug);
}
