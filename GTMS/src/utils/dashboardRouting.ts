import { isPanelRole, normalizeRole, type UserRole } from "@/constants/roles";

type MaybeUser = Record<string, unknown> | null | undefined;

/** Panel roles share the same dashboard entry point. */
export type DashboardRole = Extract<UserRole, "admin" | "farm_owner" | "farm_staff">;

const DEFAULT_ADMIN_DASHBOARD_PATH = "/dashboard/admin";
const FARM_OWNER_DASHBOARD_PATH = "/dashboard/farm";

const ROLE_DASHBOARD_PATHS: Record<DashboardRole, string> = {
  admin: DEFAULT_ADMIN_DASHBOARD_PATH,
  farm_owner: FARM_OWNER_DASHBOARD_PATH,
  farm_staff: DEFAULT_ADMIN_DASHBOARD_PATH,
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readRoleFromRecord(record: Record<string, unknown> | null): UserRole | null {
  if (!record) return null;
  const rawRole = record.activeRoleName ?? record.roleName ?? record.role;
  if (typeof rawRole !== "string") return null;
  const normalized = normalizeRole(rawRole);
  return normalized;
}

export function getRoleFromUser(user: MaybeUser): UserRole | null {
  const direct = readRoleFromRecord(asRecord(user));
  if (direct) return direct;

  const nestedData = readRoleFromRecord(asRecord(asRecord(user)?.data));
  if (nestedData) return nestedData;

  return null;
}

export function getRoleFromStorage(): UserRole | null {
  try {
    const raw = localStorage.getItem("authUser");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return getRoleFromUser(asRecord(parsed));
  } catch {
    return null;
  }
}

export function canAccessPanelFromUser(user: MaybeUser): boolean {
  return isPanelRole(getRoleFromUser(user));
}

export function getDashboardRouteByRole(role: string | null | undefined): string {
  const normalized = normalizeRole(role);
  if (!normalized || !isPanelRole(normalized)) {
    return "/login";
  }
  const path = ROLE_DASHBOARD_PATHS[normalized as DashboardRole];
  return path ?? DEFAULT_ADMIN_DASHBOARD_PATH;
}

export function getDashboardRouteFromUser(user: MaybeUser): string {
  return getDashboardRouteByRole(getRoleFromUser(user));
}

export function getDashboardRouteFromStorage(): string {
  return getDashboardRouteByRole(getRoleFromStorage());
}
