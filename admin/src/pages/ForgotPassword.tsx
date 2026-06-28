import { useState } from "react";
import { Link } from "react-router-dom";
import { adminPanelLabel, logoSrc, projectName } from "@/constants/branding";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "react-toastify";
import { forgotPassword } from "@/services/authService";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateEmail = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return false;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(trimmed);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      toast.warning("Please enter your email");
      setError("Email is required.");
      return;
    }

    if (!validateEmail(email)) {
      toast.warning("Please enter a valid email address");
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      await forgotPassword(email.trim());
      setSubmitted(true);
      toast.success("Reset link sent! Check your email.");
    } catch {
      setError("Something went wrong. Please try again.");
      toast.error("Failed to send reset link. Please try again.");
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

      {/* Right: forgot password form card */}
      <div className="relative flex min-h-[min(60vh,520px)] flex-1 items-center justify-center p-4 sm:p-5 md:min-h-0 md:p-6 lg:p-8 xl:p-10">
        <div className="w-full min-w-0 max-w-[340px] sm:max-w-[380px]">
          <div className="rounded-[18px] border border-[#E5E5E5] bg-cream p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] sm:rounded-[20px] sm:p-6 md:p-8">
            <h1 className="text-[1.1rem] font-bold leading-tight text-black sm:text-[1.25rem] md:text-[1.35rem]">
              Forgot Password?
            </h1>
            <p className="mt-2 text-sm font-normal text-black/80">
              Enter your email and we&apos;ll send you a link to reset your password.
            </p>

            {submitted && (
              <div className="mt-5 sm:mt-6 rounded-[8px] border border-brand-200 bg-white p-4 text-sm text-black">
                <p className="font-medium">Check your email</p>
                <p className="mt-1 text-black/80">
                  If an account exists for <strong>{email}</strong>, you will receive a password reset link.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 sm:mt-6 space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block text-sm font-normal text-black"
                >
                  Email
                </label>
                <Input
                  id="forgot-email"
                  type="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  autoComplete="email"
                  disabled={loading}
                  className="h-11 rounded-[8px] border border-[#D3D3D3] px-3 text-[15px] text-black placeholder:text-[#A9A9A9] focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:h-[44px] disabled:opacity-60"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-[44px] w-full rounded-[10px] bg-gold-500 text-brand-950 text-[16px] font-medium shadow-[0_2px_6px_rgba(15,38,25,0.12)] hover:bg-gold-600 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Sending..." : "Send reset link"}
              </Button>
            </form>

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
