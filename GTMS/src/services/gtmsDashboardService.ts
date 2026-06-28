import { listFarmsManage, type FarmOwnerDto } from "@/services/farmService";
import { listPlansManage } from "@/services/subscriptionPlanService";

export type RegistrationChartPeriod = "weekly" | "monthly" | "yearly";

export interface FarmRegistrationPoint {
  label: string;
  registrations: number;
}

export interface GtmsDashboardStats {
  pendingFarmOwners: number;
  totalPlans: number;
  farms: Pick<FarmOwnerDto, "createdAt">[];
}

const WEEKLY_BUCKETS = 8;
const MONTHLY_BUCKETS = 6;
const YEARLY_BUCKETS = 5;

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfYear(date: Date): Date {
  return new Date(date.getFullYear(), 0, 1);
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

function addYears(date: Date, years: number): Date {
  return new Date(date.getFullYear() + years, 0, 1);
}

type TrendBucket = {
  key: string;
  label: string;
  start: Date;
  end: Date;
  registrations: number;
};

export function buildRegistrationTrend(
  farms: Pick<FarmOwnerDto, "createdAt">[],
  period: RegistrationChartPeriod,
): FarmRegistrationPoint[] {
  const now = new Date();
  const buckets: TrendBucket[] = [];

  if (period === "weekly") {
    const currentWeekStart = startOfWeek(now);
    for (let i = WEEKLY_BUCKETS - 1; i >= 0; i -= 1) {
      const start = addDays(currentWeekStart, -i * 7);
      const end = addDays(start, 7);
      buckets.push({
        key: start.toISOString(),
        label: start.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        start,
        end,
        registrations: 0,
      });
    }
  } else if (period === "monthly") {
    for (let i = MONTHLY_BUCKETS - 1; i >= 0; i -= 1) {
      const start = addMonths(startOfMonth(now), -i);
      const end = addMonths(start, 1);
      buckets.push({
        key: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`,
        label: start.toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
        start,
        end,
        registrations: 0,
      });
    }
  } else {
    for (let i = YEARLY_BUCKETS - 1; i >= 0; i -= 1) {
      const start = addYears(startOfYear(now), -i);
      const end = addYears(start, 1);
      buckets.push({
        key: String(start.getFullYear()),
        label: String(start.getFullYear()),
        start,
        end,
        registrations: 0,
      });
    }
  }

  for (const farm of farms) {
    if (!farm.createdAt) continue;
    const created = new Date(farm.createdAt);
    if (Number.isNaN(created.getTime())) continue;

    const bucket = buckets.find((b) => created >= b.start && created < b.end);
    if (bucket) bucket.registrations += 1;
  }

  return buckets.map(({ label, registrations }) => ({ label, registrations }));
}

export function registrationChartDescription(period: RegistrationChartPeriod): string {
  switch (period) {
    case "weekly":
      return "New farm owner sign-ups over the last 8 weeks.";
    case "monthly":
      return "New farm owner sign-ups over the last 6 months.";
    case "yearly":
      return "New farm owner sign-ups over the last 5 years.";
  }
}

async function fetchAllFarms(): Promise<FarmOwnerDto[]> {
  const limit = 100;
  let page = 1;
  let totalPages = 1;
  const all: FarmOwnerDto[] = [];

  while (page <= totalPages) {
    const res = await listFarmsManage({ page, limit });
    all.push(...res.farms);
    totalPages = res.pagination.totalPages;
    page += 1;
  }

  return all;
}

export async function fetchGtmsDashboardStats(): Promise<GtmsDashboardStats> {
  const [pendingRes, plansRes, farms] = await Promise.all([
    listFarmsManage({ page: 1, limit: 1, approvalStatus: "pending" }),
    listPlansManage({ page: 1, limit: 100 }),
    fetchAllFarms(),
  ]);

  const totalPlans = Number(plansRes.pagination.totalRecords ?? plansRes.plans.length);

  return {
    pendingFarmOwners: pendingRes.pagination.totalRecords,
    totalPlans,
    farms,
  };
}
