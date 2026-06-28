import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { useCart } from "../contexts/CartContext";
import { getStripeSessionOrder } from "../services/storefront/stripeCheckoutService";
import { Seo } from "../seo/Seo";

export function BuyNowSuccessPage() {
  const { refreshCart } = useCart();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [error, setError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [grandTotal, setGrandTotal] = useState<number | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError("Missing payment session. Return to checkout and try again.");
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 15;

    const poll = async () => {
      attempts += 1;
      try {
        const data = await getStripeSessionOrder(sessionId);
        if (cancelled) return;
        setOrderNumber(data.orderNumber);
        setGrandTotal(data.grandTotal);
        setTransactionId(data.transactionId || null);
        setError(null);
        try {
          await refreshCart();
        } catch {
          /* cart sync is best-effort; order already confirmed */
        }
      } catch (e) {
        if (cancelled) return;
        if (attempts < maxAttempts) {
          window.setTimeout(poll, 2000);
        } else {
          setError(
            e instanceof Error
              ? e.message
              : "Order not confirmed yet. Check My Orders in a minute or contact support with your payment receipt.",
          );
        }
      }
    };

    void poll();
    return () => {
      cancelled = true;
    };
  }, [sessionId, refreshCart]);

  return (
    <main className="mx-auto w-full min-w-0 max-w-lg flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <Seo
        title="Payment complete"
        description="Your DeepaHerbal order confirmation and payment summary."
        noindex
      />
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Payment complete</h1>
        {!sessionId ? (
          <p className="mt-3 text-sm text-rose-600">{error}</p>
        ) : orderNumber ? (
          <>
            <p className="mt-3 text-sm text-slate-600">
              Thank you. Your order{" "}
              <span className="font-semibold text-brand-800">{orderNumber}</span> was placed successfully.
            </p>
            {grandTotal != null ? (
              <p className="mt-2 text-sm text-slate-600">
                Total paid: <span className="font-semibold text-slate-900">Rs {grandTotal}</span>
              </p>
            ) : null}
            {transactionId ? (
              <p className="mt-2 break-all text-xs text-slate-500">
                Transaction ID: <span className="font-medium text-slate-700">{transactionId}</span>
              </p>
            ) : null}
          </>
        ) : error ? (
          <p className="mt-3 text-sm text-rose-600">{error}</p>
        ) : (
          <p className="mt-3 text-sm text-slate-600">Confirming your order…</p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/orders"
            className="rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold hover:bg-gold-600 text-brand-950"
          >
            My orders
          </Link>
          <Link to="/products" className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-800 hover:bg-slate-50">
            Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
