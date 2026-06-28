import { BREEDS } from "../data/farmContent";

export type NavLinkItem = {
  to: string;
  label: string;
  description?: string;
};

export type NavGroup = {
  id: string;
  label: string;
  to?: string;
  end?: boolean;
  match?: (path: string) => boolean;
  children?: NavLinkItem[];
};

/** Primary header navigation — grouped for clarity */
export const MAIN_NAV: NavGroup[] = [
  { id: "home", label: "Home", to: "/", end: true },
  {
    id: "farm",
    label: "Our Farm",
    match: (path) => path === "/gallery" || path === "/about-us",
    children: [
      { to: "/gallery", label: "Farm Gallery", description: "Photos from paddocks, herds & visits" },
      { to: "/about-us", label: "About Us", description: "Our story, team & values" },
      {
        to: "/contact?subject=Farm%20Exposure%20Programme",
        label: "Exposure Programme",
        description: "Hands-on learning for farmers & students",
      },
      {
        to: "/contact?subject=Farm%20visit%20%26%20guidance",
        label: "Farm Visit & Guidance",
        description: "Book a guided tour of the farm",
      },
    ],
  },
  {
    id: "goats",
    label: "Goats",
    match: (path) => path === "/goat-listings" || path === "/breeds" || path.startsWith("/breeds/"),
    children: [
      { to: "/goat-listings", label: "Goat Listings", description: "Browse goats available for sale" },
      { to: "/breeds", label: "All Breeds", description: "Compare traits, milk & meat potential" },
      ...BREEDS.slice(0, 4).map((b) => ({
        to: `/breeds/${b.slug}`,
        label: b.name,
        description: b.tagline,
      })),
    ],
  },
  {
    id: "blog",
    label: "Blog",
    to: "/blogs",
    match: (path) => path === "/blogs" || path.startsWith("/blogs/"),
  },
  {
    id: "contact",
    label: "Contact",
    to: "/contact",
    match: (path) => path === "/contact",
  },
];

/** Footer link columns */
export const FOOTER_NAV = {
  farm: {
    title: "Our Farm",
    links: [
      { to: "/", label: "Home" },
      { to: "/gallery", label: "Gallery" },
      { to: "/about-us", label: "About Us" },
      {
        to: "/contact?subject=Farm%20visit%20%26%20guidance",
        label: "Farm Visit",
      },
    ],
  },
  goats: {
    title: "Goats",
    links: [
      { to: "/goat-listings", label: "Listings" },
      { to: "/breeds", label: "Breed Information" },
      ...BREEDS.slice(0, 4).map((b) => ({ to: `/breeds/${b.slug}`, label: b.name })),
    ],
  },
  company: {
    title: "Resources",
    links: [
      { to: "/blogs", label: "Blog" },
      {
        to: "/contact?subject=Farm%20Exposure%20Programme",
        label: "Exposure Programme",
      },
    ],
  },
  connect: {
    title: "Let's Connect",
    links: [{ to: "/contact", label: "Contact" }],
  },
} as const;

export function isNavGroupActive(group: NavGroup, pathname: string): boolean {
  if (group.match?.(pathname)) return true;
  if (group.to) {
    if (group.end) return pathname === group.to;
    return pathname === group.to || pathname.startsWith(`${group.to}/`);
  }
  if (group.children?.some((c) => pathname === c.to || pathname.startsWith(`${c.to.split("?")[0]}/`))) {
    return true;
  }
  return false;
}
