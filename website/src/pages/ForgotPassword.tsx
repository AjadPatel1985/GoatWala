import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { AuthFormCard } from "../components/auth/AuthFormCard";
import { useAuth } from "../contexts/AuthContext";
import { forgotPassword } from "../services/storefront/authService";
import { isValidEmailShape } from "../utils/formValidation";
import { Seo } from "../seo/Seo";

/**
 * `POST /auth/forgot-password` with JSON `{ email }` (same as Postman).
 */
export const ForgotPassword = () => {
  const { user, ready } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(() => import.meta.env.VITE_DEV_LOGIN_EMAIL ?? "");
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  useEffect(() => {
    if (ready && user) navigate("/profile", { replace: true });
  }, [user, ready, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setSuccess(null);

    const em = email.trim();
    if (!em) {
      setEmailError("Enter your email.");
      return;
    }
    if (!isValidEmailShape(em)) {
      setEmailError("Enter a valid email address.");
      return;
    }

    setPending(true);
    try {
      const msg = await forgotPassword(em);
      setSuccess(msg);
      toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  if (!ready) {
    return (
      <>
        <Seo title="Forgot password" description="Request a DeepaHerbal password reset link." noindex />
        <main className="mx-auto flex min-h-[40vh] w-full max-w-md flex-1 items-center justify-center px-4 text-slate-600">
          Loading…
        </main>
      </>
    );
  }

  return (
    <>
      <Seo
        title="Forgot password"
        description="Request a password reset email for your DeepaHerbal account."
        noindex
      />
      <AuthFormCard
        title="Forgot password"
        subtitle="We will email a reset link if this address is registered."
        footer={
          <>
            <Link to="/login" className="font-semibold text-brand-800 hover:underline">
              Back to sign in
            </Link>
          </>
        }
      >
        <form noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div>
            <label htmlFor="forgot-email" className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError(null);
              }}
              disabled={Boolean(success)}
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? "forgot-email-error" : undefined}
              className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
                emailError
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                  : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
              }`}
            />
            {emailError ? (
              <p id="forgot-email-error" className="mt-1 text-sm text-red-600" role="alert">
                {emailError}
              </p>
            ) : null}
          </div>

          {!success ? (
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-gold-500 py-3 text-sm font-semibold shadow-sm hover:bg-gold-600 text-brand-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {pending ? "Sending…" : "Send reset link"}
            </button>
          ) : null}
        </form>
      </AuthFormCard>
    </>
  );
};
