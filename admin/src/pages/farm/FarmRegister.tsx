import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Button, Input } from "@/components/ui";
import { adminPanelLabel, logoSrc, projectName } from "@/constants/branding";
import { registerFarmPublic } from "@/services/farmService";
import { listPublicPlans, type SubscriptionPlanDto } from "@/services/subscriptionPlanService";

export function FarmRegister() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<SubscriptionPlanDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password.trim() || !form.farmName.trim()) {
      toast.warning("Please fill required fields.");
      return;
    }
    if (form.password.length < 6) {
      toast.warning("Password must be at least 6 characters.");
      return;
    }
    if (!form.line1.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim()) {
      toast.warning("Complete farm address is required.");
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
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6">
        <img src={logoSrc} alt={projectName} className="mb-6 h-16 w-auto" />
        <div className="max-w-md rounded-2xl border border-brand-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-brand-900">Application submitted</h1>
          <p className="mt-3 text-sm text-stone-600">
            Your farm registration is under review. You will receive an email when approved.
          </p>
          <Button className="mt-6 w-full" onClick={() => navigate("/login")}>
            Back to login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-8 px-4 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <img src={logoSrc} alt={projectName} className="mx-auto mb-4 h-14 w-auto" />
          <p className="text-xs font-medium uppercase tracking-wider text-brand-600">{adminPanelLabel}</p>
          <h1 className="mt-2 text-2xl font-bold text-brand-900">Register your farm</h1>
          <p className="mt-2 text-sm text-stone-600">
            Create a farm owner account for {projectName}. Admin will review your application before you can sign in.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-brand-700">
              Owner account
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Full name *</label>
                <Input value={form.name} onChange={(e) => update("name", e.target.value)} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Email *</label>
                <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Password *</label>
                <Input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Mobile</label>
                <Input value={form.mobileNo} onChange={(e) => update("mobileNo", e.target.value)} />
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-brand-700">Farm details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Farm name *</label>
                <Input value={form.farmName} onChange={(e) => update("farmName", e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Address line 1 *</label>
                <Input value={form.line1} onChange={(e) => update("line1", e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Address line 2</label>
                <Input value={form.line2} onChange={(e) => update("line2", e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">City *</label>
                <Input value={form.city} onChange={(e) => update("city", e.target.value)} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">State *</label>
                <Input value={form.state} onChange={(e) => update("state", e.target.value)} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Pincode *</label>
                <Input value={form.pincode} onChange={(e) => update("pincode", e.target.value)} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">GST number</label>
                <Input value={form.gstNumber} onChange={(e) => update("gstNumber", e.target.value)} />
              </div>
              {plans.length > 0 && (
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-stone-600">Preferred plan</label>
                  <select
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    value={form.planId}
                    onChange={(e) => update("planId", e.target.value)}
                  >
                    <option value="">Select a plan (optional)</option>
                    {plans.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} — ₹{p.yearlyPriceInr.toLocaleString("en-IN")}/year
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <Link to="/login" className="text-center text-sm text-brand-700 hover:underline sm:self-center">
              Already have an account? Sign in
            </Link>
            <Button type="submit" disabled={loading} className="sm:min-w-[160px]">
              {loading ? "Submitting…" : "Submit registration"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
