import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { IndianPhoneInput } from "@/components/ui/IndianPhoneInput";
import { IndianStateCitySelect } from "@/components/forms/IndianStateCitySelect";
import { adminPanelLabel, logoSrc, projectName } from "@/constants/branding";
import { registerFarmPublic } from "@/services/farmService";
import { listPublicPlans, type SubscriptionPlanDto } from "@/services/subscriptionPlanService";
import { isValidIndianPhone } from "@/utils/indianPhone";
import { formatPlanPriceLabel } from "@/utils/format";

const inputClass =
  "h-11 rounded-[8px] border border-[#D3D3D3] text-[15px] text-black placeholder:text-[#A9A9A9] focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:h-[44px]";

const labelClass = "mb-1.5 block text-sm font-normal text-black";

export function Registration() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<SubscriptionPlanDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    mobileNo: "",
    farmName: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    gstNumber: "",
    planId: "",
  });

  useEffect(() => {
    void (async () => {
      try {
        const list = await listPublicPlans();
        setPlans(list);
      } catch {
        setPlans([]);
      }
    })();
  }, []);

  const update = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.email.trim() || !form.password.trim() || !form.farmName.trim()) {
      setError("Please fill all required fields.");
      toast.warning("Please fill all required fields.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      toast.warning("Password must be at least 6 characters.");
      return;
    }
    if (!form.line1.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim()) {
      setError("Complete farm address is required.");
      toast.warning("Complete farm address is required.");
      return;
    }
    if (form.mobileNo.trim() && !isValidIndianPhone(form.mobileNo)) {
      setError("Enter a valid 10-digit mobile number.");
      toast.warning("Enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      await registerFarmPublic({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        mobileNo: form.mobileNo.trim() || undefined,
        farmName: form.farmName.trim(),
        line1: form.line1.trim(),
        line2: form.line2.trim() || undefined,
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        country: form.country.trim() || "India",
        gstNumber: form.gstNumber.trim() || undefined,
        planId: form.planId || undefined,
      });
      setSubmitted(true);
      toast.success("Registration submitted. Check your email for confirmation.");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Registration failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15, 38, 25, 0.12) 1.5px, transparent 0)`,
            backgroundSize: "28px 28px",
          }}
          aria-hidden
        />
        <div className="relative w-full max-w-md rounded-[20px] border border-[#E5E5E5] bg-cream p-8 text-center shadow-[0_4px_20px_rgba(0,0,0,0.06)]">
          <img src={logoSrc} alt={projectName} className="mx-auto mb-6 h-14 w-auto" />
          <h1 className="text-xl font-bold text-brand-900">Application submitted</h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            Your farm registration is under review. We sent a confirmation email — you will be notified
            when an admin approves your account.
          </p>
          <Button
            className="mt-6 h-[44px] w-full rounded-[10px] bg-gold-500 text-brand-950 hover:bg-gold-600"
            onClick={() => navigate("/login")}
          >
            Back to sign in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-cream">
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15, 38, 25, 0.12) 1.5px, transparent 0)`,
          backgroundSize: "28px 28px",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-0 right-0 h-[320px] w-full max-w-[min(100%,420px)] opacity-40 sm:h-[400px]"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 100% 0%, rgba(15, 38, 25, 0.15) 0%, transparent 65%)",
        }}
        aria-hidden
      />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row">
        {/* Left — branding */}
        <div className="flex shrink-0 flex-col items-center justify-center px-5 py-8 sm:px-8 lg:w-[38%] lg:py-12">
          <img
            src={logoSrc}
            alt={projectName}
            className="h-auto w-full max-w-[220px] object-contain sm:max-w-[260px] lg:max-w-[280px]"
          />
          <p className="mt-3 text-xs font-medium uppercase tracking-wider text-brand-600 sm:text-sm">
            {adminPanelLabel}
          </p>
          <p className="mt-6 max-w-xs text-center text-sm leading-relaxed text-stone-600 lg:text-left">
            Register your goat farm to access GTMS — manage listings, products, and farm operations after
            admin approval.
          </p>
          {plans.length > 0 && (
            <div className="mt-8 hidden w-full max-w-sm space-y-2 lg:block">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Available plans</p>
              {plans.slice(0, 3).map((p) => (
                <div
                  key={p._id}
                  className="rounded-xl border border-brand-100 bg-white/80 px-4 py-3 text-sm"
                >
                  <div className="font-semibold text-brand-900">{p.name}</div>
                  <div className="text-gold-700">
                    {formatPlanPriceLabel(p.yearlyPriceInr, p.months)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right — form */}
        <div className="flex flex-1 items-start justify-center px-4 pb-10 pt-4 sm:px-6 lg:items-center lg:py-10">
          <div className="w-full min-w-0 max-w-xl">
            <div className="rounded-[18px] border border-[#E5E5E5] bg-cream p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] sm:rounded-[20px] sm:p-6 md:p-8">
              <h1 className="text-[1.1rem] font-bold leading-tight text-black sm:text-[1.25rem]">
                Farm owner registration
              </h1>
              <p className="mt-2 text-sm text-stone-600">
                Create your account. Sign-in is enabled after admin approval.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                <section>
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-brand-700">
                    Owner account
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="reg-name" className={labelClass}>
                        Full name *
                      </label>
                      <Input
                        id="reg-name"
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="Your full name"
                        className={inputClass}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-email" className={labelClass}>
                        Email *
                      </label>
                      <Input
                        id="reg-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="you@farm.com"
                        autoComplete="email"
                        className={inputClass}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-password" className={labelClass}>
                        Password *
                      </label>
                      <PasswordInput
                        id="reg-password"
                        value={form.password}
                        onChange={(e) => update("password", e.target.value)}
                        placeholder="Min. 6 characters"
                        className={inputClass}
                        required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="reg-mobile" className={labelClass}>
                        Mobile
                      </label>
                      <IndianPhoneInput
                        id="reg-mobile"
                        value={form.mobileNo}
                        onChange={(v) => update("mobileNo", v)}
                      />
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-brand-700">
                    Farm details
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="reg-farm" className={labelClass}>
                        Farm name *
                      </label>
                      <Input
                        id="reg-farm"
                        value={form.farmName}
                        onChange={(e) => update("farmName", e.target.value)}
                        placeholder="Your farm name"
                        className={inputClass}
                        required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="reg-line1" className={labelClass}>
                        Address line 1 *
                      </label>
                      <Input
                        id="reg-line1"
                        value={form.line1}
                        onChange={(e) => update("line1", e.target.value)}
                        className={inputClass}
                        required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="reg-line2" className={labelClass}>
                        Address line 2
                      </label>
                      <Input
                        id="reg-line2"
                        value={form.line2}
                        onChange={(e) => update("line2", e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <IndianStateCitySelect
                        state={form.state}
                        city={form.city}
                        onStateChange={(v) => update("state", v)}
                        onCityChange={(v) => update("city", v)}
                        required
                        stateId="reg-state"
                        cityId="reg-city"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-pincode" className={labelClass}>
                        Pincode *
                      </label>
                      <Input
                        id="reg-pincode"
                        value={form.pincode}
                        onChange={(e) => update("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                        inputMode="numeric"
                        maxLength={6}
                        className={inputClass}
                        required
                      />
                    </div>
                    {plans.length > 0 && (
                      <div>
                        <label htmlFor="reg-plan" className={labelClass}>
                          Preferred plan
                        </label>
                        <select
                          id="reg-plan"
                          className={`${inputClass} w-full px-3`}
                          value={form.planId}
                          onChange={(e) => update("planId", e.target.value)}
                        >
                          <option value="">Optional</option>
                          {plans.map((p) => (
                            <option key={p._id} value={p._id}>
                              {p.name} — {formatPlanPriceLabel(p.yearlyPriceInr, p.months)}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </section>

                {error && <p className="text-sm text-red-600">{error}</p>}

                <Button
                  type="submit"
                  disabled={loading}
                  className="h-[44px] w-full rounded-[10px] bg-gold-500 text-brand-950 text-[16px] font-medium shadow-[0_2px_6px_rgba(15,38,25,0.12)] hover:bg-gold-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Submitting…" : "Submit registration"}
                </Button>
              </form>

              <p className="mt-5 text-center text-sm">
                <Link
                  to="/login"
                  className="font-normal text-brand-700 hover:text-brand-800 hover:underline"
                >
                  Already registered? Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
