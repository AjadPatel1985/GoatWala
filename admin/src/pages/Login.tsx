import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { adminPanelLabel, logoSrc, projectName } from "@/constants/branding";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "react-toastify";
import { loginUser, clearAuth, persistAuthSession } from "@/services/authService";
import {
  canAccessPanelFromUser,
  getDashboardRouteByRole,
  getRoleFromUser,
} from "@/utils/dashboardRouting";

export function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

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

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      toast.warning("Please fill all fields");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      toast.warning("Please enter a valid email address");
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      toast.warning("Password must be at least 4 characters");
      return;
    }

    setLoading(true);

    try {
      const data = await loginUser(email.trim(), password);

      const root = data as Record<string, unknown> | undefined;
      const payload =
        root?.data && typeof root.data === "object" && !Array.isArray(root.data)
          ? (root.data as Record<string, unknown>)
          : root ?? {};

      const token =
        (typeof payload.token === "string" && payload.token) ||
        (typeof root?.token === "string" && root.token) ||
        (typeof root?.accessToken === "string" && root.accessToken) ||
        undefined;

      if (!token) {
        setError("Login failed — no token received.");
        return;
      }

      const nestedUser = payload.user;
      const rawUser: Record<string, unknown> =
        nestedUser &&
        typeof nestedUser === "object" &&
        !Array.isArray(nestedUser)
          ? { ...(nestedUser as Record<string, unknown>) }
          : { ...payload };
      const { token: _omitToken, ...userToStore } = rawUser;

      const role = getRoleFromUser(userToStore);
      if (!canAccessPanelFromUser(userToStore)) {
        clearAuth();
        setError(
          role === "customer"
            ? "Customer accounts cannot access the admin panel. Use the website instead."
            : "Your account does not have admin panel access.",
        );
        toast.error("Admin panel access denied for this account.");
        return;
      }

      if (token && Object.keys(userToStore).length > 0) {
        const apiPerms = Array.isArray(payload.permissions)
          ? (payload.permissions as unknown[]).filter((p): p is string => typeof p === "string")
          : Array.isArray(userToStore.permissions)
            ? (userToStore.permissions as unknown[]).filter((p): p is string => typeof p === "string")
            : undefined;
        persistAuthSession(token, userToStore, apiPerms);
      } else if (Object.keys(userToStore).length > 0) {
        localStorage.setItem("authUser", JSON.stringify(userToStore));
      }

      toast.success("Login successful");

      const dashboardPath = getDashboardRouteByRole(role);
      navigate(dashboardPath, { replace: true });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: { message?: string } } };
      const msg = axiosErr.response?.data?.message;
      if (axiosErr.response?.status === 403 && msg) {
        setError(msg);
        toast.error(msg);
      } else {
        setError(msg || "Invalid credentials");
        toast.error(msg || "Invalid credentials");
      }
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
          background:
            "radial-gradient(ellipse 70% 60% at 100% 0%, rgba(15, 38, 25, 0.15) 0%, transparent 65%)",
        }}
        aria-hidden
      />

      {/* Left: logo — stacks on top on mobile, 50% on md+ */}
      <div className="relative flex min-h-[180px] flex-1 shrink-0 flex-col items-center justify-center gap-3 p-5 sm:min-h-[220px] sm:p-6 md:min-h-0 md:p-8 lg:p-10 xl:p-12">
        <img
          src={logoSrc}
          alt={projectName}
          className="h-auto w-full max-w-[240px] sm:max-w-[280px] md:max-w-[320px] object-contain object-center"
        />
        <p className="text-xs font-medium uppercase tracking-wider text-brand-600 sm:text-sm">{adminPanelLabel}</p>
      </div>

      {/* Right: login form card — full width on mobile, centered on md+ */}
      <div className="relative flex min-h-[min(60vh,520px)] flex-1 items-center justify-center p-4 sm:p-5 md:min-h-0 md:p-6 lg:p-8 xl:p-10">
        <div className="w-full min-w-0 max-w-[340px] sm:max-w-[380px]">
          <div className="rounded-[18px] border border-[#E5E5E5] bg-cream p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] sm:rounded-[20px] sm:p-6 md:p-8">
            <h1 className="text-[1.1rem] font-bold leading-tight text-black sm:text-[1.25rem] md:text-[1.35rem]">
              Hello! Welcome Back
            </h1>

            <form onSubmit={handleSubmit} className="mt-5 sm:mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-normal text-black"
                >
                  Email
                </label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  autoComplete="email"
                  className="h-11 rounded-[8px] border border-[#D3D3D3] text-[15px] text-black placeholder:text-[#A9A9A9] focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-normal text-black"
                >
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    autoComplete="current-password"
                    className="h-11 rounded-[8px] border border-[#D3D3D3] px-3 pr-10 text-[15px] text-black placeholder:text-[#A9A9A9] focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:h-[44px]"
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

              {error && (
                <p className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-[44px] w-full rounded-[10px] bg-gold-500 text-brand-950 text-[16px] font-medium shadow-[0_2px_6px_rgba(15,38,25,0.12)] hover:bg-gold-600 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <p className="mt-5 text-center sm:mt-6 space-y-2">
              <Link
                to="/forgot-password"
                className="block text-sm font-normal text-brand-700 hover:text-brand-800 hover:underline focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:ring-offset-1 rounded"
              >
                Forgot Password
              </Link>
              <Link
                to="/register-farm"
                className="block text-sm font-medium text-brand-800 hover:text-brand-900 hover:underline"
              >
                Register your farm
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}