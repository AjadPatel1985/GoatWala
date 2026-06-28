import { Link } from "react-router-dom";

import { Seo } from "../seo/Seo";

export function ReturnsPage() {
  return (
    <div className="min-w-0 flex-1 bg-stone-50/60">
      <Seo
        title="Return Policy"
        description="Returns, replacements, and refunds for products purchased from DeepaHerbal."
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <header className="mb-8 border-b border-brand-200/80 pb-6">
          <h1 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">Return Policy</h1>
          <p className="mt-2 text-sm text-slate-600">
            How returns, replacements, and refunds work for products purchased from our Ayurvedic and wellness store.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Last updated:{" "}
            {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </header>

        <div className="prose prose-slate max-w-none space-y-8 text-sm leading-relaxed sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">1. Overview</h2>
            <p className="mt-2 text-slate-700">
              We want you to be satisfied with your purchase. This policy sets out when you may return products, how to
              request a return, and how refunds or replacements are processed. It applies in addition to your statutory
              rights under applicable consumer laws in India.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">2. Eligibility</h2>
            <p className="mt-2 text-slate-700">
              You may request a return or replacement if you receive the wrong item, a damaged or defective product, or
              if the outer seal/packaging is intact and the product is unused, subject to the exclusions below. For
              hygiene and safety reasons, opened or used consumables (such as liquids, capsules, or topical products
              where the seal is broken) are generally not eligible for return unless the item is defective or
              incorrect.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">3. Time limit</h2>
            <p className="mt-2 text-slate-700">
              Please notify us within <strong className="font-semibold text-slate-800">7 days</strong> of delivery for
              damaged, defective, or wrong items, and within{" "}
              <strong className="font-semibold text-slate-800">7 days</strong> of delivery for change-of-mind returns
              where we explicitly allow them for sealed, unused products. Late requests may be declined unless required
              otherwise by law.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">4. Non-returnable items</h2>
            <p className="mt-2 text-slate-700">
              Returns may not be accepted for: products without proof of purchase; items missing parts, labels, or batch
              information; clearance or final-sale items if stated at purchase; free gifts or promotional samples; and
              products that cannot be resold for health or hygiene reasons once opened, except where defective or
              incorrect.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">5. How to request a return</h2>
            <p className="mt-2 text-slate-700">
              Contact us through{" "}
              <Link
                to="/contact"
                className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
              >
                Contact Us
              </Link>{" "}
              or your account order section with your order number, reason for return, and clear photos of the product
              and packaging if the item is damaged or wrong. We will confirm whether your request is approved and share
              next steps (pickup or self-ship instructions).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">6. Refunds and replacements</h2>
            <p className="mt-2 text-slate-700">
              Approved refunds are processed to the original payment method where possible, within approximately{" "}
              <strong className="font-semibold text-slate-800">7–14 business days</strong> after we receive and inspect
              the returned item. Replacements may be offered when stock is available. Shipping charges paid on the
              original order may be non-refundable except where the return is due to our error or a defective/wrong
              product.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">7. Condition of returns</h2>
            <p className="mt-2 text-slate-700">
              Returned products must include original packaging, inserts, and labels where applicable. We may reduce or
              deny a refund if the product is returned in a condition that prevents resale or does not match what was
              shipped.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">8. Related policies</h2>
            <p className="mt-2 text-slate-700">
              Delivery issues and timelines are described in our{" "}
              <Link
                to="/shipping"
                className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
              >
                Shipping Policy
              </Link>
              . General terms of sale are in our{" "}
              <Link
                to="/terms"
                className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
              >
                Terms &amp; Conditions
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
