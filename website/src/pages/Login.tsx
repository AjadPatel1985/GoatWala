import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

import { AuthFormCard } from "../components/auth/AuthFormCard";
import { PasswordInput } from "../components/common/PasswordInput";
import { Seo } from "../seo/Seo";
import { isValidEmailShape } from "../utils/formValidation";

function validateLoginFields(email: string, password: string): { email?: string; password?: string } {
  const out: { email?: string; password?: string } = {};
  const trimmed = email.trim();
  if (!trimmed) out.email = "Enter your email.";
  else if (!isValidEmailShape(trimmed)) out.email = "Enter a valid email address.";
  if (!password) out.password = "Enter your password.";
  else if (password.length < 6) out.password = "Password must be at least 6 characters.";
  return out;
}

export const Login = () => {
  const { login, user, ready } = useAuth();

  const navigate = useNavigate();

  const redirectTo = "/products";

  const [email, setEmail] = useState(() => import.meta.env.VITE_DEV_LOGIN_EMAIL ?? "");
  const [password, setPassword] = useState(() => import.meta.env.VITE_DEV_LOGIN_PASSWORD ?? "");

  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (ready && user) navigate(redirectTo, { replace: true });
  }, [user, ready, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);
    setEmailError(null);
    setPasswordError(null);

    const fieldErrors = validateLoginFields(email, password);
    if (fieldErrors.email) setEmailError(fieldErrors.email);
    if (fieldErrors.password) setPasswordError(fieldErrors.password);
    if (fieldErrors.email || fieldErrors.password) return;

    setPending(true);

    try {
      await login(email.trim(), password);

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  if (!ready) {
    return (
      <>
        <Seo
          title="Sign in"
          description="Sign in to your DeepaHerbal customer account."
          noindex
        />
        <main className="mx-auto flex min-h-[40vh] w-full max-w-md flex-1 items-center justify-center px-4 text-slate-600">
          Loading…
        </main>
      </>
    );
  }

  return (
    <>
      <Seo
        title="Sign in"
        description="Sign in to your DeepaHerbal customer account to track orders and manage your profile."
        noindex
      />
      <AuthFormCard
        title="Sign in"
        subtitle="Sign in with your account credentials."
        footer={
          <>
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-semibold text-brand-800 hover:underline">
              Create one
            </Link>
          </>
        }
      >
        <form noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {error}
            </div>
          ) : null}

          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError(null);
              }}
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? "login-email-error" : undefined}
              className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                emailError
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                  : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
              }`}
            />
            {emailError ? (
              <p id="login-email-error" className="mt-1 text-sm text-red-600" role="alert">
                {emailError}
              </p>
            ) : null}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <Link to="/forgot-password" className="text-sm font-medium text-brand-800 hover:underline">
                Forgot password?
              </Link>
            </div>

            <PasswordInput
              id="login-password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(v) => {
                setPassword(v);
                setPasswordError(null);
              }}
              aria-invalid={passwordError ? true : undefined}
              aria-describedby={passwordError ? "login-password-error" : undefined}
              className={
                passwordError
                  ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
                  : ""
              }
            />
            {passwordError ? (
              <p id="login-password-error" className="mt-1 text-sm text-red-600" role="alert">
                {passwordError}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-gold-500 py-3 text-sm font-semibold shadow-sm hover:bg-gold-600 text-brand-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </AuthFormCard>
    </>
  );
};
