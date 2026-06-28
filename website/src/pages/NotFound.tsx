import { Link } from "react-router-dom";
import { Seo } from "../seo/Seo";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <Seo title="Page not found" description="The page you requested could not be found." noindex />
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The link may be broken or the page may have been removed.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-lg bg-gold-500 px-4 py-2.5 text-sm font-semibold text-brand-950 hover:bg-gold-600"
        >
          Go home
        </Link>
        <Link
          to="/contact"
          className="rounded-lg border border-brand-700 bg-white px-4 py-2.5 text-sm font-medium text-brand-800 hover:bg-brand-50"
        >
          Contact
        </Link>
      </div>
    </div>
  );
}
