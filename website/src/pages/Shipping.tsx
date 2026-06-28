import { Link } from "react-router-dom";

import { Seo } from "../seo/Seo";

export function ShippingPage() {
  return (
    <div className="min-w-0 flex-1 bg-stone-50/60">
      <Seo
        title="Shipping Policy"
        description="Shipping, dispatch, and delivery information for orders placed on DeepaHerbal."
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <header className="mb-8 border-b border-brand-200/80 pb-6">
          <h1 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">Shipping Policy</h1>
          <p className="mt-2 text-sm text-slate-600">
            How we pack, dispatch, and deliver Ayurvedic and wellness products ordered through our online store.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Last updated:{" "}
            {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </header>

        <div className="prose prose-slate max-w-none space-y-8 text-sm leading-relaxed sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">1. Processing time</h2>
            <p className="mt-2 text-slate-700">
              Orders are typically confirmed after payment success. We aim to hand orders to our courier partners within
              1–3 business days (excluding Sundays and public holidays). During sales or high demand, processing may
              take longer; we will notify you if there is an unusual delay.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">2. Where we ship</h2>
            <p className="mt-2 text-slate-700">
              We ship to addresses within India unless stated otherwise at checkout. We cannot deliver to P.O. boxes if
              our courier requires a physical signature or verification. If a pin code is unserviceable, we will contact
              you to arrange cancellation or an alternate address where possible.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">3. Delivery timelines</h2>
            <p className="mt-2 text-slate-700">
              Estimated delivery windows shown at checkout or in order communications are indicative only. Actual
              delivery depends on location, courier capacity, weather, and local restrictions. We are not liable for
              delays caused by events outside our reasonable control, including carrier delays or force majeure.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">4. Shipping charges</h2>
            <p className="mt-2 text-slate-700">
              Shipping fees, free-shipping thresholds, and any express options are displayed before you pay and may change
              from time to time. Taxes and duties (if any) are as shown at checkout for domestic orders.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">5. Packaging</h2>
            <p className="mt-2 text-slate-700">
              Products are packed to reduce damage in transit. Fragile or glass items are cushioned where applicable.
              Please inspect the outer package on delivery and note visible damage with the delivery partner when
              possible.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">6. Tracking</h2>
            <p className="mt-2 text-slate-700">
              When your order ships, we share tracking details by email or SMS where available. You can also check status
              in your account order history after signing in.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">7. Failed or refused delivery</h2>
            <p className="mt-2 text-slate-700">
              Ensure the shipping address, phone number, and landmark are accurate. If delivery fails due to wrong
              details, repeated absence at the address, or refusal, the carrier may return the shipment. Additional
              shipping charges may apply for re-dispatch. Orders returned undelivered may be refunded after deduction of
              applicable shipping and handling fees, as per our assessment of the situation.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">8. Damaged or missing items</h2>
            <p className="mt-2 text-slate-700">
              If your order arrives damaged or with items missing, contact us within 48 hours of delivery with photos of
              the package and products. We will work with you on replacement or refund in line with our{" "}
              <Link
                to="/returns"
                className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
              >
                Return Policy
              </Link>{" "}
              where applicable.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">9. Contact</h2>
            <p className="mt-2 text-slate-700">
              For shipping questions, reach us through{" "}
              <Link
                to="/contact"
                className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
              >
                Contact Us
              </Link>
              . Please include your order number.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
