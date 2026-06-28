import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import { AuthFormCard } from "../components/auth/AuthFormCard";
import { PasswordInput } from "../components/common/PasswordInput";
import { resetPassword } from "../services/storefront/authService";
import { Seo } from "../seo/Seo";

function validateResetPasswordFields(password: string, confirm: string): { password?: string; confirm?: string } {
  const out: { password?: string; confirm?: string } = {};
  if (!password) out.password = "Enter a new password.";
  else if (password.length < 6) out.password = "Password must be at least 6 characters.";
  if (!confirm) out.confirm = "Confirm your password.";
  else if (password && confirm && password !== confirm) out.confirm = "Passwords do not match.";
  return out;
}

export function ResetPassword() {
  const navigate = useNavigate();
  const { token: tokenFromPath } = useParams();
  const [searchParams] = useSearchParams();
  const tokenFromQuery = searchParams.get("token") ?? "";

  const initialToken = useMemo(
    () => (tokenFromPath?.trim() ? tokenFromPath : tokenFromQuery.trim()),
    [tokenFromPath, tokenFromQuery],
  );

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setPasswordError(null);
    setConfirmError(null);

    if (!initialToken) {
      toast.error("Reset token is required.");
      return;
    }

    const fieldErrors = validateResetPasswordFields(password, confirm);
    if (fieldErrors.password) setPasswordError(fieldErrors.password);
    if (fieldErrors.confirm) setConfirmError(fieldErrors.confirm);
    if (fieldErrors.password || fieldErrors.confirm) return;

    setPending(true);
    try {
      const msg = await resetPassword(initialToken, password);
      toast.success(msg || "Your password has been updated.");
      setPassword("");
      setConfirm("");
      window.setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Seo
        title="Reset password"
        description="Set a new password for your DeepaHerbal account using the email reset link."
        noindex
      />
      <AuthFormCard
        title="Reset password"
        subtitle="Set a new password for your account."
        footer={
          <Link to="/login" className="font-semibold text-brand-800 hover:underline">
            Back to sign in
          </Link>
        }
      >
        <form noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {!initialToken ? (
            <div className="rounded-lg border border-gold-200 bg-gold-50 px-3 py-2 text-sm text-gold-800">
              Reset token is missing in URL. Please open reset link from your email.
            </div>
          ) : null}
          <div>
            <label htmlFor="reset-password" className="block text-sm font-medium text-slate-700">
              New password
            </label>
            <PasswordInput
              id="reset-password"
              value={password}
              onChange={(v) => {
                setPassword(v);
                setPasswordError(null);
              }}
              aria-invalid={passwordError ? true : undefined}
              aria-describedby={passwordError ? "reset-password-error" : undefined}
              className={
                passwordError
                  ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
                  : ""
              }
            />
            {passwordError ? (
              <p id="reset-password-error" className="mt-1 text-sm text-red-600" role="alert">
                {passwordError}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="reset-confirm" className="block text-sm font-medium text-slate-700">
              Confirm password
            </label>
            <PasswordInput
              id="reset-confirm"
              value={confirm}
              onChange={(v) => {
                setConfirm(v);
                setConfirmError(null);
              }}
              aria-invalid={confirmError ? true : undefined}
              aria-describedby={confirmError ? "reset-confirm-error" : undefined}
              className={
                confirmError
                  ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
                  : ""
              }
            />
            {confirmError ? (
              <p id="reset-confirm-error" className="mt-1 text-sm text-red-600" role="alert">
                {confirmError}
              </p>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={pending || !initialToken}
            className="w-full rounded-lg bg-gold-500 py-3 text-sm font-semibold shadow-sm hover:bg-gold-600 text-brand-950 disabled:opacity-60"
          >
            {pending ? "Resetting..." : "Reset password"}
          </button>
        </form>
      </AuthFormCard>
    </>
  );
}
