import { useEffect, useState } from "react";
import {
  Building2,
  CalendarDays,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  Tractor,
  Users,
} from "lucide-react";
import { getCurrentUser, type CurrentUser } from "@/services/authService";
import { projectName } from "@/constants/branding";
import { formatPlanPriceLabel } from "@/utils/format";
import { cn } from "@/utils/cn";

function fmtDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function planDetails(user: CurrentUser) {
  const p = user.farmProfile?.subscriptionPlanId;
  if (p && typeof p === "object" && "name" in p) return p;
  return null;
}

function feeStatusClass(status?: string) {
  if (status === "paid") return "bg-emerald-500/15 text-emerald-800 ring-emerald-300/50";
  if (status === "overdue") return "bg-red-500/15 text-red-800 ring-red-300/50";
  return "bg-amber-500/15 text-amber-900 ring-amber-300/50";
}

function InfoCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-brand-100/80 bg-gradient-to-br from-white to-brand-50/30 p-4 shadow-sm">
      <div className={cn("mb-3 flex h-10 w-10 items-center justify-center rounded-xl", accent)}>
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-brand-900">{value}</p>
    </div>
  );
}

export function FarmOwnerDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getCurrentUser();
        if (!cancelled) setUser(data);
      } catch {
        if (!cancelled) {
          setError("Could not load your farm details. Please try again.");
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const farm = user?.farmProfile;
  const plan = user ? planDetails(user) : null;
  const address = farm?.address;
  const addressLine = address
    ? [address.line1, address.line2, `${address.city}, ${address.state} ${address.pincode}`, address.country]
        .filter(Boolean)
        .join(", ")
    : "—";
  const maxGoatsLabel =
    plan?.maxGoats != null && plan.maxGoats > 0 ? String(plan.maxGoats) : plan ? "Unlimited" : "—";

  return (
    <div className="min-w-0 w-full max-w-full space-y-6 pb-8 sm:space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 px-5 py-6 text-white shadow-xl shadow-brand-900/20 sm:px-8 sm:py-8">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/5" aria-hidden />
        <div className="absolute -bottom-16 left-1/3 h-36 w-36 rounded-full bg-gold-400/10" aria-hidden />
        <div className="absolute right-8 top-8 opacity-20" aria-hidden>
          <Tractor className="h-24 w-24" />
        </div>

        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
            Farm owner dashboard
          </p>
          <h1 className="mt-2 truncate text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            {loading ? "…" : farm?.farmName || user?.name || "My farm"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/75 sm:text-base">
            Welcome back{user?.name ? `, ${user.name}` : ""}. Your farm overview on {projectName}.
          </p>

          {!loading && user && (
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium ring-1 ring-white/15 backdrop-blur-sm">
                <Tractor className="h-3.5 w-3.5 text-gold-300" aria-hidden />
                <span className="capitalize">{farm?.approvalStatus || "approved"}</span>
              </span>
              {plan?.name && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium ring-1 ring-white/15 backdrop-blur-sm">
                  <CreditCard className="h-3.5 w-3.5 text-gold-300" aria-hidden />
                  {plan.name}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium ring-1 ring-white/15 backdrop-blur-sm">
                <CalendarDays className="h-3.5 w-3.5 text-gold-300" aria-hidden />
                Expires {fmtDate(farm?.yearlyFee?.dueDate)}
              </span>
            </div>
          )}
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-brand-100/60" />
          ))}
          <div className="h-64 animate-pulse rounded-2xl bg-brand-100/40 sm:col-span-2" />
          <div className="h-64 animate-pulse rounded-2xl bg-brand-100/40 sm:col-span-2" />
        </div>
      ) : user ? (
        <>
          {/* Quick stats */}
          <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <InfoCard
              icon={Building2}
              label="Farm"
              value={farm?.farmName || "—"}
              accent="bg-brand-100 text-brand-700"
            />
            <InfoCard
              icon={CreditCard}
              label="Plan"
              value={plan?.name || "—"}
              accent="bg-gold-100 text-gold-800"
            />
            <InfoCard
              icon={Users}
              label="Max goats"
              value={maxGoatsLabel}
              accent="bg-agro-100 text-agro-800"
            />
            <InfoCard
              icon={CalendarDays}
              label="Fee status"
              value={farm?.yearlyFee?.status || "pending"}
              accent="bg-teal-100 text-teal-800"
            />
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Farm & contact */}
            <article className="overflow-hidden rounded-2xl border border-brand-100/80 bg-white shadow-sm transition hover:shadow-md">
              <div className="bg-gradient-to-r from-brand-800 via-brand-700 to-brand-600 px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                    <Building2 className="h-5 w-5" aria-hidden />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold">Farm details</h2>
                    <p className="text-xs text-white/70">Profile & location</p>
                  </div>
                </div>
              </div>
              <div className="space-y-5 p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-brand-50/60 px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Owner</p>
                    <p className="mt-1 font-semibold text-brand-900">{farm?.ownerName || user.name}</p>
                  </div>
                  <div className="rounded-xl bg-brand-50/60 px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Member since</p>
                    <p className="mt-1 font-semibold text-brand-900">{fmtDate(user.createdAt)}</p>
                  </div>
                </div>

                <div className="space-y-3 border-t border-brand-100 pt-5">
                  <div className="flex items-start gap-3 rounded-xl border border-brand-100/80 bg-white p-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Email</p>
                      <p className="mt-0.5 break-all text-sm font-medium text-brand-900">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-brand-100/80 bg-white p-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Mobile</p>
                      <p className="mt-0.5 text-sm font-medium text-brand-900">
                        {user.mobileNo || farm?.mobileNo || "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-brand-100/80 bg-white p-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Address</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-brand-900">{addressLine}</p>
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* Subscription & fee */}
            <article className="overflow-hidden rounded-2xl border border-brand-100/80 bg-white shadow-sm transition hover:shadow-md">
              <div className="bg-gradient-to-r from-gold-600 via-gold-500 to-brand-600 px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                    <CreditCard className="h-5 w-5" aria-hidden />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold">Subscription & fee</h2>
                    <p className="text-xs text-white/70">Plan limits and payment</p>
                  </div>
                </div>
              </div>
              <div className="space-y-5 p-5">
                <div className="rounded-xl border border-gold-200/80 bg-gradient-to-br from-gold-50 to-white p-4 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gold-800/80">Current plan</p>
                  <p className="mt-1 text-xl font-bold text-brand-900">{plan?.name || "—"}</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-gold-700">
                    {plan?.yearlyPriceInr != null
                      ? formatPlanPriceLabel(plan.yearlyPriceInr, plan.months)
                      : "—"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-brand-100 px-2.5 py-1 text-xs font-medium text-brand-800">
                      {plan?.months ? `${plan.months} months` : "—"} validity
                    </span>
                    <span className="rounded-full bg-agro-100 px-2.5 py-1 text-xs font-medium text-agro-800">
                      Max {maxGoatsLabel} goats
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-brand-100 bg-brand-50/40 px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Amount</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-brand-900">
                      {farm?.yearlyFee?.amountInr != null
                        ? `₹${Number(farm.yearlyFee.amountInr).toLocaleString("en-IN")}`
                        : "—"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-brand-100 bg-brand-50/40 px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Paid on</p>
                    <p className="mt-1 text-lg font-bold text-brand-900">{fmtDate(farm?.yearlyFee?.paidAt)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-agro-200/80 bg-gradient-to-r from-agro-50 to-brand-50/50 px-4 py-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Expiry date</p>
                    <p className="mt-1 text-lg font-bold text-brand-900">{fmtDate(farm?.yearlyFee?.dueDate)}</p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset",
                      feeStatusClass(farm?.yearlyFee?.status),
                    )}
                  >
                    {farm?.yearlyFee?.status || "pending"}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </>
      ) : null}
    </div>
  );
}
