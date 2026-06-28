/** Static assets under `public/`. */
export const logoSrc = "/images/goatwala-logo.png";
export const faviconSrc = "/favicon.png";

/** @deprecated Use `logoSrc` — kept for existing imports */
export const logoMarkSrc = logoSrc;

/**
 * Brand palette (matches logo — use Tailwind classes: brand-*, gold-*, agro-*, cream)
 * Forest green: #0f2619–#1e4d35 | Gold: #c9a227–#d4af37 | Agro lime: #7bc142 | Cream: #f2f6f2
 */

/**
 * Storefront brand name from `.env`: `VITE_PROJECT_NAME` or `PROJECT_NAME`
 * (see `vite.config.ts`; defaults to GoatWala Agro).
 */
export const projectName: string =
  String(import.meta.env.VITE_PROJECT_NAME ?? "").trim() || "GoatWala Agro";

/** Default `document.title` before any route-specific updates. */
export const siteDocumentTitle = `${projectName} — Premium Goat Farm`;
