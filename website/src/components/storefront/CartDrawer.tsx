import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../../contexts/CartContext";
import { validateCoupon } from "../../services/storefront/couponService";

/** Match BuyNow / backend display for estimated order total (optional `.env`: VITE_SHIPPING_FEE_DEFAULT=0) */
function defaultShippingFeeDisplay(): number {
  const n = Number(import.meta.env.VITE_SHIPPING_FEE_DEFAULT ?? 0);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    isCartOpen,
    closeCart,
    items,
    subtotal,
    appliedCoupon,
    setAppliedCoupon,
    increaseQty,
    decreaseQty,
    removeItem,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponMsg, setCouponMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const shippingFee = defaultShippingFeeDisplay();
  const discount = appliedCoupon?.discountAmount ?? 0;
  const estimatedGrand = Math.round(Math.max(0, subtotal - discount + shippingFee) * 100) / 100;

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" className="absolute inset-0 bg-black/40" onClick={closeCart} aria-label="Close cart" />
      <aside className="absolute right-0 top-0 flex h-full max-h-dvh w-full max-w-md min-w-0 flex-col border-l border-slate-100 bg-white pb-[env(safe-area-inset-bottom,0px)] shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
            <ShoppingBag className="h-5 w-5" /> Shopping Bag ({items.length})
          </h2>
          <button type="button" onClick={closeCart} className="rounded-md p-1 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
          {items.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">Your cart is empty.</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <Link to={`/products/${encodeURIComponent(item.slug)}`} onClick={closeCart} className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">Rs {item.price}</p>
                  </div>
                  <div className="flex shrink-0 flex-row items-center gap-2 self-start">
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name} from bag`}
                      className="inline-flex shrink-0 items-center justify-center rounded-md border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                    <div className="inline-flex items-center rounded-md border border-slate-300">
                      <button type="button" onClick={() => decreaseQty(item.id)} className="px-2 py-1">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-8 px-2 text-center text-sm">{item.quantity}</span>
                      <button type="button" onClick={() => increaseQty(item.id)} className="px-2 py-1">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-slate-200 p-4">
          {items.length > 0 ? (
            <div className="mb-4 space-y-2">
              <label htmlFor="cart-coupon" className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                <Tag className="h-3.5 w-3.5" /> Coupon code
              </label>
              <div className="flex min-w-0 flex-wrap gap-2">
                <input
                  id="cart-coupon"
                  type="text"
                  autoComplete="off"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    setCouponMsg(null);
                  }}
                  placeholder="Enter code"
                  disabled={couponBusy}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none ring-brand-500/0 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:bg-slate-50"
                />
                <button
                  type="button"
                  disabled={couponBusy || !couponInput.trim()}
                  onClick={async () => {
                    setCouponMsg(null);
                    setCouponBusy(true);
                    try {
                      const res = await validateCoupon(subtotal, couponInput);
                      if (res.valid && res.discountAmount > 0 && res.code) {
                        setAppliedCoupon({
                          code: res.code,
                          discountAmount: res.discountAmount,
                          title: res.title,
                        });
                        setCouponInput("");
                        setCouponMsg({
                          kind: "ok",
                          text: res.title ? `${res.title} applied.` : "Coupon applied.",
                        });
                      } else {
                        setAppliedCoupon(null);
                        setCouponMsg({ kind: "err", text: res.message || "This coupon cannot be applied." });
                      }
                    } catch (e) {
                      setAppliedCoupon(null);
                      setCouponMsg({
                        kind: "err",
                        text: e instanceof Error ? e.message : "Could not apply coupon.",
                      });
                    } finally {
                      setCouponBusy(false);
                    }
                  }}
                  className="shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {couponBusy ? "…" : "Apply"}
                </button>
              </div>
              {appliedCoupon ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-200 bg-brand-50/80 px-3 py-2 text-sm text-brand-900">
                  <span className="min-w-0">
                    <span className="font-semibold">{appliedCoupon.code}</span>
                    {appliedCoupon.title ? <span className="text-brand-800/90"> — {appliedCoupon.title}</span> : null}
                  </span>
                  <button
                    type="button"
                    className="shrink-0 text-xs font-semibold text-brand-800 underline underline-offset-2 hover:text-brand-950"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponMsg(null);
                    }}
                  >
                    Remove
                  </button>
                </div>
              ) : null}
              {couponMsg ? (
                <p className={`text-xs ${couponMsg.kind === "ok" ? "text-brand-700" : "text-rose-600"}`} role="status">
                  {couponMsg.text}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-medium text-slate-900">Rs {subtotal.toLocaleString("en-IN")}</span>
            </div>
            {discount > 0 ? (
              <div className="flex items-center justify-between text-brand-800">
                <span>Discount</span>
                <span className="font-medium">− Rs {discount.toLocaleString("en-IN")}</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between text-slate-600">
              <span>Shipping (est.)</span>
              <span className="font-medium text-slate-900">
                {shippingFee > 0 ? `Rs ${shippingFee.toLocaleString("en-IN")}` : "Rs 0"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-2">
              <span className="font-semibold text-slate-800">Estimated total</span>
              <span className="text-lg font-bold text-brand-900">Rs {estimatedGrand.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              closeCart();
              navigate("/buy-now");
            }}
            disabled={items.length === 0}
            className="mt-4 w-full rounded-md bg-gold-500 px-4 py-2.5 text-sm font-semibold hover:bg-gold-600 text-brand-950 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Buy Now
          </button>
        </div>
      </aside>
    </div>
  );
}
