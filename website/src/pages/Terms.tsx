import { Link } from "react-router-dom";

import { Seo } from "../seo/Seo";

export function TermsPage() {
  return (
    <div className="min-w-0 flex-1 bg-stone-50/60">
      <Seo
        title="Terms & Conditions"
        description="Terms governing use of the DeepaHerbal online store and purchase of Ayurvedic and wellness products."
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <header className="mb-8 border-b border-brand-200/80 pb-6">
          <h1 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">Terms &amp; Conditions</h1>
          <p className="mt-2 text-sm text-slate-600">
            These terms govern your use of our online store and the purchase of health and wellness products. Please read
            them carefully.
          </p>
          <p className="mt-1 text-xs text-slate-500">Last updated: {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</p>
        </header>

        <div className="prose prose-slate max-w-none space-y-8 text-sm leading-relaxed sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">1. Agreement</h2>
            <p className="mt-2 text-slate-700">
              By accessing this website and placing an order, you agree to these Terms and our Privacy Policy. If you do
              not agree, please do not use the site or purchase products.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">2. Products and use</h2>
            <p className="mt-2 text-slate-700">
              We offer Ayurvedic, herbal, and related wellness products for personal use. Product descriptions, images,
              and labels on the site are for information only. Always read the pack insert and follow usage instructions.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">3. Not medical advice</h2>
            <p className="mt-2 text-slate-700">
              Content on this website is not a substitute for professional medical advice, diagnosis, or treatment. Do
              not disregard or delay seeking medical advice because of something you read here. Consult a qualified
              physician before use if you are pregnant, nursing, on medication, or have a medical condition.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">4. Orders and pricing</h2>
            <p className="mt-2 text-slate-700">
              Orders are subject to acceptance and availability. Prices, offers, and taxes may change without notice until
              your order is confirmed. We reserve the right to refuse or cancel orders in case of errors, suspected
              fraud, or stock issues.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">5. Delivery</h2>
            <p className="mt-2 text-slate-700">
              Estimated delivery times are indicative. Risk of loss passes to you upon delivery to the address provided.
              Ensure accurate shipping details; we are not liable for delays caused by incorrect information or events
              outside our reasonable control.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">6. Returns and refunds</h2>
            <p className="mt-2 text-slate-700">
              Returns are handled according to our Return Policy. Opened or used items may not be eligible unless the
              product is defective or incorrect. Refunds, when approved, are processed as per stated timelines.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">7. Limitation of liability</h2>
            <p className="mt-2 text-slate-700">
              To the fullest extent permitted by law, we are not liable for indirect or consequential damages arising
              from use of the site or products. Our total liability for any claim relating to a purchase shall not exceed
              the amount paid for that order.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">8. Governing law</h2>
            <p className="mt-2 text-slate-700">
              These Terms are governed by the laws of India. Courts at our principal place of business shall have
              exclusive jurisdiction, subject to applicable consumer protection laws.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">9. Contact</h2>
            <p className="mt-2 text-slate-700">
              For questions about these Terms, please use our{" "}
              <Link
                to="/contact"
                className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
              >
                Contact Us
              </Link>{" "}
              page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
