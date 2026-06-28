import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { adminPanelLabel, logoSrc, projectName } from "@/constants/branding";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "react-toastify";
import { resetPassword } from "@/services/authService";

const MIN_PASSWORD_LENGTH = 6;

export function ResetPassword() {
  const navigate = useNavigate();
  const { token: tokenParam } = useParams<{ token: string }>();
  const token = tokenParam ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token.trim()) {
      setError("Reset link is invalid or expired. Please request a new one.");
      toast.error("Reset link is invalid or expired. Please request a new one.");
      return;
    }

    if (!password.trim() || !confirmPassword.trim()) {
      setError("Please fill in both password fields.");
      toast.warning("Please fill in both password fields.");
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      toast.warning(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      toast.warning("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await resetPassword(token.trim(), password);
      setSubmitted(true);
      toast.success("Password reset successfully. Redirecting to login...");
      setTimeout(() => navigate("/login", { replace: true }), 2000);
    } catch {
      setError("Failed to reset password. The link may have expired.");
      toast.error("Failed to reset password. The link may have expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-cream relative overflow-x-hidden">
      {/* Background: light blue with subtle dots */}
      <div
        className="absolute inset-0 pointer-events-none opacity-90"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15, 38, 25, 0.12) 1.5px, transparent 0)`,
          backgroundSize: "28px 28px",
        }}
        aria-hidden
      />
      {/* Top-right starburst / network accent */}
      <div
        className="absolute top-0 right-0 w-full max-w-[min(100%,420px)] h-[320px] sm:h-[400px] pointer-events-none opacity-40"
        style={{
          background: "radial-gradient(ellipse 70% 60% at 100% 0%, rgba(15, 38, 25, 0.15) 0%, transparent 65%)",
        }}
        aria-hidden
      />

      {/* Left: logo */}
      <div className="relative flex min-h-[180px] flex-1 shrink-0 flex-col items-center justify-center gap-3 p-5 sm:min-h-[220px] sm:p-6 md:min-h-0 md:p-8 lg:p-10 xl:p-12">
        <img
          src={logoSrc}
          alt={projectName}
          className="h-auto w-full max-w-[240px] sm:max-w-[280px] md:max-w-[320px] object-contain object-center"
        />
        <p className="text-xs font-medium uppercase tracking-wider text-brand-600 sm:text-sm">{adminPanelLabel}</p>
      </div>

      {/* Right: reset password form card */}
      <div className="relative flex min-h-[min(60vh,520px)] flex-1 items-center justify-center p-4 sm:p-5 md:min-h-0 md:p-6 lg:p-8 xl:p-10">
        <div className="w-full min-w-0 max-w-[340px] sm:max-w-[380px]">
          <div className="rounded-[18px] border border-[#E5E5E5] bg-cream p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] sm:rounded-[20px] sm:p-6 md:p-8">
            <h1 className="text-[1.1rem] font-bold leading-tight text-black sm:text-[1.25rem] md:text-[1.35rem]">
              Reset Password
            </h1>
            <p className="mt-2 text-sm font-normal text-black/80">
              Enter your new password below.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-[8px] border border-brand-200 bg-white p-4 text-sm text-black">
                <p className="font-medium">Password reset successfully</p>
                <p className="mt-1 text-black/80">
                  Redirecting you to login...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 sm:mt-6 space-y-4">
                {!token.trim() && (
                  <p className="text-sm text-gold-600">
                    No reset token found. Please use the link from your email or{" "}
                    <Link to="/forgot-password" className="text-brand-700 hover:underline font-medium">
                      request a new one
                    </Link>
                    .
                  </p>
                )}
                <div>
                  <label
                    htmlFor="reset-password"
                    className="mb-1.5 block text-sm font-normal text-black"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <Input
                      id="reset-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError(null);
                      }}
                      autoComplete="new-password"
                      disabled={loading}
                      className="h-11 rounded-[8px] border border-[#D3D3D3] px-3 pr-10 text-[15px] text-black placeholder:text-[#A9A9A9] focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:h-[44px] disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-black focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:ring-offset-1 rounded-md"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" aria-hidden />
                      ) : (
                        <Eye className="h-5 w-5" aria-hidden />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="reset-confirm-password"
                    className="mb-1.5 block text-sm font-normal text-black"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Input
                      id="reset-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError(null);
                      }}
                      autoComplete="new-password"
                      disabled={loading}
                      className="h-11 rounded-[8px] border border-[#D3D3D3] px-3 pr-10 text-[15px] text-black placeholder:text-[#A9A9A9] focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:h-[44px] disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((p) => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-black focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:ring-offset-1 rounded-md"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" aria-hidden />
                      ) : (
                        <Eye className="h-5 w-5" aria-hidden />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-red-600">{error}</p>
                )}

                <Button
                  type="submit"
                  disabled={loading || !token.trim()}
                  className="h-[44px] w-full rounded-[10px] bg-gold-500 text-brand-950 text-[16px] font-medium shadow-[0_2px_6px_rgba(15,38,25,0.12)] hover:bg-gold-600 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? "Resetting..." : "Reset password"}
                </Button>
              </form>
            )}

            <p className="mt-5 text-center sm:mt-6">
              <Link
                to="/login"
                className="text-sm font-normal text-brand-700 hover:text-brand-800 hover:underline focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:ring-offset-1 rounded"
              >
                Back to Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
