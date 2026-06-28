import { Link } from "react-router-dom";

import { Seo } from "../seo/Seo";

export function PrivacyPage() {
  return (
    <div className="min-w-0 flex-1 bg-stone-50/60">
      <Seo
        title="Privacy Policy"
        description="How DeepaHerbal collects, uses, and protects your personal information when you shop with us online."
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <header className="mb-8 border-b border-brand-200/80 pb-6">
          <h1 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">Privacy Policy</h1>
          <p className="mt-2 text-sm text-slate-600">
            This policy explains how we collect, use, store, and protect your personal information when you use our
            website and purchase health and wellness products from us.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Last updated:{" "}
            {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </header>

        <div className="prose prose-slate max-w-none space-y-8 text-sm leading-relaxed sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">1. Who we are</h2>
            <p className="mt-2 text-slate-700">
              We operate this online store for Ayurvedic, herbal, and related wellness products. When this policy says
              &quot;we&quot; or &quot;us,&quot; it refers to the entity operating this website. For questions about this
              policy, use our{" "}
              <Link
                to="/contact"
                className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
              >
                Contact Us
              </Link>{" "}
              page.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">2. Information we collect</h2>
            <p className="mt-2 text-slate-700">
              We may collect: name, email, phone number, delivery and billing addresses; account login details; order
              history and payment status (card and UPI details are processed by our payment partners—we do not store
              full card numbers); messages you send us; and technical data such as device type, browser, approximate
              location, and pages visited, to run and improve the site.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">3. How we use your information</h2>
            <p className="mt-2 text-slate-700">
              We use this information to process and deliver orders, communicate about your purchases, provide customer
              support, secure our services, comply with law, and send service-related notices. With your consent where
              required, we may also send promotional updates about products and offers; you can opt out at any time
              using the link in those messages or by contacting us.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">4. Sharing of information</h2>
            <p className="mt-2 text-slate-700">
              We may share data with payment processors, delivery and logistics partners, IT and hosting providers, and
              analytics tools that help us operate the store—all bound by appropriate confidentiality and processing
              obligations. We may disclose information if required by law or to protect our rights, safety, and fraud
              prevention.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">5. Cookies and similar technologies</h2>
            <p className="mt-2 text-slate-700">
              We use cookies and similar technologies to keep you signed in, remember preferences, measure traffic, and
              improve your experience. You can control cookies through your browser settings; disabling some cookies may
              affect how the site works.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">6. Data retention and security</h2>
            <p className="mt-2 text-slate-700">
              We retain personal data only as long as needed for the purposes above, including legal, tax, and
              accounting requirements. We use reasonable technical and organizational measures to protect your
              information; no method of transmission over the internet is completely secure.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">7. Your choices and rights</h2>
            <p className="mt-2 text-slate-700">
              Depending on applicable law, you may request access to, correction of, or deletion of your personal data;
              withdraw consent where processing is consent-based; or object to certain processing. To exercise these
              rights, contact us via{" "}
              <Link
                to="/contact"
                className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
              >
                Contact Us
              </Link>
              . We may need to verify your identity before responding.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">8. Children</h2>
            <p className="mt-2 text-slate-700">
              Our services are not directed at individuals under 18. We do not knowingly collect personal information
              from children. If you believe we have done so, please contact us and we will take appropriate steps.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">9. Changes to this policy</h2>
            <p className="mt-2 text-slate-700">
              We may update this Privacy Policy from time to time. We will post the revised version on this page and
              update the &quot;Last updated&quot; date. Continued use of the site after changes means you accept the
              updated policy where permitted by law.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">10. Related policies</h2>
            <p className="mt-2 text-slate-700">
              Please also read our{" "}
              <Link
                to="/terms"
                className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
              >
                Terms &amp; Conditions
              </Link>
              , which describe how you may use our website and services.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
