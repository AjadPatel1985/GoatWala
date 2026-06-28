import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { City, State } from "country-state-city";

import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { createStripeCheckoutDraft, createStripeCheckoutSession } from "../services/storefront/stripeCheckoutService";
import { IndianPhoneInput } from "../components/common/IndianPhoneInput";
import { extractIndian10Digits, isValidIndianPhone, toIndianE164 } from "../utils/indianPhone";
import { fullNameValidationMessage, isValidFullName, normalizeFullName } from "../utils/nameValidation";
import { Seo } from "../seo/Seo";

/** Match backend `SHIPPING_FEE_DEFAULT` for display only (optional `.env`: VITE_SHIPPING_FEE_DEFAULT=0) */
function defaultShippingFeeDisplay(): number {
  const n = Number(import.meta.env.VITE_SHIPPING_FEE_DEFAULT ?? 0);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function BuyNowPage() {
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const { items: checkoutItems, subtotal, appliedCoupon, setAppliedCoupon } = useCart();

  const shippingFee = defaultShippingFeeDisplay();
  const itemsSubtotal = subtotal;
  const discount = appliedCoupon?.discountAmount ?? 0;
  const orderTotal = Math.round(Math.max(0, itemsSubtotal - discount + shippingFee) * 100) / 100;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [country, setCountry] = useState("India");
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"name" | "phone" | "line1" | "state" | "city" | "pincode" | "country", string>>
  >({});
  const shippingPrefillKeyRef = useRef<string | null>(null);
  const indiaStates = useMemo(() => State.getStatesOfCountry("IN"), []);
  const citiesByState = useMemo(() => {
    if (!stateCode) return [];
    return City.getCitiesOfState("IN", stateCode);
  }, [stateCode]);

  useEffect(() => {
    if (ready && !user) {
      navigate("/login", { replace: true, state: { from: "/buy-now" } });
    }
  }, [ready, user, navigate]);

  /** Prefill shipping from profile default address (re-applies if saved address changes). */
  useEffect(() => {
    if (!ready || !user) return;
    const saved = user.addresses?.find((a) => a.isDefault) ?? user.addresses?.[0];
    const key = saved
      ? `${user._id}:${String(saved.line1 || "")}:${String(saved.line2 || "")}:${String(saved.landmark || "")}:${String(saved.city || "")}:${String(saved.state || "")}:${String(saved.pincode || "")}:${String(saved.phone || "")}:${String(saved.fullName || "")}`
      : `${user._id}:no-saved-address`;
    if (shippingPrefillKeyRef.current === key) return;
    shippingPrefillKeyRef.current = key;

    if (saved) {
      setName(String(saved.fullName || user.name || "").trim());
      setPhone(extractIndian10Digits(saved.phone || user.mobileNo || ""));
      const l1 = String(saved.line1 || "").trim();
      const l2 = String(saved.line2 || "").trim();
      const lm = String(saved.landmark || "").trim();
      setLine1([l1, l2, lm].filter(Boolean).join("\n").trim() || l1);
      setCity(String(saved.city || "").trim());
      setPincode(String(saved.pincode || "").trim());
      setCountry(String(saved.country || "").trim() || "India");
      const match = indiaStates.find((s) => s.name === saved.state);
      setStateCode(match?.isoCode || "");
      setStateName(String(saved.state || "").trim());
    } else {
      setName(String(user.name || "").trim());
      setPhone(extractIndian10Digits(user.mobileNo || ""));
      setLine1("");
      setCity("");
      setPincode("");
      setCountry("India");
      setStateCode("");
      setStateName("");
    }
  }, [ready, user, indiaStates]);

  if (checkoutItems.length === 0) {
    return (
      <main className="mx-auto w-full min-w-0 max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Seo title="Checkout" description="Your cart is empty. Add products to checkout on DeepaHerbal." noindex />
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-slate-600">Your cart is empty.</p>
          <Link
            to="/products"
            className="mt-4 inline-flex rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-semibold hover:bg-gold-600 text-brand-950"
          >
            Browse products
          </Link>
        </div>
      </main>
    );
  }

  function validateShippingFields(): Partial<Record<"name" | "phone" | "line1" | "state" | "city" | "pincode" | "country", string>> {
    const out: Partial<Record<"name" | "phone" | "line1" | "state" | "city" | "pincode" | "country", string>> = {};
    if (!isValidFullName(name)) out.name = fullNameValidationMessage("Shipping full name");
    if (!isValidIndianPhone(phone)) out.phone = "Phone number must be exactly 10 digits.";
    if (!line1.trim()) out.line1 = "Enter delivery address.";
    if (!stateCode.trim() || !stateName.trim()) out.state = "Select a state.";
    if (!city.trim()) out.city = "Select a city.";
    if (!pincode.trim()) out.pincode = "Enter pincode.";
    if (!country.trim()) out.country = "Enter country.";
    return out;
  }

  return (
    <main className="min-h-0 flex-1 bg-gradient-to-b from-stone-50/80 to-white">
      <Seo
        title="Checkout"
        description="Complete your DeepaHerbal order with shipping details and secure Stripe payment."
        noindex
      />
      <div className="mx-auto w-full min-w-0 max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 border-b border-brand-100 pb-5">
          <p className="text-xs font-medium uppercase tracking-wide text-brand-800/80">Checkout</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Complete your order</h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter shipping details, then pay securely with Stripe.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,1fr)] lg:items-start">
          {/* Shipping + payment */}
          <section className="order-2 min-w-0 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6 lg:order-1">
            <h2 className="text-lg font-semibold text-slate-900">Shipping details</h2>
            <p className="mt-1 text-xs text-slate-500">We ship across India. Fields marked with * are required.</p>
            {user?.addresses?.length ? (
              <p className="mt-2 text-xs leading-relaxed text-brand-800/95">
                Your saved profile address is filled in below. Change anything you need for this order.
              </p>
            ) : null}

            {error ? (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
                {error}
              </div>
            ) : null}

            <form
              className="mt-6 space-y-5"
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                setFieldErrors({});
                const next = validateShippingFields();
                if (Object.keys(next).length > 0) {
                  setFieldErrors(next);
                  return;
                }

                const shippingAddress = {
                  fullName: normalizeFullName(name),
                  phone: toIndianE164(phone),
                  line1: line1.trim(),
                  city: city.trim(),
                  state: stateName.trim(),
                  pincode: pincode.trim(),
                  country: country.trim() || "India",
                };

                setPlacing(true);
                try {
                  const { draftId } = await createStripeCheckoutDraft(shippingAddress, {
                    couponCode: appliedCoupon?.code,
                  });
                  const origin = window.location.origin;
                  const { url } = await createStripeCheckoutSession({
                    draftId,
                    successUrl: `${origin}/buy-now/success?session_id={CHECKOUT_SESSION_ID}`,
                    cancelUrl: `${origin}/buy-now`,
                  });
                  window.location.assign(url);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Checkout could not be started.");
                } finally {
                  setPlacing(false);
                }
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="min-w-0 sm:col-span-2">
                  <label htmlFor="checkout-name" className="block text-sm font-medium text-slate-700">
                    Full name *
                  </label>
                  <input
                    id="checkout-name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setFieldErrors((p) => ({ ...p, name: undefined }));
                    }}
                    aria-invalid={fieldErrors.name ? true : undefined}
                    aria-describedby={fieldErrors.name ? "checkout-name-error" : undefined}
                    className={`mt-1.5 w-full min-w-0 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none ring-brand-500/0 transition focus:ring-2 ${
                      fieldErrors.name
                        ? "border-red-300 focus:border-red-500 focus:ring-red-500/25"
                        : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/25"
                    }`}
                  />
                  {fieldErrors.name ? (
                    <p id="checkout-name-error" className="mt-1 text-sm text-red-600" role="alert">
                      {fieldErrors.name}
                    </p>
                  ) : null}
                </div>
                <div className="min-w-0 sm:col-span-2">
                  <label htmlFor="checkout-phone" className="block text-sm font-medium text-slate-700">
                    Phone number *
                  </label>
                  <IndianPhoneInput
                    id="checkout-phone"
                    autoComplete="tel-national"
                    className={`mt-1.5 rounded-xl ${
                      fieldErrors.phone
                        ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/25"
                        : ""
                    }`}
                    value={phone}
                    onChange={(v) => {
                      setPhone(v);
                      setFieldErrors((p) => ({ ...p, phone: undefined }));
                    }}
                    aria-invalid={fieldErrors.phone ? true : undefined}
                    aria-describedby={fieldErrors.phone ? "checkout-phone-error" : undefined}
                  />
                  {fieldErrors.phone ? (
                    <p id="checkout-phone-error" className="mt-1 text-sm text-red-600" role="alert">
                      {fieldErrors.phone}
                    </p>
                  ) : null}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-sm font-medium text-slate-700">
                  Delivery address *
                </label>
                <textarea
                  id="checkout-address"
                  rows={4}
                  value={line1}
                  onChange={(e) => {
                    setLine1(e.target.value);
                    setFieldErrors((p) => ({ ...p, line1: undefined }));
                  }}
                  aria-invalid={fieldErrors.line1 ? true : undefined}
                  aria-describedby={fieldErrors.line1 ? "checkout-address-error" : undefined}
                  placeholder="House no., street, area"
                  className={`mt-1.5 w-full min-w-0 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 ${
                    fieldErrors.line1
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500/25"
                      : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/25"
                  }`}
                />
                {fieldErrors.line1 ? (
                  <p id="checkout-address-error" className="mt-1 text-sm text-red-600" role="alert">
                    {fieldErrors.line1}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="checkout-state" className="block text-sm font-medium text-slate-700">
                    State *
                  </label>
                  <select
                    id="checkout-state"
                    value={stateCode}
                    onChange={(e) => {
                      const code = e.target.value;
                      setStateCode(code);
                      const selected = indiaStates.find((x) => x.isoCode === code);
                      setStateName(selected?.name || "");
                      setCity("");
                      setFieldErrors((p) => ({ ...p, state: undefined, city: undefined }));
                    }}
                    aria-invalid={fieldErrors.state ? true : undefined}
                    aria-describedby={fieldErrors.state ? "checkout-state-error" : undefined}
                    className={`mt-1.5 w-full min-w-0 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 ${
                      fieldErrors.state
                        ? "border-red-300 focus:border-red-500 focus:ring-red-500/25"
                        : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/25"
                    }`}
                  >
                    <option value="">Select state</option>
                    {indiaStates.map((x) => (
                      <option key={x.isoCode} value={x.isoCode}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.state ? (
                    <p id="checkout-state-error" className="mt-1 text-sm text-red-600" role="alert">
                      {fieldErrors.state}
                    </p>
                  ) : null}
                </div>
                <div className="min-w-0">
                  <label htmlFor="checkout-city" className="block text-sm font-medium text-slate-700">
                    City *
                  </label>
                  <select
                    id="checkout-city"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      setFieldErrors((p) => ({ ...p, city: undefined }));
                    }}
                    disabled={!stateCode}
                    aria-invalid={fieldErrors.city ? true : undefined}
                    aria-describedby={fieldErrors.city ? "checkout-city-error" : undefined}
                    className={`mt-1.5 w-full min-w-0 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${
                      fieldErrors.city
                        ? "border-red-300 focus:border-red-500 focus:ring-red-500/25"
                        : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/25"
                    }`}
                  >
                    <option value="">{stateCode ? "Select city" : "Select state first"}</option>
                    {citiesByState.map((x) => (
                      <option key={`${x.stateCode}-${x.name}`} value={x.name}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.city ? (
                    <p id="checkout-city-error" className="mt-1 text-sm text-red-600" role="alert">
                      {fieldErrors.city}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="checkout-pincode" className="block text-sm font-medium text-slate-700">
                    Pincode *
                  </label>
                  <input
                    id="checkout-pincode"
                    inputMode="numeric"
                    maxLength={10}
                    value={pincode}
                    onChange={(e) => {
                      setPincode(e.target.value);
                      setFieldErrors((p) => ({ ...p, pincode: undefined }));
                    }}
                    aria-invalid={fieldErrors.pincode ? true : undefined}
                    aria-describedby={fieldErrors.pincode ? "checkout-pincode-error" : undefined}
                    className={`mt-1.5 w-full min-w-0 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 ${
                      fieldErrors.pincode
                        ? "border-red-300 focus:border-red-500 focus:ring-red-500/25"
                        : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/25"
                    }`}
                  />
                  {fieldErrors.pincode ? (
                    <p id="checkout-pincode-error" className="mt-1 text-sm text-red-600" role="alert">
                      {fieldErrors.pincode}
                    </p>
                  ) : null}
                </div>
                <div className="min-w-0">
                  <label htmlFor="checkout-country" className="block text-sm font-medium text-slate-700">
                    Country *
                  </label>
                  <input
                    id="checkout-country"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      setFieldErrors((p) => ({ ...p, country: undefined }));
                    }}
                    aria-invalid={fieldErrors.country ? true : undefined}
                    aria-describedby={fieldErrors.country ? "checkout-country-error" : undefined}
                    className={`mt-1.5 w-full min-w-0 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 ${
                      fieldErrors.country
                        ? "border-red-300 focus:border-red-500 focus:ring-red-500/25"
                        : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/25"
                    }`}
                  />
                  {fieldErrors.country ? (
                    <p id="checkout-country-error" className="mt-1 text-sm text-red-600" role="alert">
                      {fieldErrors.country}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="rounded-2xl border border-brand-200/80 bg-brand-50/60 p-4">
                <p className="text-sm font-semibold text-slate-900">Payment</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  You&apos;ll pay with <strong className="text-slate-800">Stripe</strong> (card, UPI, and more). After
                  you continue, you&apos;ll be taken to a secure page to complete payment — we never store your card
                  details.
                </p>
              </div>

              <button
                type="submit"
                disabled={placing}
                className="w-full rounded-xl bg-gold-500 py-3.5 text-sm font-semibold shadow-md shadow-brand-900/10 transition hover:bg-gold-600 text-brand-950 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {placing ? "Opening secure checkout…" : `Pay Rs ${orderTotal.toLocaleString("en-IN")} securely`}
              </button>
              <p className="text-center text-xs text-slate-500">Secured by Stripe.</p>
            </form>
          </section>

          {/* Order summary — sticky on large screens */}
          <aside className="order-1 min-w-0 lg:order-2 lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md shadow-slate-900/5">
              <div className="border-b border-slate-100 bg-gradient-to-r from-brand-50/90 to-white px-5 py-4">
                <h2 className="text-base font-semibold text-slate-900">Order summary</h2>
                <p className="text-xs text-slate-600">{checkoutItems.length} item(s)</p>
              </div>
              <div className="max-h-[min(420px,55vh)] space-y-3 overflow-y-auto px-5 py-4">
                {checkoutItems.map((item) => (
                  <div
                    key={`${item.id}-${item.slug}`}
                    className="flex min-w-0 gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-white">
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium text-slate-900">{item.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">Qty {item.quantity}</p>
                      <p className="mt-1 text-sm font-semibold text-brand-900">
                        Rs {(item.price * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-900">Rs {itemsSubtotal.toLocaleString("en-IN")}</span>
                </div>
                {discount > 0 ? (
                  <div className="flex flex-wrap items-start justify-between gap-2 text-sm text-brand-800">
                    <div className="min-w-0">
                      <span>
                        Discount{appliedCoupon?.code ? ` (${appliedCoupon.code})` : ""}
                      </span>
                      {appliedCoupon ? (
                        <button
                          type="button"
                          onClick={() => setAppliedCoupon(null)}
                          className="ml-2 text-xs font-semibold text-brand-800/90 underline underline-offset-2 hover:text-brand-950"
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <span className="shrink-0 font-medium">− Rs {discount.toLocaleString("en-IN")}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Shipping</span>
                  <span className="font-medium text-slate-900">
                    {shippingFee > 0 ? `Rs ${shippingFee.toLocaleString("en-IN")}` : "Rs 0"}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-slate-200 pt-3">
                  <span className="text-sm font-semibold text-slate-800">Total</span>
                  <span className="text-xl font-bold tracking-tight text-brand-900">
                    Rs {orderTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
