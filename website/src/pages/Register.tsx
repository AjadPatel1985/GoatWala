import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { useAuth } from "../contexts/AuthContext";

import { AuthFormCard } from "../components/auth/AuthFormCard";
import { IndianPhoneInput } from "../components/common/IndianPhoneInput";
import { PasswordInput } from "../components/common/PasswordInput";
import { isValidIndianPhone, toIndianE164 } from "../utils/indianPhone";
import { fullNameValidationMessage, isValidFullName, normalizeFullName } from "../utils/nameValidation";
import { isValidEmailShape } from "../utils/formValidation";
import { Seo } from "../seo/Seo";

type RegisterFieldErrors = {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirm?: string;
  terms?: string;
};

function validateRegisterFields(
  name: string,
  email: string,
  phone: string,
  password: string,
  confirm: string,
  termsAccepted: boolean,
): RegisterFieldErrors {
  const out: RegisterFieldErrors = {};
  if (!isValidFullName(name)) out.name = fullNameValidationMessage("Full name");
  const em = email.trim();
  if (!em) out.email = "Enter your email.";
  else if (!isValidEmailShape(em)) out.email = "Enter a valid email address.";
  if (phone.trim() && !isValidIndianPhone(phone)) out.phone = "Phone number must be exactly 10 digits.";
  if (!password) out.password = "Enter a password.";
  else if (password.length < 6) out.password = "Password must be at least 6 characters.";
  if (!confirm) out.confirm = "Confirm your password.";
  else if (password && confirm && password !== confirm) out.confirm = "Passwords do not match.";
  if (!termsAccepted) {
    out.terms = "You must accept the Terms and Privacy Policy to create an account.";
  }
  return out;
}

export const Register = () => {
  const { register, user, ready } = useAuth();

  const navigate = useNavigate();

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");

  const [confirm, setConfirm] = useState("");

  const [termsAccepted, setTermsAccepted] = useState(false);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});

  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (ready && user) navigate("/profile", { replace: true });
  }, [user, ready, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitError(null);
    setFieldErrors({});

    const nextErrors = validateRegisterFields(name, email, phone, password, confirm, termsAccepted);
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setPending(true);

    try {
      await register({
        name: normalizeFullName(name),
        email: email.trim(),
        phone: phone.trim() ? toIndianE164(phone) : undefined,
        password,
      });

      toast.success("Account created successfully.");
      navigate("/profile", { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  if (!ready) {
    return (
      <>
        <Seo title="Create account" description="Register a DeepaHerbal customer account." noindex />
        <main className="mx-auto flex min-h-[40vh] w-full max-w-md flex-1 items-center justify-center px-4 text-slate-600">
          Loading…
        </main>
      </>
    );
  }

  return (
    <>
      <Seo
        title="Create account"
        description="Create your DeepaHerbal customer account to shop Ayurvedic and herbal products and track orders."
        noindex
      />
      <AuthFormCard
        title="Create account"
        subtitle="Shop faster and track your orders."
        footer={
          <>
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-brand-800 hover:underline">
              Sign in
            </Link>
          </>
        }
      >
        <form noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {submitError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {submitError}
            </div>
          ) : null}

          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700">
              Full name
            </label>

            <input
              id="reg-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFieldErrors((p) => ({ ...p, name: undefined }));
              }}
              aria-invalid={fieldErrors.name ? true : undefined}
              aria-describedby={fieldErrors.name ? "reg-name-error" : undefined}
              className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                fieldErrors.name
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                  : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
              }`}
            />
            {fieldErrors.name ? (
              <p id="reg-name-error" className="mt-1 text-sm text-red-600" role="alert">
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              id="reg-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              aria-invalid={fieldErrors.email ? true : undefined}
              aria-describedby={fieldErrors.email ? "reg-email-error" : undefined}
              className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                fieldErrors.email
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                  : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
              }`}
            />
            {fieldErrors.email ? (
              <p id="reg-email-error" className="mt-1 text-sm text-red-600" role="alert">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-sm font-medium text-slate-700">
              Phone <span className="font-normal text-slate-500">(optional)</span>
            </label>

            <IndianPhoneInput
              id="reg-phone"
              name="phone"
              value={phone}
              onChange={(v) => {
                setPhone(v);
                setFieldErrors((p) => ({ ...p, phone: undefined }));
              }}
              aria-invalid={fieldErrors.phone ? true : undefined}
              aria-describedby={fieldErrors.phone ? "reg-phone-error" : undefined}
              className={
                fieldErrors.phone
                  ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
                  : ""
              }
            />
            {fieldErrors.phone ? (
              <p id="reg-phone-error" className="mt-1 text-sm text-red-600" role="alert">
                {fieldErrors.phone}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">
              Password
            </label>

            <PasswordInput
              id="reg-password"
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(v) => {
                setPassword(v);
                setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
              aria-invalid={fieldErrors.password ? true : undefined}
              aria-describedby={fieldErrors.password ? "reg-password-error" : undefined}
              className={
                fieldErrors.password
                  ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
                  : ""
              }
            />

            <p className="mt-1 text-xs text-slate-500">At least 6 characters.</p>
            {fieldErrors.password ? (
              <p id="reg-password-error" className="mt-1 text-sm text-red-600" role="alert">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-700">
              Confirm password
            </label>

            <PasswordInput
              id="reg-confirm"
              name="confirm"
              autoComplete="new-password"
              value={confirm}
              onChange={(v) => {
                setConfirm(v);
                setFieldErrors((p) => ({ ...p, confirm: undefined }));
              }}
              aria-invalid={fieldErrors.confirm ? true : undefined}
              aria-describedby={fieldErrors.confirm ? "reg-confirm-error" : undefined}
              className={
                fieldErrors.confirm
                  ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
                  : ""
              }
            />
            {fieldErrors.confirm ? (
              <p id="reg-confirm-error" className="mt-1 text-sm text-red-600" role="alert">
                {fieldErrors.confirm}
              </p>
            ) : null}
          </div>

          <div>
            <div
              className={`flex gap-3 rounded-lg border p-3 ${
                fieldErrors.terms ? "border-red-300 bg-red-50/50" : "border-transparent"
              }`}
            >
              <input
                id="reg-terms"
                name="termsAccepted"
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => {
                  setTermsAccepted(e.target.checked);
                  setFieldErrors((p) => ({ ...p, terms: undefined }));
                }}
                aria-invalid={fieldErrors.terms ? true : undefined}
                aria-describedby={fieldErrors.terms ? "reg-terms-error" : undefined}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
              />
              <label htmlFor="reg-terms" className="min-w-0 text-sm leading-snug text-slate-700">
                I agree to the{" "}
                <Link
                  to="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand-800 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  Terms &amp; Conditions
                </Link>{" "}
                and{" "}
                <Link
                  to="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand-800 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  Privacy Policy
                </Link>
                .
              </label>
            </div>
            {fieldErrors.terms ? (
              <p id="reg-terms-error" className="mt-1 text-sm text-red-600" role="alert">
                {fieldErrors.terms}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-gold-500 py-3 text-sm font-semibold shadow-sm hover:bg-gold-600 text-brand-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {pending ? "Creating account…" : "Create account"}
          </button>
        </form>
      </AuthFormCard>
    </>
  );
};
