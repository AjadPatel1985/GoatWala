import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, ClipboardList, Layers, Tractor, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildRegistrationTrend,
  fetchGtmsDashboardStats,
  type GtmsDashboardStats,
  type RegistrationChartPeriod,
} from "@/services/gtmsDashboardService";
import { projectName } from "@/constants/branding";
import { cn } from "@/utils/cn";

const CHART_PERIODS: { key: RegistrationChartPeriod; label: string }[] = [
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
  { key: "yearly", label: "Yearly" },
];

const BAR_COLORS = ["#abd1b9", "#7fb896", "#54996f", "#357a52", "#286041", "#1e4d35"];

export function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<GtmsDashboardStats | null>(null);
  const [chartPeriod, setChartPeriod] = useState<RegistrationChartPeriod>("monthly");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchGtmsDashboardStats();
        if (!cancelled) setStats(data);
      } catch {
        if (!cancelled) {
          setError("Could not load dashboard data. Check that you are logged in as admin.");
          setStats(null);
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

  const chartData = useMemo(
    () => (stats ? buildRegistrationTrend(stats.farms, chartPeriod) : []),
    [stats, chartPeriod],
  );

  const chartTotal = useMemo(
    () => chartData.reduce((sum, point) => sum + point.registrations, 0),
    [chartData],
  );

  const statCards = [
    {
      label: "Pending farm owners",
      value: stats ? String(stats.pendingFarmOwners) : "—",
      icon: ClipboardList,
      hint: "Awaiting approval",
      to: "/farm-approvals",
      accent: "from-amber-500/20 via-amber-400/10 to-transparent",
      iconBg: "bg-amber-100 text-amber-700 ring-amber-200/60",
      valueColor: "text-amber-700",
    },
    {
      label: "Total plans",
      value: stats ? String(stats.totalPlans) : "—",
      icon: Layers,
      hint: "Subscription plans",
      to: "/subscription-plans",
      accent: "from-brand-500/20 via-brand-400/10 to-transparent",
      iconBg: "bg-brand-100 text-brand-700 ring-brand-200/60",
      valueColor: "text-brand-800",
    },
  ];

  return (
    <div className="min-w-0 w-full max-w-full space-y-6 pb-8 sm:space-y-8">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 px-5 py-6 text-white shadow-lg shadow-brand-900/15 sm:px-8 sm:py-8">
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/5" aria-hidden />
        <div className="absolute -bottom-12 right-1/4 h-32 w-32 rounded-full bg-gold-400/10" aria-hidden />
        <div className="absolute left-1/2 top-0 h-px w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent" aria-hidden />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
              Admin overview
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Dashboard</h1>
            <p className="mt-2 max-w-xl text-sm text-white/75 sm:text-base">
              Monitor farm registrations and subscription plans for {projectName}.
            </p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white/10 px-4 py-2 text-sm ring-1 ring-white/15 backdrop-blur-sm sm:self-auto">
            <TrendingUp className="h-4 w-4 text-gold-300" aria-hidden />
            <span className="text-white/90">
              <span className="font-semibold tabular-nums">{loading ? "…" : chartTotal}</span> new
              registrations
            </span>
          </div>
        </div>
      </section>

      {error && (
        <div
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* KPI cards */}
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        {statCards.map(({ label, value, icon: Icon, hint, to, accent, iconBg, valueColor }) => (
          <button
            type="button"
            key={label}
            onClick={() => navigate(to)}
            className="group relative flex min-w-0 overflow-hidden rounded-2xl border border-brand-100/80 bg-white p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 sm:p-6"
            aria-label={`Go to ${label}`}
          >
            <div
              className={cn(
                "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80",
                accent,
              )}
              aria-hidden
            />
            <div className="relative flex w-full items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  {label}
                </p>
                <p
                  className={cn(
                    "mt-2 text-4xl font-bold tabular-nums tracking-tight",
                    valueColor,
                  )}
                >
                  {loading ? "…" : value}
                </p>
                <p className="mt-1 text-sm text-stone-500">{hint}</p>
              </div>
              <div
                className={cn(
                  "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-1",
                  iconBg,
                )}
              >
                <Icon className="h-7 w-7" aria-hidden />
              </div>
            </div>
            <div className="relative mt-5 flex items-center gap-1 text-sm font-medium text-brand-700 opacity-0 transition group-hover:opacity-100">
              View details
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </div>
          </button>
        ))}
      </div>

      {/* Chart card */}
      <section className="overflow-hidden rounded-2xl border border-brand-100/80 bg-white shadow-sm">
        <div className="relative bg-gradient-to-r from-brand-800 via-brand-700 to-brand-600 px-5 py-5 sm:px-6">
          <div className="absolute -right-4 top-0 h-24 w-24 rounded-full bg-white/10" aria-hidden />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                <Tractor className="h-5 w-5 text-white" aria-hidden />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Farm owner registrations</h2>
                <p className="text-sm text-white/70">Registration trend overview</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-sm"
                role="group"
                aria-label="Chart period filter"
              >
                {CHART_PERIODS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setChartPeriod(key)}
                    className={cn(
                      "rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50",
                      chartPeriod === key
                        ? "bg-white text-brand-800 shadow-sm"
                        : "text-white/85 hover:bg-white/10 hover:text-white",
                    )}
                    aria-pressed={chartPeriod === key}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-medium text-white ring-1 ring-white/20">
                <span className="font-bold tabular-nums">{loading ? "…" : chartTotal}</span> in
                period
              </span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-b from-brand-50/40 to-white px-4 py-6 sm:px-6 sm:py-8">
          {loading ? (
            <div className="flex h-[280px] items-center justify-center sm:h-[320px]">
              <div className="h-10 w-10 animate-pulse rounded-full bg-brand-200" aria-label="Loading chart" />
            </div>
          ) : chartData.every((point) => point.registrations === 0) ? (
            <div className="flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-brand-200 bg-white/60 text-center sm:h-[320px]">
              <Tractor className="mb-3 h-10 w-10 text-brand-300" aria-hidden />
              <p className="text-sm font-medium text-brand-800">No registrations in this period</p>
              <p className="mt-1 text-xs text-stone-500">Try switching Weekly, Monthly, or Yearly</p>
            </div>
          ) : (
            <div className="h-[280px] w-full min-w-0 sm:h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 12, right: 12, left: -4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#d5e8dc" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#54996f", fontSize: 12, fontWeight: 500 }}
                    axisLine={{ stroke: "#abd1b9" }}
                    tickLine={false}
                    dy={8}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#54996f", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(30, 77, 53, 0.08)" }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #d5e8dc",
                      boxShadow: "0 8px 24px rgba(15, 38, 25, 0.08)",
                    }}
                    formatter={(value: number) => [value, "Registrations"]}
                    labelFormatter={(label) => label}
                  />
                  <Bar dataKey="registrations" radius={[10, 10, 0, 0]} maxBarSize={52}>
                    {chartData.map((entry, index) => (
                      <Cell key={entry.label} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
