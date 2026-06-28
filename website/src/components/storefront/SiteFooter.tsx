import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { projectName } from "../../constants/branding";
import { FOOTER_NAV } from "../../config/navigation";
import { subscribeEmail } from "../../services/storefront/subscriptionService";

const linkClass =
  "block min-w-0 py-1 text-sm text-stone-600 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40 focus-visible:ring-offset-2 rounded-sm";

function IconFacebook({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function IconInstagram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function IconYoutube({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export const SiteFooter = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = email.trim();
    if (!value) {
      toast.error("Please enter your email.");
      return;
    }
    setSubmitting(true);
    try {
      await subscribeEmail({ email: value });
      toast.success("Subscribed successfully.");
      setEmail("");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Failed to subscribe.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const footerColumns = [FOOTER_NAV.farm, FOOTER_NAV.goats, FOOTER_NAV.company];

  return (
    <footer className="mt-auto w-full min-w-0 overflow-x-hidden">
      <section className="border-t border-brand-200/80 bg-brand-50 py-8 sm:py-10">
        <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-8">
          <div className="min-w-0 flex-1 lg:max-w-xl">
            <h2 className="text-balance text-xl font-semibold text-brand-900 sm:text-2xl">Subscribe to our emails</h2>
            <p className="mt-2 text-pretty text-sm text-stone-600">
              Farm updates, visit schedules, and news from {projectName}.
            </p>
          </div>
          <form
            className="flex min-w-0 w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch sm:gap-2 lg:w-auto lg:max-w-md lg:flex-nowrap lg:shrink-0"
            onSubmit={onSubscribe}
          >
            <label htmlFor="footer-newsletter-email" className="sr-only">
              Email
            </label>
            <input
              id="footer-newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="min-w-0 w-full flex-1 rounded-full border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 shadow-sm outline-none ring-gold-500/30 focus:ring-2 sm:min-w-[200px]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full shrink-0 rounded-full bg-gold-600 px-6 py-3 text-sm font-semibold text-brand-950 hover:bg-gold-500 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:min-w-[120px]"
            >
              {submitting ? "Subscribing..." : "Subscribe"}
            </button>
          </form>
        </div>
      </section>

      <section className="border-t border-brand-200 bg-brand-50/60 py-8 sm:py-10 lg:py-12">
        <div className="mx-auto w-full min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {footerColumns.map((col) => (
              <div key={col.title} className="min-w-0">
                <h3 className="text-sm font-bold text-brand-900">{col.title}</h3>
                <ul className="mt-3 space-y-2">
                  {col.links.map((link) => (
                    <li key={link.to + link.label}>
                      <Link to={link.to} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="min-w-0">
              <h3 className="text-sm font-bold text-brand-900">{FOOTER_NAV.connect.title}</h3>
              <ul className="mt-3 space-y-2">
                {FOOTER_NAV.connect.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a href="#" className={`${linkClass} inline-flex items-center gap-2`}>
                    <IconFacebook className="h-4 w-4 shrink-0" />
                    Facebook
                  </a>
                </li>
                <li>
                  <a href="#" className={`${linkClass} inline-flex items-center gap-2`}>
                    <IconInstagram className="h-4 w-4 shrink-0" />
                    Instagram
                  </a>
                </li>
                <li>
                  <a href="#" className={`${linkClass} inline-flex items-center gap-2`}>
                    <IconYoutube className="h-4 w-4 shrink-0" />
                    Youtube
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-brand-200 bg-brand-100/80 py-4 text-center text-xs text-stone-600">
        <p>
          © {new Date().getFullYear()} {projectName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
